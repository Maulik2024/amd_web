import { Instagram } from 'lucide-react';

// Static curated grid — swap image sources for real Instagram content via the admin banner/media flow.
const TILES = [1, 2, 3, 4, 5, 6];

export function InstagramGallery({ handle = '@beautystore' }: { handle?: string }) {
  return (
    <section className="container-px py-16 md:py-20">
      <div className="text-center mb-8">
        <p className="eyebrow mb-3">Follow Along</p>
        <h2 className="font-display text-3xl md:text-4xl text-ink mb-3">{handle}</h2>
        <p className="text-ink-muted">Real routines, real results — tag us to be featured.</p>
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
        {TILES.map((i) => (
          <div
            key={i}
            className="group relative aspect-square rounded-xl bg-beige-light overflow-hidden flex items-center justify-center"
          >
            <Instagram className="h-6 w-6 text-rose-400/60 transition-transform group-hover:scale-110" />
          </div>
        ))}
      </div>
    </section>
  );
}
