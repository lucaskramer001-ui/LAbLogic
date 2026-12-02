# Helper scripts (copies of the working originals in video/)

| Script | Use | Edit before reuse |
|---|---|---|
| voice.py | join voice takes, cap pauses, optional tempo, remap word times → vo.wav + words.json | `VO` folder path; number of parts |
| prep.py | trim/scale cut-outs, measure head/feet/hand → src/iceberg/sprites.ts | pass ALL poses every run |
| sfx.py | trim + normalise sound effects, build loops | `OUT` folder, which files loop |
| stills.mjs | contact sheet of stills: `COMP=<id> REBUNDLE=1 node scripts/stills.mjs out/qa/x.png t1 t2 …` | - |
| layout-qa.mjs | low-res sampled render with the LayoutProbe → label boxes per frame | composition needs LayoutProbe |
| layout_report.py | report cut-off / overlapping / overflowing labels: `python3 layout_report.py layout.jsonl W H` | - |

Run the .mjs scripts from `video/` (they import @remotion/*). Python needs opencv-python-headless, numpy, pillow.
| voice_short.py | Short, single take: cap pauses 0.26 s + tempo → vo.wav + words.json: `python3 voice_short.py 1.13` | replace `<slug>` in the VO path |
| prep_add_pose.py | add ONE scientist pose (merge-safe): `python3 prep_add_pose.py <pose> <raw.png>` | add the name to `Pose` in Sci.tsx |
| srt.py | SRT from words.json: `python3 srt.py words.json <VO_OFFSET> out.srt` | - |
| stills.mjs | (copy of video/scripts/stills.mjs) | - |

layout-qa.mjs accepts `FROM=<frame> TO=<frame>` env vars to check one window only.
