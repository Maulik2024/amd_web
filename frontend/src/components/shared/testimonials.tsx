import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Ritu Sharma',
    role: 'Salon Owner, Pune',
    quote:
      'Consistent quality and reliable restocking. Our clients keep asking which brand we use for hair treatments.',
  },
  {
    name: 'Arjun Mehta',
    role: 'Retail Store Owner, Delhi',
    quote:
      'Bulk ordering has never been this simple. Great margins and my customers love the product range.',
  },
  {
    name: 'Kavya Nair',
    role: 'Spa Manager, Kochi',
    quote:
      'The skincare line has become a staple in our treatment menu. Professional quality at a fair price.',
  },
];

export function Testimonials() {
  return (
    <section className="container-px py-16 md:py-20">
      <div className="text-center mb-10">
        <p className="eyebrow mb-3">Testimonials</p>
        <h2 className="font-display text-3xl md:text-4xl text-ink">Loved by our partners</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((t) => (
          <div key={t.name} className="rounded-2xl bg-white border border-ink/10 p-6">
            <div className="flex gap-1 mb-4 text-rose-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-ink-light text-sm mb-5 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
            <p className="font-display text-ink">{t.name}</p>
            <p className="text-xs text-ink-muted">{t.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
