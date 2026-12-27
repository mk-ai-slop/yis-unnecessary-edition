# Year in Sport • Unnecessary Edition

Routes are /YEAR/SLUG/ and /YEAR/SLUG/#heartbeats relative to the Pages root. The old root forwards to the original athlete. Each folder has its own data.js and a generated shell. Shared code in assets/ selects cards by metric and keeps the same URLs, graphics, calculator and PNG layout regardless of missing cards.

## Add or refresh one athlete

Get approval to publish the name and totals. Run locally with Python 3.10+ on private inputs stored **outside the checkout**. Never commit raw activity data, identifiers or tokens. Only stage the two generated files for the chosen athlete. This site and its repository are public.

1. Collect every page of Garmin MCP list_workouts for one member from Jan 1 through the snapshot date, combining workouts into one JSON array. Check for duplicates and verify the member on each response.
2. For runs and rides, collect workout_summary for the same member. Save a JSON object mapping each activity ID to its summary object (sessions, samples, records). Retry failed reads before publishing. For a heart-rate-only recap supply an empty object.
3. Garmin MCP now returns calories on workout rows when recorded. The builder reads them directly. FIT sessions and laps expose total_calories when present. Avoid summing laps and sessions together. To override readings or fill gaps, optionally supply a JSON object mapping activity IDs to recorded kcal with --calories and label it with --calorie-source. Omit unavailable readings. Do not mix athletes.
4. Example from the repository root

    python3 tools/build.py --through 2026-12-31 --slug alex --name Alex --initials A --activities ../private/workouts.json --summaries ../private/fit.json

Preview with python3 -m http.server 8000 from the checkout. Check the printed coverage and test /2026/alex/ and a share link. Push only reviewed public files. Reuse the slug and year to refresh. Use a new year for a new edition. Rebuild shells if tools/template.html changes.

Heartbeats use average HR and timer duration. Running estimates use sample coverage for cadence and contact time or vertical movement. Bike work and revolutions require their own positive cycling streams. Missing metrics omit the card. The blood volume, energy price and cone equivalents are illustrative assumptions.

Use --hide turns kwh to exclude pedal revolutions and bike power even if some files contain readings. Exclusions persist on refresh of that athlete and year. Pass --hide alone to clear them.

## Gear shifts

The #shifts card uses sessions[].shifts in current Garmin MCP workout summaries. Fetch fresh summaries for every ride when migrating from older cached data. Count front and rear events separately and rank tooth combinations by timer-on seconds. Unknown intervals and sessions with gear durations over 101% of timer duration are excluded from the ranking. Keep counts from those sessions. No shift events means no card. The optional profile shiftCopy is specific to the athlete and persists on refresh.

## Flow and share images

The full path ends in #summary. The poster uses every supported card in the current order, including any changes made with the calculators in the open session. Shared URLs use the default assumptions. The last available comparison leads to a poster with a 1080 × 1920 PNG export. New comparisons need a poster label and a value in the card definition.

Supply --crank-mm only for an athlete with a known crank length. The generator retains that edition's length on refresh. Without one, the revolutions slide skips the circular-distance estimate. Update asset version strings in tools/template.html and propagate the template to existing shells after changes.
