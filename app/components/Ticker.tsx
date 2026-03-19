const TEXT = 'Pure Ceylon  ·  100% Natural  ·  No Additives  ·  Freshly Ground  ·  Highland Origin  ·  Export Quality  ·  Sustainably Sourced  ·  '

export default function Ticker() {
  return (
    <div className="bg-brand-gold overflow-hidden py-3">
      <div className="flex animate-ticker whitespace-nowrap w-max">
        {[...Array(6)].map((_, i) => (
          <span key={i} className="text-brand-green-dark font-bold text-sm tracking-widest uppercase px-6 font-body">
            {TEXT}
          </span>
        ))}
      </div>
    </div>
  )
}
