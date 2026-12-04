import handler from '@/server/legacy-api/payment-status.js';
import { legacyRoute, type LegacyHandler } from '@/lib/legacy-api';

export const dynamic = 'force-dynamic';

const route = legacyRoute(handler as unknown as LegacyHandler);
export { route as GET, route as POST };
