# Other channels

## Hacker News (Show HN)

**Title:** Show HN: MalayalamLang – a programming language with Malayalam keywords

**Text:**
I built a small language that uses Malayalam keywords (Malayalam is spoken by about 35 million people, mostly in Kerala, India) and a browser playground that teaches it.

A program looks like this: കാണിക്കുക("ഹലോ, ലോകം!")

Things that might be interesting:
- It compiles to JavaScript (lexer, parser and transpiler in TypeScript).
- Every keyword also has a Latin-letter spelling ("Manglish"), and the editor swaps it to Malayalam script as you type, so no special keyboard is needed.
- Compiler errors are rewritten as plain sentences in two languages, and for a missing bracket or quote the site tries the fix, recompiles, and only offers it if it helps.
- Lessons are laid out as a bus route across Kerala's 14 districts; there are five small games and a turtle-style drawing page.

Playground: https://malayalam-lang.adsalihac.dev
Code (MIT): https://github.com/adsalihac/malayalam-lang

I would like feedback on the language design and on whether the first lessons make sense to someone who does not read Malayalam (there is English alongside).

Notes: post it yourself, from your own account, and stay for the comments. No reference tags on the link here. Check the speaker figure before posting; "about 35 million" is the commonly quoted number.

## Reddit

- r/Kerala: lead with the idea and the short video. Title: "മലയാളത്തിൽ കോഡ് എഴുതാൻ ഒരു ഭാഷ ഉണ്ടാക്കി. Free, in the browser." Read the subreddit's self-promotion rule first.
- r/ProgrammingLanguages: lead with design. Title: "A teaching language with Malayalam keywords: transliteration-as-you-type and repairable errors". Talk about the lexer handling two spellings per keyword and how fixes are verified.
- r/developersIndia, r/learnprogramming (check rules; many allow projects only on set days).

One subreddit a day at most. Reply to everything.

## Telegram and Facebook groups

Same text as the WhatsApp message in [whatsapp.md](whatsapp.md), with the short video. Good places: Kerala developer communities, teacher groups, college tech clubs. Ask an admin before posting.

## dev.to / Hashnode article

**Title:** Building a programming language in Malayalam: what the compiler was the easy part of

Outline:
1. Why: the first hour of coding in a second language.
2. The keyword table, and one spelling in two scripts.
3. Swapping Manglish to Malayalam inside the editor without fighting auto-closing brackets.
4. Turning "Expected COMMA but got EOF" into a sentence and a button.
5. Running learners' programs safely in a worker, including programs that ask questions.
6. A syllabus as a bus route.
7. What I would do differently, and how to try this for your language.

## Communities worth a personal note (not a broadcast)

- Swathanthra Malayalam Computing (Malayalam language technology volunteers).
- Kerala's school IT and free-software education people.
- College coding clubs and Malayali tech meetups.

Write each one a short, personal message asking for feedback. These are suggestions; confirm the right contact yourself.
