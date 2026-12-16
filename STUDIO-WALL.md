# Studio wall: the shared guide for CueCard and WordPlay

CueCard (cuecard.mrcomiskey.com) and WordPlay (wordplay.mrcomiskey.com) are one family: the "Studio wall" apps. This file describes everything they share. **The same file lives at the top of both repos.** It is the source of truth for the look, the voice, how prompts are framed, and the shared features.

**Before any change ships**, check it against this file:

- Does it use the colors, fonts, sizes, and motion below?
- Does the copy sound like the voice below?
- Would the same feature look and behave the same way in the other app?

If a change alters a shared rule, update this file **in both repos** in the same session, and make the matching change in the other app (or add it to "Known differences" at the bottom).

## 1. Creative philosophy

Both apps get students past the blank page and making something within seconds: hand out a random constraint, ask for a fast choice, and stay out of the way.

- **Play, not drill.** No scores, grades, streaks, right answers, or praise for "correct" work. Nothing is checked.
- **Constraints are gifts.** A random limit is a reason to start, not a test.
- **Commit and keep moving.** Lock what you like and reroll the rest; skip a word and land the next one. Don't be precious about the first idea.
- **The work happens elsewhere.** The apps give prompts. Writing, beats, and mixes happen in notebooks, Docs, and Soundtrap. No text areas for student work, and no saved work.
- **Light and playful content.** Silly topics, everyday Chicago and school life. Personal or heavy prompts (mental health, family, "Where I'm From," letters to a younger you) stay in Mr. Comiskey's slide deck.
- **Original and school-safe.** No real song lyrics. Nothing inappropriate or easily read as innuendo; when in doubt, leave it out.

**Hard constraints (both apps)**

- No student data: no names, accounts, backend, or identifying analytics.
- Stateless: the whole setup lives in the URL, so one posted link gives the whole class the same roll.
- Browser storage holds only things that aren't student data: `<app>-theme`, and CueCard's last hand of card numbers.
- Plain static sites, no build step. Light enough for school Chromebooks (1366 x 768).
- Projector first. Deploy after class ends.

## 2. Visual design

The rule for every choice: **naturalistic, not kitschy.** The materials and light look real (fabric, paper, a metal pin); the type and buttons stay plain. No gradients, glows, frames, trays, chalk dust, tilt, ruled lines, or emoji used as decoration (emoji as visual prompts are fine).

### Colors

| Name in the CSS | What it is | Dark | Light |
| --- | --- | --- | --- |
| `--wall` | Wall under the fabric photo | `#3a3e42` | `#c8c2b6` |
| `--fabric` | Fabric photo | `textures/fabric-dark.jpg` | `textures/fabric-light.jpg` |
| `--text` | Text on the wall | `#f3f1ea` | `#22262a` |
| `--deck-text` | Deck or mode name, small wall text | `#d3d6cf` | `#33383c` |
| `--button` / `--button-text` | Main button | `#f3f1ea` / `#22262a` | `#22262a` / `#ffffff` |
| `--panel` / `--panel-text` / `--panel-muted` | Settings panel | `#2b2f33` / `#f3f1ea` / `#c3c7c0` | `#f3f0e8` / `#22262a` / `#454b50` |
| `--line` | Outlines on the wall and panel | `rgba(243, 241, 234, 0.35)` | `rgba(34, 38, 42, 0.3)` |
| `--low-time` | A timer in its last 10 seconds | `#e58a7f` | `#a94f45` |
| `--paper` | Paper card, with `textures/paper-grain.png` | `#f3f0e8` | same |
| `--ink` / `--ink-soft` | Card text / smaller card text | `#22262a` / `#454b50` | same |
| `--ink-faint` | Lighter text on paper (near rhymes), still 5:1 on paper | `#5f6468` | same |
| `--ink-line` | Outlines drawn on paper | `rgba(34, 38, 42, 0.35)` | same |
| (card back) | Plain paper back, app name in `#b7b2a6` | `#e6e2d8` | same |

**Band colors** (both apps, both themes): `--band-1` yellow `#dcb958` (text `#22262a`), `--band-2` red `#a94f45` (white), `--band-3` blue `#3a6c88` (white), `--band-4` orange `#d08c4e` (text `#22262a`), `--band-5` green `#527350` (white), `--band-6` purple `#6b5a85` (white).

Both apps set a band color with `data-color="1"` to `"6"`.

- CueCard: by a category's position in the deck (1 to 6, repeating). In CueCard the color only tells neighboring cards apart; it doesn't mean anything, so the same category can be a different color in another deck. Seven or eight cards go four across, so cards of the same color never touch.
- WordPlay: colors carry meaning and never change. Lyric Prompt groups Starters yellow, Collisions red, Technique blue, Story shapes green. Rhyme Board families yellow, red, blue. Battle sides A yellow, B blue. Start cards Word Flow yellow, Lyric Prompt red, Rhyme Board blue.

### Type

- **Barlow** 600 and 700: anything read from across the room (card text, prompts, words, band labels).
- **Barlow Condensed** 500, 600, and 700: app title, deck or mode name, buttons, settings, and small UI.
- Self-hosted in `fonts/`, never loaded from Google. No other fonts. Preload Barlow 700 and Barlow Condensed 600.
- Sizes use `clamp()` tuned at 1366 wide and growing on a projector. Title `clamp(1.8rem, 2.78vw, 3.6rem)` Condensed 700. Deck or mode name `clamp(1.15rem, 1.76vw, 2.3rem)` Condensed 600. Bottom links about `clamp(1.05rem, 1.39vw, 1.8rem)`.

### Spacing and shape

- Page edges `clamp(16px, 3.22vw, 64px)`; top bar `clamp(10px, 1.02vw, 22px)` from the top; gap between cards `clamp(16px, 2.05vw, 40px)`.
- Cards: 2px corners. Buttons, chips, inputs, and pop-up messages: 5px corners.
- Tap targets at least 44px tall (chips in the panel at least 40px). A smaller look, like CueCard's dark "Locked" pill, sits inside a 44px button.
- **Read from the back of the room:** on a 1366 x 768 screen, aim for main words on a card of about 30px or more and band labels of at least 16px, even with the most cards. Only extra-long text shrinks below that, just enough to fit. Bigger screens scale up from there.

### Components

- **Paper card:** paper with grain, a solid band across the top holding the label (Barlow 600), and a soft three-layer shadow lit from the upper left. Dark: `0 1px 1px .36, 2px 4px 6px .29, 5px 14px 26px .29`. Light: the same with `.22, .18, .18`.
- **Main button:** one solid button per screen in the main button colors, Barlow Condensed 600. Everything else is outlined or plain, including the beat player's Play button.
- **Outlined button** (secondary actions on the wall): transparent with a 2px `--line` border that turns `--text` on hover.
- **Bottom links:** plain text buttons on the wall that underline on hover.
- **Icon buttons:** 46px square, transparent, faint gray wash on hover. Settings is three lines.
- **Settings panel:** a flat surface, at most 400px wide, sliding in and out from the right over a 35% black scrim. Heading "Settings," section headings in Condensed 700 muted. Choices are chips (class `chip`, outlined, filled when `aria-pressed="true"`). On/off settings are plain checkboxes. Theme, then Keyboard, are the last two sections. Opening it moves keyboard focus to Close, Tab stays inside it, and closing it puts focus back on the settings button.
- **Pop-up message:** main button colors, Condensed 600 at 1.3rem, centered near the bottom, fades in 150ms, stays 2.2 seconds. A message can end with an underlined **Undo** button; those stay 5 seconds.
- **Pin (CueCard):** a round metal pin in the band of a locked card, with a flatter shadow.
- **Mode tabs (WordPlay):** three strips centered in the top bar, each in its mode's band color. The current mode is in full color with the card shadow; the others are gray, faded, and flat until you point at them. No underline.
- **Deck menu (CueCard):** the deck name drops down a small menu of decks in the panel's colors.
- **Inputs on the wall (WordPlay):** paper-colored with a small inset shadow.
- **Beat player (WordPlay):** tucked behind a "Beat" bottom link; it opens just above the bottom links on a flat surface in the panel's colors. While it's closed the link reads "Beat (playing)" when the beat is on. Clicking anywhere else or Escape closes it, and the beat keeps playing.
- **A space to write (WordPlay prompts):** a blank line a student fills in is a shaded box with a dashed edge and a faint "your line," so it reads as a place to write, not as a ruled line on the page.
- **Small labels sit above what they label** (like "Couplet 1," "Nouns," or "Starters if you get stuck"), in Barlow Condensed and the softer ink, never underlined.

### Motion

- Cards **deal in by flipping over from a plain paper back** (420ms, ease-out). CueCard staggers cards by 35ms.
- **Opening a WordPlay mode** is the one longer move: the new mode's own cards fly in from the picked start card or tab, flipping over from their paper back on the way (600ms each, 90ms apart when there are two or three cards). On the start screen the other cards fade out first (150ms). Mr. Comiskey asked for this slower reveal into the real cards.
- A card that is itself a button may lift 3px on hover.
- Panel slides 200ms; messages fade 150ms. Everything else stays under half a second.
- All animation turns off for people who prefer reduced motion.
- No sound effects, ever (a beat or click track the user starts is not a sound effect).

## 3. Voice and tone

The apps talk like a relaxed music teacher at the front of the room: short, plain, and a little playful. They tell you what happens; they don't cheer or grade.

- **Plain verbs on buttons**, sentence case: "Reroll 4 cards," "New prompt: random," "Copy as text," "Full screen."
- **Pop-up messages say what happened, then what it means**, joined by a colon: "Link copied: everyone who opens it gets these cards." No period on a one-phrase message.
- **Errors say what went wrong and what to try:** "Couldn't make the image. Try again."
- **No praise or judgment** ("Nice work," "Great job," "Pens down"). State the next move: "Press Go again for another round."
- **No exclamation points in UI copy.** Prompt content can have the odd playful one.
- **Oxford commas, always.**
- **Simple teacher words:** link, class link, deck, card, bars. No codes on the main screen.

### Shared words

| Action | Word |
| --- | --- |
| Copy the link to the current setup | **Share link** (bottom link); message "Link copied: everyone who opens it gets these ..." |
| Copy the content for Classroom | **Copy as text** (a whole hand), **Copy prompt** (one prompt) |
| Download a picture | **Save as image**; message "Image saved" |
| Full screen | **Full screen** / **Exit full screen** |
| Settings | **Settings** |
| Themes | **Dark**, **Light** |
| End of a timer | **Time's up** |
| Take back the last big change | **Undo** (in the pop-up message) |

## 4. How prompts are framed

A prompt is a constraint plus permission: one concrete thing to do, then out of the way. A student should be able to start within 30 seconds.

- **Concrete and specific:** "A sandwich with big dreams," "The Red Line stopped between two stations..."
- **Silly beats serious.** Everyday life, Chicago, school, food, and sports.
- **One instruction, then optional help.** WordPlay: instruction in the title, help in a smaller tip. CueCard: one constraint per card.
- **Give permission:** "Weird is good. No rhymes required." Help (Lifeline, tips) is offered, never required.
- **Measure in music terms:** bars, BPM, chords, tracks, notes. Use "bars" for length.
- **Card text is a fragment** with no end punctuation ("Start with the chorus"). **Prompt titles are sentences** ending in a period or a colon.
- **Emoji only as the prompt itself** (CueCard's Visual cards).
- **Content lives in a plain, editable file:** `cards.json` (CueCard) and `js/prompts-content.js` (WordPlay).

## 5. Shared features and patterns

- **Page layout:** top bar (title on the left; CueCard's deck name or WordPlay's mode tabs; the settings icon on the right), cards in the middle, plain links along the bottom of the wall. The title is never the only way home: WordPlay's tabs show where you are.
- **Few controls on screen;** everything else in Settings. Escape or the scrim closes it.
- **Nothing scrolls** on a laptop or projector: every screen is sized to fit (cards, boards, and prompts shrink their text just enough). Only phones scroll.
- **One link reproduces the screen** (settings, roll or seed, and locks).
- **Deal, keep, redraw:** new content flips in; keep what you like, redraw the rest.
- **Undo the big changes:** rerolling a whole hand, switching decks, or "New words for everyone" shows a pop-up message with Undo, so a stray key press never loses something the class was using. Small changes (one card, one prompt) don't need it.
- **Save as image:** a bottom link (in each WordPlay mode that can make a picture), a PNG drawn in the browser, 1920 wide (CueCard 1920 x 1080; WordPlay at least 1080 tall, taller for long boards), with the app title and deck or mode name across the top, the fabric wall, paper cards, and bands. Nothing is uploaded.
- **Theme toggle** "Dark" and "Light," saved as `<app>-theme`, applied before the page draws.
- **Keyboard:** Space does the main action (CueCard rerolls; WordPlay plays or pauses the beat), F full screen, Escape closes Settings. WordPlay also uses the left and right arrows to skip the beat 5 seconds back or ahead. Listed in Settings.
  - Shortcuts never override a focused control: Space or Enter on a focused button presses that button, and typing in a text box never triggers a shortcut.
  - After a mouse click, the button lets go of focus, so the shortcuts keep working.
  - After a keyboard press redraws the cards, focus goes back to the same button.
- **Screen readers** hear only what changed (for example, "Topic locked"), never the whole screen again.
- **Timers** are optional and start Off (WordPlay only; CueCard has none by request).
- **Visible keyboard focus** on everything: a 3px outline, 2px out, in the text color of the surface it sits on (`--text` on the wall, `--ink` on paper, `--panel-text` in the panel), so it always shows up.
- **Phones are a nice-to-have:** under 700px wide, cards stack and the page scrolls.

## 6. Known differences

Kept on purpose:

- WordPlay has timers; CueCard doesn't (its "pencils down" screen was removed by request).
- CueCard's main button is in the top bar; WordPlay's sits under the card with outlined buttons beside it, because it has more to control.
- CueCard remembers the last hand in the browser; WordPlay's seeded class link already brings everything back.
- CueCard's band colors follow position; WordPlay's carry meaning (see Band colors).
- CueCard's Full screen hides each card's Lock and Reroll buttons until you point at the card, to make room for bigger words. WordPlay's Full screen just fills the screen.

Still to align: nothing right now.
