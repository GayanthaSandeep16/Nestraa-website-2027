import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { contactInfo, enquiryEndpoint, enquiryTypes } from '../../data/home'
import Reveal from '../Reveal'
import SectionTitle from './SectionTitle'
import { ArrowIcon, MailIcon, PhoneIcon, PinIcon } from './icons'

const emptyForm = { name: '', email: '', phone: '', type: enquiryTypes[0], message: '' }

const contactCards = [
  { label: 'Call us', value: contactInfo.phone, href: `tel:${contactInfo.phone.replace(/\s/g, '')}`, icon: <PhoneIcon /> },
  { label: 'Email us', value: contactInfo.email, href: `mailto:${contactInfo.email}`, icon: <MailIcon /> },
  { label: 'Visit us', value: contactInfo.address, href: undefined, icon: <PinIcon /> }
]

type Status = 'idle' | 'sending' | 'sent' | 'error'

export default function EnquirySection() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  // Hidden field that only bots fill in; FormSubmit drops submissions where it is set.
  const [honey, setHoney] = useState('')
  const saveEnquiry = useMutation(api.enquiries.submit)

  const update = (field: keyof typeof emptyForm) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  // Emails every detail of the enquiry to the Nestraa inbox through FormSubmit (formsubmit.co).
  // FormSubmit lists the fields as a table, in the order given here.
  const sendEmail = async (referenceId: string | null) => {
    const submittedAt = new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Colombo',
      dateStyle: 'full',
      timeStyle: 'short'
    })

    const response = await fetch(enquiryEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        'Full name': form.name,
        'Email address': form.email,
        'Phone number': form.phone || 'Not provided',
        'Enquiry type': form.type,
        Message: form.message,
        'Submitted on': `${submittedAt} (Sri Lanka time)`,
        'Sent from page': window.location.href,
        'Reference ID': referenceId ?? 'Not saved to database',
        _subject: `New ${form.type} enquiry from ${form.name} - nestraa.lk`,
        _replyto: form.email,
        _template: 'table',
        _captcha: 'false',
        _honey: honey
      })
    })
    const result = (await response.json().catch(() => ({}))) as { success?: string | boolean; message?: string }
    if (!response.ok || String(result.success) !== 'true') {
      throw new Error(result.message || 'The enquiry could not be sent.')
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    // Bots fill the hidden field; pretend it worked without saving or emailing anything.
    if (honey) {
      setStatus('sent')
      return
    }
    setStatus('sending')
    setErrorMessage('')

    // Save to Convex first so the email can include the record's reference ID.
    let referenceId: string | null = null
    try {
      referenceId = await saveEnquiry({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        type: form.type,
        message: form.message
      })
    } catch (error) {
      console.error('Saving enquiry to Convex failed:', error)
    }

    let emailError: unknown = null
    try {
      await sendEmail(referenceId)
    } catch (error) {
      emailError = error
      console.error('Enquiry email failed:', error)
    }

    // Either one reaching us is enough; the visitor only sees an error if both failed.
    if (referenceId || !emailError) {
      setStatus('sent')
      setForm(emptyForm)
      return
    }

    setErrorMessage(emailError instanceof Error ? emailError.message : 'The enquiry could not be sent.')
    setStatus('error')
  }

  return (
    <section id="enquiry" className="bg-cream py-24 text-forest-900 md:py-32">
      <SectionTitle
        small="Get In Touch"
        title="Enquiries & Bulk Orders"
        description="Looking for retail, wholesale, hotel, restaurant, or export supply? Send us your enquiry and our team will contact you with personalized pricing and availability."
        dark
      />

      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] border border-forest-900/10 bg-white shadow-[0_30px_80px_-30px_rgba(6,47,34,0.3)] lg:grid-cols-[0.85fr_1.15fr]">
            {/* Contact details */}
            <div className="relative overflow-hidden bg-forest-900 p-8 text-white md:p-10">
              <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />

              <div className="relative">
                <h3 className="font-serif text-3xl">Contact information</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-white/65">
                  Reach out directly or fill in the form. We usually reply within one business day.
                </p>

                <ul className="mt-10 space-y-4">
                  {contactCards.map((card) => {
                    const content = (
                      <>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold transition group-hover:bg-gold group-hover:text-forest-900">
                          {card.icon}
                        </span>
                        <span>
                          <span className="block text-xs uppercase tracking-[0.25em] text-white/45">{card.label}</span>
                          <span className="mt-1 block text-sm font-medium text-white/90">{card.value}</span>
                        </span>
                      </>
                    )
                    return (
                      <li key={card.label}>
                        {card.href ? (
                          <a
                            href={card.href}
                            className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-gold/40"
                          >
                            {content}
                          </a>
                        ) : (
                          <div className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                            {content}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>

                <div className="mt-10 flex flex-wrap gap-2 text-xs text-white/70">
                  {['Retail', 'Wholesale', 'Hotels & Restaurants', 'Export'].map((item) => (
                    <span key={item} className="rounded-full border border-white/15 px-3 py-1.5">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-8 md:p-10">
              <h3 className="font-serif text-2xl">Send us a message</h3>
              <p className="mt-2 text-sm text-slate-500">Fields marked * are required.</p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field label="Full name *">
                  <input required value={form.name} onChange={update('name')} className="input-style" placeholder="Your name" autoComplete="name" />
                </Field>
                <Field label="Email address *">
                  <input required type="email" value={form.email} onChange={update('email')} className="input-style" placeholder="you@example.com" autoComplete="email" />
                </Field>
                <Field label="Phone number">
                  <input type="tel" value={form.phone} onChange={update('phone')} className="input-style" placeholder="+94 7X XXX XXXX" autoComplete="tel" />
                </Field>
                <div role="group" aria-label="Enquiry type">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-forest-900/60">Enquiry type</span>
                  <div className="flex flex-wrap gap-2">
                    {enquiryTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, type }))}
                        className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                          form.type === type
                            ? 'bg-forest-900 text-white'
                            : 'border border-forest-900/15 text-forest-900/70 hover:border-gold hover:text-forest-900'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Your enquiry *">
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={update('message')}
                      className="input-style resize-none"
                      placeholder="Tell us which products and quantities you are interested in..."
                    />
                  </Field>
                </div>
              </div>

              <input
                type="text"
                name="_honey"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              {status === 'sent' ? (
                <div role="status" className="mt-8 rounded-2xl border border-forest-900/10 bg-forest-900/5 px-5 py-4 text-sm text-forest-900">
                  <p className="font-semibold">Thank you! Your enquiry has been sent.</p>
                  <p className="mt-1 text-forest-900/70">Our team will contact you soon at the email address you provided.</p>
                </div>
              ) : null}

              {status === 'error' ? (
                <div role="alert" className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
                  <p className="font-semibold">Sorry, your enquiry could not be sent.</p>
                  <p className="mt-1">
                    {errorMessage} Please try again, or email us directly at{' '}
                    <a href={`mailto:${contactInfo.email}`} className="font-semibold underline">
                      {contactInfo.email}
                    </a>
                    .
                  </p>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-slate-500">We reply within one business day.</p>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-bold text-forest-950 shadow-[0_10px_30px_rgba(212,160,23,0.3)] transition hover:bg-forest-900 hover:text-white disabled:cursor-wait disabled:opacity-70"
                >
                  {status === 'sending' ? 'Sending...' : 'Send Enquiry'}
                  {status === 'sending' ? null : <ArrowIcon />}
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Field({ label, children }: { label: string; children: JSX.Element }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-forest-900/60">{label}</span>
      {children}
    </label>
  )
}
