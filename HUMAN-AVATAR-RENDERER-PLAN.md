# Family Hub — Human Avatar Renderer Plan

## Non-negotiable visual requirement

Family Hub avatars are recognizable human characters. Do not use emoji, profile initials, abstract portraits, low-poly primitives, spheres/cylinders/boxes assembled into a person, geometric silhouettes, or decorative art as a substitute for the human model.

The 3D family house and the Family profile screen must display the same saved human character model. There must be one source of truth for each person's appearance.

## Candidate selected for a controlled prototype

**Ara 3D Gen** — https://github.com/olatunde85/3d-gen

Why it is the current lead candidate:
- Self-hosted and designed to export rigged GLB models that load directly in web 3D engines such as Three.js.
- Its project describes a CC0 MakeHuman-based human mesh with age/body/face morphs, photo-based skin textures, clothing, hair, expressions, and animation.
- The generator code is MIT-licensed; the included MakeHuman core character assets are described as CC0. Third-party assets still need separate license review.
- The project documents approximately 13 MB for a first browser visit after deployment and an approximately 420 MB one-time source-asset download to generate its approximately 85 MB runtime asset set. These are candidate-project figures, not a Family Hub performance measurement.

Sources:
- Repository and feature/licence overview: https://github.com/olatunde85/3d-gen
- Web-engine GLB loading: https://github.com/olatunde85/3d-gen/blob/main/docs/engines.md
- Self-hosting and asset/build sizes: https://github.com/olatunde85/3d-gen/blob/main/docs/self-hosting.md
- Character morphs, face, hair and clothing: https://github.com/olatunde85/3d-gen/blob/main/docs/characters.md
- MakeHuman asset licensing: https://www.makehumancommunity.org/about/license.html

This is a candidate for a controlled prototype, not an approved production dependency yet.

## Why not copy the previous avatar renderer

The earlier Cely World source builds the person from primitive Three.js geometry. That is specifically excluded from the rebuild. Preserve the house, room layout, interactions, pets, decor, inventory and world data separately; replace only the old avatar body renderer.

## Saved profile configuration

Keep the saved design in `profiles.settings.family_hub.avatar` so no new database table is needed for appearance preferences. The current editor already stores age stage, skin tone, face/eye details, hair texture/style/length/color, clothing/color, accessories and distinctive details.

The renderer must read this saved configuration and translate it into the model generator's supported parameters. Never silently pretend an unsupported option was applied. If an option is not supported by the selected model pack (for example, a particular loc or twist style), either add a properly licensed compatible asset or mark it as unavailable until one exists.

## Required character coverage before acceptance

- All five family profiles can have independent saved human models.
- Age stages include baby, toddler, little kid, big kid, teen and adult; verify actual age/body morphs, not just labels.
- Broad skin-tone range and facial variation.
- Hair textures and styles: straight, wavy, curly, coily, afro/puffs, braids (box/knotless/cornrows/feed-in), twists, locs, buns and ponytails. Include a visible range of lengths and colors.
- Everyday, school, dress, sportswear, pajamas, formal, overalls and hoodie clothing.
- Accessories and distinctive facial details.
- Family members remain recognizably human and proportionate; no geometric body construction.
- The same model and saved appearance appear in the profile and family house.

## Integration architecture

1. Generate or configure a small set of test human GLB models with the candidate generator. Keep the generator and its large source dataset out of the production bundle.
2. Store optimized, versioned GLB assets in a private or appropriately controlled asset location. Use public read access only for non-sensitive model assets; never put health documents or private family records in this asset bucket.
3. Add a dedicated `HumanAvatar` component that loads a GLB with Three.js `GLTFLoader`, applies supported morph/material changes, and disposes GPU resources on unmount.
4. Use low/medium model detail and lazy loading on phones; load other hair/clothing assets on demand. Do not load all 5 characters' full assets on the initial dashboard.
5. Use the same `HumanAvatar` component and profile configuration in the profile screen and the 3D house.
6. Keep avatar asset identifiers and model version in profile settings; never overwrite existing `world_avatars` or `world_rooms` records during initial integration.

## Prototype acceptance gates

Do not merge the renderer or deploy until all gates pass:

- Visual review confirms actual human anatomy and facial detail at phone and desktop sizes.
- Child age stages look age-appropriate and are not simply adult models with a label.
- Hair coverage specifically includes curly/coily and braided styles; locs/twists are not falsely represented by a different style.
- GLB files load without console errors and animate correctly.
- First-load and repeat-load performance are measured on the target 2023 M2 MacBook Air (8 GB) and a typical iPhone browser.
- Model loading is lazy and GPU memory is released when screens change.
- Licenses are checked for every model, hair, clothing and texture asset.
- Existing family data, Supabase auth/RLS, house data and production deployment remain untouched.

## Known performance and licensing trade-offs

Ara's published self-hosting instructions require Node 20+ and a one-time download of about 420 MB of source assets; the generated runtime asset folder is described as about 85 MB, and the first browser visit as about 13 MB. The generator should therefore be used as an offline/development asset pipeline, not bundled wholesale into Family Hub. The family app should serve only the optimized model files it actually needs.

The base MakeHuman assets are CC0, but any extra/community hair, clothing or textures may carry different licenses. Review each asset individually before shipping.

## Current status

- Profile appearance preferences: implemented and saved in `profiles.settings`.
- Previous primitive-based avatar renderer: intentionally excluded.
- Real human GLB renderer: not yet integrated.
- Ara 3D Gen: selected for prototype evaluation only; no generator code or external model assets have been added to the Family Hub app yet.
- Live Supabase and Vercel production: unchanged.
