// Makes the value for the ADMIN_PASSWORD_HASH setting (salted PBKDF2, much slower to crack than plain SHA-256).
// Usage (the password stays out of your shell history):
//   read -s PW; ADMIN_PASSWORD="$PW" node scripts/hash-admin-password.mjs
// Then set it on each deployment:
//   npx convex env set ADMIN_PASSWORD_HASH '<the printed value>'          (dev)
//   npx convex env set ADMIN_PASSWORD_HASH '<the printed value>' --prod   (production)
import { pbkdf2Sync, randomBytes } from 'node:crypto'

const password = process.env.ADMIN_PASSWORD
if (!password || password.length < 12) {
  console.error('Set ADMIN_PASSWORD to a password of at least 12 characters (20+ recommended).')
  process.exit(1)
}
const iterations = 210000
const salt = randomBytes(16)
const hash = pbkdf2Sync(password, salt, iterations, 32, 'sha256')
console.log(`pbkdf2:${iterations}:${salt.toString('hex')}:${hash.toString('hex')}`)
