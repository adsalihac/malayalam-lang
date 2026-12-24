# Marketing kit: graphics

Ready-to-post pictures for every channel, all drawn from one template in the product's own style.
Nothing here shows a web address or the word "free"; put the link in the post text.

| Where | File | Size |
| --- | --- | --- |
| Instagram post | `instagram/post-launch-1080x1080.png`, `post-launch-1080x1350.png` | square, 4:5 |
| Instagram / WhatsApp story | `instagram/story-1080x1920.png` | 9:16 |
| Instagram carousel A, "Six words" (8 slides) | `instagram/carousel-a-six-words/01..08.png` | 1080x1350 |
| Instagram carousel B, "First program" (5 slides) | `instagram/carousel-b-first-program/01..05.png` | 1080x1350 |
| Instagram carousel C, "14 districts" (6 slides) | `instagram/carousel-c-14-districts/01..06.png` | 1080x1350 |
| Facebook / WhatsApp post | `facebook-whatsapp/post-1200x1200.png` | square |
| X post | `x/post-1600x900.png` | 16:9 |
| X profile header | `x/header-1500x500.png` | text sits on the right, clear of the profile photo |
| LinkedIn post | `linkedin/post-1200x627.png` | |
| LinkedIn profile banner | `linkedin/profile-banner-1584x396.png` | |
| LinkedIn page cover | `linkedin/page-cover-1128x191.png` | |
| Medium story image | `medium/story-image-1500x750.png` | |
| Medium article cover | `medium/articles/01-why.png` | 1500x750; text in `../content/medium.md` |
| Medium publication header | `medium/publication-header-1500x375.png` | |
| Product Hunt thumbnail | `product-hunt/thumbnail-240x240.png` | |
| Product Hunt gallery (5 pictures, in order) | `product-hunt/gallery-1..5-*.png` | 1270x760 |
| YouTube channel banner | `youtube/channel-banner-2560x1440.png` | text inside the middle safe area |
| Link preview (Open Graph) | `web/open-graph-1200x630.png` | |
| Profile picture | `profile/avatar-800x800.png` | |
| Support post (Buy Me a Coffee) | `support/post-1080x1080.png`, `post-1080x1350.png`, `story-1080x1920.png`, `x-post-1600x900.png`, `linkedin-post-1200x627.png` | text in `../content/buy-me-a-coffee.md` |
| Video covers | `../videos/covers/` | long 1920x1080, YouTube 1280x720, short 1080x1920 |

## Where the words come from

- Every code sample was run through the real compiler and the output shown is what it printed.
- The 14 districts and their lesson topics are the course's own (`apps/playground/src/lib/lessons.ts`).
- The carousel end slides use the comment word **CODE** from `../content/instagram.md`.
- The Product Hunt error picture shows the wording of the app's missing-bracket message in English.

## Changing or adding a graphic

Words and sizes live in `src/kit-spec.js`, the drawing in `src/kit.html`. Then export:

```bash
cd marketing/kit/src && node kit.cjs            # everything
node kit.cjs carousel-a                         # only files whose name contains this
```

`kit.cjs` needs `PLAYWRIGHT_CORE` and `CHROME` set, the same as the videos' render scripts.
Preview one in a browser: `src/kit.html?id=instagram/post-launch-1080x1080`.
