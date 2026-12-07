---
name: yeknal-free-assets
description: "Source free-to-use images, archival media, 3D models, textures, HDRIs and game assets from sources that need no account or payment, verify each item's license, and keep a per-asset ledger with the attribution it owes. Use when a build, scene or video needs real assets that are not bought, generated or scraped."
metadata:
  last-reviewed: "2026-12-07"
  boundary: "Not legal advice. The license on the item page decides, not the site's headline claim."
---

# Free assets

Find assets that a project may use for free, prove that it may, and record the proof next to the file. An asset is usable when its own page grants the use; a site that says "free" or "public domain" on its homepage has proved nothing about the file in your hand.

## Where this fits

| Need | Use |
| --- | --- |
| Photos, archival images, illustrations, 3D models, textures, HDRIs, game sprites and audio | this skill |
| A typeface | `yeknal-ui-quality-baseline` [typeface options](../yeknal-ui-quality-baseline/references/typeface-options.md) |
| An icon family | `yeknal-ui-quality-baseline` [icons](../yeknal-ui-quality-baseline/references/icons.md) |
| A UI component or library | `yeknal-pick-ui-library` |
| Faux product screens for marketing | `yeknal-product-scenes` |

## Rules

1. **No account, payment, trial or subscription.** If a download needs a sign-in, the source is out of scope, however good the asset.
2. **The item page decides.** Read the license on the specific file's page, record it, and keep the URL. A collection can mix public domain, CC BY, CC BY-SA and all-rights-reserved items under one search box.
3. **Copyright is not the only right.** Trademarks, logos, agency insignia, recognizable people, private property, and artworks photographed inside a free photo can carry restrictions that a CC0 file does not waive. Flag them; do not clear them.
4. **Unknown means no.** "No known restrictions", an uploader's own claim on an open archive, or an absent license is `UNVERIFIED`, not free. Use it only if the user accepts the risk in writing, and say so in the ledger.
5. **Attribution owed is attribution shipped.** CC BY and CC BY-SA require credit in the product, not only in the repository. Share-alike also binds the adapted asset to the same license, so say that before using it in a proprietary work.
6. **Download, do not hotlink.** Store the file in the project, keep the original alongside any optimized copy, and respect the source's terms and rate limits. Use its documented download or API, never a scraper.
7. **Generated media is out of scope.** This skill finds existing works. Image or video generation is a separate decision with its own terms.

## Sources

Checked on 2026-12-07. Each row is a starting point; rule 2 still applies to every file.

| Source | What | License, as the source states it | Item check |
| --- | --- | --- | --- |
| [Openverse](https://openverse.org) | Search across openly licensed images and audio | Mixed; Openverse reports each item's license | Confirm on the original source page before use |
| [Wikimedia Commons](https://commons.wikimedia.org) | Photos, scans, diagrams, audio, video | Mixed: public domain, CC0, CC BY, CC BY-SA | The file page's license section and author |
| [Europeana](https://www.europeana.eu) | European cultural heritage | Per-item rights statement | Filter by reuse; read each item's statement |
| [Internet Archive](https://archive.org) | Scans, film, audio, books | Mixed; often uploader-asserted | Treat uploader claims as `UNVERIFIED` without provenance |
| [Library of Congress](https://www.loc.gov) | Photos, prints, maps, recordings | Per-item rights advisory | "No known restrictions" is not a license (rule 4) |
| [Smithsonian Open Access](https://www.si.edu/openaccess) | Museum objects and specimens | CC0 for items marked Open Access; site terms sit behind a bot check and were not fetched | The item's CC0 marker |
| [The Met](https://www.metmuseum.org/art/collection) | Artworks | CC0 for items marked Open Access | The item's CC0 icon |
| [Rijksmuseum](https://www.rijksmuseum.nl/en/collection) | Artworks | Public domain or CC0 for its images | The item's download and rights note |
| [National Gallery of Art](https://www.nga.gov) | Artworks | Open Access images; collection data CC0 per its [open data repository](https://github.com/NationalGalleryOfArt/opendata) | The item's open-access marker |
| [NYPL Digital Collections](https://digitalcollections.nypl.org) | Prints, photos, maps, ephemera | Public domain filter available | The item's rights statement |
| [NASA Image and Video Library](https://images.nasa.gov) | Space and science imagery | Generally not copyrighted in the US | Insignia, logos, identifiable people and third-party images are restricted; no implied endorsement |
| [Kenney](https://kenney.nl/assets) | 2D and 3D game assets, UI packs, audio | CC0 | Pack license file |
| [Quaternius](https://quaternius.com) | Low-poly 3D models, animated packs | CC0 | Pack license file |
| [Poly Haven](https://polyhaven.com) | HDRIs, PBR textures, 3D models | CC0 | None beyond the site |
| [ambientCG](https://ambientcg.com) | PBR materials | CC0 | None beyond the site |
| [ShareTextures](https://www.sharetextures.com) | PBR textures and models | CC0 | None beyond the site |
| [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html) | About 8,000 product 3D models (GLB) and images | CC BY 4.0 | Credit required (rule 5); products may show brand marks (rule 3) |

Rejected for this catalog because downloads need an account or payment: Quixel Megascans through Fab, the Unity Asset Store, Sketchfab downloads, LottieFiles downloads, and Freesound. Mobbin is paid.

## Workflow

1. **Specify the need.** Subject, format (PNG, SVG, GLB, EXR, WAV), minimum resolution or polygon budget, and where it ships: web, video, print, or a commercial product. A proprietary product rules out share-alike unless the user accepts it.
2. **Search in license order.** CC0 and public-domain sources first, then CC BY, then CC BY-SA. An aggregator finds candidates; the source page proves them.
3. **Verify each item.** Record the license, the author or institution, the item URL, and any restriction from rule 3. If the page cannot be reached, the item is `UNVERIFIED`.
4. **Download and keep the original.** Put originals in an `assets/source/` folder, or the project's existing equivalent, and derive optimized copies from them so a later re-export is possible.
5. **Write the ledger** (below) in the same change that adds the files.
6. **Ship the credits.** Where any item is CC BY or CC BY-SA, add or update a visible credits page, about page, video end card or README section, using the ledger's attribution text.
7. **Check consistency.** For a set that must match (a match cut of one shape, a texture set for one scene), compare scale, framing, color temperature and resolution before committing to the set, not after.

## Ledger

Keep `ASSETS.md` at the project root, or the existing credits file, with one row per file:

| File | Source URL | Author or institution | License | Attribution text | Changes | Verified |
| --- | --- | --- | --- | --- | --- | --- |
| `assets/source/globe-1890.jpg` | item page URL | Library or artist | CC0 | none required | cropped, color-graded | 2026-12-07 |

A row with no source URL or no license is a defect. Remove the file or mark it `UNVERIFIED` and tell the user.

## Output

1. **The assets** — files added, original and optimized paths.
2. **The ledger** — new rows, with every `UNVERIFIED` and restricted item called out first.
3. **The credits** — where attribution now appears in the product, or "none required" with the reason.
4. **What was not checked** — sources unreachable, rights beyond copyright that need the user's judgment, and any share-alike obligation the user must accept.
