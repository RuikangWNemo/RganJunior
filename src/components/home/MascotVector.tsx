import { memo, useId, useLayoutEffect, useRef } from 'react';
import { MASCOT_ACTION_DURATION, type MascotAction } from '@/hooks/useMascotActions';
import { Gesture, Move } from './mascotTweens';
import MascotMagic from './MascotMagic';
import MascotGrowth, { GrowthArm } from './MascotGrowth';
import { MASCOT_BODY, MASCOT_FACE, MASCOT_LEAF } from './mascotVectorPaths';

// Identical command structure lets the browser interpolate the two soft arms continuously.
const LEFT_REST = 'M108 49 C98 36 90 22 80 12 C76 10 74 17 68 18';
const RIGHT_REST = 'M365 136 C389 125 392 98 379 86 C373 80 370 87 373 90';
const LEFT_HOLD = 'M108 49 C69 93 134 203 193 184 C197 184 201 183 201 183';
const RIGHT_HOLD = 'M365 136 C380 182 311 211 277 184 C273 184 269 183 269 183';
const LEFT_SIP = 'M108 49 C73 100 149 143 204 105 C208 105 212 104 212 104';
const RIGHT_SIP = 'M365 136 C382 172 321 145 288 105 C284 105 280 104 280 104';
const LEFT_SMELL = 'M108 49 C75 103 132 178 189 148 C193 148 197 147 197 147';
const RIGHT_SMELL = 'M365 136 C380 182 305 183 273 148 C269 148 265 147 265 147';
const LEFT_FLY = 'M108 49 C88 27 77 3 61 -8 C55 -12 49 -7 47 -1';
const RIGHT_FLY = 'M365 136 C402 117 404 60 390 40 C384 33 379 41 384 46';
const LEFT_CALM = 'M108 49 C50 107 43 193 91 203 C111 206 114 187 101 185';
const RIGHT_CALM = 'M365 136 C395 189 365 230 328 210 C307 211 303 192 317 189';

function MascotVector({ action, active, reducedMotion, label, growing = false }: {
  action: MascotAction | null;
  active: boolean;
  reducedMotion: boolean;
  label: string;
  growing?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const clipId = `mascot-growth-${useId().replace(/:/g, "")}`;
  const duration = action ? MASCOT_ACTION_DURATION[action] : 0;
  const hasTea = action === 'tea' || action === 'aroma';
  const leftTarget = action === 'tea' ? LEFT_SIP : action === 'aroma' ? LEFT_SMELL : action === 'fly' ? LEFT_FLY : LEFT_CALM;
  const rightTarget = action === 'tea' ? RIGHT_SIP : action === 'aroma' ? RIGHT_SMELL : action === 'fly' ? RIGHT_FLY : RIGHT_CALM;

  useLayoutEffect(() => {
    // Start all parts on one native SVG timeline; no JS loop or raster frame swaps.
    svgRef.current?.querySelectorAll<SVGAnimationElement>('[data-gesture], [data-growth]').forEach((animation) => {
      animation.beginElement?.();
    });
  }, [action, growing]);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (active && !reducedMotion) svg.unpauseAnimations?.();
    else svg.pauseAnimations?.();
  }, [active, reducedMotion, action, growing]);

  return (
    <svg ref={svgRef} className="home-mascot-vector" viewBox="-12 -16 414 464"
      role="img" aria-label={label} data-action={growing ? 'growing' : action ?? 'idle'} focusable="false">
      <MascotGrowth growing={growing} clipId={clipId}>
      {action && <MascotMagic action={action} duration={duration} layer="ground" />}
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
          {action === 'fly' && <Move type="translate" duration={duration} values="0 0;0 6;0 -42;0 -48;0 -12;0 0" />}
          {action === 'fly' && <MascotMagic action={action} duration={duration} layer="cape" />}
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
          {hasTea && (
            <g data-mascot-cup="true" transform="translate(235 182)">
              <g opacity="0">
                <Gesture attributeName="opacity" duration={duration} values="0;1;1;1;1;0" />
                <Move type="translate" duration={duration} values={action === 'tea'
                  ? '0 30;0 0;11 -79;11 -79;0 0;0 30'
                  : '0 30;0 0;-4 -36;-4 -36;0 0;0 30'} />
                <g>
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

                </g>
              </g>
            </g>
          )}
          <g fill="none" stroke="var(--mascot-orange)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path data-mascot-arm="left" d={LEFT_REST}>
              {growing && <GrowthArm side="left" rest={LEFT_REST} />}
              {action && <Gesture attributeName="d" duration={duration} values={
                `${LEFT_REST};${hasTea ? LEFT_HOLD : LEFT_CALM};${leftTarget};${leftTarget};${hasTea ? LEFT_HOLD : LEFT_CALM};${LEFT_REST}`
              } />}
              {action && <Gesture attributeName="stroke" duration={duration} values="#ea6a2a;#bb4b20;#bb4b20;#bb4b20;#bb4b20;#ea6a2a" />}
            </path>
            <path data-mascot-arm="right" d={RIGHT_REST}>
              {growing && <GrowthArm side="right" rest={RIGHT_REST} />}
              {action && <Gesture attributeName="d" duration={duration} values={
                `${RIGHT_REST};${hasTea ? RIGHT_HOLD : RIGHT_CALM};${rightTarget};${rightTarget};${hasTea ? RIGHT_HOLD : RIGHT_CALM};${RIGHT_REST}`
              } />}
              {action && <Gesture attributeName="stroke" duration={duration} values="#ea6a2a;#bb4b20;#bb4b20;#bb4b20;#bb4b20;#ea6a2a" />}
            </path>
          </g>
        </g>
      </g>
      </MascotGrowth>
    </svg>
  );
}

export default memo(MascotVector);
