# Human avatar prototype — v0.9

File-integration and packaging release only. No redesign, no Supabase changes, no deployment.

## What changed
- Added Cely's rigged human GLB at `public/avatars/cely-character.glb` (copied byte-for-byte from `character_818454.glb`; SHA-256 `72204d536513bb3a969a424788d6ace0782a69878566af6f077f8b1a66e2a742`).
- `CELY_STARTER_LOOK` in `src/App.jsx` now includes `modelAssetId: "cely-character.glb"`. The filename satisfies the viewer's `^[a-zA-Z0-9_-]+\.glb$` check.
- Existing `HumanAvatar` viewer, avatar customization controls, and animation selector are unchanged.
- Package version bumped to 0.9.0; docs updated.

## Model facts (inspected from the file)
- Size: 7,544,756 bytes (~7.2 MB). glTF 2.0 binary; generator tag: "Ara 3D Gen character generator".
- One skinned mesh (`character_818454`) with 69 joints, 11 materials, 13 embedded textures, morph targets present, ~46k triangles / ~312k vertices.
- Animation clips: `Idle`, `Walk`, `Run`. The v0.8 viewer prefers the idle clip, so `Idle` is selected by default.
- Khronos glTF-Validator: 0 errors, 2 warnings (runtime-generated tangent space on two primitives), 1 info (possibly unused attribute).
- Source/license record: generator tag indicates Ara 3D Gen. Confirm the generator's current license terms for this export before wider distribution.

## How Cely's model gets applied
The model is attached through Cely's starter look. The Family > Cely view loads it once her saved `profiles.settings.family_hub.avatar.modelAssetId` is `cely-character.glb`, which happens when a parent applies "Apply Cely's photo-inspired starter look" in Customize and saves the profile. Nothing in Supabase was changed or written by this packaging step.

## Validation performed
- `npm install` and `npm run build` (Vite 7) completed successfully.
- The GLB is present in `dist/avatars/` and byte-identical to the source file.
- `vite preview` served `/avatars/cely-character.glb` with HTTP 200, `model/gltf-binary`, full size.
- Not performed: in-browser rendering check (no browser available in this environment). Visually confirm the model loads, animates, and is framed correctly on Mac and phone.

## Still incomplete
- Age, face, hair, clothing, and color settings are not yet mapped to runtime GLB morph targets/material slots.
- The model is not yet integrated into the 3D house renderer.
- Build warns that the main JS chunk is ~1.5 MB (existing; unchanged by this release).
- No preview or production deployment.

Deploy only to the separate `family-hub-rebuild` Vercel project after the model is visually confirmed. Do not change the existing `family-hub` production project or its domain.
