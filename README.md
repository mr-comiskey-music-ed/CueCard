# CueCard

Random creative prompt and constraint cards for songwriting, music production, and sound engineering.
Live at **cuecard.mrcomiskey.com**.

## What's in this folder

| File | What it is |
| --- | --- |
| `cards.json` | **All the cards and decks.** This is the file you'll edit most. |
| `index.html` | The page layout. |
| `style.css` | Colors, fonts, and sizes (chalkboard and whiteboard themes). |
| `app.js` | How everything works: dealing, locking, rerolling, the timer, and sharing. |
| `fonts/` | Barlow and Barlow Condensed, stored here so the app loads fast on Chromebooks. |
| `favicon.svg` | The little icon in the browser tab. |

There's no build step. Vercel serves these files as they are.

## Editing cards (`cards.json`)

The file has two parts.

**1. `categories`:** every kind of card, with its display name and (for shared categories) its list of cards.

```json
"topic": {
  "name": "Topic",
  "cards": [
    "A sandwich with big dreams",
    "Your phone at 1% battery"
  ]
}
```

**2. `decks`:** each deck says which categories it uses, in order. A deck can also have its **own** cards for a category. If it does, those are used instead of the shared ones.

```json
{
  "id": "project",
  "name": "Project",
  "group": "Class decks",
  "about": "Shown in the settings panel.",
  "categories": ["format", "source", "technique", "audience", "wildcard"],
  "cards": {
    "technique": ["Sidechain compression", "A filter-sweep build-up"]
  }
}
```

- **`group`** puts decks under a heading in the settings panel ("Class decks" or "Songwriting spirals").
- **Colors** are automatic: cards get colors in the order the deck lists its categories.
- **Required technique** cards in the Project deck are general starters. Swap them for the techniques from the unit you're wrapping up.

### Rules for editing JSON (so nothing breaks)

- Every card is in `"double quotes"`, with a comma between cards but **not** after the last one.
- If a card needs double quotes inside it, put a backslash first: `"Use one chord that doesn't \"belong\""`.
- After saving, open the app. If it says it couldn't load the cards, there's a typo; paste the file into a JSON checker (search "JSON validator") to find it.

### About shared links

A share link stores **which card number** is showing in each category (for example, `format.3` means the 3rd Format card). If you add cards to the **end** of a list, old links still work. If you insert or delete cards in the middle, old links may show different cards. That's fine between units; just avoid it in the middle of a project.

## Using it in class

- **Reroll unlocked** (or the Space bar) rerolls every card that isn't locked.
- **Lock** a card to keep it. Keys **1** to **9** lock cards too.
- Click the **timer** (or press **T**) to start or pause it. Pick the length in Settings.
- **Share link** copies a link that gives everyone the same cards.
- **Copy as text** copies the cards for Google Classroom or a doc.
- **Save as image** downloads a slide-sized picture (made right in the browser; nothing is uploaded).
- **Full screen** (or **F**) for the projector.

## Privacy

No accounts, no names, no backend, and no analytics. The only things saved in the browser are the theme, the timer length, and the chime setting.

## Running it on your computer (optional)

Because the app loads `cards.json`, open it through a small local server instead of double-clicking `index.html`:

```
python3 -m http.server
```

Then go to http://localhost:8000.

## Fonts

Barlow and Barlow Condensed are under the SIL Open Font License (see `fonts/OFL-LICENSE.txt`).
