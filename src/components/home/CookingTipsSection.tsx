import { cookingVideos } from '../../data/home'
import Reveal, { useInView } from '../Reveal'
import SectionTitle from './SectionTitle'
import { PlayIcon } from './icons'

export default function CookingTipsSection() {
  return (
    <section className="bg-forest-900 py-24 md:py-32">
      <SectionTitle
        small="Social Media Videos"
        title="Cooking Tips"
        description="Recipe ideas and spice usage tips from our kitchen to yours."
      />

      <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-3">
        {cookingVideos.map((video, index) => (
          <Reveal key={video.id} delay={index * 120}>
            <div className="group h-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-forest-700 transition duration-500 hover:-translate-y-1.5 hover:border-gold/40">
              <LazyVideo src={`/assets/videos/${video.id}.mp4`} />

              <div className="p-6">
                <h3 className="font-serif text-2xl">{video.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/65">
                  Watch social media style cooking videos, recipe ideas, and spice usage tips.
                </p>

                <button className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-bold text-forest-900 transition hover:bg-gold-light">
                  <PlayIcon /> Watch Video
                </button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

// Only starts downloading/playing a video once its card scrolls into view.
function LazyVideo({ src }: { src: string }) {
  const { ref, inView } = useInView<HTMLDivElement>('200px 0px')

  return (
    <div ref={ref} className="h-72 w-full overflow-hidden bg-forest-950">
      {inView ? (
        <video
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
    </div>
  )
}
