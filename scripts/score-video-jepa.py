"""Crop Meta's four-panel video and export frame sheets and V-JEPA 2 traces."""
import argparse
import json
from pathlib import Path
import sys

import cv2
import numpy as np
from PIL import Image
import torch
from torch.nn import functional as F


SIZE = 256
FRAMES = 16
STRIDE_SECONDS = .25
TILE = 16
SPRITE_COLUMNS = 8
SPRITE_SIZE = 192
SPRITE_GAP = 5
CROP_SIZE = 396
SCORE_STEP = 10
CROPS = [(70, 107), (512, 107), (1014, 107), (1456, 107)]


def read_panels(path, output):
    video = cv2.VideoCapture(str(path))
    fps = video.get(cv2.CAP_PROP_FPS)
    panels = [[] for _ in CROPS]
    while True:
        ok, bgr = video.read()
        if not ok:
            break
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        for (x, y), panel in zip(CROPS, panels):
            crop = rgb[y:y + CROP_SIZE, x:x + CROP_SIZE]
            if crop.shape[:2] != (CROP_SIZE, CROP_SIZE):
                raise ValueError('Source video no longer matches the four-panel layout.')
            panel.append(cv2.resize(crop, (SPRITE_SIZE, SPRITE_SIZE), interpolation=cv2.INTER_AREA))
    video.release()
    count = len(panels[0])
    if count < 2 or not fps:
        raise ValueError('No frames were read.')
    rows = (count + SPRITE_COLUMNS - 1) // SPRITE_COLUMNS
    card_width = 2 * SPRITE_SIZE + SPRITE_GAP
    for name, (a, b) in zip(('possible', 'impossible'), [(0, 1), (2, 3)]):
        sheet = Image.new('RGB', (card_width * SPRITE_COLUMNS, SPRITE_SIZE * rows), '#101922')
        for index, (first, second) in enumerate(zip(panels[a], panels[b])):
            x = index % SPRITE_COLUMNS * card_width
            y = index // SPRITE_COLUMNS * SPRITE_SIZE
            sheet.paste(Image.fromarray(first), (x, y))
            sheet.paste(Image.fromarray(second), (x + SPRITE_SIZE + SPRITE_GAP, y))
        sheet.save(output / f'meta-{name}.webp', quality=73, method=4)
    model_input = np.array([
        [cv2.resize(frame, (SIZE, SIZE), interpolation=cv2.INTER_AREA) for frame in panel]
        for panel in panels
    ], dtype='float32') / 255
    model_input = (model_input - np.array([.485, .456, .406], dtype='float32')) / np.array([.229, .224, .225], dtype='float32')
    return model_input, fps, count, rows


def load(repo, checkpoint):
    sys.path.insert(0, str(repo))
    from copy import deepcopy
    from src.hub.backbones import _clean_backbone_key, _make_vjepa2_model

    encoder, predictor = _make_vjepa2_model(img_size=SIZE, num_frames=FRAMES, pretrained=False)
    teacher = deepcopy(encoder)
    state = torch.load(checkpoint, map_location='cpu', weights_only=True, mmap=True)
    for module, key in [(encoder, 'encoder'), (teacher, 'target_encoder'), (predictor, 'predictor')]:
        missing, unused = module.load_state_dict(_clean_backbone_key(state[key]), strict=False, assign=True)
        if missing or set(unused) - {'pos_embed', 'predictor_pos_embed'}:
            raise ValueError(f'{key}: missing {missing}; unused {unused}')
    return [model.eval() for model in (encoder, teacher, predictor)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('repo', 'checkpoint', 'source', 'output'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    torch.set_num_threads(6)
    encoder, teacher, predictor = load(args.repo, args.checkpoint)
    print(f'Loaded {sum(p.numel() for p in encoder.parameters()):,} encoder parameters', flush=True)
    panels, fps, frame_count, sprite_rows = read_panels(args.source, args.output)
    patch_count = (SIZE // TILE) ** 2
    batch_size = len(CROPS)
    context_mask = torch.arange((FRAMES // 2 - 1) * patch_count).repeat(batch_size, 1)
    target_mask = torch.arange((FRAMES // 2 - 1) * patch_count, FRAMES // 2 * patch_count).repeat(batch_size, 1)
    # Each sample predicts the final two-frame tubelet from the fourteen earlier
    # frames. Do not clamp/pad the beginning of a clip to manufacture a full
    # context window: those are not comparable predictions.
    first_valid = int(np.ceil((FRAMES - 1) * STRIDE_SECONDS * fps))
    score_frames = sorted(set(range(first_valid, frame_count, SCORE_STEP)) | {frame_count - 1})
    samples = []
    with torch.inference_mode():
        for index in score_frames:
            elapsed = index / fps
            seconds = elapsed - np.arange(FRAMES - 1, -1, -1) * STRIDE_SECONDS
            indices = np.clip(np.rint(seconds * fps).astype(int), 0, frame_count - 1)
            clip = torch.from_numpy(panels[:, indices]).permute(0, 4, 1, 2, 3).contiguous()
            visible = encoder(clip, [context_mask])
            predicted = predictor(visible, [context_mask], [target_mask])
            observed = teacher(clip)[:, -patch_count:]
            error = (predicted - F.layer_norm(observed, (observed.shape[-1],))).abs().mean((1, 2))
            by_group = error.reshape(2, 2).mean(1)
            # The video order is possible-with-wedge, possible-without,
            # impossible-with-wedge, impossible-without. Preserve matched
            # condition differences as well as the two group means.
            paired_delta = [error[2] - error[0], error[3] - error[1]]
            sample = [round(elapsed, 3), *[round(float(value), 6) for value in by_group],
                      *[round(float(value), 6) for value in paired_delta]]
            samples.append(sample)
            print(sample, flush=True)
    metadata = {
        'model': 'V-JEPA 2 ViT-L',
        'resolution': SIZE,
        'windowFrames': FRAMES,
        'windowStrideSeconds': STRIDE_SECONDS,
        'contextFrames': FRAMES - 2,
        'targetFrames': 2,
        'scoreStepFrames': SCORE_STEP,
        'pairing': ['wedge', 'no wedge'],
        'firstValidFrame': first_valid,
        'fps': fps,
        'frameCount': frame_count,
        'sheet': {'columns': SPRITE_COLUMNS, 'rows': sprite_rows, 'aspect': (2 * SPRITE_SIZE + SPRITE_GAP) / SPRITE_SIZE},
        'samples': samples,
    }
    (args.output / 'expectation.json').write_text(json.dumps(metadata, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
