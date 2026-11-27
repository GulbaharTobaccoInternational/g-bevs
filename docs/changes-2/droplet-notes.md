# Sippy water layers — second correction pass

## Evidence and decision

- Read the latest mandatory multi-source correction brief. Its instruction **“Do not reappear after falling until the page is refreshed”** supersedes the earlier repeat/reset requirement.
- Visually inspected `reference/pdf-2.png`: the annotation requires water outside important text and no return after a fall. The approved lower screenshots show separate small water layers in open areas around the copy and source splash art.
- Inspected `reference/live-sippy.png`: existing source placements leave many open areas; several placements near text need suppression when wrapping or viewport changes make them unsafe.
- Inspected `reference/recording-overview.jpg` across its timeline. The 7.5–25.5s Sippy frames show scattered independent water around pack artwork and readable copy. The contact sheet does **not** establish exact droplet activation/end timestamps; the latest explicit correction determines once-only behavior, and exact source timing equivalence is not claimed.

## Implemented behavior

- The existing PublicRenderer restriction remains Sippy only. This controller adds no new water layers to any section or brand.
- Original fixed source positions and the previously configured small size limits remain. No render-time randomness is introduced.
- A layer is consumed immediately when a fall starts. It accelerates and fades over approximately **542ms**, within an **833ms** animation lifecycle (1.8× the original 1500ms lifecycle). There is no return-to-origin visible frame.
- Completion, animation cancellation, tab hiding or enabling reduced motion keep an activated layer hidden. A root/page-scoped weak registry also retains fallen layers across a text/draft rerender or effect remount. A real document refresh permits fresh layers.
- Actual text-line bounds and complete link/button/input bounds are protected with a 10px gap. The full swept visible-water rectangle is checked, including lateral drift and all space between the start and end positions. Transparent image padding is excluded.
- Safe short fall paths are tried without moving the original resting position. If no clear path exists, the layer is suppressed. Bounds are refreshed for content/menu changes, responsive resizing, images and font loading; an active path made unsafe by reflow is immediately hidden.
- Mouse interaction remains passive and independent, with stationary-pointer gating. Touch remains passive; mobile/coarse-pointer automatic falls use only visible, safe, unconsumed layers. Reduced-motion visitors retain only safe static layers.

## Checks and limits

- Seven executed geometry assertions passed: source-alpha bounds; unobstructed path; resting-text collision; text between otherwise clear endpoints; transparent padding; drifting into text; and a clear alternate drift.
- `git diff --check` passed.
- First TypeScript pass passed; a later pass during parallel slider work was blocked only by the temporarily missing `./ProductSlider` import in ReferencePages. Parent final build/typecheck will verify the assembled implementation.
- Runtime browser QA belongs to the parent task. These notes do not claim that the local moving effect was visually verified by this subtask. Check one independent fall → `data-droplet-state="gone"` → remains hidden after moving away/back, then refresh restores safe layers. Also inspect English/Dari/Pashto at desktop and mobile sizes for suppressed text conflicts.
