# Portfolio benchmark

A reading of Neural Atlas against portfolios that people actually use as a
reference, plus the gaps that follow. Sources read on 15 December 2026.

## The references

| Site | What it does that works |
| --- | --- |
| brittanychiang.com | Name, one line of role, one line of value. Then a short About, then "Some Things I've Built" with three or four projects, each a sentence of outcome plus stack plus links. Then a compact grid of smaller work, writing, contact. |
| leerob.com | Name, one paragraph that says what he does and who he is, then a plain list of notes. No decoration; the writing is the portfolio. |
| rauno.me | Name and one sentence, a projects list, and a single line of philosophy. Very little else. |

All three put the same things in the same order: who you are in one sentence,
the work you want judged, then writing, then how to reach you.

## What Neural Atlas already does

- One-sentence identity line, and a bio that states the year, the university and
  the honest level of each skill.
- A projects section with per-project pages, real captures, and links labelled by
  what they are.
- Writing (learning notes), milestones, an academic journey page, a CV page, and
  a contact page.
- Bilingual EN/AR with full RTL, a print stylesheet for the CV, a sitemap,
  structured data, and per-route titles.

## Where it differs from the references

1. **Order.** The home page puts academic courses before the projects. Every
   reference leads with work, then writing. Courses first reads as a study log,
   which is honest, but it is not what a visitor came for.
2. **Length per item.** Reference project entries are one sentence of outcome.
   Neural Atlas project cards carry a full paragraph of context; the outcome sits
   further down the page.
3. **First paint.** LCP on a throttled phone is 4.3-4.5s, and the whole of it is
   element render delay: the hero text waits for React. The references ship
   static HTML.
4. **Weight.** The first load carries the Firebase SDK (171KB gzipped) before
   anything paints. The references ship a few dozen KB of JS.
5. **CV links.** The CV page lists Portfolio, GitHub and email, but not LinkedIn,
   which is the profile a recruiter opens first.

## What to do, in order

1. Paint the hero before React (blocked: needs his call on the English flash).
2. Move the projects section above the courses on the home page (needs his taste
   call, not a technical one).
3. Lead each project card with its outcome line, keeping the description on the
   detail page.
4. Load the Firebase SDK after first paint so the shipped portfolio renders from
   local data and hydrates from the CMS (larger refactor; the local baseline is
   already the fallback, so the behaviour is the same, only faster).
5. Keep the CV links complete (LinkedIn added).
