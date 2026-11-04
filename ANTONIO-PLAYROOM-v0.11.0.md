# Antonio Playroom — v0.11.0

Adds a separate, repeatable toddler play experience alongside Cely's workbook-based classroom.

## Activities
- Monster Truck Rally
- Pop the Balloons
- Bouncy Ball Party
- Clap Along
- Dinosaur Sounds
- Color & Count

## Behavior
- Audio prompts use the browser's speech synthesis, with a replay control.
- Large touch targets support phone and tablet use.
- No reading, typing, scores, lesson sequence, or one-time completion lock.
- A parent can initialize the six activities once. Each play session can be recorded for parent review.
- Activities remain available for repeat play; session records provide lightweight observations over time.

## Notes
- Antonio's activity records use the existing `activities` and `activity_submissions` tables; no database migration is introduced.
- Audio uses built-in browser speech synthesis, so voice availability depends on the device/browser.
- This package has not been deployed. A production build and browser/device QA are still required before a preview is approved.
