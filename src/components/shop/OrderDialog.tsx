import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import type { ProductVariant } from '../../data/products'
import { sendAlert } from '../../lib/alert'
import { formatPrice } from '../../lib/shop'

interface OrderDialogProps {
  slug: string
  name: string
  variant: ProductVariant | undefined
  quantity: number
  onClose: () => void
}

// Cash-on-delivery order form. There is no online payment: the team calls the customer to confirm.
export default function OrderDialog({ slug, name, variant, quantity, onClose }: OrderDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const placeOrder = useMutation(api.enquiries.order)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return
    const data = new FormData(e.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '')
    setStatus('sending')
    try {
      await placeOrder({ slug, size: variant?.size, quantity, name: field('name'), email: field('email'), phone: field('phone'), address: field('address') })
    } catch (error) {
      console.error('Placing order failed:', error)
      setStatus('error')
      return
    }
    sendAlert().catch((error) => console.error('Order alert failed:', error))
    setStatus('sent')
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      data-lenis-prevent
      aria-labelledby="order-title"
      className="w-[min(28rem,calc(100%-2rem))] rounded-3xl bg-white p-6 text-forest-900 backdrop:bg-forest-950/60"
    >
      <h2 id="order-title" className="font-serif text-2xl">{status === 'sent' ? 'Thank you!' : 'Place your order'}</h2>

      {status === 'sent' ? (
        <>
          <p role="status" className="mt-3 text-sm leading-7 text-forest-900/70">
            We have received your order. Our team will contact you to confirm it, and we will send your product as soon as possible by cash on delivery (COD).
          </p>
          <button type="button" onClick={() => dialog.current?.close()} className="mt-6 w-full rounded-full bg-forest-900 px-6 py-3 text-sm font-bold text-white">
            Done
          </button>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="mt-2 space-y-3">
          <p className="text-sm text-forest-900/70">
            {name}
            {variant ? ` · ${variant.size} × ${quantity} · ${formatPrice(variant.price * quantity)}` : ' · price confirmed on our call'}
            <br />
            Pay cash when it is delivered.
          </p>
          <label className="block text-sm font-semibold">
            Full name
            <input name="name" required maxLength={120} autoComplete="name" className="input-style mt-1" />
          </label>
          <label className="block text-sm font-semibold">
            Email address
            <input name="email" type="email" required maxLength={200} autoComplete="email" className="input-style mt-1" />
          </label>
          <label className="block text-sm font-semibold">
            Phone number
            <input name="phone" type="tel" required minLength={5} maxLength={40} autoComplete="tel" className="input-style mt-1" />
          </label>
          <label className="block text-sm font-semibold">
            Delivery address
            <textarea name="address" required rows={3} maxLength={500} autoComplete="street-address" className="input-style mt-1 resize-none" />
          </label>
          {status === 'error' ? (
            <p role="alert" className="text-sm text-red-700">Your order could not be sent. Please check your details and try again, or call us.</p>
          ) : null}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => dialog.current?.close()} className="rounded-full border border-forest-900/20 px-5 py-3 text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={status === 'sending'} className="flex-1 rounded-full bg-gold px-5 py-3 text-sm font-bold text-forest-950 disabled:opacity-70">
              {status === 'sending' ? 'Sending...' : 'Confirm order'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
