import './OrchardBackdrop.css';

export default function OrchardBackdrop() {
  return (
    <div className="orchard-backdrop" aria-hidden="true">
      <img className="orchard-backdrop__paper" src="/images/home/orchard/paper.webp" alt="" width="1536" height="1024" loading="eager" />
      <div className="orchard-pointer-layer" data-pointer-depth="6"><img className="orchard-backdrop__landscape" src="/images/home/orchard/landscape-cutout.webp" alt="" width="1536" height="1024" loading="eager" /></div>
      <div className="orchard-backdrop__shade" />
      <div className="orchard-pointer-layer" data-pointer-depth="8"><div className="orchard-backdrop__light" /></div>
      <div className="orchard-pointer-layer" data-pointer-depth="18"><img className="orchard-backdrop__twig" src="/images/home/orchard/twig.webp" alt="" width="640" height="427" /></div>
      <div className="orchard-pointer-layer" data-pointer-depth="12"><img className="orchard-backdrop__canopy" src="/images/home/orchard/twig.webp" alt="" width="640" height="427" /></div>
      <div className="orchard-pointer-layer" data-pointer-depth="-14"><img className="orchard-backdrop__edge" src="/images/home/orchard/right-branch.webp" alt="" width="768" height="512" /></div>
      <div className="orchard-backdrop__ground" />
    </div>
  );
}
