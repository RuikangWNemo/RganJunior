import { useId } from 'react';
import type { MascotAction } from '@/hooks/useMascotActions';
import { Gesture, Move } from './mascotTweens';

/** Small vector effects; no blur filters, canvas, or per-frame React updates. */
export default function MascotMagic({ action, duration, layer }: {
  action: MascotAction; duration: number; layer: 'ground' | 'cape';
}) {
  const glowId = `mascot-light-${useId().replace(/:/g, '')}`;
  if (action !== 'fly' && action !== 'meditate') return null;
  if (layer === 'cape') return action === 'fly' ? (
    <g data-mascot-cape="true" opacity="0" transform="translate(450 -8) scale(-1.2 1.16)">
      <Gesture attributeName="opacity" duration={duration} values="0;1;1;1;0.8;0" />
      <path d="M119 111 Q-16 156 -38 307 Q12 286 79 351 Q143 264 168 152Z" fill="#688f70" stroke="#d9d79a" strokeWidth="2.5">
        <Gesture attributeName="d" duration={duration} values={[
          'M119 111 Q22 159 -12 290 Q31 280 89 330 Q143 264 168 152Z',
          'M119 111 Q-16 156 -38 307 Q12 286 79 351 Q143 264 168 152Z',
          'M119 111 Q-76 163 -68 329 Q-15 299 72 364 Q143 264 168 152Z',
          'M119 111 Q-57 140 -49 311 Q-2 325 84 353 Q143 264 168 152Z',
          'M119 111 Q-16 156 -38 307 Q12 286 79 351 Q143 264 168 152Z',
          'M119 111 Q22 159 -12 290 Q31 280 89 330 Q143 264 168 152Z',
        ].join(';')} />
      </path>
      <path d="M111 135 Q19 209 -26 285" fill="none" stroke="#d9e2bb" strokeWidth="2.5" opacity="0.75">
        <Gesture attributeName="d" duration={duration} values="M111 135 Q49 204 5 272;M111 135 Q19 209 -26 285;M111 135 Q-18 220 -49 305;M111 135 Q4 206 -32 289;M111 135 Q19 209 -26 285;M111 135 Q49 204 5 272" />
      </path>
      <path d="M132 149 Q75 236 66 321" fill="none" stroke="#365d49" strokeWidth="5" opacity="0.22">
        <Gesture attributeName="d" duration={duration} values="M132 149 Q90 221 80 301;M132 149 Q75 236 66 321;M132 149 Q39 251 51 339;M132 149 Q58 240 61 327;M132 149 Q75 236 66 321;M132 149 Q90 221 80 301" />
      </path>
    </g>
  ) : null;
  return <g data-mascot-magic={action} opacity="0">
    <Gesture attributeName="opacity" duration={duration} values="0;0.6;1;1;0.6;0" />
    <defs><radialGradient id={glowId}>
      <stop stopColor="#fff5bd" stopOpacity="0.8" />
      <stop offset="1" stopColor="#e8d490" stopOpacity="0" />
    </radialGradient></defs>
    <g transform="translate(195 410)">
      <g>
        <Move type="scale" duration={duration} values="0.6;0.85;1.08;0.98;0.85;0.6" />
        <ellipse rx="147" ry="33" fill={`url(#${glowId})`} />
        <ellipse rx="100" ry="14" fill="none" stroke="#f8e7b7" strokeWidth="1.6" opacity="0.7" />
        <ellipse rx="126" ry="23" fill="none" stroke="#e0d5a2" strokeWidth="1" opacity="0.45" />
      </g>
    </g>
    {action === 'fly' && <path d="M108 405 L140 258 Q195 237 249 258 L284 405Z" fill={`url(#${glowId})`} opacity="0.45" />}
    {action === 'meditate' && <g data-meditation-ripples="true" transform="translate(195 410)" fill="none" stroke="#fff1c9">
      {[0, 1].map(index => <g key={index}>
        <Move type="scale" duration={duration} values={index === 0 ? '.65;.82;1.1;1.35;1.5;1.6' : '.45;.6;.82;1.05;1.25;1.45'} />
        <Gesture attributeName="opacity" duration={duration} values={index === 0 ? '0;.45;.35;.22;.1;0' : '0;.15;.4;.35;.18;0'} />
        <ellipse rx="104" ry="22" strokeWidth="1.2" />
      </g>)}
    </g>}
    {action === 'fly' && <g data-flight-wind="true" fill="none" stroke="#fff5dc" strokeWidth="1.8" strokeLinecap="round">
      <Move type="translate" duration={duration} values="0 8;0 0;0 -14;0 -20;0 -6;0 8" />
      <Gesture attributeName="opacity" duration={duration} values="0;0;.55;.4;.15;0" />
      <path d="M95 330 Q88 350 90 365 M307 331 Q315 349 312 370 M116 365 L114 379" />
    </g>}
    {[{x:64,y:326},{x:338,y:295},{x:108,y:376},{x:306,y:369}].map(({x,y},i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <g>
          <Move type="translate" duration={duration} values={`0 12;0 0;${i%2?5:-5} -24;0 -39;0 -12;0 12`} />
          <Gesture attributeName="opacity" duration={duration} values="0;0.35;0.9;0.6;0.3;0" />
          {action === 'fly'
            ? <path d="M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z" fill="#fff2b5" />
            : <circle r="3" fill="#fff2b5" />}
        </g>
      </g>
    ))}
  </g>;
}
