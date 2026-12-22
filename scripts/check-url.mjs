// Run: node scripts/check-url.mjs   (needs Node 22.6+ to load the .ts helper)
import assert from 'node:assert/strict'
import { cleanUrl, isSafeUrl, isYouTubeHost } from '../convex/lib/url.ts'

for (const ok of ['https://example.com/a', '/assets/images/x.webp', 'HTTPS://Example.com']) assert.ok(isSafeUrl(ok), ok)
for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://example.com', '//evil.com', 'https://', ' https://x.com', 'vbscript:x']) {
  assert.ok(!isSafeUrl(bad), bad)
}
assert.equal(cleanUrl('  https://example.com  ', 'x'), 'https://example.com')
assert.equal(cleanUrl('   ', 'x'), '')
assert.throws(() => cleanUrl('javascript:alert(1)', 'x'))

for (const ok of ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']) assert.ok(isYouTubeHost(ok), ok)
for (const bad of ['evil-youtube.com', 'youtube.com.evil.io', 'notyoutu.be']) assert.ok(!isYouTubeHost(bad), bad)

console.log('url checks passed')
