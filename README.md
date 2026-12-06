# jasperdegelder.com

Static portfolio website for Jasper de Gelder, hosted on GitHub Pages.

## Adding or Updating Artworks

All gallery items are loaded dynamically from [`data/artworks.json`](data/artworks.json).

### 1. Add the image file
Place your artwork image (`.jpg`, `.png`, `.webp`) inside `images/artworks/`, using a lowercase filename without spaces (for example, `images/artworks/new-painting.jpg`).

### 2. Add an entry to `data/artworks.json`
Open `data/artworks.json` and add an object to the `"artworks"` array (new items at the top appear first in the gallery):

```json
{
  "id": "new-painting",
  "title": "New Painting",
  "category": "Paintings",
  "image": "images/artworks/new-painting.jpg",
  "medium": "oilpaint on canvas",
  "dimensions": "90 cm x 60 cm"
}
```

- **`id`**: Unique URL-friendly slug used for the artwork link (`artwork.html?id=new-painting`).
- **`title`**: Title displayed under the artwork and on its detail page.
- **`category`**: Must match one of the names in `"categories"` (`"Drawings"`, `"mixed media"`, `"Paintings"`, `"Watercolours"`).
- **`image`**: Relative path to the image file in `images/artworks/`.
- **`medium`** & **`dimensions`**: Displayed on the artwork detail page and in list view (either can be left `""` if not applicable).

### 3. Adding a new category
Add the category name to the `"categories"` list at the top of `data/artworks.json` and use that exact name on your artwork entries.

## Local Preview

Because the gallery loads `data/artworks.json` via `fetch()`, preview the site through a local HTTP server rather than opening `index.html` directly via `file://`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.
