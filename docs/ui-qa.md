# Responsive and interaction QA

Verified on 2026-12-14 (KST) with Playwright and official Chrome for Testing 159.0.8154.59. Pages were served locally under the same `/lumiel/` prefix used by GitHub Pages.

## Layout and rendering

- 8 pages (home, company, technology, business, news, news detail, contact, 404) at 320, 375, 390, 768, 900, 1024, 1440, 1920 and 2560px: 72 page/viewport combinations.
- No horizontal document overflow, broken local images, duplicate h1 elements or JavaScript errors.
- Pretendard Variable loaded successfully. Body 16px with computed -0.48px tracking (-0.03em).
- No external requests needed for fonts, imagery or scripts.
- Actual desktop and mobile screenshots inspected after image decoding. Word spaces preserved when responsive line breaks are hidden.

## Interactions

- Mobile navigation: open, Escape and focus return, outside click, focus leaving the header, desktop resize.
- Technology FAQ: mouse and keyboard toggle.
- Page section anchors: 28 checks across Company, Technology, Business and Contact at mobile and desktop widths. Targets appear below both sticky navigation bars; active section labels update correctly. A final-section active-label issue at the page bottom was found and fixed, then the exact case was rechecked.
- Deliberately failed local photo request: local SVG fallback loads and its visible caption changes to a concept image. This intentional request abort is the only failed request in that scenario.
- News: empty published list, search and reset, category controls, 9-item pagination, article date/body, missing article, 503 error and retry. Mock article data were injected only in the test browser; production news.json stays empty.
- Contact: collapsed form preview opens; all inputs and submit remain disabled. Known type/field query parameters preselect the disabled preview and show a text-only inquiry context. IR selection works; unknown and injection-shaped parameters are ignored.
- Unknown nested page: 404 stylesheet and return links use the absolute `/lumiel/` prefix.

The legacy applications.html?x=1#water link redirects to business.html?x=1#water without losing its query or target. Public menu entries and XML sitemap match the revised plan. News stays hidden.

## Static integrity

All 243 local file/fragment references across nine HTML files resolve, structured data JSON parses, SVGs parse and JavaScript syntax checks pass. The 1200×630 PNG sharing image is included with Open Graph and Twitter metadata.

## Scope

These are Chromium viewport and keyboard checks, not physical-device certification or a complete accessibility audit. Official contact delivery is intentionally not configured; no live submission was tested.
