import { type CSSProperties, type RefObject, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useHeroMotion } from '@/hooks/useHeroMotion';
import { useMascotStory } from '@/hooks/useMascotStory';
import { MASCOT_ACTION_DURATION, useMascotActions } from '@/hooks/useMascotActions';
import { BRAND, pickLocalized } from '@/lib/brand';
import MascotDialogueText from '@/components/mascot/MascotDialogueText';
import MascotVector from './MascotVector';
import { MASCOT_LINES, MASCOT_WELCOME, pickMascotLine, type MascotLine } from './mascotDialogue';
import './HeroMascotStage.css';

interface HeroMascotStageProps {
  sectionRef: RefObject<HTMLElement | null>;
  embedded?: boolean;
}

export default function HeroMascotStage({ sectionRef, embedded = false }: HeroMascotStageProps) {
  const { lang } = useLanguage();
  const mascotAlt = pickLocalized(BRAND.mascotAlt, lang);
  const {
    stageRef, pointer, expansionProgress, handoffProgress, prefersReducedMotion, isActive,
    handleTouchStart, handleTouchMove, handleTouchEnd,
  } = useHeroMotion(sectionRef, false);
  const { action, growing, run, interact } = useMascotActions({
    active: isActive, reducedMotion: prefersReducedMotion, intro: !embedded, autoplay: !embedded,
  });
  const storyLine = useMascotStory(action, run, isActive);
  const [speech, setSpeech] = useState<MascotLine | null>(null);
  const previousLine = useRef<MascotLine>();
  const wasGrowing = useRef(growing);

  useEffect(() => {
    if (wasGrowing.current && !growing) setSpeech(MASCOT_WELCOME);
    wasGrowing.current = growing;
  }, [growing]);

  useEffect(() => {
    if (!speech) return;
    const timeout = window.setTimeout(() => setSpeech(null), 4_800);
    return () => window.clearTimeout(timeout);
  }, [speech]);

  const handlePlay = () => {
    const kind = interact();
    if (!kind) return;
    const line = pickMascotLine(kind, previousLine.current);
    previousLine.current = line;
    setSpeech(line);
  };

  const visibleLine = storyLine ?? speech ?? (action ? MASCOT_LINES[action][0] : null);
  const wrapperStyle: CSSProperties = {
    transform: `translate3d(0, ${-2 - expansionProgress * 10 - handoffProgress * 8}px, 0) scale(${1 - handoffProgress * 0.08})`,
    opacity: 1 - handoffProgress * 0.08,
  };
  const mascotShellStyle: CSSProperties = {
    transform: `translate3d(${pointer.x * 0.8}px, ${pointer.y * 0.55 - expansionProgress * 10 - handoffProgress * 6}px, 0) rotate(${pointer.rotateY * 0.65}deg)`,
  };

  return (
    <div className={embedded ? "mascot-widget-stage" : "home-hero-mascot-wrap relative order-1 flex justify-center lg:order-1 lg:justify-start"}
      data-playing={Boolean(action)}
      data-motion-active={isActive && !prefersReducedMotion ? 'true' : 'false'}>
      <div className="home-mascot-companion">
        <div ref={stageRef} className="home-hero-mascot-stage relative w-full" style={wrapperStyle}
          onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
          <div className="home-mascot-dialogue-slot" data-action={action ?? 'idle'}
            style={{ animationDuration: `${action ? MASCOT_ACTION_DURATION[action] : 0}ms`,
              animationPlayState: isActive ? 'running' : 'paused' }}>
            <div className="home-mascot-speech" role="status" aria-label={embedded ? (lang === 'zh' ? '阿柑的悄悄话' : 'R-Gan says') : undefined} aria-live="polite" aria-atomic="true"
              data-visible={Boolean(visibleLine && isActive)}>
              <MascotDialogueText text={visibleLine ? (lang === 'zh' ? visibleLine.zh : visibleLine.en) : ''} reducedMotion={prefersReducedMotion} />
            </div>
          </div>
          <button type="button" className="cursor-target home-mascot-interactive"
            aria-label={lang === 'zh' ? '和阿柑玩一会儿' : 'Play with R-Gan'} onClick={handlePlay}>
            <span className="home-mascot-shell" style={mascotShellStyle}>
              <MascotVector action={action} growing={growing} active={isActive}
                reducedMotion={prefersReducedMotion} label={mascotAlt} />
            </span>
          </button>

        </div>
      </div>
    </div>
  );
}
