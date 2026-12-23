# MalayalamLang design guide

MalayalamLang looks like a Kerala private bus: red and yellow paint, heavy
lettering, a driver, a conductor, passengers, tickets and luggage. Learning the
language is a bus trip, and every screen borrows from that one idea.

Read this before designing or building anything new, so it matches what is
already there. `screens/` shows the finished pages and `assets/overview.png`
shows all the artwork on one sheet.

## The idea, and its words

Use the bus words that already exist before inventing new ones.

| Bus thing | What it means in the product |
| --- | --- |
| Bus stand | The three ways in: lessons, games, playground |
| Stop | A lesson. There are ten |
| Road | A level of the bus game. There are fourteen |
| Ticket | Proof of progress: a finished lesson, a program's output |
| Fare | Points in the bus game, ₹10 for each passenger |
| Luggage tag | A variable: a name tied to a value |
| Destination board | A title in Malayalam |
| Driver | Stands for the games |
| Conductor | Hands over the ticket when something is right |
| Kili, the parakeet | Gives hints and says "not yet" |
| Passengers | Fill buses and wait at stops. Decoration only |
| Pass | Your profile page: rank, wallet, stickers, daily trip, paint shop |
| Wallet | Fares to spend, shown in the header on every page |
| Rank | Passenger, Conductor, Driver, Owner, by fares ever earned |
| Star | One to three on each road, for using fewer lines |
| Sticker | A badge for a milestone, kept in the sticker book |
| Daily trip | One small program a day; a stamp for each day done |
| Paint | A bus colour bought with fares; it recolours the side-on bus everywhere |

## Layout

1. **Colour runs edge to edge.** A section is a full-width band or a grid of
   panels that touch. There are no floating cards, no rounded panels and no
   shadows.
2. **Text keeps to the page width.** Inside a band, wrap content in `page`
   (1240px).
3. **Artwork is never cut off.** A bus, person or sign always shows whole. If it
   might not fit, make it smaller or hide it at that width; do not crop it.
4. **One footer**, full width, at the bottom of long pages (`SiteFooter`). Its
   scene has a full sky: sun and clouds by day, moon and stars by night. The
   work screens (lesson, playground, the games) fill the window and have none.
5. **Phones first.** Every screen works at 390px wide with no sideways scroll.
   Under 768px there is a bottom tab bar; leave room for it with `--tabs`.
6. **Square corners** on bands, panels and tiles. Only buttons and small
   controls are rounded (10px).

## Colour

The values are in `tokens.json`. In code, use the Tailwind names, never raw hex
for anything that changes with the theme.

- **Red** (`bg-bus`) is for the main action on a screen, and for the logo. Use
  it once per view where you can.
- **Yellow** (`bg-sun`) highlights: the task band in a lesson, the chosen
  answer, a banner.
- **Dark green-black** (`bg-board` with class `board`) is where code lives. It
  stays dark in the light theme too.
- **Paper colours** (`bg-paper-yellow`, `-pink`, `-green`, `-blue`) are for
  tickets and tiles. Rotate them; do not give them meanings.
- **Sky** `#bfe6f1` and **grass** `#86bf6d` are fixed panel colours.
- Text on a fixed colour is `text-paint` (dark) or white, so it reads the same
  in every theme.

There are three themes: day, night (`.dark`) and black (`.amoled`). Style both
dark ones at once with the `dark-theme:` variant. Scenery colours follow the
theme; when a scene sits on a panel that stays light, add class `day` to that
panel so the hills and palms stay in daylight too.

Feedback has three colours and each has its character:

| Kind | Classes | Who appears |
| --- | --- | --- |
| Right | `bg-good text-good-ink` | The conductor with a ticket |
| Not yet, or a hint | `bg-hint text-hint-ink` | Kili |
| Mistake in the code | `bg-bad text-bad-ink` | A cross |

Use the `Verdict` component for all three. It is a full-width band, never a
pop-up.

## Type

- One family, **Anek Malayalam**, for Malayalam and English. **IBM Plex Mono**
  for code.
- Headings, big numbers and anything "painted on the bus" use class `painted`
  (weight 800, slightly narrow). Section headings use `heading`.
- Body text is 17px or larger. Nothing smaller.
- Malayalam text gets `lang="ml"`.
- Sentence case everywhere. No capitals for emphasis, no emoji.

## Writing

- Plain, friendly English, short sentences. Say what to do next.
- Malayalam for the joyful moments and names: "ശരിയാണ്!", "എത്തി!", stop and
  bus signs.
- Use the bus words from the table above: "Next stop", "Next road", "Ticket 3 is
  yours".
- Never blame. "Not yet" and a specific hint, not "Wrong".

## Components to reuse

All paths are under `apps/playground/src/`.

| Need | Use |
| --- | --- |
| Top bar and phone tabs | `components/SiteHeader.tsx` |
| Footer | `components/SiteFooter.tsx` |
| A button | classes `button` plus `button-bus`, `button-ink`, `button-white`, `button-plain` or `button-quiet` |
| A small icon or text control | class `icon-button` (44px target) |
| Right / not yet / mistake band | `components/Verdict.tsx`, `components/ProblemCard.tsx` |
| Progress along a road | `components/RouteStrip.tsx` |
| Top bar inside a game | `components/games/GameBar.tsx` (`GameBar`, `LevelMenu`, `RoundTabs`) |
| Game tiles with progress | `components/games/GameTiles.tsx` |
| Code that is shown, not edited | `components/HighlightedCode.tsx` inside a `board` area, or `on-paper` on white |
| The editor | `components/CodeEditor.tsx` |
| Run and Stop | `components/RunButton.tsx` |
| A printed ticket | `components/home/BusTicket.tsx`, `components/Output.tsx` |
| A drop-down list | `components/Menu.tsx` |
| Wallet, rank and sticker rules | `lib/pass.ts` (all amounts and thresholds live here), read with `hooks/usePass.ts` |
| A sticker | `StickerDisc` in `components/art/Stickers.tsx` |
| Who you are at a rank | `RankPicture` in `components/art/Ranks.tsx` |
| Star rating | `Stars` in `components/games/GameBar.tsx` |
| "New sticker" and "new rank" news | `components/PassNews.tsx`, shown on every page |
| Icons | `lucide-react`, stroke 2.2 to 3 |

If something close exists, extend it. Add a new component only when nothing
fits, and build it from the same classes.

## Artwork

The drawings are flat shapes with no outlines and no gradients, in the colours
from `tokens.json`. The React components in `components/art/` are the source;
the SVG files in `assets/` are copies for use outside the app (slides, posters,
the README, design tools).

| File in `assets/` | Component |
| --- | --- |
| `characters/passenger-*.svg` | `Passenger who="ammamma \| kid \| chettan \| chechi \| student"` in `art/Crew.tsx` |
| `characters/driver.svg` | `Driver`, `DriverPicture` |
| `characters/conductor.svg`, `conductor-at-door.svg` | `Conductor`, `ConductorPicture`, `DoorConductor` |
| `characters/kili.svg` | `Kili`, `KiliPicture` |
| `luggage/*.svg` | `Luggage kind="trunk \| case \| sack \| basket"`, `TaggedLuggage` in `art/Luggage.tsx` |
| `bus/bus-side.svg` | `LineBus` in `art/LineBus.tsx` |
| `bus/bus-front.svg`, `bus/shelter.svg` | `BusFront`, `Shelter` in `art/BusStand.tsx` |
| `scenery/*.svg` | `Palm`, `House`, `Boat`, `Flower`, `Cloud` in `art/Scenery.tsx` |
| `scenes/bus-stop.svg` | `components/BusStopScene.tsx` |
| `scenes/conductor-at-stop.svg` | `components/StopScene.tsx` |
| `logo/logo.svg` | `LogoMark` in `art/Logo.tsx`, `public/logo.svg`, `app/icon.svg` |

### People

- Everyone shares one head (an oval 46 wide, drawn around the chin) and one
  face: `Ears` behind, then `Face` on top, with a mood of `smile`, `grin`,
  `calm` or `moustache`.
- Hair, clothes and one or two details tell them apart: a bindi and earrings,
  jasmine in the hair, headphones, a school tie, a cap.
- Skin is one of the five browns in `tokens.json`. Features are `#1d1512`.
- A new person is a new entry in `LOOKS` in `art/Crew.tsx`, built the same way.
  Do not draw a person in a different style anywhere else.
- The driver and conductor wear khaki. The conductor carries a leather bag and
  a ticket.

### Movement

Small and looping: `art-bob`, `art-sway`, `art-wave`, `art-blink`, and
`bus-idle` when a bus is hovered. The bus in the footer drives across and
comes round again (`bus-pass`). Nothing flashes or flies in. All of it stops
when the device asks for reduced motion; the rule for that is already global.

### Stickers

A sticker is a small picture, drawn 100 by 100, on a round or toothed disc with
a white die-cut edge, turned a few degrees. Earned ones sit on a paper-colour
tile; ones still to find are grey with a lock. A new sticker is a new entry in
`STICKERS` in `lib/pass.ts` and in `ART` in `art/Stickers.tsx`.

### Bus paint

The side-on bus takes its body colour from the CSS variable `--bus-paint`
(Kerala red when unset). Set it on a wrapper to show a bus in another paint.
New paints go in `PAINTS` in `lib/pass.ts`; keep the yellow stripe readable
against them.

### Teaching patterns

These are what make the product more than lessons with points. Reuse them; do not invent a second way to do the same job.

- **Watch it run** (`components/WatchRun.tsx`, `lib/trace.ts`). A program is stepped line by line. Each variable is a tagged bag on the bus roof (`components/art/RoofRack.tsx`); a changed value flips the tag, a new one is marked "new". The current line is tinted in the editor with a small bus in the margin. Kili says what the line did in one plain sentence. Use `compact` when it sits under an editor.
- **Type in Manglish** (`lib/typing.ts`, `components/TypingToggle.tsx`). A keyword typed in English letters turns into Malayalam once it is finished. It never touches text in quotes, comments, pasted code, or a program already written in Manglish. Any new editor passes the toggle's state to `CodeEditor`.
- **The district route** (`components/TownSigns.tsx`, `lib/lessons.ts`). The 14 stops are Kerala's 14 districts in order, Thiruvananthapuram to Kasaragod. Every lesson has a `town`, an English `townEn` and a short `story` set in that place. The town is the page heading; the topic sits above it. Signs at either end of the row stay inside the page.
- **Hear it** (`components/HearButton.tsx`). A keyword chip with a speaker button, on `bg-paper-blue`.
- **Breakdown** (`app/games/breakdown`, `components/games/BreakdownScene.tsx`). A bus stopped at the roadside: smoke, warning triangle, cone, toolbox, the driver saying അയ്യോ!. Output is shown as two torn tickets stamped RIGHT and WRONG. Repairs are spare-part tags with a pointed left end. When mended the smoke and roadside kit go and the driver says പോകാം!.
- **One-press fixes** (`lib/errorHelp.ts`, `components/ProblemCard.tsx`). When a bracket or quote mark is missing, the red band offers a button such as "Add the missing )". A fix is offered only if the program really reads further with it. Buttons that repair carry the wrench icon.
- **Ask a question** (`ചോദിക്കുക`, `lib/program.ts`, `components/Output.tsx`). The question appears on the output ticket on `bg-paper-yellow` with a text box; question-and-answer lines print in blue. Pages that show no ticket cannot ask.
- **Editor help** (`lib/monacoLanguage.ts`, `lib/words.ts`). Pointing at a keyword or command shows both spellings and its meaning. A page that gives programs extra commands passes them to `CodeEditor` as `words`, so they complete and swap from Manglish too.
- **Draw with code** (`app/draw`, `lib/draw.ts`, `components/DrawPaper.tsx`). White square paper with faint dots on a sky band, a yellow arrow for the pen, Kili's note on `bg-sun` below. Pen colours come from the product palette only.
- A scene that must fill a box of any shape uses `preserveAspectRatio="xMidYMax meet"` with land and road drawn far past the edges, so nothing is cropped.

### The logo

The letter മ drawn as the front of a red bus. Keep clear space of a quarter of
its width around it. Do not recolour it, tilt it or put it on red; on red or
dark backgrounds use the white version in `logo/app-icon.png` as the model.

## Accessibility

- Text contrast is at least 4.5 to 1. Check new colour pairs.
- Anything pressed is at least 44px tall and wide.
- Everything works from the keyboard and shows a visible focus ring.
- Decorative artwork has `aria-hidden="true"`. Artwork that carries meaning has
  a label.
- Do not rely on colour alone: a done step has a tick as well as yellow.

## Checklist for a new screen or feature

1. Does it use a bus word and an existing component before a new one?
2. Are the sections full-width bands with square corners and no shadows?
3. Is every drawing whole at 390px, 768px and 1440px wide?
4. Does it read well in day, night and black themes?
5. Is code on a `board` area, with headings in `painted`?
6. Are right, not-yet and mistake shown with `Verdict` and the right character?
7. Is every target 44px, with a focus ring, and no sideways scroll on a phone?
8. Do `pnpm --filter @malayalamlang/playground exec tsc --noEmit`, `lint`,
   `test:run` and `build` pass?

## Keeping this folder current

- Change colours and classes in `globals.css` and `tailwind.config.js`, then
  update `tokens.json` and this guide in the same change.
- Change a drawing in `components/art/`, then export the SVG again and replace
  the file in `assets/`.
- After a visible change to a main page, replace its picture in `screens/`.
