import Reveal from '../Reveal'

interface SectionTitleProps {
  small: string
  title: string
  description?: string
  dark?: boolean
}

export default function SectionTitle({ small, title, description, dark = false }: SectionTitleProps) {
  return (
    <Reveal className="mx-auto mb-14 max-w-3xl px-6 text-center">
      <p className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
        <span className="h-px w-8 bg-gold/60" />
        {small}
        <span className="h-px w-8 bg-gold/60" />
      </p>
      <h2 className={`mt-4 font-serif text-4xl tracking-tight md:text-5xl ${dark ? 'text-forest-900' : 'text-white'}`}>
        {title}
      </h2>
      {description ? (
        <p className={`mx-auto mt-4 max-w-2xl leading-7 ${dark ? 'text-slate-600' : 'text-white/65'}`}>{description}</p>
      ) : null}
    </Reveal>
  )
}
