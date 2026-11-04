# Cely's local 3D model workflow

## Selected generator

**Ara 3D Gen** is the first candidate for this project: https://github.com/olatunde85/3d-gen

Its current project documentation describes a self-hosted character generator with GLB export, human body/face morphs, skin options, hair including cornrows and box braids, clothing, Mixamo-compatible rigging, and a library of animations. The project reports MIT code and CC0 MakeHuman character assets; motion-capture clips retain the CMU database's stated terms. Re-check the current upstream license files before distributing any generated asset.

## Why this route

- Keep the family's photo on the user's computer; do not upload it to a third-party avatar service.
- Generate a reusable human character locally and export a GLB.
- Put only the generated GLB in this app's `public/avatars/` folder.
- The app loads that same GLB in the profile viewer; the 3D house can use the same asset path later.

## Mac setup

The user's Mac is an Apple M2 MacBook Air with 8 GB RAM. Ara's documented setup needs Node 20+ and Git; its one-time asset setup downloads about 420 MB of source character data and builds about 85 MB of browser assets. Start with one character only and close memory-heavy apps. Do not install heavyweight image-to-3D pipelines that require 16–32 GB RAM on this machine.

```bash
git clone https://github.com/olatunde85/3d-gen.git
cd 3d-gen
npm install
npm run setup-assets
npm run dev
```

Open the local app at `http://localhost:5173/app/` (confirm the route shown by the current upstream README if it changes). Build Cely as a child-proportioned human character, using the private photo only as a visual guide. Do not attempt to reproduce logos or identifying text on clothing. Prioritize the high ponytail, warm medium-brown skin, dark eyes, and yellow racing-inspired jacket with dark trim, shorts, and tall boots.

Export a **rigged GLB with animations**. Before adding it to Family Hub, inspect the export and verify that it includes a skeleton and at least idle and walk clips. If the chosen generator cannot create child proportions or the specific ponytail/outfit faithfully, stop and document the gap rather than substituting an adult body or fake hair/clothing.

## Install in Family Hub

1. Copy the approved GLB to `public/avatars/cely-character.glb`.
2. In Cely's parent-editable avatar settings, set `modelAssetId` to `cely-character.glb` and save the profile.
3. Open Family > Cely. The viewer loads the local GLB and lists the animations actually present in that file.
4. Test idle and walk clips, camera controls, mobile layout, and loading on the Mac and iPhone.
5. Only after the profile viewer passes should the same asset be connected to the 3D house renderer.

## Current implementation status

- Family Hub viewer now detects animation clips from the loaded GLB and lets the user select an available clip.
- No generated GLB is included in this package yet. The model-generation and export step must be completed locally.
- The family reference photo is not bundled or uploaded.
- No Supabase schema/data, Vercel project, or production deployment was changed.


## Update — v0.9
- `cely-character.glb` is now installed in `public/avatars/` and referenced by Cely's starter look (`modelAssetId`). The earlier note that no GLB is included no longer applies.
