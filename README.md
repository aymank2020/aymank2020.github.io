# Ayman Kamel portfolio

Static GitHub Pages portfolio.

The homepage highlights scientific computing and the current Kepler project work.
`scientific-profile.html` provides the English/Arabic scientific profile and links
to downloadable text in `scientific-profile.md`. Both pages link to the actual
ORCID identifier verified in the account UI: `0009-0005-0592-408X`.

`Ayman_Kamel_CV.pdf` is the two-page scientific-computing CV updated on
5 October 2026 with Kepler project work and clickable ORCID/profile links.
Homepage downloads retain their existing URL; the scientific profile also offers
a direct CV download.

The "More on GitHub" section in `index.html` is a hand-picked list of public
repositories. The featured view shows Giza Guide (illustration in `giza.svg`)
and the first six cards. Set each card's `data-category` to `algorithms`,
`finance`, `data` or `apps`. The All filter counts the projects from the HTML.
All cards remain visible without JavaScript. Check links in a signed-out browser
after adding, renaming or changing the visibility of a repository.

Serve it locally with:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765`. Verify project cards, dialog open/close and Escape,
theme persistence, keyboard navigation, reduced motion, and the CV download.
Project status labels describe repository evidence, not deployment certification.
The Unreal case studies describe designs. They have no public build or repository link.

## Browser games

The Browser Games section links to static games served from `games/<name>/`.
`games/night-ride/` is a Three.js motorcycle game with its own copy of three.js
(MIT, `lib/LICENSE-three.txt`). It was built with AI assistance from the starter
game in https://github.com/stevenayman70/realistic-game-prompts. Keep the CC BY 4.0
model credit visible both in the game and on its card. It has run on
one laptop (Intel Iris Xe), where it settled at the lowest quality level, and has
not been tested on a phone.

`games/microbus/` is "Ala Ganb Ya Osta", a microbus game in Egyptian Arabic, also
built with AI assistance and tested only with a software renderer. It carries its
own three.js (MIT) and four fonts under the SIL Open Font License, with their texts
in `fonts/`.

To add a game, put it in its own folder with a `cover.jpg` and add another
`<article class="game">` to the section.
