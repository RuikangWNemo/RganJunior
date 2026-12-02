import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';

/** Keep the same content mounted; animate only its measured viewport. */
export default function ActivityReveal({ children, collapsedHeight, collapsed, id, className = '' }: {
  children: ReactNode; collapsedHeight: number; collapsed: boolean; id: string; className?: string;
}) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const node = inner.current;
    if (!node) return;
    const measure = () => {
      const full = node.getBoundingClientRect().height;
      setHeight(full);
      const boundary = node.getBoundingClientRect().top + collapsedHeight - 12;
      node.querySelectorAll<HTMLElement>('button, a, summary').forEach(control => {
        control.inert = collapsed && full > collapsedHeight && control.getBoundingClientRect().bottom > boundary;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => { observer.disconnect(); node.querySelectorAll<HTMLElement>('[inert]').forEach(control => { control.inert = false; }); };
  }, [collapsed, collapsedHeight]);
  const clipped = collapsed && (height === undefined || height > collapsedHeight);
  return <div id={id} className={`activity-reveal ${className}`} data-clipped={clipped || undefined}
    style={{ height: height === undefined ? undefined : collapsed ? Math.min(height, collapsedHeight) : height, '--reveal-preview-height': `${collapsedHeight}px` } as CSSProperties}>
    <div ref={inner}>{children}</div>
    <div className="activity-reveal__fade" aria-hidden="true" />
  </div>;
}
