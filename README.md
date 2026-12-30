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
repositories. Edit its cards by hand when a repository is added, renamed or made
private.

Serve it locally with:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765`. Verify project cards, dialog open/close and Escape,
theme persistence, keyboard navigation, reduced motion, and the CV download.
Project status labels describe repository evidence, not deployment certification.
The game repositories are in pre-production and have no playable Unreal build yet.
