import { memo, useLayoutEffect, useRef } from 'react';
import { MASCOT_ACTION_DURATION, type MascotAction } from '@/hooks/useMascotActions';
import { MASCOT_BODY, MASCOT_FACE, MASCOT_LEAF } from './mascotVectorPaths';

// Identical command structure lets the browser interpolate the two soft arms continuously.
const LEFT_REST = 'M108 49 C98 36 90 22 80 12 C76 10 74 17 68 18';
const RIGHT_REST = 'M365 136 C389 125 392 98 379 86 C373 80 370 87 373 90';
const LEFT_HOLD = 'M90 142 C106 176 155 203 200 184 C204 181 205 177 203 175';
const RIGHT_HOLD = 'M349 160 C335 188 306 204 270 184 C266 180 266 177 269 175';
const LEFT_SIP = 'M90 142 C121 147 166 136 210 111 C215 107 215 104 213 102';
const RIGHT_SIP = 'M349 160 C333 133 307 114 277 99 C273 97 271 100 272 103';
const LEFT_SMELL = 'M90 142 C115 166 155 172 195 148 C200 145 201 141 199 139';
const RIGHT_SMELL = 'M349 160 C325 177 300 177 266 149 C262 146 262 142 265 139';
const LEFT_CALM = 'M90 142 C63 163 61 197 91 203 C111 206 114 187 101 185';
const RIGHT_CALM = 'M349 160 C364 182 352 211 328 210 C307 211 303 192 317 189';

const TIMES = '0;0.16;0.38;0.58;0.78;1';
const SPLINES = Array(5).fill('0.42 0 0.28 1').join(';');

function Gesture({ attributeName, values, duration }: {
  attributeName: string; values: string; duration: number;
}) {
  return <animate data-gesture="true" attributeName={attributeName} values={values}
    keyTimes={TIMES} keySplines={SPLINES} calcMode="spline"
    dur={`${duration}ms`} begin="indefinite" fill="remove" />;
}

function Move({ type, values, duration }: {
  type: 'translate' | 'rotate' | 'scale'; values: string; duration: number;
}) {
  return <animateTransform data-gesture="true" attributeName="transform" type={type}
    values={values} keyTimes={TIMES} keySplines={SPLINES} calcMode="spline"
    dur={`${duration}ms`} begin="indefinite" fill="remove" additive="sum" />;
}

function MascotVector({ action, active, reducedMotion, label }: {
  action: MascotAction | null;
  active: boolean;
  reducedMotion: boolean;
  label: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const duration = action ? MASCOT_ACTION_DURATION[action] : 0;
  const hasTea = action === 'tea' || action === 'aroma';
  const leftTarget = action === 'tea' ? LEFT_SIP : action === 'aroma' ? LEFT_SMELL : LEFT_CALM;
  const rightTarget = action === 'tea' ? RIGHT_SIP : action === 'aroma' ? RIGHT_SMELL : RIGHT_CALM;

  useLayoutEffect(() => {
    // Start all parts on one native SVG timeline; no JS loop or raster frame swaps.
    svgRef.current?.querySelectorAll<SVGAnimationElement>('[data-gesture]').forEach((animation) => {
      animation.beginElement?.();
    });
  }, [action]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (active && !reducedMotion) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
  }, [active, reducedMotion, action]);

  return (
    <svg ref={svgRef} className="home-mascot-vector" viewBox="-12 -12 414 432"
      role="img" aria-label={label} data-action={action ?? 'idle'} focusable="false">
      <g className="mascot-vector-breath">
        {!reducedMotion && <animateTransform attributeName="transform" type="translate"
          values="0 0;0 -3;0 0" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
          calcMode="spline" dur="7s" repeatCount="indefinite" />}
        <g>
          {action && <Move type="rotate" duration={duration} values={action === 'meditate'
            ? '0 195 280;-1 195 280;0 195 280;1 195 280;0 195 280;0 195 280'
            : '0 195 280;0 195 280;-2 195 280;-1 195 280;1 195 280;0 195 280'} />}
          {action === 'meditate' && <Move type="translate" duration={duration} values="0 0;0 -2;0 -9;0 -9;0 -2;0 0" />}
          {action === 'meditate' && <Move type="scale" duration={duration} values="1;1.002;1.014;1.014;1.002;1" />}
          <path d={MASCOT_BODY} fill="var(--mascot-orange)" />
          <g>
            {action && <Move type="rotate" duration={duration} values="0 315 37;-5 315 37;7 315 37;3 315 37;-3 315 37;0 315 37" />}
            <path d={MASCOT_LEAF} fill="var(--mascot-orange)" />
          </g>
          <g>
            {action && <Move type="rotate" duration={duration} values={action === 'aroma'
              ? '0 244 78;0 244 78;-5 244 78;-4 244 78;-1 244 78;0 244 78'
              : '0 244 78;0 244 78;2 244 78;3 244 78;0 244 78;0 244 78'} />}
            <path d={MASCOT_FACE} fill="#fff9ed" />
          </g>
          <g fill="none" stroke="var(--mascot-orange)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={LEFT_REST}>
              {action && <Gesture attributeName="d" duration={duration} values={
                `${LEFT_REST};${hasTea ? LEFT_HOLD : LEFT_CALM};${leftTarget};${leftTarget};${hasTea ? LEFT_HOLD : LEFT_CALM};${LEFT_REST}`
              } />}
              {action && <Gesture attributeName="stroke" duration={duration} values="#ea6a2a;#bb4b20;#bb4b20;#bb4b20;#bb4b20;#ea6a2a" />}
            </path>
            <path d={RIGHT_REST}>
              {action && <Gesture attributeName="d" duration={duration} values={
                `${RIGHT_REST};${hasTea ? RIGHT_HOLD : RIGHT_CALM};${rightTarget};${rightTarget};${hasTea ? RIGHT_HOLD : RIGHT_CALM};${RIGHT_REST}`
              } />}
              {action && <Gesture attributeName="stroke" duration={duration} values="#ea6a2a;#bb4b20;#bb4b20;#bb4b20;#bb4b20;#ea6a2a" />}
            </path>
          </g>
          {hasTea && (
            <g transform="translate(235 182)">
              <g opacity="0">
                <Gesture attributeName="opacity" duration={duration} values="0;1;1;1;1;0" />
                <Move type="translate" duration={duration} values={action === 'tea'
                  ? '0 30;0 0;11 -79;11 -79;0 0;0 30'
                  : '0 30;0 0;-4 -36;-4 -36;0 0;0 30'} />
                <g>
                  <Move type="rotate" duration={duration} values={action === 'tea' ? '0;0;-10;-14;0;0' : '0;0;-3;2;0;0'} />
                  <g className="mascot-vector-steam" fill="none" stroke="#fff9ed" strokeWidth="2.2" strokeLinecap="round" opacity="0.7">
                    <path d="M-9 -22 C-19 -34 3 -39 -8 -53">
                      <Move type="translate" duration={duration} values="0 6;0 0;3 -7;-2 -13;2 -5;0 6" />
                      <Gesture attributeName="opacity" duration={duration} values="0;0.7;0.45;0.8;0.5;0" />
                    </path>
                    <path d="M8 -23 C-1 -35 20 -41 10 -51">
                      <Move type="translate" duration={duration} values="0 6;0 -4;-3 -10;2 -7;-2 -11;0 6" />
                      <Gesture attributeName="opacity" duration={duration} values="0;0.4;0.8;0.4;0.7;0" />
                    </path>
                  </g>
                  <path d="M-35 -13 Q-34 18 -20 23 Q0 31 20 23 Q34 18 35 -13Z" fill="#fff2d8" />
                  <ellipse cy="-13" rx="35" ry="10" fill="#fff9ed" />
                  <ellipse cy="-13" rx="29" ry="6.4" fill="#556b36" />
                  <path d="M-18 25 Q0 31 18 25 L15 30 Q0 34 -15 30Z" fill="#ead9b9" />
                  <ellipse cx="-34" cy="1" rx="5" ry="7" fill="var(--mascot-orange)" stroke="#bb4b20" strokeWidth="2" />
                  <ellipse cx="34" cy="1" rx="5" ry="7" fill="var(--mascot-orange)" stroke="#bb4b20" strokeWidth="2" />
                </g>
              </g>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

export default memo(MascotVector);
