import { layoutActivityPhotos } from '@/lib/activityPhotoLayout';
import { useIsMobile } from '@/hooks/use-mobile';
import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type KeyboardEvent } from 'react';
import type { ActivityPhoto } from '@/content/recentActivities';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized, type LocalizedText } from '@/lib/brand';

const controlClass = 'inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-current/20 hover:bg-current/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-current disabled:opacity-35';

function PhotoCreationNote({ text }: { text: LocalizedText }) {
  const { lang, t } = useLanguage();
  return (
    <details className="mt-2 border-t border-current/15 pt-2 text-sm leading-7">
      <summary className="w-fit cursor-pointer font-medium">{t('创作想法', 'Notes from the photographer')}</summary>
      <blockquote className="mt-2 border-l border-current/25 pl-4">{pickLocalized(text, lang)}</blockquote>
    </details>
  );
}

export default function ActivityGallery({ photos, label, openingPairCaption, layout = 'pages' }: {
  photos: readonly ActivityPhoto[];
  label: string;
  openingPairCaption?: LocalizedText;
  layout?: 'pages' | 'filmstrip';
}) {
  const { lang, t } = useLanguage();
  const track = useRef<HTMLUListElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [slide, setSlide] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const filmstrip = layout === 'filmstrip';
  const mobile = useIsMobile();
  const [railWidth, setRailWidth] = useState(0);
  const tiles = filmstrip && mobile ? layoutActivityPhotos(photos.map(photo => photo.width / photo.height), railWidth) : null;
  const drag = useRef<{ id: number; x: number; scroll: number } | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: photos.length < 2 });

  useEffect(() => {
    const rail = track.current;
    if (!filmstrip || !rail) return;
    const measure = () => {
      setRailWidth(rail.clientWidth);
      setEdges({ start: rail.scrollLeft <= 1, end: rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [filmstrip, photos]);

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (!filmstrip || mobile || event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft };
    suppressClick.current = false;
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    if (Math.abs(event.clientX - drag.current.x) > 6) {
      suppressClick.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!suppressClick.current) return;
    event.currentTarget.scrollLeft = drag.current.scroll - (event.clientX - drag.current.x);
  }

  function stopDrag(event: PointerEvent<HTMLUListElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  const previous = t('上一张照片', 'Previous photo');
  const next = t('下一张照片', 'Next photo');

  function move(index: number) {
    const rail = track.current;
    if (!rail) return;
    const target = rail.children.item(index) as HTMLElement | null;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let left = target?.offsetLeft;
    if (filmstrip) {
      const offsets = Array.from(rail.children, child => (child as HTMLElement).offsetLeft);
      left = index > slide
        ? offsets.find(offset => offset > rail.scrollLeft + 1) ?? rail.scrollWidth
        : offsets.reverse().find(offset => offset < rail.scrollLeft - 1) ?? 0;
    }
    if (left === undefined) return;
    rail.scrollTo({ left, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  function updateSlide(rail: HTMLUListElement) {
    if (filmstrip) {
      const end = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1;
      setEdges({ start: rail.scrollLeft <= 1, end });
      if (end && rail.scrollLeft > 0) { setSlide(photos.length - 1); return; }
    }
    const closest = Array.from(rail.children).reduce(
      (nearest, child, index) => (
        Math.abs((child as HTMLElement).offsetLeft - rail.scrollLeft) <
        Math.abs((rail.children[nearest] as HTMLElement).offsetLeft - rail.scrollLeft) ? index : nearest
      ),
      0,
    );
    setSlide(closest);
  }

  function onArrow(event: KeyboardEvent, index: number, count: number, goTo: (index: number) => void) {
    const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const nextIndex = index + step;
    if (nextIndex >= 0 && nextIndex < count) goTo(nextIndex);
  }

  if (!photos.length) return null;

  const pairedOpening = !filmstrip && Boolean(openingPairCaption && photos.length > 1);
  const openingCount = pairedOpening ? 2 : 1;
  const entries = photos.map((photo, index) => ({ photo, index }));
  const slides = [entries.slice(0, openingCount), ...entries.slice(openingCount).map((entry) => [entry])];
  const openPhoto = expanded === null ? null : photos[expanded];
  const leadingPhoto = slides[slide]?.[0]?.photo;
  const slideCaption = pairedOpening && slide === 0 ? openingPairCaption : leadingPhoto?.caption;

  return (
    <div role="region" aria-label={t(`${label}相册`, `${label} photo gallery`)} className="min-w-0">
      <div className={filmstrip ? 'activity-filmstrip-frame' : undefined} data-overflow-right={filmstrip && !edges.end || undefined}>
      <ul
        ref={track}
        tabIndex={filmstrip && photos.length > 1 ? 0 : undefined}
        aria-label={filmstrip ? t('左右滑动浏览照片', 'Swipe to browse photos') : undefined}
        onScroll={(event) => updateSlide(event.currentTarget)}
        onKeyDown={(event) => onArrow(event, slide, slides.length, move)}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={() => { drag.current = null; setDragging(false); }}
        data-arranged={Boolean(tiles && railWidth) || undefined}
        style={tiles && railWidth ? { height: tiles.height } : undefined}
        data-single={filmstrip && photos.length === 1 || undefined}
        data-dragging={dragging || undefined}
        className={filmstrip ? 'activity-filmstrip' : 'relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}
      >
        {slides.map((frame, frameIndex) => (
          <li key={frame[0].photo.src} className={filmstrip ? 'activity-filmstrip__item' : `grid aspect-[4/3] w-full shrink-0 snap-start sm:aspect-[16/10] ${frame.length > 1 ? 'grid-cols-2 gap-2 sm:gap-3' : 'grid-cols-1'}`}
            style={filmstrip ? { '--photo-ratio': frame[0].photo.width / frame[0].photo.height, ...(tiles && railWidth ? { position: 'absolute', left: tiles.placements[frameIndex].x, top: tiles.placements[frameIndex].y, width: tiles.placements[frameIndex].width, height: tiles.placements[frameIndex].height } : {}) } as CSSProperties : undefined}>
            {frame.map(({ photo, index }) => {
              const alt = pickLocalized(photo.alt, lang);

              if (filmstrip) return (
                <button key={photo.src} type="button" className="activity-filmstrip__photo"
                  aria-label={t(`放大照片：${alt}`, `Enlarge photo: ${alt}`)}
                  onClick={(event) => {
                    if (suppressClick.current && event.detail !== 0) return;
                    opener.current = event.currentTarget;
                    setExpanded(index);
                  }}>
                  <img src={photo.src} width={photo.width} height={photo.height} alt={alt}
                    loading="lazy" decoding="async" draggable={false}
                    onContextMenu={photo.watermarkedPreview ? (event) => event.preventDefault() : undefined} />

                </button>
              );

              return (
                <button
                  key={photo.src}
                  type="button"
                  aria-label={t(`放大照片：${alt}`, `Enlarge photo: ${alt}`)}
                  onClick={(event) => {
                    opener.current = event.currentTarget;
                    setExpanded(index);
                  }}
                  className="group relative block min-h-0 min-w-0 cursor-zoom-in overflow-hidden rounded-2xl bg-secondary/65 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
                >
                  <img
                    src={photo.src}
                    width={photo.width}
                    height={photo.height}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    draggable={photo.watermarkedPreview ? false : undefined}
                    onContextMenu={photo.watermarkedPreview ? (event) => event.preventDefault() : undefined}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  <span aria-hidden="true" className="absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-full bg-black/65 text-white group-hover:bg-black/90">
                    <ZoomIn className="size-4" />
                  </span>
                </button>
              );
            })}
          </li>
        ))}
      </ul>
      </div>

      {!filmstrip && <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-primary">
        {!filmstrip && <p className="min-w-0 flex-1 leading-6">
          {slideCaption ? pickLocalized(slideCaption, lang) : photos.length > 1
            ? t('左右滑动，点击放大', 'Swipe to browse, select to enlarge')
            : t('点击放大', 'Select to enlarge')}
        </p>}
        {slides.length > 1 && (
          <div role="group" aria-label={t('切换照片', 'Browse photos')} className="ml-auto flex shrink-0 items-center gap-2">
            <button type="button" className={controlClass} onClick={() => move(slide - 1)} disabled={filmstrip ? edges.start : slide === 0} aria-label={pairedOpening ? t('上一页相册', 'Previous gallery page') : previous}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            {!filmstrip && <span aria-live="polite" className="min-w-10 text-center tabular-nums">{slide + 1} / {slides.length}</span>}
            <button type="button" className={controlClass} onClick={() => move(slide + 1)} disabled={filmstrip ? edges.end : slide === slides.length - 1} aria-label={pairedOpening ? t('下一页相册', 'Next gallery page') : next}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>}
      {!filmstrip && leadingPhoto?.creationNote && <PhotoCreationNote key={leadingPhoto.src} text={leadingPhoto.creationNote} />}

      <Dialog.Root open={expanded !== null} onOpenChange={(open) => { if (!open) setExpanded(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/90" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-[101] max-h-[96dvh] w-[calc(100%-1.25rem)] max-w-[96rem] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[#161817] p-3 text-white sm:p-5"
            onKeyDown={(event) => { if (expanded !== null) onArrow(event, expanded, photos.length, setExpanded); }}
            onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <Dialog.Title className="text-sm leading-6 sm:text-base">{label}</Dialog.Title>
              <Dialog.Close className={controlClass} aria-label={t('关闭大图', 'Close enlarged photo')}>
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
            {openPhoto && expanded !== null && (
              <figure>
                <img
                  src={openPhoto.src}
                  width={openPhoto.width}
                  height={openPhoto.height}
                  alt={pickLocalized(openPhoto.alt, lang)}
                  draggable={openPhoto.watermarkedPreview ? false : undefined}
                  onContextMenu={openPhoto.watermarkedPreview ? (event) => event.preventDefault() : undefined}
                  className="mx-auto block h-auto max-h-[calc(96dvh-12rem)] w-auto max-w-full object-contain"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <figcaption className="min-w-0 flex-1 text-sm leading-6">
                    <span aria-live="polite">{pickLocalized(openPhoto.caption ?? openPhoto.alt, lang)}</span>
                    {openPhoto.watermarkedPreview && (
                      <span className="mt-1 block text-white/65">
                        {t('带水印的网页预览，请勿复制或转载。', 'Watermarked web preview. Please do not copy or repost.')}
                      </span>
                    )}
                    {openPhoto.openFullSize && (
                      <a href={openPhoto.src} target="_blank" rel="noopener noreferrer" className="ml-3 inline-flex min-h-11 items-center underline underline-offset-4">
                        {t('在新标签页打开高清图', 'Open full-size image in a new tab')}
                      </a>
                    )}
                  </figcaption>
                  {photos.length > 1 && (
                    <div role="group" aria-label={t('切换大图', 'Browse enlarged photos')} className="ml-auto flex shrink-0 items-center gap-2">
                      <button type="button" className={controlClass} onClick={() => setExpanded(expanded - 1)} disabled={expanded === 0} aria-label={previous}>
                        <ChevronLeft className="size-5" aria-hidden="true" />
                      </button>
                      <span className="min-w-10 text-center text-sm tabular-nums">{expanded + 1} / {photos.length}</span>
                      <button type="button" className={controlClass} onClick={() => setExpanded(expanded + 1)} disabled={expanded === photos.length - 1} aria-label={next}>
                        <ChevronRight className="size-5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                {openPhoto.creationNote && <PhotoCreationNote key={openPhoto.src} text={openPhoto.creationNote} />}
              </figure>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
