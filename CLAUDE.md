# CueCard — project notes for Claude

Random creative prompt and constraint cards for Mr. Comiskey's classes at Lane Tech (songwriting, music production, sound engineering).
Live at **cuecard.mrcomiskey.com** (Vercel). Repo: `mr-comiskey-music-ed/cuecard`. Companion app: **WordPlay** (wordplay.mrcomiskey.com).

## Teaching goal

Get students past the blank page and the "I need the perfect beat first" stall. A random set of constraints gives them a place to start right away, makes them commit to choices, and keeps them from being too precious about a first idea (the class's "get out of your own way" thread).
This is a **creative** app, not a drill. No scores or grades.

## Hard constraints

- **No student data, ever.** No names, no accounts, no backend, and no analytics that identify students.
- Stateless app. The deck, locked cards, and random seed live in the URL so the teacher can post one link and the whole class gets the same roll.
- Must run smoothly on school Chromebooks. Keep it lightweight.
- Projector-friendly: big cards, readable from the back of the room, with a full-screen view. Mobile is a nice-to-have.
- Deploy changes after class ends, not while students are using the app.

## How it works

- Draw a hand of cards, one per active category.
- **Lock** any card you like and **reroll** the rest (one card at a time or all unlocked at once).
- **No quick repeats:** a card can't come back until at least 10 other cards from its category have been drawn (fewer in categories too small for that). This memory resets when the page reloads and isn't saved anywhere.
- **New cards go at the end** of a list in `cards.json`, so card numbers in links that were already posted still point to the same cards.
- **Browser save:** the last hand is kept in localStorage (card numbers only) so an accidentally closed tab can be recovered. It comes back when the app is opened with no link or with the same link the hand started from; a different link wins.
- **Copy as text:** copies the current constraints as plain text for pasting into Classroom or a doc. No codes.
- **Share link:** copies a URL that reproduces the exact roll.
- **Save as image** (PNG) of the current hand of cards, for keeping or dropping into slides. Generate the image in the browser; no uploads.

## Card categories

Each category can be turned on or off.

- **Topic** (leans silly; Mr. Comiskey curates)
- **Feel / Tempo**
- **Chords** (progressions, e.g., I–V–vi–IV, or "only two chords")
- **Melody rule** (e.g., "only two notes in the hook")
- **Lyric rule** (e.g., "start with the chorus," "write it as a text message")
- **Production rule** (e.g., "everything comes from one sample," "no drums for the first 8 bars")
- **Visual** (emoji combos like 🌧️🚲🍕, or bundled public-domain images)
- **Scenario** (e.g., "theme song for a villain," "30-second jingle for a fake cereal," "music for the sad part of a cartoon," "write for hire: a song in the style of an artist with at least two albums," "write a song for a classmate to sing")
- **Wild Card** (anything unexpected)

## Decks and presets

- **Class-specific decks:** Songwriting, Music Production, and Sound Engineering, each with its own mix of categories and cards.
- **Spiral presets** for the songwriting class (e.g., Hook, Children's Song, Story and Point of View).
- **Project deck:** for open-ended end-of-unit projects, where students draw (and lock or reroll) the shape of a bigger project instead of a quick sketch. Example categories: Format (beat, song, sound piece, remix), Source material (one sample, found sounds, a live recording), Required technique (from the unit), Scenario or audience, and Wild Card. The roll becomes the project's starting brief.
- Card content lives in a plain, easy-to-edit data file (JSON) so Mr. Comiskey can add or change cards without touching the app code.

## Not doing

- No constraint ladder (adding cards over time) as a general feature.
- No roll codes for grading.
- No countdown timer or "pencils down" screen (removed in v2 at Mr. Comiskey's request).

## Look and feel: "Studio wall"

The creative, "play, not drill" apps, separate from the Lab apps. **The rule for every choice: naturalistic, not kitschy.** The materials and light look real; the type and buttons stay plain.

**Shared with WordPlay:** both apps use this look. Keep them matching when either one changes.

- **Projector first.** Huge text readable from the back of the room, few controls on screen, and settings tucked into a slide-out side panel. Chromebooks (1366 x 768) get the same view at a smaller size.
- **The wall:** a fabric photo covers the whole page (`textures/fabric-dark.jpg` or `textures/fabric-light.jpg`; only the current theme's photo loads). No frames, trays, chalk dust, smudges, or marker ghosting.
- **Two themes, with a toggle** named "Dark" and "Light" (saved in the browser as `dark` or `light`; this isn't student data).

  | | Dark | Light |
  | --- | --- | --- |
  | Wall (under the fabric) | `#3a3e42` | `#c8c2b6` |
  | Text on the wall | `#f3f1ea` | `#22262a` |
  | Deck name | `#d3d6cf` | `#33383c` |
  | Main button | `#f3f1ea`, text `#22262a` | `#22262a`, text `#ffffff` |

- **Cards:** natural paper (`#f3f0e8` with `textures/paper-grain.png`), text `#22262a`, Lock and Reroll labels `#454b50`. A solid color band across the top holds the category name. No ruled lines, no tilt, 2px corners, and a soft layered shadow with the light from the upper left. Same on both themes. No corner numbers (the 1 to 9 lock shortcuts still work and are listed in Settings).
- **Band colors** go by a category's position in the deck (1 to 6, repeating): 1 `#dcb958` yellow (text `#22262a`), 2 `#a94f45` red (white text), 3 `#3a6c88` blue (white), 4 `#d08c4e` orange (text `#22262a`), 5 `#527350` green (white), and 6 `#6b5a85` purple (white).
- **Locked cards** get a round metal pin in the band, a flatter shadow, and a solid dark "Locked" button; Reroll is hidden. The pin sits in the middle of the band and moves toward the right end when a long name or small card would put it on top of the name. No tape.
- **Main button** says how many cards will change ("Reroll 4 cards," "Reroll 1 card"). When every card is locked, it's disabled and says "All cards locked."
- **Bottom links** (Copy as text, Share link, Save as image, Full screen) are plain text buttons on the wall.
- **Settings panel, pop-up message, and card backs** are plain, flat surfaces in these colors.
- **Cards deal in** by flipping over from a plain paper back. Keep animations quick (under half a second) and turn them off for users who prefer reduced motion. Keep visible keyboard focus. No sound effects, ever.
- **Fonts:** **Barlow** and **Barlow Condensed** only, self-hosted in `fonts/` (never loaded from Google). Barlow SemiBold or Bold for the card text and category names; Barlow Condensed for the title, deck name, buttons, and small UI. No handwritten or typewriter fonts.
- **Save as image** draws the same look (fabric, paper cards, bands, and pins) on a 1920 x 1080 canvas in `app.js`.
- Avoid the generic "vibe-coded" look: no gradients, glowing buttons, or emoji used as UI decoration (emoji as visual prompts are fine).

## Conventions

- App name and media file names match the subdomain (`cuecard`).
- Gets a box on the portal homepage (mrcomiskeyhomepage repo).
- Always use Oxford commas in any text Claude writes, including card text and UI copy.
- All card text must be school-appropriate.
- Mr. Comiskey vibecodes and has little coding background: explain changes in plain language and keep the code simple and readable.

## How the code is laid out

- Plain static site, no build step: `index.html`, `style.css`, `app.js`, `cards.json`, `fonts/`, and `textures/`.
- URL format: `?deck=project&cards=format.3,source.7&lock=format` (card numbers start at 1; categories missing from `cards` are turned off).
- Card band colors are assigned by a category's position in the deck (1 to 6, repeating), not stored in `cards.json`.
- Browser storage holds only `cuecard-theme` and `cuecard-last-hand` ({ from: starting link, hand: current link }).

## Open items

- Starter card content for each category and deck (Project deck first, for the upcoming end-of-unit project). v1 has starter content for every deck; Mr. Comiskey to review, especially Required technique.
- Visual card images: Mr. Comiskey's deck has its own visual prompts that could be reused if the images are free to use
