# Shorts recipe (YouTube Shorts, Instagram Reels, TikTok) - 1080x1920, 60 fps

Latest working templates: `video/src/pisa/` (35-45 s answer-first format, sliced `Tower` rig that leans and bends),
`video/src/superice/` (cleanest 70 s one, photos), `video/src/spacedc/`, `video/src/y1977/` (photos + voice insert). Each Short = `src/<slug>/{Main.tsx, timing.ts, Captions.tsx, words.json}`,
`public/<slug>/{vo,sprites,photos}`, `images/<slug>/{script.txt, raw/, photos/, scripts/voice.py}`,
`publish/episodes/<slug>/…` and `publish/episodes/<slug>.json`.

## 0. Length and opening - current test (from the 2026-12-02 audit, see growth.md)
- Old standard: 60-73 s, 190-238 words, opening "You could… So why don't we just…?". Result: 13 of 15 Shorts
  stuck at ~1,050-1,550 views regardless of topic.
- **Test for the next Shorts:** 35-45 s (~110-130 words), open on the answer/contradiction as a statement with
  the strongest visual in frame 0 ("Planting a trillion trees won't save us."), "Why don't we just…?" as the
  second line, one reason in depth instead of four, title = the claim with a number. Compare "viewed vs swiped
  away" and "average % viewed" in Studio with trees / Sahara / Titanic before changing anything else.
- Keep the long 60-70 s version only if the user asks for it.

## 1. Topic, facts, hook, script
1. Topic: news search ("viral science news <month year>", "trending … weird science discovery"), pick the one
   that fits "why don't we just…?" with one clear visual mechanism; check `episodes.md` for repeats.
2. Verify with 2-4 searches (primary source, numbers, dates, caveats). Note what is snippet-only.
3. Hooks: write 4-6, score with `hookscore.py`, show the top two; keep it accurate (the 1943 Habakkuk model
   was plain ice, so the hook said "the ice warship", not "a ship made of it").
4. Script in the channel voice (`~/.claude/youtube/voice.md`): hook → setup → reasons with numbers → payoff
   line that calls back. `wc -w`.

## 2. Voice
- `creative_create_flow` → `creative_generate_speech` (Tim Riley `1gZSmkYVRMS8w1i4plmP`, `eleven_v4`,
  `generations_count: 1`) → poll → download `content_url` to `public/<slug>/vo/take1.mp3`.
- `creative_transcribe_audio` with `connect_from: [<tts node>]` (free) → download `words_download_url` to
  `public/<slug>/vo/words_raw.json`.
- `images/<slug>/scripts/voice.py <tempo>` (copy of `images/y1977/scripts/voice.py` with the VO path changed):
  caps pauses at 0.26 s, tempo 1.1 normal / 1.04 if the raw take is short / 1.13-1.15 if long → `vo.wav` +
  `words.json`. Copy `words.json` into `src/<slug>/`.
- Raw → final examples: 84.4 s → 69.0 s (1.13), 90.4 s → 71.1 s (1.15), 75.8 s → 64.0 s (1.04).
  Short format: 137 words → 51.6 s raw → 40.8 s (1.13) → 42.5 s video. The speech tool's status result already
  lists the word times, but still run the free transcription to get the downloadable `words.json`.
- Change one line later without re-recording everything: generate just that sentence, atempo-match, loudness-
  match, splice at a pause, shift later word times (done in y1977: +3.33 s, 40 credits).

## 3. Pictures
- One Higgsfield sheet (2k medium, 1.0 credit, `gpt_image_2_6`, transparent, 3:2) with 4 props in a 2x2 grid,
  "large plain smooth area where a face will be added later - NO face", reference = Earth job
  `99706b77-4b4b-4c38-9eac-a18425ffed44` (style anchor). Split with OpenCV connected components (dilate 15 px),
  save to `public/<slug>/sprites/`, measure the face spot (distance transform on the plain colour, or read it
  off the half-size preview ×2 minus the crop origin).
- Reuse: Earth, Voyager, Jupiter/Saturn, Uranus/Neptune/Io/Titan, DSN dish, server satellite, thermos, server rack,
  radiator satellite, ice carrier, ice cube, concrete block, glacier, zebras, trees, car, bug… (see episodes.md).
- Real photos: `photos.md`. 2-3 per Short works well (card + circle/arrow on the key detail).

## 4. Composition (Main.tsx)
- Constants: 1080x1920, `Stage` (camera punch/zoom), `Layer` (SVG), `slam()` from 1.12 (not 1.3), `punch()`,
  `until()`, backgrounds `Space`/`Frost`/`Warm` (flat sunburst + drifting stars/snow).
- `Prop` = Higgsfield sprite + code `Face` (+ heat waves, drips, sweat); `data-obj` on the sprite group only.
- `Photo` = Polaroid card (overlay children in photo pixels for circles/arrows, label inside top-left, credit).
- **Cues:** `const T = { … ph('two three words') … }` - 2-3 words, never one common word ("today", "why" only if
  the first occurrence is meant). Run the order check (python snippet: all T values must increase) before stills.
- Scenes: one idea per scene, `SCENES` list of [start, component]; scenes start 0.05 s before their cue.
- Frame 0 shows the main characters/hook visual immediately (no empty background, no title card).
- Captions: copy `Captions.tsx`, set `PHRASES` (number words → digits, e.g. ['ten times','10X']) and `KEY`
  words (turn green once said). Captions sit at y≈1480; keep content between y 200 and 1380.
- Scientist: `Sci` with poses; headR 54-64 in Shorts; keep him clear of big text.
- End scene: sunburst + wordmark + tagline pill (copy from superice). `END = VO_END + 1.6`.
- SFX list reusing `public/*/sfx/*.wav` (pop, whoosh, stamp, crack, splash, drip, melt, ding, zap, cash, data,
  steam, fire, boom, horn, groan, deep, sonar, alarm, rocket, clock…). Whoosh on each cut (−24 dB),
  stamps −12/−14, pops −18/−20.
- Register in `src/Root.tsx`: `<Composition id="<Name>" …1080x1920…/>` + `<Still id="<Name>Cover" …/>`.

## 5. QA
```bash
cd video && npx tsc --noEmit -p . | grep <slug>
COMP=<Name> REBUNDLE=1 node scripts/stills.mjs out/qa/<slug>/a.png 0 2 4 … 70     # look at it
node scripts/layout-qa.mjs <Name> 3 out/qa/<slug>/layout.jsonl
python3 scripts/layout_report.py out/qa/<slug>/layout.jsonl 1080 1920            # must print nothing
FROM=<f0> TO=<f1> node scripts/layout-qa.mjs <Name> 2 out/qa/<slug>/p.jsonl       # re-check one window only
```
Typical fixes: titles too wide (size down so slam overshoot stays inside), stacked BigText lines need ≥ 150 px
spacing when rotated, labels on props (move off the sprite bbox), stamps over masts/heads, bars covering their
labels (labels right-aligned left of the bar), duplicate on-screen text of what the caption already shows.
A sprite missing in ONE preview still can be a loading hiccup - re-render that second before changing code.

## 6. Cover (separate JPEG)
- `<Name>Cover` Still: wordmark top (420 px, top 290), 2 headline lines rotated −4° around (540, 640),
  big prop with a face lower right inside a glow circle, `RedCircle` on the key detail, `BigSci` (headR ~92)
  lower left in a pose that matches the headline and differs from the last cover.
- The cover must not repeat the title's words (title "Build With Ice?" → cover "1943 / WARSHIP?!").
- Check the right edge: "SPACE SERVERS?!" and "WARSHIP?!" clipped at 110-150 px - size down until it fits.
- `npx remotion still src/index.ts <Name>Cover out/qa/<slug>/cover.png --browser-executable=/opt/pw-browsers/chromium`
  → `ffmpeg -i cover.png -q:v 2 publish/episodes/<slug>/cover.jpg` → look at it.

## 7. Render
```bash
npx remotion render src/index.ts <Name> out/<slug>/<slug>-raw.mp4 --image-format=png --crf=16 --pixel-format=yuv420p --concurrency=4 --browser-executable=/opt/pw-browsers/chromium
```
Two-pass loudnorm to `out/<slug>/<slug>.mp4` (I=−14, TP=−1.5, LRA=11, `-c:v copy`, AAC 192k), then verify frame
count = duration × 60, LUFS ≈ −14, and pull 4-5 frames from the final file. ~70 s Short ≈ 10-15 min to render.

## 8. Package and deliver
- Title: lint with `youtube-agent/skills/yt-package/title.py --title … --thumb …` (score, mobile cut, number,
  no duplicate with the cover). See growth.md for the claim-style test.
- `publish/episodes/<slug>/`: `youtube-description.md` (setup line with search words, mechanism with numbers and
  caveats, "Sources you can check:", photo credits, sign-off, hashtags incl. #shorts), `pinned-comment.md`
  (question + bonus fact), `caption-instagram.md`, `caption.md` (TikTok), `poll.md` (2 answers), `cover.jpg`;
  `publish/episodes/<slug>.json` with title, files and 10-15 tags; copy the MP4 to `publish/outbox/<slug>.mp4`.
- Send the MP4 + cover, then paste title / description / tags / Instagram caption / TikTok caption in plain text.
- Log in `episodes.md` (hook + score, words, raw → final seconds, IDs, facts, costs), commit, push.
