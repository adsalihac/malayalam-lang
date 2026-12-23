'use client';

import { useEffect, useState } from 'react';
import { PAPER, type Stroke } from '@/lib/draw';
import { cn } from '@/lib/utils';

const HALF = PAPER / 2;
/** Dots on the paper, this far apart, to judge lengths by. */
const DOTS = 25;

/** The sheet a program draws on. Lines appear in the order they were drawn. */
export function DrawPaper({ strokes, className }: Readonly<{ strokes: Stroke[]; className?: string }>) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    // A new run starts with fewer lines than are on the paper.
    if (strokes.length < shown) {
      setShown(0);
      return;
    }
    if (shown >= strokes.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(strokes.length);
      return;
    }
    // Any drawing takes about two seconds, however many lines it has.
    const step = Math.max(1, Math.ceil(strokes.length / 120));
    const frame = requestAnimationFrame(() => setShown(Math.min(strokes.length, shown + step)));
    return () => cancelAnimationFrame(frame);
  }, [strokes, shown]);

  const visible = strokes.slice(0, shown);
  const last = visible[visible.length - 1];
  const turned = [...visible].reverse().find((s) => s.x1 !== s.x2 || s.y1 !== s.y2);
  const angle = turned ? (Math.atan2(turned.x2 - turned.x1, -(turned.y2 - turned.y1)) * 180) / Math.PI : 0;

  return (
    <svg
      viewBox={`${-HALF} ${-HALF} ${PAPER} ${PAPER}`}
      role="img"
      aria-label={strokes.length ? `A drawing of ${strokes.filter((s) => s.drawn).length} lines` : 'Empty paper'}
      className={cn('block aspect-square bg-white', className)}
    >
      <defs>
        <pattern id="paper-dots" x={-HALF} y={-HALF} width={DOTS} height={DOTS} patternUnits="userSpaceOnUse">
          <circle cx={DOTS / 2} cy={DOTS / 2} r="1.1" fill="#10231e" opacity=".22" />
        </pattern>
      </defs>
      <rect x={-HALF} y={-HALF} width={PAPER} height={PAPER} fill="url(#paper-dots)" />
      {visible.map(
        (s, i) =>
          s.drawn && <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.colour} strokeWidth={s.width} strokeLinecap="round" />
      )}
      {/* The pen: it points the way the next line will go. */}
      <g transform={`translate(${last?.x2 ?? 0} ${last?.y2 ?? 0}) rotate(${angle})`}>
        <path d="M0 -13L9 9L0 4L-9 9Z" fill="#ffc629" stroke="#10231e" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Saves the drawing as a picture. */
export function savePicture(strokes: Stroke[]) {
  const size = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const paper = canvas.getContext('2d');
  if (!paper) return;
  const scale = size / PAPER;
  paper.fillStyle = '#fff';
  paper.fillRect(0, 0, size, size);
  paper.lineCap = 'round';
  strokes.forEach((s) => {
    if (!s.drawn) return;
    paper.beginPath();
    paper.strokeStyle = s.colour;
    paper.lineWidth = s.width * scale;
    paper.moveTo((s.x1 + HALF) * scale, (s.y1 + HALF) * scale);
    paper.lineTo((s.x2 + HALF) * scale, (s.y2 + HALF) * scale);
    paper.stroke();
  });
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'drawing.png';
    link.click();
    URL.revokeObjectURL(url);
  });
}
