# Real photos mixed with the cartoon style

The user asked for real photos "so people can relate better" (1977 Short) and kept them since. They appear as
Polaroid cards (`Photo` component in `src/y1977`, `src/voyagerlong`, `src/spacedc`, `src/superice`): white frame,
ink outline, hard shadow, slight tilt, slow zoom, yellow label pill INSIDE the picture top-left (labels outside
collided with captions), small grey credit line under the picture, optional overlay children drawn in photo
pixels (red circles, arrows) that zoom with the photo.

## Sources
1. **NASA Image and Video Library** (public domain, best source):
   ```bash
   curl -s "https://images-api.nasa.gov/search?q=<query>&media_type=image" | python3 -c "…print nasa_id, title, date, description…"
   curl -s "https://images-api.nasa.gov/asset/<nasa_id>"     # list files; prefer ~large, else ~medium / ~orig
   ```
   Always rewrite `http://images-assets.nasa.gov` to https. Some "orig" files are tiny (PIA00379 is 140 px) or
   TIF - check sizes and fall back to another ID. Good finds so far: KSC-77PP-229 (Voyager 1 at KSC 1977),
   PIA21744/PIA21746 launches, PIA21741 Golden Record, PIA21122 1972 science team, NHQ201709050018 Gary Flandro,
   ARC-1994-A94-0009-1 Carl Sagan, PIA00235/PIA00014 Jupiter, PIA00379 Io plume, PIA00024 Saturn, PIA18182 Uranus,
   PIA01492 Neptune, PIA00317 Triton, PIA23645 Pale Blue Dot Revisited (Earth at (654, 564) in the 1100x1087
   crop), PIA23682 DSS-43 Canberra, ACD15-0062-004 Pleiades supercomputer, iss066e081311 ISS radiators,
   iss033e009232 ATV re-entry (brighten 1.7x), GSFC_20171208_Archive_e000502 Heimdal Glacier,
   GSFC_20171208_Archive_e001343 C-17 on the McMurdo sea-ice runway.
2. **Wikimedia Commons** (credit CC BY-SA on the card and in the description): heavy rate limiting - send a
   User-Agent, batch `titles=` in one `prop=imageinfo&iiprop=url|extmetadata` call, wait 20-30 s (sometimes
   minutes) between calls, rewrite thumb.wikimedia.org to upload.wikimedia.org. If it keeps answering "too many
   requests", fall back to NASA or name the person in a pill instead (Linda Morabito had no usable free photo).
3. Never use agency/company photos with non-commercial licences (SpaceX CC BY-NC) or unclear rights.

## Prep
- Crop to the subject, resize to ~1000-1100 px wide JPEG q90 into `public/<slug>/photos/<name>.jpg`; keep the
  originals in `images/<slug>/photos/`. Brighten dark space photos (ImageEnhance Brightness 1.6-1.8).
- Locate the detail to circle: by eye from a preview (scale back to the crop), or numerically (brightest local
  speck: `lum - cv2.blur(lum,(31,31))`).
- Contact sheet of all candidates before choosing (PIL thumbnails + labels).

## Credits
- On the card: "NASA, ISS, 2021", "NASA/JPL, VOYAGER 2, 1989", "NASA / JOEL KOWSKY, 2017".
- In the description: a "Photos (…)" block listing each photo with its ID and licence, plus "(Photos cropped and
  framed.)".
- People photos: archival/official only, with the person's name as the label; the scientist stays the only
  cartoon human.
