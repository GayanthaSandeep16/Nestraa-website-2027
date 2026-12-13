import { homeCategories, type HomeCategory } from '../../data/home'
import Reveal from '../Reveal'
import SectionTitle from './SectionTitle'
import { ArrowIcon, BowlIcon, LeafIcon, SpiceIcon } from './icons'

const icons: Record<HomeCategory['icon'], JSX.Element> = {
  leaf: <LeafIcon />,
  spice: <SpiceIcon />,
  bowl: <BowlIcon />
}

interface CategoriesSectionProps {
  onExplore: (category: HomeCategory['category']) => void
}

export default function CategoriesSection({ onExplore }: CategoriesSectionProps) {
  return (
    <section className="bg-cream py-24 text-forest-900 md:py-32">
      <SectionTitle
        small="Product Range"
        title="Explore Categories"
        description="From everyday spices to traditional herbal blends."
        dark
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-3">
        {homeCategories.map((category, index) => (
          <Reveal key={category.title} delay={index * 120}>
            <div className="group h-full rounded-[1.75rem] border border-forest-900/10 bg-white p-8 transition duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_24px_60px_-20px_rgba(6,47,34,0.25)]">
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-gold transition duration-500 group-hover:rotate-[-6deg] group-hover:bg-gold group-hover:text-forest-900">
                {icons[category.icon]}
              </div>

              <h3 className="mb-3 font-serif text-2xl">{category.title}</h3>
              <p className="mb-8 text-[#31584a]">{category.desc}</p>

              <button
                type="button"
                onClick={() => onExplore(category.category)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-forest-900 transition group-hover:gap-3"
              >
                Explore Category
                <ArrowIcon />
              </button>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
