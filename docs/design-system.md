# LUMIEL design system

Updated on 2026-12-17 (KST) with the supplied official LUMIEL wordmark and navy. Existing typography and layout are preserved. The former decorative wordmark marker is removed; copper is limited to technical light motifs and diagrams.

| Role | Token | Value |
| --- | --- | --- |
| Brand | --blue | #012559 |
| Brand dark | --blue-dark | #001B42 |
| Light surface | --blue-soft | #EDF2F7 |
| Small accent | --accent | #B9653F |
| Light accent | --accent-light | #EDBA9A |
| Text | --ink | #253443 |
| Secondary text | --muted | #5A6977 |
| Neutral surface | --paper | #F5F6F8 |
| Border | --line | #DCE2E8 |

Official SVG wordmark is navy on white and white on navy. The source SVG is preserved in `assets/brand/logo-original.svg`; web variants crop only the blank artboard around the original paths. White and blue buttons provide the main calls to action. Orange is not a large background or body text colour. Large bright gradients and repeated decorative eyebrow dots are removed. The hero visual stays inside the same maximum-width grid as its copy.

Pretendard Variable v1.3.9 is self-hosted as official dynamic subsets with its SIL OFL license. Tracking is -0.03em throughout. Maximum content width 1440px. Responsive gutter 20–64px, 16px below 360px. Header 80px desktop and 64px at 900px and below. Type hierarchy stays compact: home hero 34–48px, subpage h1 30–44px, h2 25–34px; mobile sizes adapt within the existing scale. Body 16px, explanatory text 14–15px.

Section spacing is 72–104px desktop and 56px mobile. Buttons have a minimum 48px height and visible keyboard focus. Four public navigation entries follow the original sitemap: Company, Technology, Business, Contact. In-page navigation remains below the main header; native anchor offsets account for both bars and the active item follows the current section. News is retained but hidden from public menus and the sitemap until approved content exists.

Use the same visual weight for water/filter, marine and building applications. Show concrete uses, with application directions distinguished from verified products. Do not add a timeline, confidential formulations, unapproved performance claims or invented business information.

`tokens.css` and `common.css` define the shared design. `section-nav.css` and `section-navigation.js` define the page-level navigation. All fonts, scripts and images load from the same origin. Reduced-motion preferences are respected.
