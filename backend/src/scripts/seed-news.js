// Starter news posts: the three articles that were hard-coded on the News page (seed-news.json),
// with their cover images from seed-images/.
// Added automatically on first start when there are no posts; `npm run seed:news` resets the posts to this list.
import { readFile } from 'node:fs/promises'
import { connectDb, disconnectDb } from '../db.js'
import { Post, PostImage } from '../models/index.js'

const here = (name) => new URL(name, import.meta.url)

export async function seedNews({ force = false } = {}) {
  if (!force && (await Post.estimatedDocumentCount()) > 0) return 0
  if (force) {
    await Post.deleteMany({})
    await PostImage.deleteMany({})
  }

  const posts = JSON.parse(await readFile(here('./seed-news.json'), 'utf8'))
  for (const { imageFile, publishedAt, ...p } of posts) {
    const data = await readFile(here(`./seed-images/${imageFile}`))
    const img = await PostImage.create({ contentType: 'image/jpeg', data, size: data.length })
    await Post.create({ ...p, publishedAt: new Date(`${publishedAt}T00:00:00+08:00`), image: img._id })
  }
  return posts.length
}

// `npm run seed:news`
if (import.meta.url === `file://${process.argv[1]}`) {
  await connectDb()
  const count = await seedNews({ force: true })
  console.log(`Seeded ${count} news posts.`)
  await disconnectDb()
}
