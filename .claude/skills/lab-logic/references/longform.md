# Long-form recipe (YouTube, 1920x1080, 60 fps)

Two shapes exist:
- **Explainer (5-7 min, ~900-1,100 words):** one "why don't we just…?" question taken apart (trash into the Sun,
  icebergs, print money, black box). Template `video/src/iceberglong/` + `kit.tsx`, pro layer `video/src/pro/kit.tsx`.
- **Story (≈9 min, ~1,350 words):** a whole history told through the question (Voyager: "Why Don't We Just Turn
  Voyager 1 Off?"). Template `video/src/voyagerlong/Main.tsx` + `Thumbs.tsx`. User-approved: 9 min, real people in
  archival photos, music bed.

Reality check (growth.md): long-forms get 1-44 views. Only make one when the user asks, and cross-promote it from
Shorts (Related video + pinned comment) - YouTube does not find them on its own yet.

## 1. Plan first (the user wants to see the plan before credits are spent)
Write `publish/episodes/<slug>/plan.md` and send it: idea in one sentence, hook (5-10 options scored, top two),
retention devices, chapter table (time, chapter, content, on-screen), packaging (3 title/thumbnail pairs scored
with `title.py`), production plan with credit estimate, fact sheet with source links, open decisions for the user
(length, people photos, music). Wait for the answers.

## 2. Script
- Story shape (Voyager): cold-open hook with a running gag → "So why don't we just…?" → chapters in time order,
  each ending with a re-hook line ("That was the first time … It wasn't the last.") → the answer to the title
  question → a callback last line.
- Explainer shape: see scripts.md (problem → obvious fix → mechanism with analogy → real-world proof → strange
  consequence → math at scale → risks → history → real fix → callback).
- ~150 wpm planning: 1,373 words → 8:42 of voice (pauses capped 0.5 s, no tempo change).
- Split into takes < 5,000 characters at a chapter break (Voyager: 3,952 + 4,024 chars).

## 3. Voice and music
- Two TTS takes on one flow, Scribe each (free), then `voice.py 0.5 1.0` (two-part join, pause cap 0.5 s,
  0.7 s gap between takes) → `public/<slug>/vo/vo.wav`, `words.json`. `VO_OFFSET` 0.4.
- Music (ElevenLabsMsic connector, `node_type: music`, `eleven_music_v2_5`, 1 generation, ~900 credits):
  bed A curious/ambient 3:00 (looped with `acrossfade=d=4`), bed B wistful 3:30 for the emotional last third.
  Mix in ffmpeg to ~−33 LUFS under the voice (A −19 dB, B −17 dB after measuring), start B at the emotional
  chapter, fade out. Keep `music.mp3` (a 9-min WAV is 100 MB - too big for git).
- Prompts must say "Instrumental, no vocals"; never check for vocals with Scribe on the music connector.

## 4. Pictures
- Real photos carry a story video (Voyager used 20: spacecraft, launches, planets, Pale Blue Dot, DSN dish,
  Flandro, Sagan, the 1972 team). See photos.md.
- Higgsfield: one 2k-medium sheet of new worlds/props with blank face areas + one new scientist pose if needed
  (Voyager: 2.5 credits total). Reused sprites from the Shorts (Voyager, Earth, Jupiter, Saturn).

## 5. Retention devices (built for Voyager, reuse them)
- **Running gag with a payoff:** the scientist sends "HELLO?" at 0:00, a corner chip counts down "REPLY IN
  23:59:59" through the whole video and the reply lands in the last seconds.
- **Lives HUD:** 5 hearts top-right; each near-death cracks a heart with "CLOSE CALL #n", the repair patches it.
- **Chapter cards** sliding in bottom-left with number, title and year; the same list becomes the YouTube chapters
  (`CHAPTERS` array → times).
- A pattern change every 20-40 s: photo card → diagram → character → stamp → counter.
- Re-hook line at the end of every chapter; the title question answered explicitly near the end.

## 6. Animation notes
- `Stage`/`Layer` 1920x1080 from `iceberglong/kit.tsx`; `Pill` there is 1.18x for phone readability.
- Smooth motion into a target (planets lining up): never `lerp` toward a target that is re-wrapped every frame
  (`Math.round` on the angle teleported the planets). Use a Hermite ease from the current angle with the start
  velocity = the orbit speed and the target chosen ahead of the start (see `AlignScene` in voyagerlong).
- Faces on rotated props go inside the same transform group as the prop (the rocket face sat on the window).
- Labels of bars sit right-aligned left of the bar (left-aligned text ran under the red bar).
- Name tags under characters: offset = sprite half-height + 44 px, outside the `data-obj` group.
- Finding a detail in a real photo (Earth in the Pale Blue Dot): brightest local speck via OpenCV
  (`lum - blur(lum, 31)`), then drive zoom and the red circle from that point.

## 7. QA and render
- Contact sheets of ~20 times per 2.5 min; layout check every 6th frame (`layout-qa.mjs <Id> 6`), re-check
  only changed windows with `FROM/TO`. HUD and chapter cards are checked too (no `data-skip` except while moving).
- Render ≈ 55-60 min for 9 min at 1080p on 4 cores: run with `run_in_background`, then loudnorm, verify
  31,629 frames-style counts, pull frames at the fixed spots.
- Fix requests after delivery (user found 3 issues in the Voyager video): fix, re-check those seconds with
  stills, re-render the whole video in the background, verify, re-send.

## 8. Package
- Title in the channel format with a number if possible (title.py 100: "Why Don't We Just Turn Voyager 1 Off?"),
  plus an A/B title for Test & Compare.
- 3 thumbnails (1280x720 Stills in `Thumbs.tsx`): A character + big claim ("STILL ALIVE?!"), B real photo +
  number badge on the thing it describes ("1977 TECH" + "69 KB MEMORY" on the Voyager photo), C the running gag
  ("1 DAY DELAY" + timer). Max 3 words, no word from the title.
- Description: setup with search words, chapters (0:00 first), 15+ sources, every photo credit, sign-off,
  3 hashtags. 15 tags (< 500 chars). Pinned comment with a question + bonus fact. SRT from words.json
  (`scripts/srt.py words.json 0.4 subtitles.srt`).
- Plan JSON `publish/episodes/<slug>.json` with captions_file; deliver video + thumbnails + plain-text package.
