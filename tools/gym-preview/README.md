# Gym preview designs

Source for the 5 site designs used by the instant gym preview at `/build`.

- `t_dojo.js`, `t_foundry.js`, `t_stillwater.js`, `t_pulse.js`, `t_eastside.js`: each exports `(data, theme) => html`.
- `normalize.js`: turns the visitor's form + Claude's copy into the data every design reads. Facts only come from the form.
- `build.js`: picks the design, drops coach and pricing sections with no data, and fits the hero headline to 2 lines.
- `lib.js`: shared bits (fonts, icons, floating phone nav, map tile, FAQ).

After any change here run `node tools/gym-preview/bundle.js`, which rewrites `public/build/gp.js` (the browser copy).

`samples.js` holds 20 fictional gyms with hand-written copy; `render-samples.js` renders them with Playwright and
flags copy-rule breaks, overflow, and long headlines (setup notes at the top of the file).
The copy rules the live function enforces are in `supabase/functions/gym-preview/prompt.ts`; `prompt.js` here is the
older Node copy used only by the sample checker.
