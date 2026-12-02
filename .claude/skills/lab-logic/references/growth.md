# Channel growth - what the numbers say and what to test

Channel id `UCk-qhhhrSOOLCZotQlr2q2w` (Lab Logic, @lablogic001 on Instagram/TikTok). Public views via RSS:
```bash
curl -s -A "Mozilla/5.0" "https://www.youtube.com/feeds/videos.xml?channel_id=UCk-qhhhrSOOLCZotQlr2q2w" -o feed.xml
# parse entry/title, published, yt:videoId, media:statistics@views; '/shorts/' in the link = Short
```
Retention, "viewed vs swiped away", traffic sources and CTR exist only in YouTube Studio - ask the user for them.

## Audit 2026-12-02 (15 Shorts + 1 long-form, Nov 10-30)
- 13 of 15 Shorts: 1,050-1,550 views whatever the topic (GTA 6 = mosquitoes = Titanic). A flat ceiling across
  topics = the Shorts feed tests each video on a small batch and stops; the bottleneck is the first 1-2 seconds
  and the share of the video watched, not the topic or the cover.
- Breakout: "1 TRILLION trees won't save us?!" 4,955 - the only title NOT in the "Why Don't We Just" template;
  number + contradiction, and the hook led with the consequence. Second: Sahara 2,153 (hook led with "the Amazon
  could lose rain").
- Every Short opened with the same "You could… So why don't we just…?" and ran 62-73 s (~230 words).
- `hookscore.py` rated the best performer's hook WEAK (50): it is a filter for basics (specific, short, a "you"),
  not a predictor of Shorts performance. Don't ship or reject a hook on the score alone.
- Mammoth Short 37 views - an anomaly to check in Studio (restriction, claim, "made for kids").
- Long-forms: 1-44 views each (Voyager 9). The audience doesn't come from Shorts automatically.
- Working: topical topics, the cartoon + real-photo look, daily uploads (Nov 10-25).

## Current plan (until Studio data says otherwise)
1. Next 3 Shorts 35-45 s, answer/contradiction first with the payoff visual in frame 0, "Why don't we just…?"
   as the second line, one reason in depth.
2. Titles as claims with a number ("1 TRILLION trees won't save us?!"); the channel question stays in the video.
3. Compare viewed-vs-swiped-away and average % viewed with trees / Sahara / Titanic.
4. Not yet: more long-forms, more effort on covers (the Shorts feed shows the video, not the cover), random
   topic changes.
5. Keep posting daily-ish at the planned slots; never several at once.

## Packaging rules that held up
- Title ≤ 40 chars where possible (mobile), a number or a name, no word repeated on the cover.
- Thumbnail/cover text adds what the title doesn't say; max 3 words; numbers sit on the thing they describe.
- Captions for Instagram/TikTok: lead with the shocking number in caps, a tension question, tease without the
  answer, 3-5 hashtags; "too vague" was the user's complaint about the first ones.
- Cross-promote long-forms from Shorts (Related video + pinned comment).
