import { useEffect, useRef, useState } from 'react';

/** Both lines briefly share a grid cell: smooth fades without moving the bubble. */
export default function MascotDialogueText({ text, reducedMotion }: { text: string; reducedMotion: boolean }) {
  const last = useRef(text);
  const [previous, setPrevious] = useState('');
  useEffect(() => {
    const outgoing = last.current;
    last.current = text;
    if (outgoing === text || reducedMotion) { setPrevious(''); return; }
    setPrevious(outgoing);
    if (!outgoing) return;
    const timer = window.setTimeout(() => setPrevious(''), 220);
    return () => window.clearTimeout(timer);
  }, [text, reducedMotion]);
  if (!text && (!previous || reducedMotion)) return null;
  return <span className="mascot-dialogue-text" data-reduced={reducedMotion}>
    {previous && !reducedMotion && <span key={`old-${previous}`} className="mascot-dialogue-text__out" data-text={previous} aria-hidden="true" />}
    {text && <span key={text} className="mascot-dialogue-text__in">{text}</span>}
  </span>;
}
