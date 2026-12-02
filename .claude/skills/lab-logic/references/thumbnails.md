# Thumbnails

## Long-form YouTube thumbnail system ("MrBeast style in the Lab Logic look")
Established on the trash-into-the-Sun video and the woodpecker redesign; the user approved this style.
- 1280×720, built as a Remotion `<Still>` in `video/src/thumb/` and rendered with
  `npx remotion still src/index.ts <Id> out/thumbs/<Id>.png --browser-executable=<chromium>`.
- **Left:** the scientist huge and close (head radius ~130-150 px, body running off the bottom), with a yellow
  sticker outline (stacked hard `drop-shadow`s in `#FFD23F` + a thin ink edge). Best poses: shocked, dizzy.
- **Right/centre:** one big main object with a face (smug Sun, scared trash bag, smug woodpecker).
- **Background:** flat sunburst radiating from the action point - Sky Blue on Earth topics, dark space
  (`#1B2A4A` / `#26385F`) for space topics. No gradients.
- **Text:** 2 lines max, Montserrat Black, Lab Yellow headline + Paper second line, thick ink stroke + hard
  shadow, rotated about −4°. Text must not be covered by arrows (an arrow over the "G" once made "400 G" read "400 C").
- **Focus marks:** red circle (ink + Alarm Red ellipse) around the key detail, red brand arrow pointing at it.
- **Physical sense:** things must touch what they stand on (the woodpecker's claws had to grip the trunk: tilt the
  bird ~15° into a downward peck around its beak tip and move the trunk edge to the claws).
- No wordmark on long-form thumbnails (kept off to match the big-channel look) unless the user asks.
- Make 2-3 variants so the user can pick; YouTube Studio "Test & Compare" can A/B them.

### Thumbnail text that works
- Must add something the title doesn't say, be true, and create a contradiction or a shocking number.
- Approved: "31 MILLION ROCKETS" (trash-into-the-Sun; launches needed to lift one year of trash to orbit),
  "400 G / NO HEADACHE?" (woodpecker - figure came from the user's original thumbnail; verify against the video).
- Rejected by the user as weak: "55× HARDER" (harder than what?), "IT MISSES?!" (gives the answer away).
- Avoid untrue clickbait ("IMPOSSIBLE", "IT COMES BACK").

## Every episode gets two thumbnails
1. **9:16 cover (YouTube Shorts, Instagram Reels, TikTok):** a separate JPEG, `publish/episodes/<slug>/cover.jpg`,
   rendered from its own `<Still>`. **Since 2026-11-18 the cover is NOT embedded at the start of the Short** - the
   user uploads the cover by hand on every platform, so the video starts straight with the hook (no 0.3 s hold).
   **Grid-safe layout:** Instagram and TikTok profile grids crop covers to the centre 3:4 (rows 240-1680 of 1920).
   Keep the wordmark, all text, the scientist (feet included) and the object inside that band; text inside 330-1100.
   Iceberg cover layout: wordmark top 300 (500 px wide), title lines at y 530/652/812/964 (sizes 106/106/142/142),
   object waterline 1505, scientist feet 1625 (headR 46). Check with a crop overlay before rendering.
2. **16:9 thumbnail (YouTube long-form):** the MrBeast-style composition below, 1280x720.
   Iceberg options: `IcebergThumbA` "90% HIDDEN" (sea cut open, giant underwater part) and
   `IcebergThumbB` "3 KM ICEBERG?!" (giant berg over a tiny Cape Town).

## Shorts covers - MrBeast style, vertical (since the money Short, 2026-11-04; user asked for it)
The cover is a `<Still>` only (e.g. `<Slug>Cover`), rendered with `npx remotion still ... <Slug>Cover` and saved as
`publish/episodes/<slug>/cover.jpg` (JPEG, quality ~92). Older Shorts (lightning ... plastic) still have it as frame 0. 1080x1920, everything that matters inside the grid-safe rows 240-1680:
- Wordmark small at the top (420 px wide, top 290).
- 2 lines of text rotated -4 deg around (540, 640): Paper line ~124 px at y 560, Lab Yellow payoff ~196 px at y 770.
  The text must add what the title doesn't say (title asks the question; cover shows the shocking number).
- One big object with a face (scared/smug) lower right, a red circle around the key number, a red brand arrow
  from the text to it (not over any letter).
- BigSci (sticker-outlined scientist, shocked, headR ~112) lower left, body may run off below the grid crop.
- Sky Blue sunburst from behind the object.
- Approved first example: money Short "FOR ONE / LOAF?!" + price tag "200,000,000,000" on a scared loaf.
- The older title-style cover (WHY DON'T WE JUST ... in big letters) is used by the iceberg and seawater Shorts.

## Existing files
- `video/out/thumbs/SunThumbC.png` (chosen), `SunThumbA.png`, `SunThumbB.png`, `WoodpeckerThumb.png`,
  `IcebergThumbA.png`, `IcebergThumbB.png`.
- Sources: `video/src/thumb/SunThumbs.tsx` (exports Rays, BigSci, RedCircle, useFonts), `WoodpeckerThumb.tsx`,
  `IcebergThumbs.tsx`.

### Vary the scientist's reaction
The user noticed the same hands-on-cheeks "shocked" face on consecutive thumbnails. Rotate reactions between
episodes (cash = gleeful, nervous = sweaty grimace, hot = red-faced, dizzy, facepalm, thirsty) and note which pose each
thumbnail used in episodes.md. A dedicated new reaction pose (eyes bulging, pointing at the object, hand in hair) is a
good next Higgsfield generation when credits allow (the plan ran out on 2026-11-04).
Money long-form options: A "FOR ONE / LOAF?!" (cash), B "100 TRILLION / DOLLAR NOTE?!" (hot), C "PRICES x2 /
EVERY DAY?!" (nervous, price tags $1 -> $128).

### Push it further (user, 2026-11-10: "more MrBeast type look", first lightning cover was too tame/vague)
- Fill the frame: main character ~1.4x bigger than feels natural (lightning bolt s 1.42, ~900 px tall), scientist
  headR ~135 (not 108), glow circle + impact burst behind the action, high-contrast rays (night: #24324F / #3A5285).
- Headline = a punchy claim with a stake, not a summary: "300 MILLION VOLTS / WASTED?!" beat "A YEAR OF LIGHTNING /
  = 3 HOMES?!". Second line as big as fits (auto-fit 1000 px, up to ~260 px).
- Strongest reaction pose for the hero cover (shocked here; dizzy/cash/hot used on the last covers).
- (Old episodes only) Covers live in `video/src/lightning/Covers.tsx` (A/B/C Stills, A re-used as frame 0). To swap frame 0 after the
  final render: render `--frames=0-<hook frame>` muted at the same resolution as the video, concat with the old video from the next frame,
  copy the audio, check the frame count.

## Vary the scientist's pose on covers (user feedback 2026-11-24)
- "shocked" was used on almost every cover - the user noticed the repetition. Match the pose to the headline:
  question headlines ("WHERE'S MY…?!", "…?!") -> `shrug`; warnings -> `nervous`/`facepalm`; "it works!" -> `thumbs`;
  explaining -> `point`/`present`; only real shock -> `shocked`. Don't reuse the previous episode's cover pose.

## Rules added Nov-Dec 2026
- Cover text must not repeat the title's words (title "…Build With Ice?" → cover "1943 / WARSHIP?!", not "AN ICE
  WARSHIP?!"); check with title.py `--thumb`.
- Big words at 130-150 px clip at the right edge - size down until the last letter has ~40 px margin; look at the
  exported JPEG every time.
- Numbers sit on the object they describe (a "69 KB" badge on a phone read as the phone's memory).
- Pose rotation used so far: shocked (y1977), point / shocked / phone (Voyager thumbs A/B/C), hot (space data
  centers), shrug (super ice). Pick a different one next time and note it in episodes.md.
- Long-form: 3 variants (character claim / real photo + number badge / running gag), 1280x720 Stills in the
  episode's Thumbs.tsx, exported as thumb-a/b/c.jpg.
