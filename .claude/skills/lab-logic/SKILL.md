---
name: lab-logic
description: Everything needed to produce content for the Lab Logic cartoon-science channel - YouTube Shorts, Instagram Reels, TikTok and long-form YouTube videos (5-9 min, including story videos like the Voyager episode). Brand kit, scientist mascot, script and hook rules, the Remotion + Higgsfield + ElevenLabs production pipeline, real NASA/Commons photos mixed with the cartoon look, music, covers and thumbnails, titles, descriptions, tags, captions, polls, posting, channel analytics and growth lessons, costs, and every mistake already fixed. Use this skill whenever the user asks for a new Lab Logic video, Short, long-form, script, topic idea or news topic, voiceover, animation, render, fix to a video, cover, thumbnail, title, description, tags, hashtags, pinned comment, caption, platform version, posting plan or channel analysis, or mentions the scientist mascot, the brand kit, "why don't we just...?" topics, or any earlier episode - even if they don't say "Lab Logic".
---

# Lab Logic production skill

Lab Logic is a cartoon science channel. Every video asks **"Why don't we just…?"** about an obvious-sounding
fix and the scientist mascot finds out why it doesn't work. Tagline: **OBVIOUS FIXES. SURPRISING ANSWERS.**

This skill is the channel's memory. It holds the brand, every ID, the working pipeline for Shorts and
long-form, the user's standing rules and the mistakes already made. Read the reference for the step you are
on; never guess brand values, tool settings or the user's preferences from memory.

## Where things are

| What | Where |
|---|---|
| **Short: step-by-step recipe** (template, timings, captions, cover, render, package) | `references/shorts.md` |
| **Long-form: step-by-step recipe** (story format, retention devices, music, chapters, 3 thumbnails) | `references/longform.md` |
| Channel growth: analytics, audit findings, what moves views, what to test next | `references/growth.md` - read before choosing a topic or a title |
| Real photos (NASA, Wikimedia Commons): finding, cropping, credits, Polaroid card | `references/photos.md` |
| Brand kit (colours, fonts, mascot, captions, covers, bios) | `references/brand.md`, PDF in `assets/brand/` |
| Topics, script and hook rules, fact-checking | `references/scripts.md` |
| Voice, pictures, animation, sound, music, QA, render (shared by both formats) | `references/production.md` |
| Higgsfield prompts, reference IDs, pose list, cheap tiers, rigs | `references/higgsfield.md` |
| Covers (9:16) and long-form thumbnails (16:9) | `references/thumbnails.md` |
| Titles, descriptions, tags, captions, polls, SRT, posting, delivery format | `references/packaging.md` |
| Mistakes already made and their fixes | `references/lessons.md` - read before rendering |
| Every episode made, its IDs, hooks, costs; channel snapshots | `references/episodes.md` |
| Automation plan | `references/automation.md` |
| Remotion project (code, sprites, sounds, photos, fonts) | `video/` in this repo |
| Helper scripts (voice, sprites, poses, sfx, stills, layout QA, SRT) | `scripts/` (originals live in `video/`) |

## The user's standing rules (decided in past sessions - follow every time)

**Content**
- Real facts only, from primary or reputable sources; say plainly what came from search snippets or could not be
  verified; keep hedges ("about", "one estimate", "modeled, not measured"). Press framing ("rivals concrete") gets
  its caveat in the description.
- The scientist is the only cartoon human. Real people may appear in archival photos (decided for the Voyager
  long-form: Flandro, Sagan, the 1972 team) with credits. No game or brand IP beyond names used factually.
- Mix the cartoon style with real photos (NASA public domain, Commons with CC credit) - the user asked for it.
- Animals and main characters come from Higgsfield (code-drawn animals looked awful); animate them in code.
- Topical hooks work (GTA 6, Voyager light-day, FCC satellites, super ice): search the news first when asked
  for a "viral" or "hot" topic.

**Production**
- Render everything at **1080p** (no `--scale=2`), 60 fps, −14 LUFS.
- **Covers are separate JPEGs** (`publish/episodes/<slug>/cover.jpg`), never embedded in the Short; the hook
  starts at frame 0 and frame 0 is never an empty background.
- **Cheap characters:** Higgsfield drafts at 1k medium (0.5) or 2k medium (1.0); 2k high (2.75) only to fix a
  flawed draft; never 4k (4.25) unless asked. One sprite sheet with 3-4 props per episode, split with OpenCV.
  No paid video generation - animate in code.
- Check every rig joint and species detail on a test still (tails curve away, legs behind the body, tusks).
- Vary the scientist's cover pose and match it to the headline; never repeat the previous cover's pose.
- Long-form: about 9 min for story videos is fine; music beds allowed (ElevenLabs music).

**Delivery and safety**
- Under every delivered video, paste in plain text: the **title, full YouTube description, YouTube tags
  (comma-separated), Instagram caption and TikTok caption**, each in its own copyable block.
- Send files with the file-sending tool as soon as they exist (contact sheets for checks, final MP4 + cover).
- Commit and push to the working branch after every finished step (trailers per the session's instructions;
  no model names in commits). Rendered MP4s stay git-ignored; files over 100 MB never go into git
  (convert music beds to MP3). Shorts for Instagram/TikTok go to `publish/outbox/<slug>.mp4`.
- Never paste secrets; credentials only as environment variables; the user runs `publish/auth.py` locally.
  Uploads stay private; nothing gets posted publicly without the user's go-ahead.
- Answer in the user's language (English or German).

## Workflow at a glance

1. **Topic** (`growth.md`, `scripts.md`): news search for topical/viral topics, or a fresh "why don't we just…?"
   not in `episodes.md`. Verify the central facts, keep the sources.
2. **Hook + script** (`scripts.md`): several hooks scored with `hookscore.py` (a rough filter - see growth.md),
   script in the channel voice, `wc -w`. Shorts: see the length test in `shorts.md`. Long-form: `longform.md`.
3. **Voice** (`production.md`): ElevenLabs Tim Riley `1gZSmkYVRMS8w1i4plmP`, `eleven_v4`, 1 take (≤ 5,000
   chars), Scribe word timings on the same flow (free), `voice.py` to tighten.
4. **Pictures**: reuse poses/sprites; one cheap Higgsfield sheet (`higgsfield.md`); real photos (`photos.md`).
5. **Animation** in Remotion: copy the latest template (`video/src/superice/` for Shorts,
   `video/src/voyagerlong/` for long-form), cue every beat with 2-3-word `ph()` phrases, run the cue-order check.
6. **QA**: contact sheets + layout check until it prints nothing; look at the stills yourself.
7. **Render** 1080p60, two-pass loudnorm −14 LUFS, verify frames/duration/LUFS, pull frames from the final file.
8. **Package** (`packaging.md`, `thumbnails.md`): title (lint with `title.py`), description with sources and
   photo credits, tags, pinned comment, captions, 2-answer poll; cover JPEG (Short) or 3 thumbnails (long-form).
9. **Deliver** (file + plain-text package), **log** the episode in `episodes.md` (IDs, hook, costs, lessons),
   **commit and push**.

## Costs to report at the end of every episode
ElevenLabs credits (voice ≈ 1 credit per character; Scribe on the voice connector's TTS node = 0; music
≈ 900 per 3-min track; never Scribe on the music connector - it cost ~1,000 per track), Higgsfield credits
(0.5 / 1.0 / 2.75 / 4.25 per image by tier), photos and reused SFX free.

## Environment notes
- Fresh containers lose `video/node_modules` and Python packages: run `cd video && npm install` and
  `pip install opencv-python-headless` first (Chromium is preinstalled under `/opt/pw-browsers/`).
- Allowed hosts that matter: `upload.higgsfield.ai`, `*.cloudfront.net` (Higgsfield), `images-api.nasa.gov`,
  `images-assets.nasa.gov` (use https), `commons.wikimedia.org`, `upload.wikimedia.org` (rate-limited - see
  photos.md). The channel RSS feed (`youtube.com/feeds/videos.xml?channel_id=UCk-qhhhrSOOLCZotQlr2q2w`) works
  for public view counts; YouTube Studio analytics only via the user.
- GitHub can return 503 for a while: retry with backoff, schedule a retry, never force-push.
