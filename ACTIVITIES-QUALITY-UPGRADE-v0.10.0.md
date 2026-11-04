# Family Hub Activities Quality Upgrade — v0.10.0

## Scope
This update upgrades the existing Activities page and keeps the current Supabase activity/submission flow. It does not deploy to Vercel or change the live app.

## Six interactive learning adventures
- **Word Detectives:** tap or drag across letters to find CAT, DOG, SUN, and HEN; spoken prompts and completion feedback.
- **Sound & Rhyme:** picture-based beginning-sound and rhyming rounds, with read-aloud prompts, tap choices, and optional speech answers.
- **Color & Count:** tap-to-color flowers, count picture groups, hear each question, and answer by tapping or speaking.
- **Math Playground:** manipulable counters for addition and subtraction, with spoken questions and number choices or speech answers.
- **Pattern Party:** visual pattern completion, optional speech answers, and a shape-pattern maker.
- **Creative Challenge:** touch-friendly maze path and free-drawing canvas.

## Accessibility and parent review
- Spoken instructions can be replayed.
- Speech recognition is optional and browser-dependent; tap choices remain available as a fallback.
- No child-facing text entry is required.
- Submissions include the adventure result, selected support level (by myself / with help), and skill focus for parent review.
- The existing printable workbook link remains available.

## Validation status
- JSX/ES module syntax was checked with the installed TypeScript transpiler.
- A full Vite production build could not be run in this environment because dependencies were not available and npm installation timed out.
- Do not deploy until dependencies install and the production build plus browser interaction checks pass.
