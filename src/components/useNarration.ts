import { useEffect, useRef, useState } from 'react';
import type { MuseumLanguage } from '../store/useMuseumStore';

const tags = { EN: 'en-IN', HI: 'hi-IN', MEI: 'mni-IN', JA: 'ja-JP' };

export function useNarration(
  id: string | undefined,
  language: MuseumLanguage,
  text: string,
  custom?: string | null,
  edited = false,
) {
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const cancel = useRef<() => void>(() => {});
  const stop = () => {
    cancel.current();
    setPlaying(false);
    setMessage('');
  };
  useEffect(() => {
    setPlaying(false);
    setMessage('');
    window.speechSynthesis?.getVoices();
    return () => cancel.current();
  }, [id, language, text, custom]);
  function toggle() {
    if (playing) {
      stop();
      return;
    }
    if (!id) return;
    setPlaying(true);
    let live = true;
    let audio: HTMLAudioElement | undefined;
    let voice: SpeechSynthesisUtterance | undefined;
    let timer = 0;
    const synth = window.speechSynthesis;
    const lang = tags[language];
    const voices =
      synth?.getVoices().filter((v) => v.lang.split(/[-_]/)[0] === lang.split('-')[0]) ?? [];
    const rank = (v: SpeechSynthesisVoice) =>
      Number(/microsoft/i.test(v.name)) * 10 +
      Number(/natural|neural/i.test(v.name)) * 4 +
      Number(v.lang === lang) * 2;
    const best = voices.sort((a, b) => rank(b) - rank(a))[0];
    const builtIn = !edited && (language === 'EN' || language === 'HI');
    cancel.current = () => {
      live = false;
      window.clearTimeout(timer);
      if (audio) {
        audio.onended = audio.onerror = null;
        audio.pause();
      }
      if (voice) {
        voice.onend = voice.onerror = null;
        synth?.cancel();
      }
    };
    const exhausted = () => {
      if (!live) return;
      stop();
      setMessage(
        'Audio unavailable for this language. Add a recording in Admin or select another language.',
      );
    };
    const recording = (url: string, label: string, fallback: () => void) => {
      const clip = new Audio(url);
      audio = clip;
      setMessage(label);
      clip.onended = () => {
        if (live) stop();
      };
      const fail = () => {
        if (!live || audio !== clip) return;
        audio = undefined;
        clip.pause();
        fallback();
      };
      clip.onerror = fail;
      clip.play().catch(fail);
    };
    const bundled = () =>
      recording(
        '/audio/' + id + '-' + language.toLowerCase() + '.mp3',
        language === 'EN' ? 'Microsoft Zira · English' : 'Hindi · offline narration',
        exhausted,
      );
    const speak = () => {
      if (!synth || !best) {
        if (builtIn) bundled();
        else exhausted();
        return;
      }
      if (builtIn && !/microsoft/i.test(best.name)) {
        bundled();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      voice = utter;
      utter.lang = best.lang;
      utter.voice = best;
      utter.rate = 0.94;
      setMessage(best.name);
      const fail = () => {
        if (!live || voice !== utter) return;
        window.clearTimeout(timer);
        voice = undefined;
        utter.onend = utter.onerror = null;
        synth.cancel();
        if (builtIn) bundled();
        else exhausted();
      };
      timer = window.setTimeout(fail, 3200);
      utter.onstart = () => window.clearTimeout(timer);
      utter.onend = () => {
        if (live) stop();
      };
      utter.onerror = fail;
      synth.resume();
      synth.speak(utter);
    };
    if (custom) recording(custom, 'Museum recording', speak);
    else speak();
  }
  return { playing, message, stop, toggle };
}
