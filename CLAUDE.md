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

CueCard and WordPlay share one look, voice, and set of patterns, written down in **`STUDIO-WALL.md`** at the top of this repo (an identical copy lives in WordPlay). That file is the source of truth for colors, fonts, cards, motion, copy, and prompt framing.

**Before any change to the look, UI copy, prompts, or shared features, check it against `STUDIO-WALL.md`.** If the change alters a shared rule, update `STUDIO-WALL.md` in both repos (CueCard and WordPlay) in the same session, and keep the two copies identical.

CueCard-only details:

- **Locked cards** get a round metal pin in the band, a flatter shadow, and a solid dark "Locked" button; Reroll is hidden. The pin sits in the middle of the band. If any name in the hand would run into it (a long name or small cards), every pin in the hand moves to the right end, so the pins always line up. No tape.
- **Main button** says how many cards will change ("Reroll 4 cards," "Reroll 1 card"). When every card is locked, it's disabled and says "All cards locked."
- **Bottom links:** Copy as text, Share link, Save as image, and Full screen.
- No corner numbers on cards (the 1 to 9 lock shortcuts still work and are listed in Settings).
- **Deck menu:** clicking the deck name drops down a small menu of decks (the same choices are also in Settings).
- **Undo:** rerolling the whole hand or switching decks shows a pop-up message with an Undo button (also Ctrl+Z). It remembers one step, in the page's memory only.
- **Full screen** hides each card's Lock and Reroll buttons until you point at the card, so the words get more room.
- Seven or eight cards are laid out four across.
- **Save as image** draws a 1920 x 1080 picture in `app.js`.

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
