import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { deflateRawSync } from 'node:zlib';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';
import { KiliPicture } from '@/components/art/Crew';
import { HighlightedCode } from '@/components/HighlightedCode';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { parseGuide, type Block } from '@/lib/guide';
import { compile } from '@/lib/program';

export const metadata: Metadata = {
  title: 'Syntax guide',
  description: 'Every part of MalayalamLang on one page: names, values, conditions, loops, functions and the built-in commands.',
};

/** The guide is the same file GitHub shows, read when the site is built. */
function readGuide() {
  try {
    return parseGuide(readFileSync(path.join(process.cwd(), '../../docs/SYNTAX.md'), 'utf8'));
  } catch {
    return [];
  }
}

/** A playground link for an example, if it runs as it stands and shows something. */
function tryLink(code: string): string | undefined {
  const compiled = compile(code);
  if (!compiled.success || !compiled.code) return undefined;
  let shown = 0;
  const log = () => shown++;
  try {
    runInNewContext(compiled.code, { console: { log, error: log, warn: log, info: log } }, { timeout: 500 });
  } catch {
    return undefined;
  }
  // The same form as a link the playground makes itself: see lib/share.ts.
  return shown ? `/play#code=${deflateRawSync(Buffer.from(code, 'utf8')).toString('base64url')}` : undefined;
}

/** Text with its `code` words set apart. */
function Words({ text }: Readonly<{ text: string }>) {
  return (
    <>
      {text.split('`').map((part, i) =>
        i % 2 ? <code key={i} className="bg-raised px-1.5 py-0.5 font-mono text-[0.92em]">{part}</code> : part
      )}
    </>
  );
}

function BlockView({ block }: Readonly<{ block: Block }>) {
  if (block.type === 'heading') {
    return block.level === 3 ? (
      <h3 className="painted mt-10 text-[26px] first:mt-0">{block.text}</h3>
    ) : (
      <h4 className="mt-6 text-lg font-bold text-soft">{block.text}</h4>
    );
  }
  if (block.type === 'text') {
    return <p className="mt-3 max-w-[64ch] text-lg leading-relaxed"><Words text={block.text} /></p>;
  }
  const link = tryLink(block.code);
  return (
    <div className="board -mx-5 mt-4 bg-board text-[#eaf3ee] sm:mx-0">
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[17px] leading-[1.85] sm:px-6 sm:text-lg sm:leading-[1.85]">
        <HighlightedCode code={block.code} />
      </pre>
      {link && (
        <p className="flex justify-end border-t border-white/15 px-2">
          <a href={link} className="icon-button px-3 text-[17px] font-bold">
            <Play className="h-4 w-4 fill-current" /> Try it
          </a>
        </p>
      )}
    </div>
  );
}

export default function GuidePage() {
  const sections = readGuide();

  return (
    <>
      <SiteHeader />
      <main id="top">
        <div className="bg-sun text-paint">
          <div className="page flex items-end justify-between gap-8">
            <div className="py-10 sm:py-14">
              <h1 className="painted text-[clamp(2.75rem,6vw,4.5rem)] !leading-none">Syntax guide</h1>
              <p className="mt-4 max-w-[40ch] text-xl leading-relaxed">
                Every part of the language on one page. Press Try it on an example to run it in the playground.
              </p>
            </div>
            <KiliPicture className="mb-6 hidden w-[130px] shrink-0 sm:block" />
          </div>
        </div>

        {sections.length === 0 ? (
          <p className="page py-16 text-xl">
            The guide could not be loaded here.{' '}
            <a className="font-bold underline" href="https://github.com/adsalihac/malayalam-lang/blob/main/docs/SYNTAX.md">Read it on GitHub</a>.
          </p>
        ) : (
          <div className="page grid grid-cols-[minmax(0,1fr)] gap-x-14 lg:grid-cols-[230px_minmax(0,1fr)]">
            <nav aria-label="In this guide" className="-mx-5 border-b-2 px-5 py-3 sm:-mx-6 sm:px-6 lg:sticky lg:top-0 lg:mx-0 lg:max-h-dvh lg:self-start lg:overflow-y-auto lg:border-b-0 lg:px-0 lg:py-12">
              <h2 className="hidden pb-2 text-lg font-extrabold lg:block">In this guide</h2>
              <ol className="flex gap-x-1 overflow-x-auto lg:block">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="flex min-h-[44px] items-center whitespace-nowrap rounded px-2 text-[17px] font-semibold text-soft hover:text-ink lg:px-0">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="min-w-0 pb-16">
              {sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-4 border-b-2 py-12 last:border-b-0">
                  <h2 id={`${section.id}-title`} className="heading mb-6">{section.title}</h2>
                  {section.blocks.map((block, i) => <BlockView key={i} block={block} />)}
                </section>
              ))}
              <div className="flex flex-wrap gap-3 pt-10">
                <Link href="/learn" className="button button-bus h-14 px-6 text-[19px]">
                  Learn it step by step <ArrowRight className="h-[18px] w-[18px]" />
                </Link>
                <Link href="/play" className="button button-quiet h-14 px-6 text-[19px]">Open the playground</Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
