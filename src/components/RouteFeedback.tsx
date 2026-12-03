import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import RouteViewport from './RouteViewport';

export function RouteFeedback({ failed = false }: { failed?: boolean }) {
  const { t } = useLanguage();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return <RouteViewport><section className="rgan-wait" data-failed={failed || undefined}>
    <div className="rgan-wait__scene" aria-hidden="true">
      <img className="rgan-wait__mascot" src="/brand/mascot-wait.svg" width="88" height="98" alt="" />
      {!failed && <div className="rgan-wait__dots"><i /><i /><i /></div>}
    </div>
    <p role={failed ? 'alert' : 'status'} className={failed || slow ? 'rgan-wait__message' : 'rgan-wait__label'}>
      {failed ? t('暂时没能打开', 'Couldn’t open this page')
        : slow ? t('再等一小会儿', 'Taking a little longer') : t('正在加载', 'Loading')}
    </p>
    {(slow || failed) && <div className="rgan-wait__actions">
      <button type="button" onClick={() => window.location.reload()}>{t('重新加载页面', 'Reload page')}</button>
      <a href="/">{t('返回首页', 'Return home')}</a>
    </div>}
  </section></RouteViewport>;
}

export default class RouteErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Page render failed', error, info.componentStack); }
  componentDidUpdate(previous: Readonly<{ children: ReactNode; resetKey: string }>) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }
  render() { return this.state.failed ? <RouteFeedback failed /> : this.props.children; }
}
