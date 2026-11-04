# Cely — first Family Hub human avatar

Status: character brief and editable starter preset added in v0.7. A rigged GLB (`cely-character.glb`, with Idle/Walk/Run) was installed in v0.9; visual review against this brief is still pending.

## Reference handling

The family-approved photo is used as a private visual reference during development. It is deliberately not copied into `public/`, committed to the repository, or uploaded to an avatar-generation service.

## Visual direction from the approved reference

- Human child character, with age-appropriate child proportions (not an adult body scaled down).
- Warm medium-brown skin tone.
- Dark brown eyes; soft oval face; natural brows and features.
- Dark hair gathered up in a high ponytail.
- First outfit: bright golden-yellow racing jacket with dark trim and colorful graphic accents, white high-neck undershirt, dark shorts, and tall black boots with red/teal racing stripes.
- Keep the outfit family-friendly and recognizable as a racing-inspired look; do not reproduce visible brand marks or logos from the photograph.

## Editable starter preset

The Family profile editor now includes **Apply Cely’s photo-inspired starter look**. It fills in the appearance preferences (age stage, skin tone, eyes, hair, racing outfit, and colors). A parent must still press **Save profile** to persist the settings to Supabase. The preset does not assign a model file or claim that a 3D model has been generated.

## 3D asset acceptance requirements

The final deliverable must be a real, full-body, child-proportioned human GLB with detailed face, hands, feet, hair, and clothing; suitable UV/materials; a usable skeleton; and at least idle, walk, and turn animations. The same GLB must be reusable in the Family profile and 3D house. No geometric stand-in, icon, emoji, or static photo cutout is acceptable.

## Privacy and licensing

Use a local/offline generator where possible. Only add a GLB to `public/avatars/` after checking its source and license. Do not put the original family photo in public assets. Record the model source, license, rig/animation support, and asset size before integration.
