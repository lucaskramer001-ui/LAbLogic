# Lessons learned (mistakes already made - don't repeat them)

## Layout and text
- **Labels out of frame / overlapping** was the user's main complaint on the first long-form render. Causes:
  pills placed near edges, pop-in overshoot (~1.12×) pushing them out, camera zoom/pan moving them, and two pills
  sharing a spot at different moments that overlap during transitions. Fix: run the layout check (production.md §5)
  and keep ≥ 60 px margin after overshoot. Labels tied to moving objects (Earth on its orbit) should sit at fixed
  screen positions instead.
- **Pill width from character count is wrong** - text spilled out of pills. Use `textWidth()` (real Montserrat
  advance widths from `fontWidths.json`) + 1.4 × font size padding.
- **Montserrat lacks `≈` and `→`** - they rendered in a fallback font. Write words instead.
- Labels inside a zoomed `Stage` get zoomed too; put fixed labels in a screen-space layer outside the Stage.
- During camera pans, shrink labels away before the pan starts and pop new ones after it ends.
- Labels must not sit on the Sun, planets or the scientist - tag objects `data-obj` so the check sees them.
- Captions (Shorts): word gap 58 px, auto-fit to 1000 px width; group ≤ 3 words and ≤ 13 characters.

## Timing
- `at(word, nth)` occurrence counting is error-prone (e.g. "the" #7 vs #9). Prefer `ph('phrase', after)`.
- Phrase lookups must match apostrophes: "keeps the train's", "and here's".
- Validate every phrase before rendering (a missing phrase throws at bundle time) - quick Python check over
  `words.json` lists any phrase that isn't found.

## Voice / audio
- ElevenLabs TTS max **5,000 characters per take**; the over-long take failed after the cost was shown.
- Tim Riley at natural pace ran 83.6 s for 228 words - trim pauses and use `atempo=1.1` for Shorts.
- Normalise final audio to −14 LUFS (raw mixes landed at −20 to −24 LUFS).

## Rendering
- A render started with `&` inside a normal Bash call was killed when the call returned; the old file was then
  "finished" by mistake. Use `run_in_background: true`, and check the output file's timestamp and frame count.
- `pgrep -f "remotion render"` matched its own waiting loop; wait on a log marker or the background task instead.
- Remotion GIF probe with `everyNthFrame 1` failed for 20k frames; use 2-3.
- 4 CPU cores: 1080p ≈ 30 fps of render speed for flat SVG scenes, 4K Short ≈ 7 fps.

## Pictures
- The brand cover's scientist holds a bomb (hurricane episode) - never use that crop as a pose; generate the hero.
- Shading/positions: when an animal must grip something, check its anatomy in the cut-out (claws were 140 px
  right of the beak tip) and adjust (tilt) instead of leaving feet floating.
- Rope/hand anchors: `prep.py` stores the rightmost opaque point; use `handAt()` so ropes start in the hand.

## Publishing
- The first YouTube test upload went out without a thumbnail: YouTube does not use frame 0 on its own. `post.py`
  sets `episodes/<slug>/cover.jpg` (or the plan's thumbnail) for every upload; frame 0 is only a fallback for old
  Shorts (the API accepted a 1080x1920 cover for the Short). Since 2026-11-18 covers are separate Stills, not frame 0. Long-form needs a designed thumbnail in the plan.

## Environment
- Higgsfield needs `upload.higgsfield.ai` and `*.cloudfront.net` allowed (environment → Edit → Network access).
  Network changes may only apply to new sessions.
- YouTube (www.youtube.com, i.ytimg.com), nature.com, whoi.edu, ncbi, astronomy.com were blocked; research via
  web search snippets and say so.
- Huggingface is blocked (no faster-whisper models) - use ElevenLabs Scribe for word timings.

## Communication
- The user writes in English and sometimes German; answer in the language of the message.
- They prefer concrete deliverables sent as files, honest notes on what wasn't verified, and options with a
  recommendation (thumbnail variants, title options).

## Facts about people
- Check every person's role before the voice-over: "a test pilot" was wrong for John Paul Stapp (a flight surgeon).
- Fixing one sentence after the voice is made: regenerate that sentence plus the one before it, transcribe it,
  splice it into take1 at word boundaries, match loudness, then rerun voice.py (see video/public/blackbox/vo).

## Long-form story video (Voyager, 2026-11-25)
- `ph()` takes the FIRST match: a short cue like "today" matched "call Voyager 1 today" in the hook (scene showed 2 s
  early). Use 2-3 word cues and run the order check (all cue times must increase) before rendering stills.
- Labels inside a `data-obj` group (photo cards, gauges, switches, character tags) are reported as "ON <obj>" by the
  layout check - keep `data-obj` only on the drawing itself and put tags/labels outside it.
- Slam-in titles (scale 1.3 -> 1) overshoot into the corner HUDs for a frame; use 1.12 and keep titles at y >= 200
  when a HUD sits in the top corners.
- Thumbnail numbers must sit on the thing they describe ("69 KB" on a phone read as the phone's memory).

## Fixes the user asked for (Nov-Dec 2026) - check these on every video
- Planets "teleported" into line (angle target re-wrapped per frame) → Hermite ease (production.md).
- "1 PHONE PHOTO" label hidden under its red bar → labels right-aligned before the bar.
- Rocket face over the round window → face inside the rocket's transform, under the window.
- Elephant tail mirrored, legs unattached, tusks missing, smiling mouth; mammoth tail floating → rig test still.
- Trees floating above the ground; code zebras ugly → ground check; animals from Higgsfield.
- Same "shocked" cover pose every time → rotate poses.
- Photo labels outside the card collided with captions → labels inside the photo.
- Cover clipped at the right edge; cover repeating the title's word → check the JPEG and title.py.
- Misleading thumbnail number placement ("69 KB" on a phone).

## Process lessons
- Fresh containers: `npm install` in video/ and `pip install opencv-python-headless` before anything else.
- Transcribing music on the ElevenLabsMsic connector costs ~1,000 credits per track - never do it.
- A 9-min music WAV is 100 MB: store MP3 for git.
- GitHub 503 for ~20 min happened: schedule a retry instead of looping.
- Long renders: `run_in_background`, then wait on the task notification; never `sleep` loops in the foreground.
- Scripted edits to a scene file (python `str.replace` / slicing by `index()`): a phrase that also occurs in an EARLIER
  scene made a "move this block" edit duplicate half the file (Pisa). Search from the scene's own start
  (`s.index(x, scene_start)`) and assert the count, or use the Edit tool for moves.
- Keep the hedge on screen as well as in the description: "45 CM" needed its "ABOUT" pill - check before the render
  starts, not after (cost one restarted render).
- Wikimedia Commons can refuse every request for a whole session (429 on the API, FilePath blocked): don't wait on it,
  ship cartoon-only and say so.
