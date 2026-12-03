import { useRef, type ReactNode } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';

type HomeRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export default function HomeReveal({ children, className, delay = 0 }: HomeRevealProps) {
  const reduceMotion = useReducedMotion();
  const controls = useAnimationControls();
  const revealed = useRef(false);

  return (
    <motion.div
      className={className}
      initial={false}
      animate={controls}
      viewport={{ once: true, amount: 'some', margin: '0px 0px 48px 0px' }}
      onViewportEnter={() => {
        if (revealed.current || reduceMotion) return;
        revealed.current = true;
        // Content stays readable if observation is unavailable; entry animates once.
        void controls.start({ opacity: [0.72, 1], y: [18, 0], transition: {
          duration: 0.48, delay: Math.min(delay, 0.08), ease: [0.22, 1, 0.36, 1],
        } });
      }}
      onFocusCapture={() => { controls.stop(); controls.set({ opacity: 1, y: 0 }); revealed.current = true; }}
    >
      {children}
    </motion.div>
  );
}
