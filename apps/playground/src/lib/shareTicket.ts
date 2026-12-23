import { earned, earnedStickers, rankOf, STICKERS, totalStars, type PassState } from './pass';
import { DRIVE_LEVELS } from './games/drive';
import { LESSONS } from './lessons';

/** Draws the pass as a picture, in the page's own lettering. */
export function drawTicket(state: PassState): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const c = canvas.getContext('2d');
  if (!c) return canvas;
  const family = getComputedStyle(document.body).fontFamily;
  const write = (text: string, x: number, y: number, size: number, weight = 800, align: CanvasTextAlign = 'left') => {
    c.font = `${weight} ${size}px ${family}`;
    c.textAlign = align;
    c.fillText(text, x, y);
  };
  const dashes = (y: number) => {
    c.setLineDash([18, 14]);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(90, y);
    c.lineTo(990, y);
    c.stroke();
  };

  c.fillStyle = '#cf2620';
  c.fillRect(0, 0, 1080, 1080);
  c.fillStyle = '#f9c3d4';
  c.fillRect(50, 50, 980, 980);
  // Punched edges, like a ticket torn off a roll
  c.fillStyle = '#cf2620';
  [50, 1030].forEach((x) => {
    c.beginPath();
    c.arc(x, 540, 44, 0, Math.PI * 2);
    c.fill();
  });

  const fares = earned(state);
  c.fillStyle = '#10231e';
  c.strokeStyle = '#10231e';
  write('മലയാളം ബസ്', 90, 150, 46);
  write('PASS', 990, 150, 40, 800, 'right');
  dashes(190);
  write(rankOf(fares).rank.name, 90, 370, 150);
  write(`₹${fares}`, 90, 520, 110);
  write('in fares collected', 90, 580, 40, 500);
  dashes(640);
  [
    ['Stops', `${state.lessons.length} of ${LESSONS.length}`],
    ['Stars', `${totalStars(state)} of ${DRIVE_LEVELS.length * 3}`],
    ['Stickers', `${earnedStickers(state).length} of ${STICKERS.length}`],
  ].forEach(([name, value], i) => {
    write(name, 90, 730 + i * 80, 50, 500);
    write(value, 990, 730 + i * 80, 50, 800, 'right');
  });
  dashes(930);
  write('MalayalamLang · code in Malayalam', 540, 990, 34, 700, 'center');
  return canvas;
}

/** Shares the picture where the device can, and saves it otherwise. */
export async function shareTicket(state: PassState): Promise<'shared' | 'saved' | 'failed'> {
  const canvas = drawTicket(state);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) return 'failed';
  const file = new File([blob], 'malayalamlang-pass.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'My MalayalamLang pass' });
      return 'shared';
    }
  } catch (error) {
    // Closing the share sheet is not a failure.
    if (error instanceof DOMException && error.name === 'AbortError') return 'shared';
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return 'saved';
}
