# Vivid independent patch review

Reviewed runtime `22b203de7d708506ad8a94f3ecd3f99795076b99`, version 0.3.1. No blocking finding for this bounded development repair.

The renderer keeps the visitor marker at its authored coordinates while placing its full activity label below the diagram. Decorative annotations cannot intercept control taps. Measured label sizes determine sufficient vertical spacing; the ResizeObserver is disconnected when the container is rendered again. The schema rejects interactive annotations. Story reducers, save rules and outcome logic are unchanged.

An independently written probe reproduced the old 0.3.0 failure: a real emulated touchscreen tap inside the wall button hit the visitor and did not move the table. All six new cases (English, Japanese and Simplified Chinese at 320 and 768 CSS pixels) reached the button and changed the table position. Revised layout survived reload. Resizing between those widths with an aggressive 2em label override settled without repeated growth or ResizeObserver/page errors. Seven cases total include the expected old-build failure; this is not seven new-build journeys.

The before frame and an enlarged after frame were visually inspected. Enlarged labels require considerable vertical space and long English words can fragment at these widths; the stress check is not proof of comfortable reading, accessibility, fluent translation or actual-device support. The author’s separate doubled-computed-font sweep and existing gameplay suites remain separately identified.

Independent result SHA-256: `a3414837bf97203741172262b1fa32332c77e2cedc796a26db4e02e5e2febc48`. The private report, driver and six images are retained under `indiagames-sprint-2026-12-02/review/vivid-independent/`. Build inventory: `7629e49e0bdfe7f80ad6395233bf487d2d4fa6ac0608dc9bb556d9e5a2e36c14`, 16 files, 1473475 bytes. The coordinator verifies all copied files against this inventory before publication. No human comprehension or official approval is supplied.
