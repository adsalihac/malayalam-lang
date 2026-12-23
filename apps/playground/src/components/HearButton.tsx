'use client';

import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';

/** Says a Malayalam word aloud. Where the device has no Malayalam voice, it reads the English-letter spelling. */
export function HearButton({ word, manglish }: Readonly<{ word: string; manglish: string }>) {
  const [able, setAble] = useState(false);
  useEffect(() => setAble('speechSynthesis' in window), []);
  if (!able) return null;

  const say = () => {
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('ml'));
    const speech = new SpeechSynthesisUtterance(voice ? word : manglish);
    if (voice) speech.voice = voice;
    speech.lang = voice ? voice.lang : 'en-IN';
    speech.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  return (
    <button type="button" onClick={say} aria-label={`Hear ${manglish}`} className="button button-bus h-11 w-11 px-0">
      <Volume2 className="h-[22px] w-[22px]" />
    </button>
  );
}
