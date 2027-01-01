# New design for inonda.org, inonda.site and inonda.homes (January 2027)

Approved by Irina on 2 Jan 2027. Waiting for write access to constapo/inonda-cy-website, constapo/inonda-website, constapo/inonda-service-estimator.

- `src.css` + `extra.css` → `build.py` → `inonda-crystal.css` (one design file for the three sites).
- `inonda_crystal.py` goes in each site's `tools/`, the other files in `tools/crystal/`; run `python tools/inonda_crystal.py site|org|homes`. Undo: `--remove`.
- inonda.org pages are generated: apply `inonda-org-gen.patch`, put `roof.jpg` in `build/source-images/`, run `python build/gen.py`.
- Header films: save as `tools/crystal/<org|site|homes>-film.mp4` and `-film-sm.mp4` (frequent keyframes). Without a film the page keeps its previous header.
- Films were made with Canva (AI illustration, not INONDA jobs). Logo and page texts unchanged.
