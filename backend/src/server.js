// Entry point: connect to MongoDB, add starter jobs and news posts if they are empty, then listen.
import { config } from './config.js'
import { connectDb } from './db.js'
import { app } from './app.js'
import { seedJobs } from './scripts/seed.js'
import { seedNews } from './scripts/seed-news.js'

try {
  await connectDb()
  console.log('Connected to MongoDB.')
  const seeded = await seedJobs()
  if (seeded) console.log(`Jobs collection was empty, added ${seeded} starter jobs.`)
  const posts = await seedNews()
  if (posts) console.log(`News collection was empty, added ${posts} starter posts.`)
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message)
  process.exit(1)
}

app.listen(config.port, () => {
  console.log(`RMT backend running on http://localhost:${config.port}`)
})
