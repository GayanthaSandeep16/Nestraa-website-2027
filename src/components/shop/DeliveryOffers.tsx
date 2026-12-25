import { useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import { describeRule } from '../../../convex/lib/pricing'

// One line telling shoppers how to get free delivery. Nothing is shown if there is no offer.
export default function DeliveryOffers({ className = '' }: { className?: string }) {
  const delivery = useQuery(api.shop.getDelivery)
  if (!delivery?.rules.length) return null
  return (
    <p className={`text-sm font-semibold ${className}`}>
      Free delivery when you buy {delivery.rules.map(describeRule).join(' or ')}.
    </p>
  )
}
