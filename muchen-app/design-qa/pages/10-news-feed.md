# 第 10 页：新闻动态

- Source visual truth: `e2e/visual/references/10-新闻动态.png`
- Implementation screenshot: `e2e/visual/actual/10-news-feed.png`
- Combined comparison: `e2e/visual/comparison/10-news-feed.png`
- Pixel diff: `e2e/visual/diff/10-news-feed.png`
- Machine-readable result: `e2e/visual/results/10-news-feed.json`
- Route: `/pages/region/news`
- State: `prototypeScene=all`
- Viewport / CSS size: `853 × 1942`
- Source pixels: `853 × 1942`
- Implementation pixels: `853 × 1942`
- Device scale factor: `1`
- Density normalization: none; source and implementation are compared at identical dimensions.

## Findings

- No actionable P0/P1/P2 mismatch remains.
- Typography: heading, tab, hero-card, tag, story-title, metadata, and date scales align with the source. The remaining P3 variance is limited to platform font rasterization and minor optical weight.
- Spacing and layout: the navigation header, four-tab strip, hero card, five story rows, dividers, rounded container, and right-side chevrons align at the target viewport.
- Colors and tokens: blue accent, active-tab underline, dark heading/body text, gray metadata, light-blue tags, borders, and page background match the source hierarchy.
- Image quality: the featured smart-manufacturing photograph is sharp, uses the source aspect ratio, and keeps the same focal crop at `797 × 380`.
- Asset boundary: the hero is stored as a fully opaque, square-cornered `797 × 380` factory photograph at `static/regional/news-hero.png`; the card container performs the rounded clipping, the fixture contains no inline JPEG or PNG data URI, and the “要闻” badge exists only in the Vue layer.
- Copy and content: all visible titles, summaries, tags, sources, dates, and category labels match the source reference.
- Data boundary: every fixture invocation returns fresh, deeply frozen category, featured-story, and story-record structures.
- Icon boundary: navigation and row indicators use bundled `uni-icons`; no custom SVG, emoji, CSS-drawn icon, or text-glyph substitute was introduced.

## Full-view Comparison Evidence

- Fresh Playwright comparison at `853 × 1942` reports `diffPixelRatio = 0.02757276372359987`, below the strict `< 0.03` gate.
- The complete navigation, filter, hero, and five-row feed are visible in both halves of `e2e/visual/comparison/10-news-feed.png`.
- Focused inspection of the upper region confirms header, tabs, image crop, badge, headline, summary, and metadata alignment.
- Focused inspection of the lower region confirms row heights, separators, tags, titles, dates, chevrons, and bottom-radius alignment.
- `consoleErrors = []`.
- `unexpectedBackendRequests = []`.

## Interaction and Accessibility Evidence

- Focusing “经济运行” and pressing Enter filters the list to the matching story without requesting production data.
- Focusing “全部” and pressing Space restores the five-story feed.
- Focusing the ordinary fixed-investment story and pressing Enter navigates to `/pages/region/news-detail` with `newsId=news-fixed-investment` and `prototypeScene=economic-news`; the detail page renders that selected story title.
- Cross-platform `view` controls for back, tabs, the featured card, and news rows expose explicit H5 roles, accessible names, `tabindex="0"`, and Enter/Space handling.
- All `/app-api` traffic, including the bare root path, is treated as unexpected except the framework-owned `/app-api/member/user/get` bootstrap request.

## TDD and Visual Iteration Evidence

1. RED unit gate: `region/news-page.spec.js` failed because the immutable news fixture and implemented `<s-layout>` page did not exist.
2. RED browser gate: the initial visual test failed because the required subtitle was absent from the scaffold.
3. Iteration 1: the first implementation produced `18.4233%` pixel difference; the featured-image crop and several typography/spacing values were the primary mismatches.
4. Iteration 2: source-aligned image geometry and layout corrections reduced the difference to `8.4543%`.
5. Iteration 3: header, tab, tag, row, and text alignment reduced the difference to `3.7165%`.
6. Specification hardening: a RED regression test rejected inline raster data and another proved substring-based API allowlisting accepted `/get-shadow`.
7. Asset-layer hardening: a RED raster-region regression detected `344` baked red UI pixels; a second RED corner regression detected the simulated card background embedded in the photograph. The corrected asset contains neither badge pixels nor baked page corners.
8. Accessibility hardening: RED source and browser regressions demonstrated that `view` controls had no button semantics and Enter did not activate filtering. Explicit role/name/focus/keyboard behavior turned both gates green.
9. Detail linkage hardening: the browser test now asserts the selected ordinary story's exact `newsId` and `prototypeScene` query parameters and waits for its title on page 11.
10. GREEN unit gate: the complete Vitest run passed `37` files and `189` tests.
11. GREEN browser gate: the exact-path allowlist, visual, and keyboard/detail-linkage Playwright tests passed `3/3`, with a final pixel difference of `2.757276372359987%`.

## Implementation Checklist

- [x] `all` scene renders deterministically from local immutable data.
- [x] Category filtering works for the prototype feed.
- [x] News-card keyboard navigation reaches the matching detail content with exact query parameters.
- [x] Back, tabs, featured story, and ordinary stories are named and keyboard reachable on H5.
- [x] No production business API request is introduced.
- [x] Console and unexpected backend request arrays are empty.
- [x] Pixel diff is strictly below `0.03`.
- [x] Full-view and focused-region comparison evidence was inspected.

## Follow-up Polish

- P3: platform font antialiasing and the bundled chevron/tag optics account for the remaining non-actionable pixel variance.

final result: passed
