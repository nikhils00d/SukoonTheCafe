import mongoose from 'mongoose'
import { collections } from './collections.ts'
import { seed } from '../shared/content.ts'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('Set MONGODB_URI before running the seed.')
await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
try {
  await Promise.all([
    collections.menu.seed(seed.menu), collections.outlets.seed(seed.outlets),
    collections.gallery.seed(seed.gallery), collections.settings.seed([seed.settings]),
  ])
  const outlets = mongoose.connection.collection('outlets')
  for (const outlet of seed.outlets) {
    for (const field of ['placeUrl', 'mapEmbed', 'directions'] as const) {
      const path = 'content.' + field
      await outlets.updateOne({ key: outlet.key, [path]: { $exists: false } }, { $set: { [path]: outlet[field] } })
    }
  }
  console.info('Seeded missing content records.')
} finally {
  await mongoose.disconnect()
}

