# Phase 02 · Character and camera review
**Archived engineering study.** The later primary portrait supersedes this visual concept. For current work, open the December 1 morning handoff.

**Original decision requested:** review one original character concept, its hand pose, and the three camera framings. The portfolio remains at the verified Phase 01 foundation while this decision is open.

[Character concept](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/character-concept.png) · [Scroll the camera study](https://dileep12072024-sudo.github.io/primordial-nexus/assets/models/primordial-shrine/camera-study/) · [Watch the original five-second parallax sample](https://dileep12072024-sudo.github.io/primordial-nexus/assets/models/primordial-shrine/camera-study/parallax.mp4)

## What the supplied reel shows
Reviewed the local 25.44-second vertical recording with FFmpeg. Sampled the sequence at one-second intervals and inspected larger screen details at 8.4 and 14.4 seconds. The recording includes the laptop, trackpad hand and window light around the depicted website.

- **Opening, approximately 0–5 s.** A pale illustrated forearm reaches into a dark red field. A red hand-shaped echo appears above it. The wrist and fingers change pose across samples. Flat masses of ink, tapering outlines and fine parallel marks carry most of the shading.
- **Depth and transitions, approximately 5–12 s.** A circular opening gives way to pale vertical streaks, then rows of red columns. At 8.4 s a cropped strip of eyes overlaps the architecture; tiny colored bottles sit at a distant vanishing point. A later cut gives those bottles most of the frame. Overlap, scale change and repeated verticals establish depth. The recording alone cannot establish how its camera was implemented.
- **Object-driven sequence, approximately 13–20 s.** A hand tips a blue bottle, a bright stream connects it to a glass, and the glass becomes the next composition’s anchor. At 14.4 s fine hatching wraps the bottle against an almost uniform red field. The scene moves into stacked picture panels and architectural fragments. Abrupt changes in framing coexist with continuous action inside a shot.
- **Lighting and texture.** Cream shapes read clearly against saturated fields. Dark contour accents, hatch density and large shadow shapes define volume. Soft illumination on the real keyboard and hand belongs to the recording environment.

## Original design proposal
Use the black-gloved hands as the first storytelling object. The open space between the fingers frames a small section of the checked shirt; pulling back reveals the placket, collar and bowed, featureless head. The proposed 60:40 balance puts joint proportions, fabric volume and lens perspective on the realism side. Selective platinum contours, grouped shadows and ink marks on compressed folds provide the illustrated character. Black grid lines should bend around the white sleeve roll. The black void supplies negative space.

The concept is an original AI-generated design reference. The procedural study is a separate scale model for evaluating lenses, overlap and depth. The plan specifies a symmetrical sign; the exact finger contacts still need a pose reference or confirmation. The concept proposes a fingertip steeple. The blockout simplifies it to index and thumb contacts. A three-quarter hand reference must resolve obscured digits before rigging.

## Camera study and evidence
The foreground fingers and wrists, deeper chest and head, and distant black backing occupy separate world-space depths. A perspective camera follows absolute document scroll. Scroll or use the keyboard-accessible slider. The study keeps the hands stationary to isolate camera effects. A short parallel truck between 45% and 65% holds lens and orientation constant. Watch the fingertips cross the shirt checks. Their different distances cause different apparent displacements. The garment grid stays attached to its surface. The blockout uses a sharp focus plane throughout; a later focus test can soften the rear collar while keeping all finger contacts legible.

- **Opening:** 72 mm lens setting, nearly head-on, centered on the sign. [Desktop hands](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/hands.png) · [Mobile hands](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/mobile-hands.png)
- **Chest reveal:** 55 mm, pull back to expose the placket and sleeve rolls. Compare the two positions across the lateral truck. [Chest](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/chest.png) · [Offset](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/offset.png)
- **Upper body:** 52 mm, slight off-axis view with the black head against the void and the crop within the shirt. The subject faces +Z. Its anatomical right remains viewer left for later approval. [Desktop upper body](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/bust.png) · [Mobile upper body](https://dileep12072024-sudo.github.io/primordial-nexus/assets/images/primordial-shrine/review-02/mobile-bust.png)

Chromium rendered the study at 960 × 640 and 390 × 844. Returning to the same scroll position reproduced identical canvas pixels; a stationary interval also produced identical pixels. Reduced motion fixed the opening view and disabled the slider. The downloadable clip records sampled scroll positions advancing and retracing the camera path.

## Assets required for implementation
1. Approve or revise the concept, finger contacts, collar, grid scale, sleeve rolls and the three camera crops.
2. Supply or commission an original upper-body model with separate finger joints, clear fingertip contact geometry, opaque gloves and forearm covering, fully anonymous head, shirt placket, button geometry and rolled cuffs. Record creator and usage permission.
3. Prepare garment UVs, fold-aligned grid and ink masks, roughness and selective rim-light tests for front and three-quarter angles. Validate hem-safe crops in both orientations.
4. Supply the approved original voice take, transcript and end cue before testing voice-to-eye timing. Keep the existing React Three Fiber demand-rendering scene, camera and asset registry for the approved implementation.

Only original review materials are published here. The reel and its extracted frames stayed local. The remaining gate is user approval of the visual prototype.
