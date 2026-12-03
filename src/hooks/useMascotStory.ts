import { useEffect, useRef, useState } from 'react';
import { MASCOT_STORIES } from '@/components/home/mascotDialogue';
import { MASCOT_ACTION_DURATION, type MascotAction } from './useMascotActions';

export function useMascotStory(action: MascotAction | null, run: number, active: boolean) {
  const [story, setStory] = useState({ run: -1, choice: -1, part: 0 });
  const remaining = useRef(MASCOT_ACTION_DURATION.fly / 3);
  useEffect(() => {
    if (action !== 'fly' || story.run === run) return;
    const choices = MASCOT_STORIES.map((_, index) => index).filter(index => index !== story.choice);
    remaining.current = MASCOT_ACTION_DURATION.fly / 3;
    setStory({ run, choice: choices[Math.floor(Math.random() * choices.length)], part: 0 });
  }, [action, run, story.run, story.choice]);
  useEffect(() => { remaining.current = MASCOT_ACTION_DURATION.fly / 3; }, [story.part]);
  useEffect(() => {
    if (action !== 'fly' || story.run !== run || !active || story.part >= 2) return;
    const started = performance.now();
    const timeout = window.setTimeout(() => {
      setStory(current => ({ ...current, part: current.part + 1 }));
    }, remaining.current);
    return () => {
      window.clearTimeout(timeout);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started));
    };
  }, [action, run, active, story.run, story.part]);
  return action === 'fly' && story.run === run && story.choice >= 0
    ? MASCOT_STORIES[story.choice][story.part] : null;
}
