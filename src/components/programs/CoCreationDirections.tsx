import { useId, useState } from 'react';
import { coCreationDirections } from '@/content/coCreationDirections';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';
import './coCreationDirections.css';

const illustrations = ['projects', 'community', 'stories', 'field', 'life'] as const;

export default function CoCreationDirections() {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState<number | null>(null);
  const id = useId();

  return (
    <section id="co-creation-directions" className="co-creation-directions" aria-labelledby={`${id}-title`}>
      <header className="co-creation-directions__header">
        <h2 id={`${id}-title`}>{t('青少年共创方向', 'Ways to Co-create')}</h2>
      </header>
      <div className="co-creation-directions__list">
        {coCreationDirections.map((direction, index) => {
          const open = active === index;
          return (
            <button
              type="button"
              key={direction.title.en}
              className="co-creation-direction"
              aria-expanded={open}
              aria-controls={`${id}-description-${index}`}
              aria-labelledby={`${id}-label-${index}`}
              aria-describedby={open ? `${id}-description-${index}` : undefined}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setActive(index);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setActive((current) => current === index ? null : current);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setActive(index);
              }}
              onBlur={() => setActive((current) => current === index ? null : current)}
              onClick={() => setActive((current) => current === index ? null : index)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setActive(null);
              }}
            >
              <img
                className="co-creation-direction__illustration"
                src={`/images/programs/co-creation/${illustrations[index]}-transparent.webp`}
                alt=""
                width="960"
                height="640"
                loading="lazy"
                decoding="async"
              />
              <span className="co-creation-direction__copy">
                <span id={`${id}-label-${index}`} className="co-creation-direction__title">{pickLocalized(direction.title, lang)}</span>
                <span id={`${id}-description-${index}`} className="co-creation-direction__description" hidden={!open}>
                  {pickLocalized(direction.body, lang)}
                </span>
              </span>
              <span className="co-creation-direction__arrow" aria-hidden="true">↗</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
