# LUMIEL editorial image collection

Updated: 2026-12-14 (KST)

Six separate concept images were created using the built-in image generation tool. They support the company story and application context; they do not document LUMIEL's actual laboratory, products, installations, test results, or microscopic material structure. Visible captions distinguish concepts from evidence. The principle diagram in Technology remains an explanatory SVG, separate from the editorial imagery.

| Asset prefix | Role | Main placements |
| --- | --- | --- |
| hero-light-surface-v2 | Visible light meeting a single material surface | Home hero, Technology page opening |
| material-surface-v2 | Macro study of texture and light | Home technology overview, quiet inner-page opening |
| company-research-v2 | Hands inspecting a material sample under a light | Company overview, home company overview, R&D |
| water-filter-v2 | Recognizable pleated filter substrate | Water business field, home and Technology contexts |
| marine-surface-v2 | Coated hull surface in contact with water | Marine business field, home and Technology contexts |
| architecture-surface-v2 | Mesh, glass, and exterior panels | Architecture business field, home and Technology contexts |

## Delivery

- Website files are in `assets/images/editorial/`, with 640 px and 1440 px WebP variants for each image.
- Original composition and color are preserved. Format conversion and proportional resizing use Sharp; no recoloring or baked crop is performed.
- `picture`/`srcset` chooses a suitable image for the rendered width. Below-the-fold images load lazily; the home hero has high fetch priority.
- Explicit width/height and CSS aspect ratios reserve image space. Cropping is controlled by `object-fit` in the layout.
- The 12 WebP derivatives total about 789 KB. Exact dimensions and bytes are in `assets/images/editorial/manifest.json`.
- Complete creation prompts are retained in `docs/visual-image-prompts.json`.
- Earlier CC BY-SA reference photographs remain in their existing directory with attribution in `docs/industry-images.md`. They are not used by the current pages.

## Visual direction

Use a consistent neutral white, slate, and muted navy palette. Keep the research scene distinct from application scenes. Avoid repeating floating stacks across pages. Photographs carry the material and industrial context; text and diagrams explain the technology without exposing proprietary composition.

## Motion

See `docs/motion.md`. The site uses small one-time entrances and a restrained image settle. It does not capture scrolling or run a continuous animation loop. Keep figure captions outside the `data-motion-image` wrapper. First-viewport content, fragment targets, and keyboard-focused content must be readable immediately. Reduced motion disables animation.
