// The fade2stage mark: a camera aperture.
import Link from 'next/link';

const BLADE = 'M12 1.500A10.500 10.500 0 0 1 20.600 6L12.900 6.400 9.600 1.780A10.500 10.500 0 0 1 12 1.500Z';
export const LogoMark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: 'none' }}>
    {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={BLADE} fill="currentColor" transform={`rotate(${a} 12 12)`} />)}
  </svg>
);

export default function Logo({ href }: { href?: string }) {
  const inner = <><LogoMark />fade2stage</>;
  return href ? <Link href={href} className="logo">{inner}</Link> : <div className="logo">{inner}</div>;
}
