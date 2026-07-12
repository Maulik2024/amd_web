import { Leaf, PackageCheck, ShieldCheck, Truck } from 'lucide-react';

const POINTS = [
  { icon: Leaf, title: 'Quality Ingredients', desc: 'Dermatologically tested formulations you can trust.' },
  { icon: PackageCheck, title: 'Bulk & Retail Ready', desc: 'Flexible ordering for businesses of every size.' },
  { icon: Truck, title: 'Reliable Fulfilment', desc: 'Consistent stock and dependable delivery timelines.' },
  { icon: ShieldCheck, title: 'Trusted by Retailers', desc: 'Serving salons, stores and distributors nationwide.' },
];

export function WhyChooseUs() {
  return (
    <section className="bg-beige-light py-16 md:py-20">
      <div className="container-px">
        <div className="text-center mb-10">
          <p className="eyebrow mb-3">Why Choose Us</p>
          <h2 className="font-display text-3xl md:text-4xl text-ink">Built for beauty businesses</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {POINTS.map((point) => (
            <div key={point.title} className="text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-card mb-4">
                <point.icon className="h-6 w-6 text-rose-500" />
              </div>
              <h3 className="font-display text-lg text-ink mb-1.5">{point.title}</h3>
              <p className="text-sm text-ink-muted">{point.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
