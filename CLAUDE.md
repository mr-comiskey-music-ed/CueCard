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

## Look and feel (shared with WordPlay)

WordPlay and CueCard share one look, separate from the Lab apps. These are the creative, "play, not drill" apps.

- **Projector first.** Huge text readable from the back of the room, few controls on screen, and settings tucked into a slide-out side panel. Chromebooks get the same view at a smaller size.
- **Cards everywhere.** Prompts, words, and constraints sit on cards that flip or deal in. Keep animations quick (under half a second) and turn them off for users who prefer reduced motion.
- **Two themes, with a toggle** (remember the choice in the browser; this isn't student data):
  - **Dark = chalkboard:** deep green-black background, a faint chalk-dust texture, and off-white "chalk" text.
  - **Light = whiteboard:** off-white board with faint marker ghosting and dark "marker" text.
- **Color-coding:** in CueCard, categories are color-coded by the index card's paper color, which is the same on both boards. (WordPlay uses chalk colors in dark mode and marker colors in light mode.)
- **Fonts:** **Barlow** throughout (it's what Mr. Comiskey uses across his apps): SemiBold or Bold for the actual words and prompts so they're readable from far away, and Barlow Condensed for buttons and small UI. Special Elite (a worn typewriter face) for card titles, the deck name, settings headings, the tray tags, and notes. Cabin Sketch (chalkboard) and Permanent Marker (whiteboard) for the CueCard title only (subset to the letters "CueCard"). No handwritten fonts for card titles or links (tried Caveat Brush; Mr. Comiskey didn't like it). Self-host the fonts to keep things fast on Chromebooks.
- **Boards and cards (v3):** the page is the board itself. Chalkboard has chalk dust, faint eraser smudges, a wood frame, and a wooden chalk tray. Whiteboard has faint marker ghosting, a metal frame, and a metal marker tray. The sharing links are small cream paper tags (typewriter text, paper-fiber texture, set slightly crooked) on the tray. The wood frame and tray have a calm walnut grain (wavy contour-line grain, not straight streaks; chosen from several options); the whiteboard's are brushed metal. On both boards the cards are pastel colored index cards (yellow, pink, blue, orange, green, and lavender) with faint rules and a header line. Decided: index cards, not sticky notes, and no chalk, marker, or eraser decorations on the tray. Cards sit at slight tilts; locked cards are taped down and sit straight. Dealing and rerolling flip each card over from its blank back. All textures are CSS/SVG drawn by the browser, no image files. No sound effects, ever.
- Avoid the generic "vibe-coded" look: no gradients, glowing buttons, or emoji used as UI decoration (emoji as visual prompts are fine).

## Conventions

- App name and media file names match the subdomain (`cuecard`).
- Gets a box on the portal homepage (mrcomiskeyhomepage repo).
- Always use Oxford commas in any text Claude writes, including card text and UI copy.
- All card text must be school-appropriate.
- Mr. Comiskey vibecodes and has little coding background: explain changes in plain language and keep the code simple and readable.

## How the code is laid out

- Plain static site, no build step: `index.html`, `style.css`, `app.js`, `cards.json`, and `fonts/`.
- URL format: `?deck=project&cards=format.3,source.7&lock=format` (card numbers start at 1; categories missing from `cards` are turned off).
- Card colors are assigned by a category's position in the deck (1 to 6, repeating), not stored in `cards.json`.
- Browser storage holds only `cuecard-theme` and `cuecard-last-hand` ({ from: starting link, hand: current link }).

## Open items

- Starter card content for each category and deck (Project deck first, for the upcoming end-of-unit project). v1 has starter content for every deck; Mr. Comiskey to review, especially Required technique.
- Visual card images: Mr. Comiskey's deck has its own visual prompts that could be reused if the images are free to use
