"""Export the official PushT checkpoint as two ONNX graphs and verify the conversion.

Pass the author's weights.pt, config.json and a checkout of lucas-maes/le-wm.
Requires torch, transformers (5.x), einops, onnx and onnxruntime.
"""
import argparse
import inspect
import json
from pathlib import Path
import sys

import numpy as np
import onnxruntime as ort
from onnxruntime.quantization import QuantType, quantize_dynamic
import torch
from torch import nn
from transformers import ViTConfig, ViTModel


class ImageEncoder(nn.Module):
    def __init__(self, model):
        super().__init__()
        self.encoder = model.encoder
        self.projector = model.projector

    def forward(self, pixels):
        return self.projector(self.encoder(pixels).last_hidden_state[:, 0])


class Predictor(nn.Module):
    def __init__(self, model):
        super().__init__()
        self.model = model

    def forward(self, history, actions):
        return self.model.predict(history, self.model.action_encoder(actions))[:, -1]


def load_model(weights, config, reference):
    sys.path.insert(0, str(reference))
    from jepa import JEPA
    from module import ARPredictor, Embedder, MLP

    def options(name, module):
        return {
            key: value for key, value in config[name].items()
            if key in inspect.signature(module).parameters and key != 'norm_fn'
        }

    encoder = ViTModel(ViTConfig(
        hidden_size=192, num_attention_heads=3, num_hidden_layers=12,
        intermediate_size=768, patch_size=14, image_size=224, layer_norm_eps=1e-12,
        attn_implementation='eager',
    ), add_pooling_layer=False)
    model = JEPA(
        encoder,
        ARPredictor(**options('predictor', ARPredictor)),
        Embedder(**options('action_encoder', Embedder)),
        MLP(**options('projector', MLP), norm_fn=nn.BatchNorm1d),
        MLP(**options('pred_proj', MLP), norm_fn=nn.BatchNorm1d),
    )
    keys = {
        'encoder.encoder.layer.': 'encoder.layers.',
        '.attention.attention.query.': '.attention.q_proj.',
        '.attention.attention.key.': '.attention.k_proj.',
        '.attention.attention.value.': '.attention.v_proj.',
        '.attention.output.dense.': '.attention.o_proj.',
        '.intermediate.dense.': '.mlp.fc1.',
        '.output.dense.': '.mlp.fc2.',
    }
    state = torch.load(weights, map_location='cpu', weights_only=True)
    converted = {}
    for key, value in state.items():
        if key.startswith('encoder.encoder.layer.'):
            for original, replacement in keys.items():
                key = key.replace(original, replacement)
        converted[key] = value
    model.load_state_dict(converted, strict=True)
    return model.eval()


def export(model, arguments, inputs, output, temp, destination):
    torch.onnx.export(
        model.eval(), arguments, temp, input_names=inputs, output_names=[output],
        dynamic_axes={name: {0: 'batch'} for name in [*inputs, output]},
        opset_version=18, dynamo=False,
    )
    # Quantize matrix multiplications with constant weights. Keep the patch
    # convolution in FP32 so WASM needs no ConvInteger implementation.
    quantize_dynamic(str(temp), str(destination), weight_type=QuantType.QInt8,
                     op_types_to_quantize=['MatMul'])
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 2
    with torch.inference_mode():
        expected = model(*arguments).numpy()
    feed = {name: arg.numpy() for name, arg in zip(inputs, arguments)}
    full = ort.InferenceSession(temp, settings).run(None, feed)[0]
    compressed = ort.InferenceSession(destination, settings).run(None, feed)[0]
    assert np.allclose(expected, full, atol=1e-4, rtol=1e-4)
    relative_error = np.linalg.norm(compressed - expected) / np.linalg.norm(expected)
    assert relative_error < .15, relative_error
    print(f'{destination.name}: quantized relative L2 error {relative_error:.2%}', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('weights', type=Path)
    parser.add_argument('config', type=Path)
    parser.add_argument('reference', type=Path)
    parser.add_argument('temporary_directory', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    torch.manual_seed(87)
    torch.set_num_threads(4)
    model = load_model(args.weights, json.loads(args.config.read_text()), args.reference)
    print(f'{sum(p.numel() for p in model.parameters()):,} parameters', flush=True)
    args.output.mkdir(parents=True, exist_ok=True)
    export(ImageEncoder(model), (torch.randn(2, 3, 224, 224),),
           ['pixels'], 'embedding', args.temporary_directory / 'encoder-fp32.onnx',
           args.output / 'encoder.onnx')
    export(Predictor(model), (torch.randn(4, 3, 192), torch.randn(4, 3, 10)),
           ['history', 'actions'], 'prediction', args.temporary_directory / 'predictor-fp32.onnx',
           args.output / 'predictor.onnx')
