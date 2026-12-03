import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import MascotVector from '../../src/components/home/MascotVector';
const actions = ['tea', 'aroma', 'meditate', 'fly'] as const;
const labels = ['喝茶', '闻香', '冥想', '披风成长'];
const cards = actions.map((action, i) => {
  const svg = renderToStaticMarkup(<MascotVector action={action} active reducedMotion={false} label={labels[i]} />)
    .replaceAll('begin="indefinite"', 'begin="1s" repeatCount="indefinite"')
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" style="--mascot-orange:#ea6a2a" ');
  writeFileSync(new URL(`./${action}.svg`, import.meta.url), svg);
  return `<figure>${svg}<figcaption>${labels[i]}</figcaption></figure>`;
});
writeFileSync(new URL('./index.html', import.meta.url), `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>阿柑的四个矢量动作</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1e533e;color:#fff9ed;font-family:system-ui}main{display:flex;flex-wrap:wrap;justify-content:center;gap:28px;padding:40px}figure{margin:0;width:min(22vw,300px);min-width:220px}svg{display:block;width:100%;overflow:visible}figcaption{text-align:center;font-size:16px;letter-spacing:.2em;margin-top:24px}@media(prefers-reduced-motion:reduce){svg{visibility:visible}}</style><main>${cards.join('')}</main><script>if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('svg').forEach(s=>s.pauseAnimations());</script></html>`);
