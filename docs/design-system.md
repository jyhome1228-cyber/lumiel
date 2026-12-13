# LUMIEL design system

Current visual direction approved by the user: blue as the brand colour, yellow as a restrained accent. Implemented on 2026-12-14 (KST).

| Role | Token | Value |
| --- | --- | --- |
| Brand | --blue | #1554E8 |
| Brand dark | --blue-dark | #1043BD |
| Light surface | --blue-soft | #EAF0FF |
| Accent | --accent | #F5D64B |
| Text | --ink | #17243C |
| Secondary text | --muted | #56647A |
| Neutral surface | --paper | #F5F7FC |
| Border | --line | #DCE4F1 |

Blue is used for the hero, navigation, links, brand sections and footer. Yellow is reserved for main calls to action and small light/marker elements. Yellow buttons use dark text; do not use yellow body copy on white.

Pretendard Variable v1.3.9 is self-hosted as its official dynamic subsets, with its SIL OFL license. Tracking is -0.03em throughout. Maximum content width 1440px. Responsive gutter 20–64px, 16px at narrow widths below 360px. Header 80px desktop, 64px at 900px and below. Titles stay compact: hero 34–48px, subpage h1 30–44px, h2 25–34px. Body 16px, explanatory small copy 14–15px.

Section spacing is 72–104px desktop and 56px mobile. Cards use consistent thin borders and restrained corners. Buttons have a minimum 48px height, visible keyboard focus and consistent padding. Subpage heroes share one pale blue surface and title layout. Industry applications have equal visual and content weight. No company timeline, fabricated product proof, or invented business data.

`tokens.css` and `common.css` are the common source of truth. Page CSS contains only page-specific layout. Reduced motion is respected. All displayed fonts and industry imagery can load from the same GitHub Pages origin.
