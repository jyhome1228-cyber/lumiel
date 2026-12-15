# V09 — Desktop interaction and responsive refinements

## Pre-change live observations
- V08 deployment completed successfully; desktop browser viewport 1363 × 936 (document width 1348).
- Home: the three industry descriptions rendered at two lines (53px, line height 26.25px). No horizontal overflow.
- Company / Technology / Business / Contact all opened through the navigation. Technology FAQ opened. Business section navigation positioned the heading below the two sticky bars. Water enquiry passed technology and water into the preview form.
- Scroll reveals could leave cards faint or temporarily hidden; hover and selected tab could both show underlines.

## Changes
- Direct hero and mission/vision wording; preserves the requested exact water card copy and editorial breaks.
- Earlier, shorter, gentler entrance (120px pre-trigger, 440ms desktop/360ms mobile, 40ms stagger capped at 120ms); reduced motion remains supported.
- Unique selected section indicator; click state and fallback without ResizeObserver; removed redundant direct-industry scroll margin.
- Tablet application rows and phone-specific compact category links and readable stacked technology path; removed decorative arrow.
- No new claims, proprietary material details, new industry hierarchy, or contact endpoints.
- Browser viewport was desktop-only. Smaller breakpoints are code-reviewed; physical device verification remains pending.
