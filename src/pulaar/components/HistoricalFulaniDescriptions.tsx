import { PulaarDescriptionReader } from './PulaarDescriptionReader';
import type { UILanguage } from '../types/pulaar';

const places = [
  { title: 'Fuuta Tooro', text: 'Le Fuuta Tooro s’étend dans la vallée du fleuve Sénégal, au Sénégal et en Mauritanie. Ce foyer halpulaar est associé à une longue tradition d’érudition, de poésie orale et de transmission du pulaar.' },
  { title: 'Fuuta Jaloo', text: 'Le Fuuta Jaloo, en Guinée, est un massif de hauts plateaux et un important foyer de culture pular, de traditions savantes et de poésie. Plusieurs grands fleuves d’Afrique de l’Ouest y prennent leur source.' },
  { title: 'Maasina', text: 'Le Maasina se situe dans la région du delta intérieur du Niger au Mali. Son histoire est liée aux communautés fulɓe, à l’élevage, aux échanges fluviaux et aux traditions du fulfulde.' },
  { title: 'Liptaako / Gourma', text: 'Le Liptaako et le Gourma couvrent des espaces sahéliens du Burkina Faso, du Niger et du Mali. Les cultures pastorales peules et les échanges entre communautés y occupent une place importante.' },
  { title: 'Adamawa / Diamaré', text: 'L’Adamawa et le Diamaré sont des foyers fulfulde d’Afrique centrale, notamment au Cameroun et au Nigeria. Leur patrimoine associe traditions pastorales, savoirs, échanges et diversité linguistique.' },
];
export function HistoricalFulaniDescriptions({ uiLanguage }: { uiLanguage: UILanguage }) {
  return <section className="space-y-5 border-t border-border pt-6">
    <h2 className="font-display text-2xl text-foreground">Foyers historiques peuls</h2>
    <div className="grid gap-5 sm:grid-cols-2">
      {places.map(place=><article key={place.title} className="rounded-lg border border-border p-4 space-y-3">
        <h3 className="font-display text-xl text-foreground">{place.title}</h3>
        <p className="text-base text-muted-foreground leading-relaxed">{place.text}</p>
        <PulaarDescriptionReader text={`${place.title}. ${place.text}`} uiLanguage={uiLanguage} />
      </article>)}
    </div>
  </section>;
}