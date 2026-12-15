# CueCard redesign: Studio wall

Restyle CueCard to match the mockups in this folder. This changes the **look only**. Dealing, locking, rerolling, links, browser save, keyboard shortcuts, and `cards.json` all keep working as they do now.

**The rule for every choice: naturalistic, not kitschy.** The materials and light look real. The type and buttons stay plain.

## Files

- `mockup-dark.png`, `mockup-light.png`: the target, at 1366 x 768 (Chromebook size).
- `mockup-dark.html`, `mockup-light.html`: the same screens with exact sizes, spacing, and shadows. They are static pictures of the design, so take values from them and don't copy their structure over the app's.
- `fabric-dark.jpg`, `fabric-light.jpg`, `paper-grain.png`: the textures. Copy them into a `textures/` folder in the repo.

## Colors

| | Dark | Light |
| --- | --- | --- |
| Wall (under the fabric image) | `#3a3e42` | `#c8c2b6` |
| Text on the wall | `#f3f1ea` | `#22262a` |
| Deck name | `#d3d6cf` | `#33383c` |
| Main button | `#f3f1ea`, text `#22262a` | `#22262a`, text `#ffffff` |

Cards are the same on both walls: paper `#f3f0e8`, text `#22262a`, and Lock and Reroll labels `#454b50`.

Category bands, in deck order (replacing the six pastel papers):

| Slot | Band | Text on band |
| --- | --- | --- |
| 1 | `#dcb958` yellow | `#22262a` |
| 2 | `#a94f45` red | `#ffffff` |
| 3 | `#3a6c88` blue | `#ffffff` |
| 4 | `#d08c4e` orange | `#22262a` |
| 5 | `#527350` green | `#ffffff` |
| 6 | `#6b5a85` purple | `#ffffff` |

Slot 6 is not in the mockups, because the Project deck has five cards. Check it in a deck with six or more.

## What changes

1. **Background:** the fabric image covers the whole page. Remove the wood and metal frames, the tray, chalk dust, smudges, and marker ghosting. Load only the current theme's fabric image.
2. **Cards:** natural paper with a solid color band across the top holding the category name. No ruled lines, no tilt, and 2px corners. Use the soft layered shadow from the mockups, with the light coming from the upper left.
3. **Locked cards:** a round metal pin in the band, a flatter shadow, and a solid dark "Locked" button. Remove the tape. Hide Reroll on locked cards.
4. **Pin:** keep it clear of the category name when names are long or cards are small. Move it toward the right end of the band if needed.
5. **Fonts:** Barlow and Barlow Condensed only, from the existing `fonts/` folder (the mockups load them from Google, but the app should not). Remove Special Elite, Cabin Sketch, and Permanent Marker, plus their font and license files.
6. **Main button:** say how many cards will change, like "Reroll 4 cards" or "Reroll 1 card". When every card is locked, disable it and say "All cards locked".
7. **Bottom links:** plain text buttons on the wall, with no paper tags.
8. **Corner numbers:** removed from the cards. The 1 to 9 lock shortcuts still work, and Settings still lists them.
9. **Theme names:** "Dark" and "Light" instead of "Chalkboard" and "Whiteboard". Keep the saved values `dark` and `light` so saved choices still work.

## Easy to miss

- **Save as image** draws its own picture in `app.js`, so it needs the new look too: fabric, bands, pin, and no tilt.
- **Settings panel, pop-up message, and card backs** (seen during the flip) still use the old look. Give them plain surfaces in the new colors.
- **Card text** should keep sizing itself to the card. Test with 1, 4, 5, 6, and 8 cards showing (the Songwriting deck has 8 categories), the longest card in `cards.json`, and emoji cards.
- Keep the flip animation, the reduced-motion setting, visible keyboard focus, and the phone layout.

## Finishing up

- Update "Look and feel" in `CLAUDE.md` and the matching lines in `README.md`. This replaces the chalkboard, whiteboard, tray, typewriter, and "no image files" decisions.
- WordPlay shares the old look. Don't change it here, but note in `CLAUDE.md` that it needs to match.
- Work on a branch and share a preview link. Merge only when Mr. Comiskey approves, and not while students are using the app.
- Build on this branch (`studio-wall-look`). Before merging, delete the `design/` folder so the mockups don't end up on the live site. The app should use its own copies of the textures in `textures/`.
