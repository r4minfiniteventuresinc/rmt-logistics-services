// Starter jobs: the roles that were hard-coded on the Careers page.
// Added automatically on first start when there are no jobs; `npm run seed` resets the jobs to this list.
import { connectDb, disconnectDb } from '../db.js'
import { Job } from '../models/index.js'

export const SEED_JOBS = [
  {
    title: 'Delivery Riders',
    desc: 'Motorcycle couriers for express last-mile parcel distribution across Metro Manila and surrounding hubs.',
    categories: ['Rider – 2 Wheels', 'Flexi Rider'],
    location: 'Metro Manila',
  },
  {
    title: 'Four-Wheel Drivers',
    desc: 'Van and light truck drivers for mid-mile transfers, sorting center dispatch, and bulky item deliveries.',
    categories: ['Rider – 4 Wheels'],
    location: 'Metro Manila',
  },
  {
    title: 'Logistics Helpers',
    desc: 'Truck and warehouse assistants ensuring safe loading, unloading, route coordination, and physical parcel care.',
    categories: ['Walker'],
    location: 'Metro Manila',
  },
  {
    title: 'Sorting Personnel',
    desc: 'Hub operators managing inbound scanning, destination clustering, tagging, and rapid batch dispatch.',
    categories: ['Walker'],
    location: 'Quezon City',
  },
  {
    title: 'Backroom & Inventory Staff',
    desc: 'Inventory monitors, returns coordinators, and administrative logistics support for sorting facilities.',
    categories: ['Walker'],
    location: 'Quezon City',
  },
  {
    title: 'Hub Supervisors',
    desc: 'Field team leaders overseeing shift deployment, attendance, rider safety compliance, and KPI targets.',
    categories: ['Flexi Rider', 'Rider – 2 Wheels', 'Rider – 4 Wheels'],
    location: 'Metro Manila',
  },
]

export async function seedJobs({ force = false } = {}) {
  if (!force && (await Job.estimatedDocumentCount()) > 0) return 0
  if (force) await Job.deleteMany({})

  // Oldest first, one minute apart, so "Newest" sorting matches the old order.
  const now = Date.now()
  const docs = SEED_JOBS.map((j, i) => {
    const at = new Date(now - i * 60_000)
    return { ...j, createdAt: at, updatedAt: at }
  })
  await Job.insertMany(docs, { timestamps: false })
  return docs.length
}

// `npm run seed`
if (import.meta.url === `file://${process.argv[1]}`) {
  await connectDb()
  const count = await seedJobs({ force: true })
  console.log(`Seeded ${count} jobs.`)
  await disconnectDb()
}
