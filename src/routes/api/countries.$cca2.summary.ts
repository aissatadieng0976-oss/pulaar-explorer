import { createFileRoute } from '@tanstack/react-router';
import countries from '@/pulaar/data/worldCountries.json';
import { COUNTRIES_ENTRIES } from '@/pulaar/data/universalKnowledge';

export const Route = createFileRoute('/api/countries/$cca2/summary')({
  server: { handlers: { GET: async ({ params }) => {
    const country = countries.find(c => c.cca2 === params.cca2.toUpperCase());
    if (!country) return Response.json({ error: 'Pays introuvable.' }, { status: 404 });
    const curated = COUNTRIES_ENTRIES.find(c => c.titleFr === country.nameFr);
    let summary = curated?.summaryFr ?? `${country.nameFr} se situe en ${country.continent}, dans la région ${country.subregionFr}. Sa capitale est ${country.capitalFr}.`;
    let paragraphs = curated?.bodyParagraphsFr ?? [summary];
    let photo: string | null = null;
    try {
      const response = await fetch(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(country.wikiTitleFr)}`, { headers: { 'User-Agent': 'PULAAR-Explorer/1.0' } });
      if (response.ok) {
        const data = await response.json() as { extract?: string; thumbnail?: { source?: string } };
        if (data.extract) { summary = data.extract; paragraphs = [data.extract]; }
        photo = data.thumbnail?.source ?? null;
      }
    } catch { /* The factual registry remains available offline. */ }
    return Response.json({ cca2: country.cca2, summaryFr: summary, fullArticleParagraphs: paragraphs, descriptionFr: summary, wikipediaUrl: `https://fr.wikipedia.org/wiki/${encodeURIComponent(country.wikiTitleFr)}`, photoUrl: photo, photoCaption: photo ? `Wikipédia — ${country.nameFr}` : null, flagAudioDescriptionFr: '', culturalTiesFr: curated?.summaryFr ?? '' });
  } } },
});