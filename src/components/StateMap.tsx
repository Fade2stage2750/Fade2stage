// A plain US map. Nevada, the one state that's ready, is green; it and its Las Vegas tag are one link to the sign-up page.
import Link from 'next/link';
import { BORDERS, LAND, NEVADA, TEXAS, VEGAS } from '@/lib/usMap';

export default function StateMap() {
  return (
    <svg className="us-map" viewBox="-6 6 970 604" role="group" aria-label="Map of the United States. Nevada is green because it’s ready now.">
      <g aria-hidden="true">
        <path className="us-land" d={LAND} />
        <path className="us-next" d={TEXAS} />
        <path className="us-borders" d={BORDERS} />
        <path className="us-coast" d={LAND} />
      </g>
      <Link href="/signup" className="us-ready" aria-label="Las Vegas, Nevada: open an account">
        <path className="us-ready-shape" d={NEVADA} />
        <g transform={`translate(${VEGAS.x} ${VEGAS.y})`}>
          <circle className="us-pin" r="7" />
          <g className="us-tag"><path d="M10 0 22-8V-19H142V19H22V8Z" /><text x="82" y="7" textAnchor="middle">Las Vegas</text></g>
        </g>
      </Link>
    </svg>
  );
}
