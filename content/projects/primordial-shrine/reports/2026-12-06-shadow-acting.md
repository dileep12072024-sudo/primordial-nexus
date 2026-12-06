# Public shadow acting study

December 6, 2026 · Phase 02 visual review

The public opening now serves a silent 7.5-second film from the Shrine repository. The shadow figure brings his fingertips and thumbs together, holds the sign, releases it, lowers his arms, turns toward screen left and raises his chin. The hair follows the skull with a short delay. Playback runs once. Visitors can pause, replay or take over with scroll. Reduced motion opens on a static profile.

[Open the existing preview](https://dileep12072024-sudo.github.io/primordial-shrine/) · [Watch the film directly](https://dileep12072024-sudo.github.io/primordial-shrine/film/shadow-opening.mp4) · [Inspect the fixed-camera pose sheet](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/2026-12-06-acting.jpg)

## Drawing and editorial review

The shot uses original vector contours and an authored exposure sheet with computed in-betweens. The renderer draws 180 frames at 24 fps. Separate finger, wrist, elbow, chest, head and hair channels control the acting. The foreground and torso use different perspective depths. This is a two-dimensional cel prototype. Uniformity in the shirt and symmetry of the hand sign remain visible stylistic choices for review.

The locked-camera pass exposed an awkward wrist reversal during release. Revising the wrist angles lets the fingers follow the descending forearms. Separating the finger contours made the gathering sign readable. The mobile proof also revealed a displaced composition. Centering the frame and testing its bounds corrected the crop.

The supplied private reel was inspected locally. Its opening presents a hand interacting with an object, then shifts the viewer's attention into a new scene. The official Crunchyroll clip page was located, but playback of that clip was unverified. The public files contain original line work, with no private reel, portrait, generated portrait plate or third-party footage.

## Implementation

The drawing source and exposure sheet are in art/. The offline frame renderer and browser checks are in tools/. The Pages bundle serves the encoded film and two posters from public/film/. The public entry, player and styling are in index.html and src/. Sharp 0.35.5 rasterized the drawings and FFmpeg encoded the master. Neither tool is a visitor dependency.

[Implementation and changed files](https://github.com/dileep12072024-sudo/primordial-shrine/commit/6b2b7057c41258aa7c8f941058d4af1da60e86a8) · [Pages workflow](https://github.com/dileep12072024-sudo/primordial-shrine/actions/runs/47611441045)

## Verification

TypeScript, all seven existing tests and the production build passed. FFprobe confirmed 180 frames, 1000 × 1000, 24 fps and 7.5 seconds. FFmpeg decoded the full master. Vite issued a size advisory for the optional foundation scene. The public film page plays without WebGL.

The Pages workflow succeeded. Fresh Chromium contexts passed on the live URL at 1440 × 900 and an emulated 390 × 844. The checks covered first-visit playback, refresh, centered framing, pause, replay, a stationary scroll position and a frame-pixel comparison after reverse seeking. Reduced motion opened on a visible still and explicit Play worked. Both the bare URL and the earlier portrait-review URL loaded the public film. The browser issued only same-origin GET requests. Physical phones and Safari were not tested.

[Desktop and mobile browser captures](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/2026-12-06-live.jpg)

The original voice and an identity-matched 3D rig remain outstanding. This study is ready for artistic review.
