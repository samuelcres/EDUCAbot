import { GDPRConsent } from '../GDPRConsent'

export default function GDPRConsentExample() {
  const handleAccept = () => {
    console.log('GDPR consent accepted')
  }

  const handleDecline = () => {
    console.log('GDPR consent declined')
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <GDPRConsent onAccept={handleAccept} onDecline={handleDecline} />
    </div>
  )
}