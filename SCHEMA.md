# Story schema

`data/stories.json` is version `"2"`.

```json
{
  "version": "2",
  "stories": [
    {
      "id": "03-14-florida-woman-arrested-in-st-pete",
      "monthDay": "03-14",
      "title": "The Toy With a Charge",
      "lines": [
        "She soaked him with one little spray",
        "And told him to get on his way",
        "The gun was a toy",
        "The cop was not coy",
        "St. Pete took the pistol away"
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
| `version` | yes | Schema version. Currently `"2"`. |
| `stories` | yes | Array. More than one object may use the same `monthDay`. |
| `id` | yes | Unique string. |
| `monthDay` | yes | `MM-DD`. February 29 is allowed. April 31 is not. |
| `title` | yes | Short punchy title for the limerick. |
| `lines` | yes | Five strings in AABBA order. Lines 1, 2, and 5 are the long lines (about 8–10 syllables) and share a true rhyme. Lines 3 and 4 are the short lines (about 5–7 syllables) and share a different true rhyme. A standalone `too`, `so`, `just`, `then`, or `very`, and the phrase `and yes`, are rejected. A content word of four letters or more may not be repeated in the verse. The last word of each line has to be a rhyme the checker knows. |
| `headline` | yes | The article's headline, not a made-up one. |
| `outlet` | yes | Publication name. |
| `published` | yes | `YYYY-MM-DD`. The month and day must equal `monthDay`. |
| `url` | yes | `http` or `https` link to the article. Unique in the file. |
| `quality` | no | `newsroom`, `radio`, `archive`, `aggregator`, `partisan`, or `url-date`. |
| `dateBasis` | no | Where the publication date was read: `meta`, `url`, or `byline`. |
| `notes` | no | Short source notes. Shown with the source when present. |

The page groups stories by `monthDay`. Today's key comes from the visitor's local date. `?date=03-14` and `#03-14` both open that day. Previous and next step through every date, including February 29, and wrap from December 31 to January 1.
