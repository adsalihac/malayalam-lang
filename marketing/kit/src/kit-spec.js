/* Every graphic in the kit: its size, layout and words. Loaded by kit.html (to draw) and kit.cjs (to export). */
(function (root) {
  const ML_TAG = 'മംഗ്ലീഷിൽ ടൈപ്പ് ചെയ്താൽ മതി';
  const EN_TAG = 'Write code in Malayalam. Type it the way you text it.';
  const HELLO = { code: ['<b>കാണിക്കുക</b>(<i>"ഹലോ!"</i>)'], out: ['ഹലോ!'] };
  const Y = '#ffc629', CREAM = '#f6edd2', PY = '#ffe07a', PP = '#f9c3d4', PG = '#b9e3ae', PB = '#b5def0';
  const items = [];
  const add = (id, w, h, layout, o) => items.push(Object.assign({ id, w, h, layout }, o || {}));

  // ---- one picture per channel ----
  add('instagram/post-launch-1080x1080', 1080, 1080, 'stack', { tag: ML_TAG });
  add('instagram/post-launch-1080x1350', 1080, 1350, 'stack', { tag: ML_TAG });
  add('instagram/story-1080x1920', 1080, 1920, 'stack', { tag: ML_TAG });
  add('facebook-whatsapp/post-1200x1200', 1200, 1200, 'stack', { tag: ML_TAG });
  add('x/post-1600x900', 1600, 900, 'hero', { tag: EN_TAG });
  add('linkedin/post-1200x627', 1200, 627, 'hero', { tag: EN_TAG });
  add('medium/story-image-1500x750', 1500, 750, 'hero', { tag: EN_TAG });
  add('web/open-graph-1200x630', 1200, 630, 'hero', { tag: EN_TAG });
  add('product-hunt/gallery-1-hero-1270x760', 1270, 760, 'hero', { tag: EN_TAG });
  // ---- profile banners ----
  add('x/header-1500x500', 1500, 500, 'banner', { tag: EN_TAG, flip: true }); // the profile photo covers the lower left
  add('linkedin/profile-banner-1584x396', 1584, 396, 'banner', { tag: EN_TAG });
  add('linkedin/page-cover-1128x191', 1128, 191, 'banner', { tag: '' });
  add('medium/publication-header-1500x375', 1500, 375, 'banner', { tag: EN_TAG });
  add('youtube/channel-banner-2560x1440', 2560, 1440, 'centre', { tag: EN_TAG });
  // ---- logo tiles ----
  add('product-hunt/thumbnail-240x240', 240, 240, 'logo');
  add('profile/avatar-800x800', 800, 800, 'logo');

  // ---- Product Hunt gallery: one feature per picture ----
  const ph = (n, name, o) => add(`product-hunt/gallery-${n}-${name}-1270x760`, 1270, 760, 'feature', o);
  ph(2, 'manglish', { bg: PY, kicker: 'No Malayalam keyboard needed', title: 'Type it the way you text it', sub: 'Type <u>kanikkuka</u> and it becomes <u>കാണിക്കുക</u> as you go.', mg: 'kanikkuka', code: HELLO.code, out: HELLO.out });
  ph(3, 'one-press-fix', { bg: PP, kicker: 'Mistakes are part of it', title: 'Errors in plain words, fixed in one press', sub: 'It says what is wrong and where, and offers the fix.', code: ['<b>കാണിക്കുക</b>(<i>"ഹലോ!"</i>)', '<b>കാണിക്കുക</b>(<n>2</n> + <n>3</n>'], problem: ['Line 2', 'A closing bracket or a comma is missing here.', 'Add the missing )'] });
  ph(4, 'draw', { bg: PG, kicker: 'Draw with code', title: 'A loop becomes a kolam', sub: 'Five lines, eighteen squares, six colours.', code: ['<b>എതിരായ</b> (n = <n>0</n>; n &lt; <n>18</n>; n++) {', '  നിറം(നിറങ്ങൾ[n % <n>6</n>])', '  ചതുരം(<n>110</n>)', '  വലത്തോട്ട്(<n>20</n>)', '}'], kolam: true });
  ph(5, 'route-and-games', { bg: PB, kicker: 'Learn by riding and playing', title: '14 lessons, 5 games', sub: 'A course shaped like a bus trip from Thiruvananthapuram to Kasaragod.', rows: [['Lessons', '14 districts, south to north'], ['Drive the bus', 'steer with code'], ['Put the lines in order', 'rebuild a program'], ['What will it show?', 'predict the output'], ['Match the words', 'Malayalam and JavaScript'], ['Breakdown', 'find the bug']] });

  // ---- Instagram carousels, 1080x1350 ----
  const car = (set, slides) => slides.forEach((s, i) => add(`instagram/carousel-${set}/${String(i + 1).padStart(2, '0')}`, 1080, 1350, 'slide', Object.assign({ n: i + 1, of: slides.length }, s)));
  const word = (bg, ml, en, manglish, code, out) => ({ bg, kicker: en, title: ml, sub: `Manglish: <u>${manglish}</u>`, code, out });
  car('a-six-words', [
    { bg: Y, cover: true, title: 'ആറ് മലയാളം വാക്കുകൾ', sub: 'കോഡിംഗ് തുടങ്ങാൻ ഇത്ര മതി.', en: 'Six Malayalam words. That is enough to start coding.' },
    word(PY, 'കാണിക്കുക', 'show', 'kanikkuka', ['<b>കാണിക്കുക</b>(<i>"ഹലോ!"</i>)'], ['ഹലോ!']),
    word(PP, 'എങ്കിൽ', 'if', 'enkil', ['പ്രായം = <n>18</n>', '<b>എങ്കിൽ</b> (പ്രായം &gt;= <n>18</n>) {', '  <b>കാണിക്കുക</b>(<i>"വോട്ട് ചെയ്യാം"</i>)', '}'], ['വോട്ട് ചെയ്യാം']),
    word(PG, 'അല്ലെങ്കിൽ', 'else', 'allenkil', ['<b>എങ്കിൽ</b> (പ്രായം &gt;= <n>18</n>) {', '  <b>കാണിക്കുക</b>(<i>"വോട്ട് ചെയ്യാം"</i>)', '} <b>അല്ലെങ്കിൽ</b> {', '  <b>കാണിക്കുക</b>(<i>"കാത്തിരിക്കൂ"</i>)', '}']),
    word(PB, 'എതിരായ', 'for', 'ethiraya', ['<b>എതിരായ</b> (n = <n>1</n>; n &lt;= <n>3</n>; n++) {', '  <b>കാണിക്കുക</b>(n)', '}'], ['1', '2', '3']),
    word(PY, 'എന്ത്', 'while', 'enth', ['n = <n>3</n>', '<b>എന്ത്</b> (n &gt; <n>0</n>) {', '  <b>കാണിക്കുക</b>(n)', '  n = n - <n>1</n>', '}'], ['3', '2', '1']),
    word(PP, 'ഫങ്ക്ഷൻ', 'function', 'function', ['<b>ഫങ്ക്ഷൻ</b> ഇരട്ടി(n) {', '  <b>മടങ്ങി</b> n * <n>2</n>', '}', '<b>കാണിക്കുക</b>(ഇരട്ടി(<n>21</n>))'], ['42']),
    { bg: Y, end: true, title: 'ഇനി നിങ്ങൾ എഴുതൂ', sub: 'ലിങ്ക് വേണോ? "CODE" എന്ന് കമന്റ് ചെയ്യൂ.', en: 'Comment "CODE" and the link comes to your DM.' },
  ]);
  car('b-first-program', [
    { bg: Y, cover: true, title: 'ആദ്യത്തെ പ്രോഗ്രാം', sub: 'മലയാളത്തിൽ, ഒരു മിനിറ്റിൽ.', en: 'Your first program, in Malayalam, in one minute.' },
    { bg: PB, kicker: 'Step 1', title: 'പ്ലേഗ്രൗണ്ട് തുറക്കൂ', sub: 'ബ്രൗസറിൽ തന്നെ. ഒന്നും ഇൻസ്റ്റാൾ ചെയ്യേണ്ട.', code: [''], blank: true },
    { bg: PY, kicker: 'Step 2', title: 'മംഗ്ലീഷിൽ ടൈപ്പ് ചെയ്യൂ', sub: '<u>kanikkuka</u> തനിയെ <u>കാണിക്കുക</u> ആകും.', mg: 'kanikkuka', code: ['<b>കാണിക്കുക</b>(<i>"ഹലോ"</i>)'] },
    { bg: PG, kicker: 'Step 3', title: 'Run അമർത്തൂ', sub: 'ഉത്തരം ഉടനെ താഴെ കാണാം.', code: ['<b>കാണിക്കുക</b>(<i>"ഹലോ"</i>)'], out: ['ഹലോ'] },
    { bg: Y, end: true, title: 'അടുത്ത സ്റ്റോപ്പ്: കൊല്ലം', sub: 'ഈ പോസ്റ്റ് സേവ് ചെയ്യൂ. ലിങ്കിന് "CODE" എന്ന് കമന്റ് ചെയ്യൂ.', en: 'Save this post. Comment "CODE" for the link.' },
  ]);
  car('c-14-districts', [
    { bg: Y, cover: true, title: '14 ജില്ലകൾ, 14 പാഠങ്ങൾ', sub: 'ഒരു ബസ് യാത്ര പോലെ കോഡിംഗ് പഠിക്കാം.', en: 'A coding course shaped like a bus trip.' },
    { bg: PG, kicker: 'South · stops 1 to 4', title: 'തെക്ക്', rows: [['തിരുവനന്തപുരം', 'കാണിക്കുക · show'], ['കൊല്ലം', 'പേരുകൾ · names'], ['പത്തനംതിട്ട', 'കണക്ക് · sums'], ['ആലപ്പുഴ', 'പരിശീലനം · practice']] },
    { bg: PB, kicker: 'Centre · stops 5 to 8', title: 'മധ്യം', rows: [['കോട്ടയം', 'എങ്കിൽ · if'], ['ഇടുക്കി', 'കൂടെ, അഥവാ · and, or'], ['എറണാകുളം', 'പരിശീലനം · practice'], ['തൃശ്ശൂർ', 'എന്ത് · while']] },
    { bg: PP, kicker: 'North · stops 9 to 12', title: 'വടക്ക്', rows: [['പാലക്കാട്', 'എതിരായ · for'], ['മലപ്പുറം', 'പരിശീലനം · practice'], ['കോഴിക്കോട്', 'ഫങ്ക്ഷൻ · functions'], ['വയനാട്', 'പട്ടിക · lists']] },
    { bg: PY, kicker: 'The last stretch · stops 13 and 14', title: 'അവസാന സ്റ്റോപ്പുകൾ', rows: [['കണ്ണൂർ', 'പരിശീലനം · practice'], ['കാസർഗോഡ്', 'അവസാന സ്റ്റോപ്പ് · the last stop']] },
    { bg: Y, end: true, title: 'നിങ്ങളുടെ ജില്ല ഏതാണ്?', sub: 'കമന്റിൽ പറയൂ. ലിങ്കിന് "CODE" എന്ന് കമന്റ് ചെയ്യൂ.', en: 'Which district are you from? Comment "CODE" for the link.' },
  ]);

  const api = { items, CREAM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KIT = api;
})(typeof window !== 'undefined' ? window : globalThis);
