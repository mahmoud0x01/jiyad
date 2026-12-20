# JIYAD — Equistrian Heritage

A storefront **design prototype**: quiet-luxury editorial art direction, a cast-brass horse drawn in SVG standing in the hero, and a complete conversion funnel running on local state.

Open `index.html` directly in a browser, or serve the folder — no build step, no dependencies, nothing to install.

```bash
cd jiyad-prototype
python3 -m http.server 4188   # → http://localhost:4188
```

## Brand system (fixed by the brand board)

| Token | Hex | Use |
|---|---|---|
| Ivory | `#F1E9D9` | Canvas, type on dark |
| Sand | `#B9A58A` | Secondary text on dark, eyebrows |
| Chocolate | `#5A3E2E` | Logo, italic emphasis, hairlines |
| Espresso | `#2B1B15` | Primary ink, buttons, dark sections |
| Brushed brass | `#A6895B` | Accents, engraved metal, progress, stars |

Type: **Bodoni Moda** (display), **Cormorant Garamond** (quotes/lede), **Jost** (UI, tracked small caps).
The horse crest is drawn once as an SVG symbol and reused at every scale — header, loader, atelier plate, footer, empty states, and embossed into the luggage tag.

## Art direction

Every image on the page is vector, written in code:

- **Hero** — a full-body horse in profile, cast in brass and standing on a drawn ground line, with a contact shadow under the hooves. It is a fixed plate: it fades up out of the paper on load and then stays exactly where it is. Sourced as a **CC0 public-domain silhouette** ([freesvg.org #7144](https://freesvg.org/horse-silhouette-vector-graphics), OpenClipart `johnny_automatic_horse_silhouette_1`) and bundled as path data in `horse-path.js` so the page still runs from `file://` with no network.

  The metal is three layers of one path: a brass field keyed upper-left to lower-right, hairline engraving clipped to the body and masked so it fades out before the rim, and a rim light made by shifting the same path a hair, stroking it, and clipping it back to itself — so the lit edge follows the true contour automatically. The travel, dust and contact shadow run on their own clocks so the animal itself always stays crisp.
- **Collection** — eight still-lifes on a pale studio ground: suede cap, airshell helmet, lambskin gloves, bridle-leather tote, folded silk scarf, field boot, tailored jacket, luggage tag. One closed-form object each, in the brand palette.

There is no WebGL, no CDN script, and no 3D engine. The whole page is about 108 KB of source.

## Typography

A four-step scale lives in `:root` and every small label uses it, so readability can be adjusted in one place:

| Token | Size | Use |
|---|---|---|
| `--fs-micro` | 11.5px | badges, fine print, mobile chips |
| `--fs-label` | 12.5px | tracked micro-caps: `.mono`, `.eyebrow`, nav, buttons |
| `--fs-meta` | 13.5px | product meta, spec lists, footer links |
| `--fs-body` | 16.5px | body copy |

Tracking on micro-caps is capped at `.2em` — wider than that and 12px uppercase letters stop resolving at desktop viewing distance. Body weight is 400, not 300: at these sizes the thin cut was losing its hairlines.

## What's in the prototype

**Motion**
- Hero: light only, no movement. The plate fades up out of the paper, the ground line draws itself in, the contact shadow settles under the hooves, the engraving and rim resolve as the metal turns into the light, and one sheen crosses the brass. The horse's own geometry is never transformed — no rotation, no rig, no camera — so it cannot tear, shift, or lose its footing. All of it is gated on the loader lifting, so the entrance is never played behind it. On scroll the plate only loses opacity as the hero leaves; it does not follow the pointer.
- The scroll recede is a single opacity value written to the hero canvas; there is no pointer response and no second transform to compose with.
- Product art settles under a slow scale on hover.
- **Panel scroll-snap** at desktop widths: the page reads as discrete panels and scroll settles on their boundaries. Deliberately `proximity`, not `mandatory`, so the tall collection stays freely scrollable. Disabled below 981px and under reduced motion.
- Scroll-reveal typography with a stagger, count-up stats, a hairline progress rule in the header, marquee ticker and press ribbon.
- Full `prefers-reduced-motion` handling: everything static, no marquees, no reveals, no snap.

**Conversion**
- Cart with quantity control, free-shipping progress bar at $250, and a live-subtotal panel.
- Quick view modal per product with size grid and quantity; the artwork is redrawn at the modal's own scale rather than scaled up from the card.
- Search overlay filtering name / category / copy.
- Checkout sheet: line summary, three shipping options, duties-included total, and a demo order confirmation.
- Trust layer throughout: 4.9/1,284 reviews, 30-day returns, free repairs, stock urgency, shipping ETA, PDS-standard badge.
- Mobile: sticky buy bar, slide-in menu, single-column grid.

## Files

```
index.html               markup + SVG crest library
assets/css/style.css     design tokens, type scale, layout, motion, scroll-snap
assets/js/main.js        cart, overlays, search, filters, counters, reveal
assets/js/horse-path.js  hero horse silhouette (CC0, bundled as path data)
assets/js/hero-mark.js   brass horse: gradients, engraving, rim, cast shadow
assets/js/product-art.js eight SVG still-lifes
```

## Notes

- Prototype only: no payment, no accounts, no email. State resets on reload.
- The hero horse is CC0 public domain (`horse-path.js` cites the source). The brand's own `#mark-horse` crest is still what appears in the header, loader, atelier plate, footer, empty states and the embossed luggage tag — the hero is a separate, full-body illustration.
- On phones the horse becomes a low, faint watermark behind the hero copy rather than a subject beside it: a half-visible animal running through a paragraph reads as an accident, not a composition.
- The horse is deliberately still. It was built twice as a rear — once by cutting the silhouette into rotating regions and once by skinning its contour — and both were rejected: a cut region always leaves a hard bite of background behind the limb that vacated it, and a skinned contour reads as rubber. A plate that is simply mounted on the page is the version that survives scrutiny, and it keeps the hero's motion budget for the type and the reveals that actually convert.
- No external script; the only network request beyond the page itself is Google Fonts.
- Product art is code-made editorial imagery, not photography — swap in real shots when the collection is shot.
- The tagline reads **EQUISTRIAN** exactly as the brand board spells it. It is not a typo introduced here.
