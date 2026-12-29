import logo from './assets/aqube-logo.webp';

/** A slowly turning cube with the logo on each side. Pure CSS, see index.css. */
export function Cube() {
  return <div className="cube-box" aria-hidden="true"><div className="cube">{['front', 'right', 'back', 'left', 'top', 'bottom'].map((side) => <span key={side} className={`cube-${side}`}><img src={logo} alt="" /></span>)}</div></div>;
}
