export type Block =
  | { type: 'heading'; level: 3 | 4; text: string }
  | { type: 'text'; text: string }
  | { type: 'code'; code: string };

export interface Section {
  id: string;
  title: string;
  blocks: Block[];
}

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Reads docs/SYNTAX.md into sections, one for each second-level heading. Its own
 * table of contents is left out; the page builds one from the sections.
 */
export function parseGuide(markdown: string): Section[] {
  const sections: Section[] = [];
  let text: string[] = [];
  let code: string[] | undefined;

  const blocks = () => sections[sections.length - 1]?.blocks;
  const endText = () => {
    if (text.length) blocks()?.push({ type: 'text', text: text.join(' ') });
    text = [];
  };

  markdown.split(/\r?\n/).forEach((line) => {
    if (code) {
      if (line.trim() === '```') {
        blocks()?.push({ type: 'code', code: code.join('\n') });
        code = undefined;
      } else {
        code.push(line);
      }
      return;
    }
    const heading = /^(#{2,4}) (.+)$/.exec(line);
    if (heading || line.indexOf('```') === 0 || !line.trim()) endText();
    if (heading && heading[1].length === 2) {
      sections.push({ id: slug(heading[2]), title: heading[2], blocks: [] });
    } else if (heading) {
      blocks()?.push({ type: 'heading', level: heading[1].length as 3 | 4, text: heading[2] });
    } else if (line.indexOf('```') === 0) {
      code = [];
    } else if (line.trim() && line.indexOf('# ') !== 0) {
      text.push(line.trim());
    }
  });
  endText();

  return sections.filter((section) => section.id !== 'table-of-contents');
}
