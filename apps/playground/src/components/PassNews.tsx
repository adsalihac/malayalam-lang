'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { StickerDisc } from '@/components/art/Stickers';
import { earned, earnedStickers, PAINTS, RANKS, rankOf, readPass, readSaved, save, type StickerId } from '@/lib/pass';
import { watch } from '@/lib/storage';

interface News {
  sticker?: StickerId;
  title: string;
  text: string;
}

/** Paints the bus, and announces a new sticker or rank wherever it is earned. */
export function PassNews() {
  const [news, setNews] = useState<News>();

  useEffect(
    () =>
      watch(() => {
        const state = readPass();
        const paint = PAINTS.find((p) => p.id === state.paint) ?? PAINTS[0];
        document.documentElement.style.setProperty('--bus-paint', paint.colour);

        const saved = readSaved();
        const stickers = earnedStickers(state);
        const rank = rankOf(earned(state)).index;
        const fresh = stickers.filter((sticker) => (saved.seen ?? []).indexOf(sticker.id) === -1);
        const promoted = rank > (saved.rank ?? 0);
        if (!fresh.length && !promoted) return;
        // Someone who played before the pass existed is not told about everything at once.
        const first = saved.seen === undefined;
        save((s) => ({ ...s, seen: stickers.map((sticker) => sticker.id), rank }));
        if (first && fresh.length + (promoted ? 1 : 0) > 1) return;
        if (promoted) setNews({ title: `You are now a ${RANKS[rank].name}`, text: 'Your fares took you up a rank.' });
        else setNews({ sticker: fresh[0].id, title: `New sticker: ${fresh[0].name}`, text: fresh.length > 1 ? `And ${fresh.length - 1} more.` : fresh[0].goal });
      }),
    []
  );

  useEffect(() => {
    if (!news) return undefined;
    const timer = setTimeout(() => setNews(undefined), 9000);
    return () => clearTimeout(timer);
  }, [news]);

  return (
    <div role="status" className="fixed inset-x-0 bottom-[var(--tabs,0px)] z-40">
      {news && (
        <div className="ticket-print flex items-center gap-3 bg-sun py-2 pl-4 pr-1 text-paint sm:gap-4 sm:pl-8 sm:pr-4">
          {news.sticker && <StickerDisc id={news.sticker} className="w-14 shrink-0" />}
          <p className="min-w-0 flex-1 text-lg leading-snug">
            <strong className="painted block text-[22px]">{news.title}</strong>
            {news.text}
          </p>
          <Link href="/pass" className="button button-ink h-11 px-4 text-[17px]" onClick={() => setNews(undefined)}>
            See your pass
          </Link>
          <button type="button" className="icon-button hover:bg-black/10" aria-label="Close" onClick={() => setNews(undefined)}>
            <X className="h-5 w-5" strokeWidth={2.6} />
          </button>
        </div>
      )}
    </div>
  );
}
