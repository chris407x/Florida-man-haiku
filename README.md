# Florida Man Haiku

A haiku for every day of the year, including February 29. Each one retells a real news story about a Florida man or Florida woman. The page shows the original headline, the outlet, the publication date, and a link to the article.

The date is the day the story was published, in any year. Open the site and you get today's haiku from your own clock. A birthday link looks like `?date=03-14` or `#03-14`.

Published with GitHub Pages at <https://chris407x.github.io/Florida-man-haiku/>.

## Preview locally

From the repository root:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/>. The page loads JSON with `fetch`, so opening `index.html` directly from disk will not work.

## Add a story

`data/stories.json` is the catalog the page loads. Several stories can share one `monthDay`.

```bash
node scripts/add-story.js \
  --month-day 03-14 \
  --title "A Plastic Pistol" \
  --lines "She soaked the neighbor|with a bright toy water gun.|St. Pete wrote it up." \
  --headline "Florida Woman Arrested In St. Pete After Squirting Neighbor With Water Gun" \
  --outlet "995QYK" \
  --published 2022-03-14 \
  --url "https://995qyk.com/2022/03/14/florida-woman-arrested-in-st-pete-after-squirting-neighbor-with-water-gun/" \
  --quality radio \
  --note "Syndicated radio-station page." \
  --check-url
```

`--lines` is the 5-7-5 verse, separated by `|`. `--check-url` requests the article before the file is written. The script refuses to save a file that would fail validation. See `SCHEMA.md` for every field.

The verse is original. The headline, outlet, date, and URL have to be the real article. Do not invent a story or a link.

## Check the data

```bash
node scripts/validate-data.js
node scripts/check-catalog.js
```

Validation requires all 366 dates, a source URL on every entry, a publication date whose month and day match that date, and a 5-7-5 verse. It also rejects filler used to pad a line: a standalone `too`, `so`, `just`, `then`, or `very`, and the phrase `and yes`. The Pages workflow runs the same checks before it deploys.

## Deploy

Pushes to `main` run `.github/workflows/pages.yml`, which checks the data and deploys with `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`.

The repository owner has to set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** before the first deploy can succeed.

This repo follows the same check-on-push pattern as the other static catalogs. There is no scheduled job that writes new stories, because a new entry still needs a real article and a haiku.
