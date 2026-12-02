# Approved design and implementation

Remove magnifier controls from homepage filmstrip photos in both collapsed and expanded states. Preserve the separately used document/award reader. Add compact bilingual activity links to their existing program: Tea for Teachers under everyday action and the July summer camp under co-creation. Link to real detail anchors; do not imply that independently earned awards were program outcomes.

Reuse the homepage filmstrip, orange headings, reading typography and desktop copy/photo split in program activity stories. Keep original photos, their ratios, existing copy and Nate attribution. On mobile keep photos browsable without magnifier overlays.

Implementation: simplify filmstrip presentation; define shared program highlight metadata; render overview links; improve tea story and add the existing summer camp story. Verify unit tests, type checks, lint and mobile/desktop rendered pages. Build with Node 24 locally before pushing. Upload prebuilt production artifact without domain assignment, verify, then promote and recheck production; record prior deployment for rollback.
