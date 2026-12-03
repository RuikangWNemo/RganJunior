const TIMES = '0;0.16;0.38;0.58;0.78;1';
const SPLINES = Array(5).fill('0.42 0 0.28 1').join(';');

export function Gesture({ attributeName, values, duration }: {
  attributeName: string; values: string; duration: number;
}) {
  return <animate data-gesture="true" attributeName={attributeName} values={values}
    keyTimes={TIMES} keySplines={SPLINES} calcMode="spline"
    dur={`${duration}ms`} begin="indefinite" fill="remove" />;
}

export function Move({ type, values, duration }: {
  type: 'translate' | 'rotate' | 'scale'; values: string; duration: number;
}) {
  return <animateTransform data-gesture="true" attributeName="transform" type={type}
    values={values} keyTimes={TIMES} keySplines={SPLINES} calcMode="spline"
    dur={`${duration}ms`} begin="indefinite" fill="remove" additive="sum" />;
}

