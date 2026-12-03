import type { ReactNode } from 'react';
import { MASCOT_GROWTH_DURATION } from '@/hooks/useMascotActions';

const TIMES = '0;0.14;0.30;0.48;0.70;0.84;1';
const SPLINES = Array(6).fill('0.42 0 0.28 1').join(';');

function GrowthTween({ values, attributeName = 'transform', type, additive = 'replace' }: {
  values: string;
  attributeName?: string;
  type?: 'translate' | 'rotate' | 'scale';
  additive?: 'replace' | 'sum';
}) {
  const timing = { 'data-growth': true, values, keyTimes: TIMES, keySplines: SPLINES,
    calcMode: 'spline', dur: `${MASCOT_GROWTH_DURATION}ms`, begin: 'indefinite', fill: 'freeze' };
  return type
    ? <animateTransform {...timing} attributeName="transform" type={type} additive={additive} />
    : <animate {...timing} attributeName={attributeName} />;
}

export function GrowthArm({ side, rest }: { side: 'left' | 'right'; rest: string }) {
  const poses = side === 'left' ? [
    rest,
    'M108 49 C93 40 89 55 85 60 C80 65 72 64 70 60',
    'M100 86 C77 99 63 144 72 163 C78 168 89 168 94 163',
    'M90 142 C65 180 56 236 70 264 C73 272 84 273 89 269',
    'M108 49 C89 31 82 10 71 0 C66 -3 60 3 55 4',
    rest, rest,
  ] : [
    rest,
    'M365 136 C350 106 330 55 321 59 C318 64 310 66 305 60',
    'M350 112 C363 132 350 162 330 165 C323 169 313 169 307 164',
    'M349 160 C370 200 352 256 330 269 C324 274 315 273 311 269',
    'M365 136 C392 119 400 91 387 76 C381 70 375 76 379 82',
    rest, rest,
  ];
  return <>
    <GrowthTween attributeName="d" values={poses.join(';')} />
    <GrowthTween attributeName="stroke" values="#ea6a2a;#bb4b20;#bb4b20;#bb4b20;#ea6a2a;#ea6a2a;#ea6a2a" />
  </>;
}

const CRUMBS = [
  { x: 87, y: 409, dx: -30, dy: -44, r: 3 },
  { x: 123, y: 412, dx: -18, dy: -27, r: 2.5 },
  { x: 285, y: 410, dx: 24, dy: -38, r: 3.5 },
  { x: 321, y: 408, dx: 38, dy: -23, r: 2.5 },
  { x: 157, y: 412, dx: -10, dy: -17, r: 2 },
  { x: 259, y: 412, dx: 12, dy: -20, r: 2 },
];

export default function MascotGrowth({ growing, clipId, children }: {
  growing: boolean;
  clipId: string;
  children: ReactNode;
}) {
  return <>
    <defs><clipPath id={clipId}><rect x="-80" y="-80" width="560" height="491" /></clipPath></defs>
    <ellipse cx="195" cy="416" rx="106" ry="12" fill="#153c2c" opacity="0.19" />
    {growing && <g data-soil="back">
      <GrowthTween attributeName="opacity" values="1;1;1;1;0.9;0.45;0" />
      <ellipse cx="195" cy="411" rx="121" ry="21" fill="#574b32" />
      <ellipse cx="195" cy="407" rx="94" ry="12" fill="#283c29">
        <GrowthTween type="scale" values="1 1;1.02 1;1.03 1;1.05 1;1 1;1 1;1 1" />
      </ellipse>
    </g>}
    <g clipPath={growing ? `url(#${clipId})` : undefined}>
      <g data-growth-body="true" transform={growing ? 'translate(0 420)' : undefined}>
        {growing && <>
          {/* 先探头，再撑起身子，最后轻轻弹起并落稳。 */}
          <GrowthTween type="translate" values="0 420;0 340;0 245;0 140;0 -14;0 7;0 0" />
          <GrowthTween type="rotate" additive="sum" values="0 195 280;-3 195 280;3 195 280;-2 195 280;2 195 280;-1 195 280;0 195 280" />
        </>}
        {children}
      </g>
    </g>
    {growing && <g data-soil="front">
      <GrowthTween attributeName="opacity" values="1;1;1;1;0.9;0.35;0" />
      <path d="M65 410 Q83 397 104 405 Q123 397 143 408 Q163 402 178 412 Q201 406 221 411 Q244 402 263 407 Q282 398 299 405 Q318 399 331 413 Q298 435 197 435 Q109 435 65 410Z" fill="#8c744c" />
      <path d="M79 413 Q112 423 148 419 M236 421 Q278 423 316 412" fill="none" stroke="#b8a074" strokeWidth="2" strokeLinecap="round" />
      <path d="M114 412l7 2m32 8 6-1m106-8 8 1m-66 10 5-1" stroke="#5c5639" strokeWidth="3" strokeLinecap="round" />
    </g>}
    {growing && CRUMBS.map(({ x, y, dx, dy, r }, i) => <g key={i} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={i % 2 ? '#b39a68' : '#806340'} opacity="0">
        <GrowthTween attributeName="opacity" values="0;0;0;0.45;1;0.4;0" />
        <GrowthTween type="translate" values={`0 0;0 0;0 0;${dx * 0.2} -5;${dx * 0.7} ${dy};${dx} -3;${dx} 3`} />
      </circle>
    </g>)}
  </>;
}
