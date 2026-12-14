# LUMIEL motion

Updated 2026-12-14 (KST).

## Loading

Load `css/motion.css` after the page styles and `js/motion.js` with `defer`. The script has no dependencies and does not change scrolling, navigation, page height, or the type hierarchy.

```html
<link rel="stylesheet" href="css/motion.css">
<script defer src="js/motion.js"></script>
```

## Markup

Add `data-reveal` to a complete copy block, card, or figure. Do not mark each sentence or put it on a sticky navigation, a whole page, or a container whose marked descendants should enter separately. Nested marked elements are kept visible so a parent and child cannot hide or animate the same content twice.

```html
<div class="split" data-reveal-group>
  <div data-reveal>
    <p class="eyebrow">Who We Are</p>
    <h2>빛을 이해하고, 소재의 쓰임을 넓힙니다.</h2>
    <p>…</p>
  </div>
  <figure class="company-visual" data-reveal>
    <div data-motion-image>
      <picture>
        <source srcset="assets/images/company/research.webp" type="image/webp">
        <img src="assets/images/company/research.webp" width="1200" height="800" alt="소재 연구를 표현한 콘셉트 이미지" loading="lazy" decoding="async">
      </picture>
    </div>
    <figcaption>소재 연구 콘셉트 이미지</figcaption>
  </figure>
</div>
```

`data-reveal-group` staggers marked elements entering in the same observer batch by 75 ms, capped at 225 ms. This delay is removed at 760 px and below so a single-column page responds immediately to scrolling. It is not a delay based on every element's index throughout the page.

Use `data-motion-image` on an image-only clipping wrapper, not on the image itself or a caption. A direct `img` or a direct `picture > img` is supported. The image makes one small 1.03-to-1 scale settle after it has loaded and entered the viewport. Images inside a link can scale to 1.025 on hover using a 650 ms easing; this applies only to fine pointers with hover support. Entrance animation finishes before hover motion begins. No recurring animation or parallax loop is used.

## Motion values

| Behavior | Desktop | 760 px and below |
| --- | --- | --- |
| Block entrance | 16 px upward settle, 760 ms | 12 px upward settle, 680 ms |
| Group delay | 75 ms steps, maximum 225 ms | None |
| Image settle | Scale 1.03 → 1, 900 ms | Same, once |
| Easing | cubic-bezier(.22, .61, .36, 1) | Same |

## Visibility and accessibility

- HTML is visible before JavaScript runs, if the script fails to load, and when IntersectionObserver is unavailable.
- The first viewport and content already above it are never hidden or delayed. Only elements below the fold are armed for an entrance.
- The observer starts entrances slightly before the viewport edge. It runs once per element, and disconnects when it has no work left.
- No scroll, mousemove, or perpetual requestAnimationFrame listener is added.
- `prefers-reduced-motion: reduce` disables entrances, image settling and hover scaling in CSS. Enabling it at runtime also disconnects observers, cancels timers and reveals content immediately. Turning it off does not re-hide content already read.
- Direct fragment URLs, same-page anchor activation and hash changes reveal the target's blocks immediately. Native scrolling and the existing sticky navigation keep their current behavior.
- Keyboard focus reveals its containing block immediately. CSS `:focus-within` also protects focused content independently of the JavaScript listener.
- Missing, broken or slow images do not delay text or cards. Failed images simply skip their settle animation.
- A BFCache restore and printing show every marked block immediately. Setup or callback errors fail open; an observer that does not send its first batch within 2.2 seconds also fails open.
- Temporary animation hints are removed once each entrance finishes. No hidden content is removed from the accessibility tree or keyboard tab order.

## Verification before release

Check main, Company, Technology and Business on a desktop and a narrow viewport. Verify a normal scroll, a direct `#section` URL, section navigation, keyboard focus into an unvisited card, reduced-motion mode, JavaScript disabled and a missing image. The expected outcome is always readable content; the optional motion must never become a prerequisite to reading or following a link.
