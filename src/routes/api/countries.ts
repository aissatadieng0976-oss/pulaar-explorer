import { createFileRoute } from '@tanstack/react-router';
import countries from '@/pulaar/data/worldCountries.json';

export const Route = createFileRoute('/api/countries')({
  server: { handlers: { GET: () => {
    const counts: Record<string, number> = {};
    for (const c of countries) counts[c.continent] = (counts[c.continent] ?? 0) + 1;
    return Response.json({ countries, counts });
  } } },
});