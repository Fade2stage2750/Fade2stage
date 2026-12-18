// Status badges for crew start packets.
import { Badge } from '@/components/shadcn/badge';
import { missingOf, residencyOf, statusOf, type Hire } from '@/lib/hiring';

export const StatusBadge = ({ h }: { h: Hire }) => {
  const s = statusOf(h);
  return s === 'complete' ? <Badge variant="good">All in</Badge> : s === 'in-progress' ? <Badge variant="warn">{missingOf(h).length} missing</Badge> : <Badge variant="outline">Not started</Badge>;
};
export const ResidencyBadge = ({ h }: { h: Hire }) => {
  const r = residencyOf(h);
  return r === 'proven' ? <Badge variant="good">Local · proven</Badge>
    : r === 'pending' ? <Badge variant="warn">Local · proof missing</Badge>
    : r === 'not-local' ? <Badge variant="outline">Not local</Badge>
    : <Badge variant="outline">Not known yet</Badge>;
};
