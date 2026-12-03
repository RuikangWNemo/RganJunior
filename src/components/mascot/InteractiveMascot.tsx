import { useRef } from 'react';
import HeroMascotStage from '@/components/home/HeroMascotStage';
import { cn } from '@/lib/utils';
import './InteractiveMascot.css';

/** One set of gestures, dialogue and accessibility for every public mascot. */
export default function InteractiveMascot({ className, compact = false }: {
  className?: string; compact?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  return <div ref={host} className={cn('interactive-mascot', compact && 'interactive-mascot--compact', className)}>
    <HeroMascotStage sectionRef={host} embedded />
  </div>;
}
