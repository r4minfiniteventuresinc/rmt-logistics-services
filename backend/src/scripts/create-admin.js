// Create an admin account, or reset its password if it already exists.
//   npm run create-admin -- <username>
// Asks for the password (hidden). For scripts, ADMIN_PASSWORD=... skips the prompt.
import { createInterface } from 'node:readline'
import { connectDb, disconnectDb } from '../db.js'
import { Admin } from '../models/index.js'
import { hashPassword, MIN_PASSWORD_LENGTH as MIN_LENGTH } from '../lib/password.js'

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl._writeToOutput = (s) => {
      // Echo the prompt and newline, hide typed characters.
      if (s.includes(question) || s === '\r\n' || s === '\n') rl.output.write(s)
    }
    rl.question(question, (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
  })
}

const username = (process.argv[2] || '').trim().toLowerCase()
if (!username) {
  console.error('Usage: npm run create-admin -- <username>')
  process.exit(1)
}

let password = process.env.ADMIN_PASSWORD
if (!password) {
  password = await askHidden(`Password for "${username}": `)
  const again = await askHidden('Type it again: ')
  if (password !== again) {
    console.error('Passwords do not match.')
    process.exit(1)
  }
}
if (password.length < MIN_LENGTH) {
  console.error(`Password must be at least ${MIN_LENGTH} characters.`)
  process.exit(1)
}

await connectDb()
const passwordHash = await hashPassword(password)
const existing = await Admin.findOne({ username })
if (existing) {
  existing.passwordHash = passwordHash
  await existing.save()
  console.log(`Password updated for "${username}".`)
} else {
  await Admin.create({ username, passwordHash })
  console.log(`Admin "${username}" created.`)
}
await disconnectDb()
