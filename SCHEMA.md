# Story schema

`data/stories.json` is version `"1"`.

```json
{
  "version": "1",
  "stories": [
    {
      "id": "03-14-florida-woman-arrested-in-st-pete",
      "monthDay": "03-14",
      "title": "A Plastic Pistol",
      "lines": [
        "She soaked the neighbor",
        "with a bright toy water gun.",
        "St. Pete wrote it up."
      ],
      "headline": "Florida Woman Arrested In St. Pete After Squirting Neighbor With Water Gun",
      "outlet": "995QYK",
      "published": "2022-03-14",
      "url": "https://995qyk.com/2022/03/14/florida-woman-arrested-in-st-pete-after-squirting-neighbor-with-water-gun/",
      "quality": "radio",
      "dateBasis": "meta",
      "notes": ["Syndicated radio-station page."]
    }
  ]
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `version` | yes | Schema version. Currently `"1"`. |
| `stories` | yes | Array. More than one object may use the same `monthDay`. |
| `id` | yes | Unique string. |
| `monthDay` | yes | `MM-DD`. February 29 is allowed. April 31 is not. |
| `title` | yes | Short haiku-style title, a compression of the headline. |
| `lines` | yes | Three strings. Syllable counts 5, 7, and 5. A standalone `too`, `so`, `just`, `then`, or `very`, and the phrase `and yes`, are rejected. A content word of four letters or more may not be repeated in the verse. |
| `headline` | yes | The article's headline, not a made-up one. |
| `outlet` | yes | Publication name. |
| `published` | yes | `YYYY-MM-DD`. The month and day must equal `monthDay`. |
| `url` | yes | `http` or `https` link to the article. Unique in the file. |
| `quality` | no | `newsroom`, `radio`, `archive`, `aggregator`, `partisan`, or `url-date`. |
| `dateBasis` | no | Where the publication date was read: `meta`, `url`, or `byline`. |
| `notes` | no | Short source notes. Shown under the haiku when present. |

The page groups stories by `monthDay`. Today's key comes from the visitor's local date. `?date=03-14` and `#03-14` both open that day.
