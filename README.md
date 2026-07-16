# 77 Fitness Studio — Flagship Site

Foundation + Feature 1 (Premium Loader) + Feature 2 (Floating Glass Navbar). Built per the project brief: React (Vite), custom CSS only. GSAP + Lenis are now live and wired together; Framer Motion/R3F/Swiper are still on standby for the sections ahead.

## Run it locally

This was built in a sandbox with no internet access, so dependencies were written but never installed here — do that on your machine:

```bash
npm install
npm run dev
```

Open the printed localhost URL. You should see the loader count up (driven by the real hero image loading, not a fake timer) and then split open to reveal an empty `<main>` — that's expected, the Navbar and Hero aren't built yet.

## Why the folder is shaped this way

```
77-fitness-studio/
├── index.html              Font loading, meta, preloads the hero image
├── public/images/          9 brand photos, optimized to WebP (~135KB avg, down from ~2.1MB PNGs)
├── src/
│   ├── main.jsx             Entry: mounts <App> inside BrowserRouter
│   ├── App.jsx               Loader + Navbar + the (currently empty) <main> shell
│   ├── lib/
│   │   └── gsap.js            Registers ScrollTrigger once; every file imports gsap from here
│   ├── styles/
│   │   ├── variables.css     Every color/type/motion token from the brief — nothing
│   │   │                     in a component file should ever hardcode a hex or font.
│   │   └── globals.css       Reset, base type, focus states, reduced-motion query, Lenis CSS
│   ├── data/
│   │   ├── siteConfig.js     Brand copy + nav structure, read by Navbar and future sections
│   │   └── assets.js         Single source of truth for every image: path, alt text,
│   │                         which section it's meant for, and a base64 blur-up thumbnail
│   ├── hooks/
│   │   ├── useAssetPreloader.js   Real image-preload progress (0–100), not a fake timer
│   │   ├── useLenis.js             Mounts Lenis once, syncs it to GSAP's ticker/ScrollTrigger
│   │   ├── useScrollDirection.js   Drives the navbar's hide-on-scroll / condensed states
│   │   ├── useActiveSection.js     IntersectionObserver-based active nav-link tracking
│   │   └── useMagnetic.js          Pointer-follow hover, used by MagneticButton
│   ├── animations/
│   │   ├── loaderAnimations.js    GSAP timelines for the loader
│   │   └── navAnimations.js       GSAP timelines for the mobile menu overlay
│   └── components/
│       ├── loader/
│       │   ├── PremiumLoader.jsx
│       │   └── PremiumLoader.css
│       ├── navbar/
│       │   ├── Navbar.jsx
│       │   └── Navbar.css
│       └── ui/
│           ├── MagneticButton.jsx   Reusable brand CTA — nav, hero, membership all use this
│           └── MagneticButton.css
```

This mirrors the brief's "separate animations / data / hooks / styles, never duplicate logic" instruction. Every future feature (Hero, Programs...) follows the same pattern: a `components/<feature>/` folder, animations pulled into `animations/`, copy/data pulled into `data/`, and shared pieces (like `MagneticButton`) living in `components/ui/`.

## Feature 1: Premium Loader — how it works

- **Real progress, not fake.** `useAssetPreloader` preloads the hero background image (`weightroom-skyline-night.webp`) and reports actual load progress. A 1.2s floor prevents a flash on a warm cache, but the loader can never hit 100% before the hero is actually paintable — so the reveal never uncovers an unloaded frame.
- **Displayed number is smoothed.** Real progress arrives in jumps; `tweenDisplayedProgress` (GSAP) eases the on-screen counter so it reads as an intentional count-up.
- **Exit is a two-panel split.** The loader is two full-height panels meeting at center; on completion they slide apart (`cubic-bezier(0.16, 1, 0.3, 1)`, the "signature" easing used site-wide) while the numeral/label/bar dissolve first. Main content is mounted underneath the whole time — the reveal never triggers a content pop-in.
- **Respects `prefers-reduced-motion`.** Falls back to a plain cross-fade, no translation.
- **Screen-reader announcement is decoupled** from the rapidly-updating visual counter (`role="status"` fires once at start, once at completion — not on every percent).

## Feature 2: Floating Glass Navbar — how it works

- **Lenis + GSAP are now live**, initialized once in `App.jsx` and synced to GSAP's ticker so `ScrollTrigger` (used by every future scroll-reveal) stays in step with the smoothed scroll position. All plugin registration lives in `src/lib/gsap.js` — import `gsap`/`ScrollTrigger` from there everywhere, never from the raw package, so it's never registered twice.
- **Glass on scroll, not from the start.** The navbar starts fully transparent over the hero; past 96px of scroll it switches to a blurred glass background (`--color-glass` + `backdrop-filter`) and condenses its padding.
- **Hides on scroll-down, reveals on scroll-up** (`useScrollDirection`) — standard pattern for a full-bleed hero so the bar doesn't compete with the opening moment, but stays out of the way while reading.
- **Active link tracking** (`useActiveSection`) uses an `IntersectionObserver` against each section's `id`. It's already wired to all seven nav targets and will light up automatically as each section is built — nothing to revisit later.
- **Mobile menu** is a fullscreen clip-path reveal (not a dropdown) with staggered link entrance, `Escape` to close, focus moved to the first link on open, and `inert` applied when closed so it's unreachable by keyboard/screen reader until opened.
- **MagneticButton** (`components/ui/`) is the first reusable primitive — the nav CTA uses it now, and the Hero's primary CTA will reuse the same component next.

## Image asset map

The 9 supplied photos split into two tiers: 7 polished studio/render-quality shots and 2 candid phone photos of the real floor. Recommended usage:

| File | Best for | Note |
|---|---|---|
| `weightroom-skyline-night` | **Hero** background | Most cinematic — red racks + night skyline. Preloaded by the loader. |
| `trainer-portrait-flex` | Personal Training / About | Strong portrait, best as a personal-trainer feature shot |
| `cardio-deck-skyline` | Facilities | Wide, clean, great for a facilities gallery |
| `reception-lobby` | About / Contact | Establishes the brand feel before the workout imagery |
| `equipment-cable-station` | Equipment | Tight product-style shot, good for an equipment grid |
| `gym-floor-squat-rack` | Programs / Gallery | Has a person mid-lift — good for a "programs" or action section |
| `exterior-night-facade` | About / Contact | Location/building establishing shot |
| `gym-floor-community-day` | Gallery | Candid, lower polish — pair with a grain/duotone treatment to match the rest, or use in a "real members" gallery moment rather than the Hero |
| `gym-floor-training-session` | Gallery / Testimonials | Same treatment note as above; portrait orientation |

If you have access to higher-resolution originals (2400px+) for `weightroom-skyline-night`, swap those in before shipping — it's the one image large 4K displays will stretch the most.

## Feature 3: Full Screen Hero — how it works

- **Entrance is synced to the loader, not queued after it.** `PremiumLoader` now exposes `onExitStart`, fired the instant its panels begin sliding apart (mid-timeline, not on full completion). `App.jsx` flips `isRevealed` at that moment and passes it to `<Hero isReady>` — so the headline is already rising out of its mask by the time the panels finish opening, instead of the page sitting static for an extra second first. This required a small, necessary fix to `PremiumLoader.jsx`, which still called the exit timeline with the old single-callback signature.
- **Headline is a real mask reveal**, not a fade: each line sits in its own `overflow: hidden` mask and the text itself translates from `yPercent: 100` to `0` — the classic "rising into frame" effect, staggered per line.
- **Stats count up in real numbers**, driven by `data-target` attributes read at animation time, not hardcoded animation keyframes — change a number in `data/heroContent.js` and the count-up just works.
- **Two independent parallax systems**: a scroll-scrubbed one (background drifts slower than the page, content fades/rises as you leave the Hero — `ScrollTrigger`, `scrub`) and a pointer-driven one (the floating stat cards drift toward the cursor at different depths — `gsap.quickTo`, skipped on touch devices).
- **The background image is the same file the loader preloaded** (`weightroom-skyline-night`), so there's never a second load-in flash after the reveal.
- CTAs reuse `MagneticButton` from Feature 2 — no new button component needed.

## Feature 4: About — how it works

- **Same motion signature as the Hero, deliberately.** The headline uses the identical mask-line reveal technique (`yPercent: 100 → 0` inside an `overflow: hidden` mask) — a repeated motif, not a new animation vocabulary, so the whole site reads as one design system rather than a new style per section.
- **Reveal is scroll-triggered, once.** `ScrollTrigger` fires the entrance timeline the first time the section crosses 75% of the viewport (`once: true`) — no loader dependency, since this is below the fold.
- **Image reveal is a clip-path wipe**, not a fade: `.about__media-mask` animates `clip-path: inset(0 0 100% 0) → inset(0 0 0% 0)` while the image itself settles from a slight zoom (`scale: 1.15 → 1`) — a small Ken Burns settle layered under the wipe.
- **Independent scroll parallax** on the image continues after the reveal (same `scrub` pattern as the Hero background, smaller magnitude).
- **Caught and fixed a ref-array bug during this build**, before it shipped: the headline-line callback ref used `array.length` as an index, which breaks across re-renders (callback refs fire on every render, not just mount). Corrected to the same stable-index pattern already used in Hero.jsx (`ref={(el) => (arr.current[i] = el)}`).
- New files: `data/aboutContent.js`, `animations/aboutAnimations.js`, `components/about/About.jsx`, `About.css`.
- Modified: `App.jsx` only (mounts `<About />`, moves the "next feature" comment forward).

## Feature 5: Programs — how it works

- **First real use of Swiper** in the stack — a horizontally-scrollable card carousel (partial-peek on desktop via fractional `slidesPerView`, single-card on mobile), with custom circular nav buttons wired to the Swiper instance rather than Swiper's default (unstyled) arrows.
- **Same signature headline reveal** as Hero/About — consistent motion language, third repetition.
- **Caught and fixed a transform conflict during this build**, before it shipped: cards get both a one-time GSAP entrance (`opacity`/`y`) and a hover-lift on `:hover` defined in plain CSS. GSAP leaves its final transform value as an inline style after a tween completes — which permanently outranks any stylesheet `:hover` rule on the same property, since inline styles always win regardless of specificity. Fixed by clearing the inline transform (`gsap.set(cards, { clearProps: 'transform' })`) once the entrance finishes, handing the property back to CSS.
- **One card uses a "treatment" flag** (`gym-floor-training-session`, a candid phone photo rather than a graded render) — a CSS filter (`grayscale(55%) contrast(1.15) brightness(0.92)`) brings it in line with the rest of the set, per the treatment note already flagged in this README's asset map.
- Section alternates back to `--color-bg` (About used `--color-bg-secondary`) — a deliberate light/dark rhythm between sections rather than a hard divider line.
- New files: `data/programsContent.js`, `animations/programsAnimations.js`, `components/programs/Programs.jsx`, `Programs.css`. Modified: `App.jsx` only.

## Feature 6: Facilities — how it works

- **Bento grid**, not another carousel — one tall featured tile (free weight floor) beside two stacked tiles (reception, cardio deck). Deliberately different composition from Programs' horizontal carousel, per the brief's "avoid anything that feels generic" — repeating layouts section after section is its own kind of generic.
- **Caught a second, deeper transform conflict during this build** — worth documenting because it's a different failure mode than the Programs fix. Each tile needed three independent things fighting for the same CSS `transform` property: a GSAP entrance (Ken Burns scale), an *ongoing* GSAP scroll-parallax (ties up again after the entrance completes, so `clearProps` — Programs' fix — only helps once and then breaks again the moment scroll-parallax writes a new inline value), and a CSS `:hover` zoom. Rather than patch the timing again, each tile now has three nested layers so GSAP and CSS never share an element: `.tile-mask` (clip-path wipe) → `.tile-parallax` (GSAP owns this alone — scale, then scroll drift) → `img` (CSS owns this alone — `:hover` zoom only). Two elements can each hold their own transform simultaneously; one element cannot hold two competing authors without the most recent write always winning.
- Reuses two images already seen elsewhere (`weightroom-skyline-night` from the Hero, `cardio-deck-skyline` from Programs) with different crops/context, plus `reception-lobby` from About — expected reuse given 9 source photos across 14 sections; each appears in a different framing (brand story vs. training method vs. the physical zone itself).
- New files: `data/facilitiesContent.js`, `animations/facilitiesAnimations.js`, `components/facilities/Facilities.jsx`, `Facilities.css`. Modified: `App.jsx` only.

## Feature 7: Equipment — how it works

- **Built around a real constraint**: only one of the nine source photos (`equipment-cable-station`) is tagged specifically for Equipment. Rather than force a multi-image grid the asset pool can't support, this section leans into that single photo as a dramatic full-bleed banner (~80vh, vertically-centered content, diagonal scrim so the left-aligned text stays legible against the image), then follows it with a text-driven spec grid — four categories (Free Weights, Cardio, Machines, Functional) on hairline dividers, no photos needed.
- Banner parallax reuses the Hero's simple single-element pattern (no CSS `:hover` competes for that element, so no layered split is needed here — that treatment is specific to Facilities' tiles, which do have a competing hover).
- Spec cards use the same GSAP-entrance + CSS-`:hover` + `clearProps` handoff as Programs — safe here for the same reason it was safe there: nothing GSAP-driven touches these elements again after the one-time entrance.
- Two independent scroll triggers: the banner headline fires off the section itself; the spec grid fires off its own container, since it scrolls into view later.
- New files: `data/equipmentContent.js`, `animations/equipmentAnimations.js`, `components/equipment/Equipment.jsx`, `Equipment.css`. Modified: `App.jsx` only.

## Feature 8: Personal Training — how it works

- **Same two-column editorial grid as About, deliberately flipped** — image on the left this time (About put it right). Alternating sides section-to-section is a small, cheap way to keep a page of similar-shaped sections from feeling mechanically repeated.
- **The numbered step list is the first place numbering is actually earned.** About's three pillars are parallel (no inherent order), so they got icons, not numbers. This section's four steps — Assessment → Program Design → Coached Sessions → Progress Reviews — are a genuine sequence, so large muted numerals fit here without being a generic default applied out of habit.
- Image reveal reuses About's clip-path wipe + Ken Burns settle + scroll parallax, applied directly to a single `img` (no layered split needed — nothing here has a competing `:hover` transform on that element, unlike the Facilities tiles).
- Floating glass badge (`1-on-1 · All levels`) overlays the bottom-left corner of the image, fading in just after the image settles.
- Uses `trainer-portrait-flex`, the one image tagged specifically for this section and unused everywhere else.
- New files: `data/personalTrainingContent.js`, `animations/personalTrainingAnimations.js`, `components/personal-training/PersonalTraining.jsx`, `PersonalTraining.css`. Modified: `App.jsx` only.

## Feature 9: Membership — how it works

- **First text-only section** — no photography, by design. Not every section needs an image; a pricing grid built entirely from type and rules is its own kind of premium when the type and spacing are considered.
- **Fixed a small rhythm inconsistency in the process**: sections have been alternating `--color-bg` / `--color-bg-secondary` since About, but Equipment and Personal Training both landed on `--color-bg` back to back. One-line fix to `PersonalTraining.css` (not a rewrite) restores the alternation; Membership continues it correctly.
- Three tiers (Foundation, Performance, Elite), with Performance elevated via a permanent CSS `transform: scale(1.04)` — same `clearProps` handoff as Programs' cards, since a static featured-tier scale is exactly the same GSAP-vs-CSS conflict class already solved there.
- All three CTAs scroll to Contact (no real checkout exists on a static site — routing every tier to a real conversation is the honest choice here, not a dead-end "Buy now" button).
- Includes a visible disclaimer that pricing is illustrative — worth flagging since it's invented for the demo, not sourced from a real rate sheet.
- New files: `data/membershipContent.js`, `animations/membershipAnimations.js`, `components/membership/Membership.jsx`, `Membership.css`. Modified: `App.jsx`, `PersonalTraining.css` (one-line background fix, see above).

## Feature 10: Gallery — how it works

- **Asymmetric mosaic**, not a uniform grid — one 2×2 featured tile, two 2×1 wide tiles, and two 1×1 tiles, via `grid-column`/`grid-row` spans driven by a `variant` field in the data rather than hardcoded per-tile CSS.
- **Deliberately skips the clip-path wipe** used by About, Facilities, and Personal Training — six tiles all wiping open at once would read as repetition rather than a welcome signature; tiles here fade + scale from 0.92 → 1 instead, for rhythm variety.
- **This is the one section where heavy image reuse is actually correct**, not a compromise — a gallery's job is to show breadth, so pulling from across the set (Hero's, Facilities', Programs' images all reappear here) reads as intentional rather than repetitive, unlike if the same reuse happened in, say, two feature sections back to back.
- Both candid phone photos (`gym-floor-community-day`, fresh here; `gym-floor-training-session`, reused from Programs) get the same grayscale/contrast treatment established there, so the mosaic doesn't have an obvious quality seam.
- Hover: card lift + image zoom, same paired micro-interaction as Programs — safe with the same `clearProps` handoff, since nothing ongoing (no scroll-parallax) touches these tiles after the entrance.
- New files: `data/galleryContent.js`, `animations/galleryAnimations.js`, `components/gallery/Gallery.jsx`, `Gallery.css`. Modified: `App.jsx` only.

## Feature 11: Testimonials — how it works

- **No fabricated customer photos.** Every other people-photo in the asset set is either already used elsewhere or isn't a genuine headshot. Rather than reuse an unrelated gym photo next to an invented name (which would misleadingly imply "this is a photo of this person"), each quote gets an initials avatar instead — honest, and consistent with the brand's minimal aesthetic besides.
- **Deliberately no hover-transform in this section** — a pause from the lift/zoom pattern used in Programs, Facilities, and Gallery, so not every content grid on the page moves the same way on hover.
- Large low-opacity quotation mark per card for an editorial flourish, using the display typeface rather than a decorative icon.
- Includes a visible disclaimer (same pattern as Membership's pricing note) since these are illustrative placeholder quotes, not real member testimonials.
- New files: `data/testimonialsContent.js`, `animations/testimonialsAnimations.js`, `components/testimonials/Testimonials.jsx`, `Testimonials.css`. Modified: `App.jsx` only.

## Feature 12: FAQ — how it works

- **Accordion open/close is pure CSS, no GSAP.** A `grid-template-rows: 0fr → 1fr` transition on the answer wrapper handles the "animate to auto height" problem that traditionally needs a `scrollHeight` measurement in JS — modern CSS Grid can animate a `fr` track directly, so this section doesn't need the animation library at all for its core interaction, only for the header/list entrance.
- **Single-open accordion**, first item open by default, with full accordion accessibility: each trigger is a real `<button>` inside an `<h3>`, `aria-expanded` reflects state, `aria-controls`/`id` link the button to its panel, and the panel carries `role="region"` + `aria-labelledby`.
- Chevron rotates 180° on open via the same easing/duration tokens used everywhere else, no new motion vocabulary introduced.
- New files: `data/faqContent.js`, `animations/faqAnimations.js`, `components/faq/FAQ.jsx`, `FAQ.css`. Modified: `App.jsx` only.

## Feature 13: Contact — how it works

- **Final placement of the last unused image**: `exterior-night-facade`. All 9 supplied photos are now used at least once across the site.
- **Real `<form>` element** with controlled inputs and client-side state (a success view swaps in on submit) — but **no backend is wired up**, and that's stated plainly in both a code comment and a visible on-page disclaimer, not left as a silent gap. Given Harisiva's FastAPI background, the note points at wiring a real API route (or a form service) before this goes live.
- Image/content grid mirrors About and Personal Training's editorial layout (`0.85fr` media / `1fr` content), image-left this time — a deliberate third variation of the same underlying pattern rather than a new layout invented from scratch.
- Studio info (address, hours, phone, email) overlays the image as a simple icon list rather than a separate card — address/phone/hours are invented placeholders, flagged in the same disclaimer.
- New files: `data/contactContent.js`, `animations/contactAnimations.js`, `components/contact/Contact.jsx`, `Contact.css`. Modified: `App.jsx` only.

## Feature 14: Footer — how it works

- **Deliberately the quietest entrance on the site**: one fade/rise for the whole footer, not the signature headline mask-reveal used in every other section. Repeating that treatment an eighth time on a closing-credits section would read as habit rather than intention.
- **Found and fixed a real navigation gap while building this**: `NAV_LINKS` (the navbar's link list) was defined back in Feature 2 and never updated as Gallery, Testimonials, and FAQ were added later — those three sections existed on the page but were unreachable from the navbar. Rather than cram 10 items into a floating pill nav (which would overcrowd it), the navbar stays curated to its original 7, and the footer gets its own complete 10-link sitemap — the standard pattern (curated primary nav + comprehensive footer), not a workaround.
- Closes with an oversized "77" numeral treatment, social links, and a legal/copyright bar.
- New files: `data/footerContent.js`, `animations/footerAnimations.js`, `components/footer/Footer.jsx`, `Footer.css`. Modified: `App.jsx` only.

---

# Project status: all 14 features complete

Loader → Navbar → Hero → About → Programs → Facilities → Equipment → Personal Training → Membership → Gallery → Testimonials → FAQ → Contact → Footer.

Run `npm install && npm run dev` to see it end to end.

## Before publishing — consolidated checklist

Everything below was flagged inline (as a code comment and/or a visible on-page disclaimer) at the point it was built, rather than silently left as a gap:

- **Contact form has no backend.** It's a real, working UI with client-side state and a success view, but nothing sends anywhere yet — wire it to a real endpoint (e.g. a FastAPI route, or a form service like Formspree) before publishing. See `components/contact/Contact.jsx`.
- **Membership pricing is illustrative**, not sourced from a real rate sheet. See `data/membershipContent.js`.
- **Testimonials are placeholder quotes**, not real member feedback — initials avatars were used deliberately instead of photos, since none of the remaining brand images are genuine headshots. See `data/testimonialsContent.js`.
- **Contact info (address, hours, phone, email) is invented**, not the studio's real details. See `data/contactContent.js`.
- **Footer social links point at `#`** and legal links (Privacy Policy, Terms of Service) have no real pages behind them yet. See `data/footerContent.js`.
- **Hero background image** (`weightroom-skyline-night`) is usable at its current 1376px width but will be the first thing to look soft on very large displays — swap in a higher-resolution export if one becomes available.

## Architecture recap

Every feature followed the same pattern: a `data/<feature>Content.js` file for copy, an `animations/<feature>Animations.js` file for GSAP timelines, and a `components/<feature>/` folder for markup + styles — never mixed together. Two conflict classes came up repeatedly enough to be worth knowing if you extend this further:

1. **GSAP's inline `transform` outranks any CSS `:hover` rule on the same property, permanently, once the tween finishes.** Fixed with `gsap.set(el, { clearProps: 'transform' })` after a *one-time* entrance (see Programs, Membership, Gallery). If the element also has an *ongoing* GSAP-driven transform (a scroll-parallax, say), `clearProps` only helps once before the next scroll-triggered write reintroduces the block — the real fix is giving GSAP and CSS separate elements to own (see Facilities' three-layer tile structure).
2. **Ref-array callbacks must index by the `.map()` index, never by `array.current.length`** — length-based indexing breaks across re-renders because callback refs fire on every render, not just mount (caught once, in About, before it shipped).
