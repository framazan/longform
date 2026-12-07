# PushT model assets

The two ONNX files come from the official MIT-licensed [LeWorldModel PushT checkpoint](https://huggingface.co/quentinll/lewm-pusht/tree/22b330c). The downloaded state dict contains 18,034,478 parameters in the instantiated model. The source weights' SHA-256 is `48938400ae3464c9680731287f583a9cb516f55a8ec64ea13a91be47fb15b607`. See [LICENSE](LICENSE).

The site loads the encoder, action-conditioned predictor and WASM runtime on the first run. The browser generates new candidate pushes as the board changes. It encodes a local view of the current board and the next desired pose, then combines its predicted distance to the desired embedding with a simulated progress score. The simulator advances the selected action sequence and the worker plans again. Presentation geometry, action scaling and scoring are specific to this demonstration.

To reproduce the ONNX files, run `scripts/export-checkpoint.py` with the weights and configuration from the checkpoint repository and the authors' [reference implementation](https://github.com/lucas-maes/le-wm). The separate `scripts/make-trials.py` script regenerates the fixed trial fixtures used to validate the export. The live editor generates new trials and can continue with the physics planner if browser inference is unavailable.
