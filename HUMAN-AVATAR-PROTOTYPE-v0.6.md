# Human Avatar Prototype — v0.6

## What changed
- Added a dedicated `HumanAvatar` React component backed by Google's `<model-viewer>` GLB viewer.
- The profile detail screen now uses that component.
- The viewer reads the model filename from `profiles.settings.family_hub.avatar.modelAssetId` and loads it from the app's local `/avatars/` directory.
- Added filename validation to prevent arbitrary URL injection.
- Added no fallback avatar art or procedural geometry. When no approved GLB is installed, the UI says so plainly.
- Added a documented asset folder for approved, optimized GLB exports.

## What is not complete yet
- No human GLB asset is included in this package. Ara 3D Gen remains the candidate generator; its source/assets could not be downloaded in this execution environment because external DNS resolution failed.
- Age/skin/face/hair settings are saved but are not yet mapped to Ara morph/material identifiers.
- No 3D-house integration yet; the shared component is ready to be reused there after the actual model and house source are integrated.
- Build/install has not been verified because npm registry access is unavailable in this environment.

## Next gate
Generate one properly licensed full-body human GLB offline, place it in `public/avatars/`, set one test profile's `modelAssetId`, then validate model loading, animation, camera framing, and phone/Mac performance. Do not deploy until that succeeds.

## Safety
No Supabase migration, schema change, production deployment, or production project modification was performed.
