# Reusable design research notes

Candidate for the existing Design Intelligence and Creative Engine libraries after the project has verified the production application.

## Compare entry screens with the same jobs

Use the same critical visitor actions across candidate compositions. Render the default state at 1440 × 900 and 390 × 844. Keep the shared navigation, font, page intent and comparison height stable. Score whether a new visitor can identify the category, find what the company offers and reach help. Then see what changes at 320 and 768, where tradeoffs are easier to miss in a two-shot review.

Separately test headline, body and controls on the same copy sample with fonts local. Record which face actually loaded, available width, line count and action size. Weight, line breaks, and legibility can lead to different choices for display and reading. The Prestige lab uses independently licensed assets and remains useful if the client selects a different direction.

## Start motion evaluation with three states

Capture the inactive state, the first frame after activation and the settled state. At keyboard focus, test the trigger's activation and whether the user can move on immediately. On a phone, confirm placement within the view. With reduced motion, compare the last state directly against the default. Cover retry or rapid switching. If new media has a load time, keep the current image opaque until the incoming frame has decoded, so the surrounding colour never flashes through. Preserve normal links and complete static content regardless of animation.

This entry is a local extraction candidate. It uses original instructions and observations. It omits third-party screenshots, code, transcripts and client material.

## Find what drives the transition

Record the motion at the source video cadence and log the input sequence. Compare scenes reached by known scroll increments. Pause the input and capture the same feature twice. A boundary that holds during a stationary pause can be tied to position even when another response on the page has a time-driven animation. Record the affected edge, static anchors, input, finished state and what becomes easier to read. Keep elapsed footage time and implementation duration separate. [Independent example](video-close-read.md) · [Measured frame studies](reanimate-workflow.md)

Ask an independent reviewer to assess the first viewport with the logo hidden by an inspection-only rule that preserves geometry. Then look at two different task pages and confirm that the same style can support different content hierarchies. Treat author or agent scans as design checks and record unknown first-time-user recognition separately. [Chip and AI LABS close read](video-close-read.md)
