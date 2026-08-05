# Job-tracker assets

The b-roll in `public/assets/jobs/` was cut out of the supplied 1080 × 1920
screen recording. The captions in that recording are burned in, so each crop was
chosen at a moment where the caption sits clear of the region being taken — the
result is clean footage with nothing of the old edit left in it.

```bash
SRC=source-recording.mov

# the n8n canvas — the band between the two caption positions
ffmpeg -ss 24.9 -t 3.5 -i $SRC -vf "crop=1080:748:0:590" -an workflow.mp4

# the intake form being filled in
ffmpeg -ss 20.5 -t 3.4 -i $SRC -vf "crop=744:1000:167:249" -an form.mp4

# the row landing in the sheet
ffmpeg -ss 29.0 -t 2.0 -i $SRC -vf "crop=1080:442:0:745" -an sheet.mp4

# the day-7 reminder, at a moment when both captions are off the card
ffmpeg -ss 33.0 -i $SRC -vf "crop=940:635:70:655" -frames:v 1 reminder.png

# a held frame of the canvas, for the node close-ups
ffmpeg -ss 1.0 -i workflow.mp4 -frames:v 1 workflow-still.png
```

`workflow.mp4` and `sheet.mp4` are then made to ping-pong, so they loop under a
longer beat without a visible jump:

```bash
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[out]" -map "[out]" -an out.mp4
```

Node positions for the close-ups are measured off `workflow-still.png` and live
in `src/jobs/marks.ts`.
