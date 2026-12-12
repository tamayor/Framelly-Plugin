# Third-party work in the B-roll effects

- `src/lib/measured.tsx`: the 12 measured eases from motionmaxxing by Tejas Makwana
  (github.com/Tejashmakwana/motionmaxxing, runtime/motion.js), Apache License 2.0. The curve math is copied unchanged.
- `src/effects/LogoCloud.tsx`, `BlurSweep.tsx`, `ScaleJump.tsx`, `RingBurst.tsx`: moves after cinetic by Leonxlnx
  (github.com/Leonxlnx/cinetic), MIT License (`src/logos/CINETIC-LICENSE.txt`).
- `src/logos/*.svg`: the marks cinetic ships. Each file's source and licence (CC0, MIT, public domain or the owner's own
  file) and its trademark owner are in `src/logos/CREDITS.md`. Every mark is its owner's trademark: shown unaltered, only
  to name the product, never as an endorsement.
- `../src/python/beats_librosa.py` uses librosa (github.com/librosa/librosa, ISC), installed in the speech engine's
  Python (`~/.framelly/asr-venv` or `~/.el-subtitle-animator/asr-venv`), not shipped with Framelly.
