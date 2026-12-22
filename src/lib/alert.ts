import { enquiryEndpoint } from '../data/home'

// Tells the team a new enquiry or order arrived through FormSubmit. It never carries customer details:
// those stay in Convex, behind the admin login, and the email only links to the dashboard.
export async function sendAlert() {
  await fetch(enquiryEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      Notice: 'A new enquiry was received on the Nestraa website.',
      'Open the dashboard': `${window.location.origin}/admin`,
      _subject: 'New enquiry on Nestraa',
      _template: 'table',
      _captcha: 'false'
    })
  })
}
