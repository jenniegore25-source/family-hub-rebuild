# Human avatar prototype — v0.8

- Upgraded the GLB viewer to detect the animations actually present in a loaded model.
- Added an animation selector; it prefers an idle/standing clip when available and otherwise selects the first exported clip.
- Added a clear model-load error state.
- Added a Cely-specific local generation and installation workflow using Ara 3D Gen as the candidate generator.
- Kept the family reference photo out of public app assets.

## Still incomplete

- Cely's custom rigged human GLB has not yet been generated or installed.
- Age, face, hair, clothing, and color settings are not yet mapped to runtime GLB morph targets/material slots.
- The same model is not yet integrated into the 3D house renderer.
- No Supabase changes, preview deployment, or production deployment.
