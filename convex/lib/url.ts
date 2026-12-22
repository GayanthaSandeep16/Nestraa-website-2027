import { ConvexError } from 'convex/values'

// Only https:// links and site-relative paths (/assets/...) may be stored or rendered.
// This blocks javascript:, data: and http: values that an href or src could otherwise run or leak.
export function isSafeUrl(value: string) {
  return /^https:\/\/[^\s/]/i.test(value) || /^\/(?!\/)/.test(value)
}

// Trims a URL and throws a readable error if it is not safe. Empty stays empty.
export function cleanUrl(value: string, label: string) {
  const url = value.trim()
  if (url && !isSafeUrl(url)) {
    throw new ConvexError(`${label} must start with https:// (or / for a file on this site).`)
  }
  return url
}

// True only for real YouTube hosts, so "evil-youtube.com" does not match.
export function isYouTubeHost(hostname: string) {
  return /^(www\.|m\.)?youtube\.com$/i.test(hostname) || /^(www\.)?youtu\.be$/i.test(hostname)
}
