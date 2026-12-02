# Titles, descriptions, tags, platforms, posting

## Before writing
- Write 3 search queries the video should win; the title and the first two description lines must contain their words.
- Only facts that are in the video and its sources. Source links go in the description.
- End each packaging answer with: **Ship it, or change it?** (the user's preferred close, from the yt-seo skill).

## Title
- Lint every title with `youtube-agent/skills/yt-package/title.py --title "…" --thumb "<cover text>"`
  (mobile cut at 40 chars, needs a number/name, no word shared with the cover).
- Current test (growth.md): Shorts titled as the claim with a number ("1 TRILLION trees won't save us?!" was the
  only breakout); the "Why Don't We Just…?" question stays in the video and in long-form titles.
- Old default: the question in the "Why Don't We Just…?" format, ≤ ~60 characters, title case.
- Examples: "Why Don't We Just Tow an Iceberg for Water?" (Short), "Why Don't We Just Fire Our Trash Into the Sun?" (long).
- The thumbnail text adds the surprise; the title asks the question.

## Description template
```
<Line 1: the question + the scale/setup, with the search words.>
<Line 2: the surprising mechanism in one sentence, with the key numbers.>

<Chapters for long-form: 0:00 first, ≥3 chapters, from the word timings>

Sources you can check:
<Source title>: <URL>
...

Lab Logic: obvious fixes, surprising answers.

#shorts #science #<topic>        (long-form: #science #<topic> #<topic>)
```

## Tags
10-15 tags, < 500 characters: spellings and phrasings people search ("tow an iceberg", "towing icebergs"),
the topic's entities (Parker Solar Probe, Falcon Heavy, Cape Town water crisis), "why don't we just", "Lab Logic",
"science shorts"/"science animation". No unrelated tags.

## Pinned comment (long-form)
A question that invites answers plus one extra fact, e.g. "What 'obvious fix' should we test next? (Bonus: it's
easier to throw something out of the solar system than to hit the Sun.)" The API can post it; pinning is manual.

## Subtitles
Long-form: upload the SRT in YouTube Studio → Subtitles → Upload file → With timing.

## Platform versions
| Platform | File | Notes |
|---|---|---|
| YouTube Shorts | 1080×1920 (rendered 1080p, 60 fps), ≤ 3 min | cover = separate cover.jpg (uploaded by hand), `#shorts`, title ≤ 60 chars |
| TikTok | same, no watermark | captions clear of the right-side buttons and bottom text, short hook caption, 3-5 hashtags |
| Instagram Reels | same | cover image 1080×1920 with grid-safe 3:4 centre, own caption |
| YouTube long-form | 1920×1080 60 fps | thumbnail, chapters, SRT, pinned comment; publish 1-3 days after the Short and link them |

## Posting (built: `publish/`, see publish/README.md)
- `python publish/post.py check | plan <plan.json> | run <plan.json> [--now] | due`. Plans live in
  `publish/episodes/<slug>.json` (+ text files for description/caption); posted items are recorded in
  `publish/state.json` so nothing posts twice.
- YouTube: resumable upload with `publishAt` (scheduled by YouTube), thumbnail, SRT captions, first comment
  (pin by hand). Unaudited API projects upload private only - the audit was to be requested by the user.
- Instagram: connected 2026-11-03 via **Facebook login** (account @lablogic001, linked to the Lab Logic Facebook
  Page; token expires 2027-01-02, renew by then). Reels via the Instagram API (resumable upload, then publish); no API scheduling, so
  `post.py` posts when due. Token lasts 60 days (`auth.py instagram-refresh`).
- TikTok: connected 2026-11-03 (sandbox app "Lab Logic Publisher", account @lablogic001; site + terms + privacy on
  GitHub Pages from `docs/`, URL-prefix verified). Posts are SELF_ONLY until the app passes review/audit, then set
  TIKTOK_AUDITED=1. **User's choice (2026-11-03): no review for now** - every TikTok post goes up private and the user
  switches it to Everyone in the TikTok app (... > Privacy settings). Remind them after each TikTok post. Review needs a
  posting page meeting TikTok's UX rules (account name, privacy picked by user, comment/duet/stitch switches,
  commercial-content switch, Music Usage Confirmation line, preview) - build it only if they ask. Content Posting API Direct Post (FILE_UPLOAD in 5-64 MB chunks); private (SELF_ONLY) until the app passes
  review/audit.
- Credentials only as environment variables (YT_*, IG_*, TIKTOK_*); the user runs `publish/auth.py` on their own
  computer so tokens never appear in chat. Instagram/TikTok files go in `publish/outbox/` (1080x1920, committed,
  < 100 MB) so scheduled sessions can reach them.
- Audience time zone: **US Eastern** (confirmed). Default slots: Shorts Tue/Thu/Sat 12:00 YouTube, 18:00 TikTok,
  19:00 Instagram; long-form Sat/Sun 10:00, 1-3 days after the Short. Adjust from analytics after 3-4 weeks.

## Posting status (2026-11-03, first full run with the seawater Short)
- YouTube: an upload without a time went **public** straight away (the API project is no longer limited to private).
  **User's rule (2026-11-03): every YouTube upload stays private after upload** so YouTube can finish processing;
  with `publish_at_et` YouTube publishes it at that time, otherwise the user publishes it in Studio. `post.py` and
  `youtube.upload()` default to private.
- Instagram: public Reel posted by the API (works end to end).
- TikTok: the unaudited app can't post at all while the Lab Logic TikTok account is public
  (`unaudited_client_can_only_post_to_private_accounts`). Until the app passes review, TikTok is uploaded by hand
  from `publish/outbox/` (or the account is set to private just for the upload).
- 2026-11-04: Meta blocked the "Lab Logic Publisher" app ("API access blocked", OAuthException code 200, on every
  call, token included). The money Reel was posted by hand. Until the user clears the block in the Meta developer
  dashboard, Instagram is manual like TikTok; record manual posts in publish/state.json so nothing posts twice.

### Social captions: be specific and a bit clickbaity (user, 2026-11-10)
- The first lightning caption was "too vague". Lead with the shocking number in caps, a tension line ("So why
  isn't anyone plugging lightning into the grid?"), tease the answer without giving it ("the answer is painfully
  small 😳"). Stay true: no invented claims. Give 2-3 options in `publish/episodes/<slug>/caption-options.md`.

## Delivering a finished video (user rule, 2026-11-30)
Every time a video is sent to the user, put the full package in plain text directly under it in the reply:
the title, the complete YouTube description, the YouTube tags (comma-separated), and the Instagram + TikTok captions (each in its own copyable block).
Don't only point to the files.

## Files per episode (current)
`publish/episodes/<slug>/`: youtube-description.md, pinned-comment.md, caption-instagram.md, caption.md (TikTok),
poll.md (2 answers), cover.jpg (Short) or thumb-a/b/c.jpg + titles.md + subtitles.srt + plan.md (long-form);
`publish/episodes/<slug>.json` (title, file, description_file, comment_file, thumbnail, captions_file, tags);
`publish/outbox/<slug>.mp4` for Instagram/TikTok (< 100 MB).
YouTube refresh token expired → the user uploads by hand; Instagram API blocked by Meta; TikTok manual.
