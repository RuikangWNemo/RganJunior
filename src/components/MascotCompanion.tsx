import { useState, useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { BRAND, pickLocalized } from '@/lib/brand';
import { useMascotActions } from '@/hooks/useMascotActions';
import MascotVector from '@/components/home/MascotVector';
import './MascotCompanion.css';

export default function MascotCompanion() {
  const [visible, setVisible] = useState(() => window.scrollY > 300);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const reducedMotion = useReducedMotion() === true;
  const { lang } = useLanguage();
  const mascotAlt = pickLocalized(BRAND.mascotAlt, lang);
  const active = visible && pageVisible;
  const { action, interact } = useMascotActions({ active, reducedMotion });

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    const onVisibility = () => setPageVisible(!document.hidden);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <button
      type="button"
      className="mascot-companion"
      data-visible={visible}
      aria-label={lang === 'zh' ? '和阿柑玩一会儿' : 'Play with R-Gan'}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={interact}
      title={mascotAlt}
    >
      <MascotVector action={action} active={active} reducedMotion={reducedMotion} label={mascotAlt} />
    </button>
  );
}
