# Implementation and asset record

| Surface | Implementation |
| --- | --- |
| Contrast layout | Deep blue/violet town palette, warm action accents; compact title/stake, six native district controls, uncropped4:3 map; numbered map landmarks correspond to a two-column native location list on narrow phones. Roads do not define travel rules. |
| Optional detail | Native `details` summaries expose forecast, schedules, memories and journal. Summary preserves forecast lock state. DOM markers restore Original’s nodes in their original positions when modes switch. |
| Draft navigation | Costs and Commit share `#planDock`; selecting a draft focuses `#planTitle` and brings the group into view. `#revisePlan` returns to the selected action. Persistent controls never enter the replaceable choices list. |
| Receipt | Actual Square SVG cloned from settled state with unique IDs; explicit witnessed/report/pending/interrupted caption. Only a new witnessed crossing animates. Future crowd is absent before Noon. |
| Motion | Presentation transition identity uses loop and committed batch ID. Forecast, locale, disclosure and ordinary rerenders do not ring a new Contrast bell. Reduced-motion selectors include pseudo-elements in both modes. No motion callback writes game state. |
| Packaging | Explicit portable-builder replacement embeds the new SVG; Original still embeds its original asset. No dependency, telemetry, new game rule or save-system changes. |

Unmodified rule sources: `js/actions.js`, `js/visit-plan.js`, `js/square-event.js`, `js/echo-time.js`, `js/data.js`. The engine’s commit/settlement path remains authoritative; presentation does not infer eyewitness knowledge from a displayed report.

## New artwork

| Field | Value |
| --- | --- |
| Editable source | `assets/images/town-map-nocturne.svg` |
| Author/method | Project art agent; original authored SVG geometry, gradients and internal symbols |
| Size | 27,633 bytes;1200×900;viewBox `0 0 1200 900` |
| SHA256 | `6515cb8647cc5154aef594a7971d6e1f23fbb3bccbe04567d6e9971409357d08` |
| Content | Six distinct district silhouettes, one central tower/bell, river and bridges; no actors, outcomes, external resources, scripts, raster images or rendered SVG text |
| Ownership | Original project artwork; assets/story/docs remain reserved under branch LICENSE. Software MIT terms do not grant external reuse of this art. |
| Integration | Uncropped image; HTML controls/localized labels remain separate. Clock readout moves outside the artwork in Contrast. |

Entry anchors are Square(570,425), Gate(420,175), Glassworks(920,245), Hospice(970,520), Archive(865,755), Underbell(310,665). Static map roads and architecture provide visual context, not adjacency costs or future event evidence. Source grouping is for editing, not an external-image animation API.
