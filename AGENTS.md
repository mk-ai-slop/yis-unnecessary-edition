# Year in Sport • Unnecessary Edition

Read README.md and the target edition's current data.js before editing. These files and the code are the source of truth. No prior conversation is required for site maintenance.

## Project map

- This is a static, mobile-first recap with swipe navigation, animated illustrations, calculation dialogs, direct links and portrait PNG sharing. Preserve the short, playful copy and make estimates and assumptions clear.
- Each YEAR/slug/ directory contains a generated index.html and a single profile in data.js. The root index.html is a compatibility redirect that preserves the hash. Root-level art.js and data.js are legacy files.
- assets/app.js defines cards, navigation, controls and sharing. assets/art.js draws the animations. assets/style.css owns layout. tools/template.html is the shared shell. Propagate template edits to the generated pages. No npm build is required.
- Keep card URL fragments and art kinds stable. Filtered navigation positions can differ between editions. Use kinds[i] for the graphic, palette and calculator, and ids[i] for the URL. A missing metric should remove its slide and navigation button entirely.
- Preserve the established comparisons and units in the shared card definitions. Avoid adding commentary about diet or weight. Keep the explanation of any illustrative assumption in the calculation dialog.

## Future changes

- For presentation changes, work on shared assets without rebuilding profiles.
- For a new or refreshed edition, follow README.md and inspect tools/build.py. The site has no live backend. Private inputs and access permissions are separate from this repository. Keep private inputs outside the checkout.
- The builder replaces the generated profile. Read the existing display settings, hidden list and optional fields before running it. Exclusions persist on an in-place refresh. Carry them over deliberately for a new year. Reapply applicable --flight-note and --calorie-source options, checking that any comparison is still valid. Do not transfer custom text between profiles.
- Compare the generated diff with the previous edition. Investigate unexpected coverage drops or disappearing cards before replacing a published edition. Never label stale values as current.

## Verification

Preview from the repository root. Test the cover, Next, swipe, Replay, calculation controls, share URL and 1080 × 1920 PNG preview. Test a full edition and a shorter one. In particular, check that #heartbeats opens the correct slide even when an earlier slide is excluded.

GitHub Pages serves the root of gh-pages. Updating main alone does not update the public site. Check both branch heads before a release and preserve unrelated changes. Verify the rendered public page and a direct card link after deployment.
