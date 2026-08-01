# 第 05 页：全部数据—按部门

- Source visual truth: `e2e/visual/references/05-全部数据-按部门.png`
- Implementation screenshot: `e2e/visual/actual/05-data-by-department.png`
- Combined comparison: `e2e/visual/comparison/05-data-by-department.png`
- Pixel diff: `e2e/visual/diff/05-data-by-department.png`
- Route: `/pages/region/indicators`
- State: `prototypeScene=department`
- Viewport / source / implementation size: `853 × 2119`
- Device scale factor: `1`
- Data source: fresh, deeply frozen page-local fixture; no business backend dependency.

**Findings**

- No actionable P0/P1/P2 visual mismatch remains.
- The page reuses the approved data shell while applying the page-specific subtitle, active department tab, responsibility summary, twelve ordered department rows, and eleven-department footer.
- The focused department-list component keeps the shared page below the 800-line limit and renders its building symbols through a local department-specific canvas path; no reference image, remote image, SVG, emoji, or text-glyph substitute is embedded.
- Only `市统计局` opens the approved local page-07 scene. The other eleven visible rows return exact bounded demo feedback instead of inventing unapproved destinations.

**Full-view Comparison Evidence**

- Fresh Playwright comparison reports `diffPixelRatio = 0.029514131895478135`, strictly below the `< 0.03` gate.
- `referenceSize = actualSize = [853, 2119]`.
- `consoleErrors = []`, including captured `pageerror` events.
- `unexpectedBackendRequests = []`; only the exact framework bootstrap pathname `/app-api/member/user/get` is allowlisted.

**Interaction Evidence**

- Back, filter, search action, sector/department tabs, and all twelve department rows accept real `Enter` and `Space` keyboard events through the same handlers used by tap.
- The selected department tab remains local; the sector tab routes to the sector scene without leaving stale department content.
- Search opens the approved same-origin search-results scene and preserves the keyword and `prototypeVisual=1`.
- `市统计局` opens `/pages/region/department-detail?prototypeScene=statistics-bureau`; every unfinished row returns its exact local demo toast.
- Back navigation returns to the local home route, and every checked destination preserves the prototype origin.

**TDD Evidence**

1. Fixture and structure tests first failed because `department` normalized to the sector fixture and the focused list component did not exist.
2. A page-specific subtitle gate then failed against the inherited sector subtitle, driving an isolated department header override.
3. The first real-Chrome comparison failed at `0.0515721377565896`; cumulative row geometry, typography, footer, and the department building canvas path reduced it below the gate.
4. A final semantic RED gate replaced the stale hard-coded header accessibility description with fixture-driven title and subtitle text.
5. Independent review exposed unescaped URL-reserved search characters; a RED boundary test drove page-local conditional encoding/decoding, preserving ordinary keyword URLs while preventing duplicate or polluted `prototypeScene` parameters.

**Verification**

- [x] Target Vitest file: 17/17 passed, including deep-freeze, own-option, route-boundary, source-structure, keyboard, and `< 800` line gates.
- [x] Page-05 Playwright file: 6/6 passed.
- [x] Combined Page-02/03/04/05 Playwright regression: 21/21 passed at the approved ratios.
- [x] H5 production build completed successfully; only existing Sass deprecation warnings were emitted.
- [x] Independent final code review reports no P0/P1/P2 findings.
- [x] Pixel diff is strictly below `0.03`.
- [x] Console/page errors and unexpected backend requests are zero.

final result: passed
