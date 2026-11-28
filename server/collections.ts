import mongoose from 'mongoose'
import { z } from 'zod'
import { gallerySchema, menuSchema, outletSchema, settingsSchema } from '../shared/content.ts'

function collection<T extends { key: string }>(name: string, schema: z.ZodType<T>) {
  const model = mongoose.model(name, new mongoose.Schema({
    key: { type: String, unique: true, required: true },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      validate: { validator: (value: unknown) => schema.safeParse(value).success, message: 'Invalid content' },
    },
  }, { timestamps: true }), name)
  return {
    async list() {
      const rows = await model.find({ 'content.published': true }).sort({ 'content.rank': 1, key: 1 }).lean()
      return rows.flatMap(({ content }) => {
        const result = schema.safeParse(content)
        return result.success ? [result.data] : []
      })
    },
    async seed(items: T[]) {
      await model.init()
      for (const item of items) {
        const content = schema.parse(item)
        await model.updateOne({ key: content.key }, { $setOnInsert: { key: content.key, content } }, {
          upsert: true, runValidators: true,
        })
      }
    },
  }
}

export const collections = {
  menu: collection('menu', menuSchema),
  outlets: collection('outlets', outletSchema),
  gallery: collection('gallery', gallerySchema),
  settings: collection('settings', settingsSchema),
}

