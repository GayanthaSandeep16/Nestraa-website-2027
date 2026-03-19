'use client'
import { useState } from 'react'

interface FormData { name: string; email: string; phone: string; message: string }

export default function Contact() {
  const [form, setForm]           = useState<FormData>({ name: '', email: '', phone: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const onSubmit = (e: React.FormEvent) => { e.preventDefault(); setSubmitted(true) }

  const input = 'w-full border-0 border-b border-gray-300 bg-transparent py-3 text-sm font-body text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-green transition-colors'

  return (
    <section id="contact" className="bg-white py-28 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20">

        {/* Left */}
        <div>
          <p className="text-brand-gold uppercase tracking-[0.3em] text-xs font-bold mb-4 font-body">Reach Out</p>
          <h2 className="font-display font-bold text-brand-green-dark leading-tight mb-4" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}>
            Let&apos;s Talk<br />Spices.
          </h2>
          <span className="gold-bar" />
          <p className="text-gray-500 font-body text-base leading-relaxed mb-12 mt-4">
            Whether you&apos;re a home cook, a restaurant, or an international buyer —
            we&apos;d love to hear from you.
          </p>

          <div className="space-y-6">
            {[
              { icon: '📍', label: 'Address',  value: 'Manthenna, Kirawanagama, Haldummulla, Sri Lanka', href: null },
              { icon: '🌐', label: 'Website',  value: 'www.nestraa.lk', href: 'https://www.nestraa.lk' },
              { icon: '📞', label: 'Phone',    value: '+94 70 53 19 325', href: 'tel:+94705319325' },
              { icon: '📞', label: 'Phone',    value: '+94 76 886 86 02', href: 'tel:+94768868602' },
            ].map((item, i) => (
              <div key={i} className="flex gap-4 items-start">
                <span className="text-lg mt-0.5">{item.icon}</span>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-body mb-0.5">{item.label}</p>
                  {item.href
                    ? <a href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                        className="text-brand-green hover:text-brand-gold underline text-sm font-body transition-colors">{item.value}</a>
                    : <p className="text-gray-600 text-sm font-body">{item.value}</p>
                  }
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Form */}
        <div className="flex flex-col justify-center">
          {submitted ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-5">✅</div>
              <h3 className="font-display font-bold text-2xl text-brand-green mb-2">Message Sent!</h3>
              <p className="text-gray-500 font-body">We&apos;ll be in touch within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-8">
              {[
                { label: 'Full Name',     name: 'name',    type: 'text',  required: true,  placeholder: 'Your name' },
                { label: 'Email',         name: 'email',   type: 'email', required: true,  placeholder: 'your@email.com' },
                { label: 'Phone',         name: 'phone',   type: 'tel',   required: false, placeholder: '+94 XX XXX XXXX' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs uppercase tracking-widest text-gray-400 font-body mb-2">{f.label}</label>
                  <input type={f.type} name={f.name} value={form[f.name as keyof FormData]}
                    onChange={onChange} required={f.required} placeholder={f.placeholder} className={input} />
                </div>
              ))}
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-400 font-body mb-2">Message</label>
                <textarea name="message" value={form.message} onChange={onChange} required rows={4}
                  placeholder="Tell us what you need..." className={input} />
              </div>
              <button type="submit"
                className="w-full bg-brand-green text-white font-bold py-4 rounded-md hover:bg-brand-gold hover:text-brand-green-dark transition-colors text-sm tracking-widest uppercase font-body">
                Send Enquiry
              </button>
              <p className="text-gray-400 text-xs text-center font-body italic">We typically respond within 24 hours.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
