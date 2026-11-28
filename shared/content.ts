import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9-]+$/)
const copy = z.string().trim().min(1).max(1500)
const https = z.url({ protocol: /^https$/ })
const asset = z.union([z.string().regex(/^\/media\/[a-z0-9/_-]+\.(avif|webp|png|jpe?g)$/i), https])
const entry = z.object({ key: id, published: z.boolean(), rank: z.number().int().nonnegative() })
export const gallerySchema = entry.extend({
  src: asset, alt: copy, caption: copy, width: z.number().int().positive(), height: z.number().int().positive(),
})
export const menuSchema = entry.extend({
  category: copy, name: copy, description: copy, priceInPaise: z.number().int().positive().optional(),
  priceVerified: z.boolean().optional(),
}).refine(item => item.priceVerified !== true || item.priceInPaise !== undefined, 'Verified price requires an amount')
export const outletSchema = entry.extend({
  city: copy, address: copy.optional(), hours: copy.optional(), phone: z.string().regex(/^\+[1-9]\d{7,14}$/).optional(),
  placeUrl: https.optional(),
  mapEmbed: z.string().regex(/^https:\/\/www\.google\.com\/maps(?:\/embed[/?]|\?q=)/).optional(), directions: https.optional(), image: asset.optional(),
})
export const settingsSchema = entry.extend({
  instagram: https, story: copy, storyImage: gallerySchema.optional(), trackingUrl: https.optional(),
})

export type MenuItem = z.infer<typeof menuSchema>
export type Outlet = z.infer<typeof outletSchema>
export type GalleryImage = z.infer<typeof gallerySchema>
export type Settings = z.infer<typeof settingsSchema>
export type Content = { menu: MenuItem[]; outlets: Outlet[]; gallery: GalleryImage[]; settings: Settings }

const details = { published: true, rank: 0 }
const gallery: GalleryImage[] = [
  { ...details, key: 'counter', src: '/media/counter.webp', width: 749, height: 1024,
    alt: 'Woven pendant lamps above a Sukoon coffee counter', caption: 'At the coffee counter' },
  { ...details, rank: 1, key: 'window-seating', src: '/media/window-seating.webp', width: 748, height: 1024,
    alt: 'Wooden chairs and soft seating beside a row of arched alcoves', caption: 'A seat by the window' },
  { ...details, rank: 2, key: 'coffee-wall', src: '/media/coffee-wall.webp', width: 768, height: 1024,
    alt: 'Café wall lettering reading “let coffee connect us.”', caption: 'A note on the wall' },
  { ...details, rank: 3, key: 'storefront', src: '/media/storefront.webp', width: 666, height: 1024,
    alt: 'The illuminated Sukoon The Cafe sign above an entrance after dark', caption: 'After dark' },
]

export const seed: Content = {
  menu: [
    { ...details, key: 'specialty-coffee', category: 'From the bar', name: 'Specialty coffee', description: 'Make a little time for coffee.' },
    { ...details, rank: 1, key: 'hot-chocolate', category: 'From the bar', name: 'Hot chocolate', description: 'A warm cup of chocolate.' },
    { ...details, rank: 2, key: 'pizza', category: 'From the kitchen', name: 'Pizza', description: 'A reason to pull up another chair.' },
    { ...details, rank: 3, key: 'pesto-pasta', category: 'From the kitchen', name: 'Pesto pasta', description: 'Pasta tossed with pesto.' },
    { ...details, rank: 4, key: 'soups', category: 'From the kitchen', name: 'Soups', description: 'Something warm by the bowl.' },
    { ...details, rank: 5, key: 'mocktails', category: 'From the bar', name: 'Mocktails', description: 'A refreshing alcohol-free sip.' },
    { ...details, rank: 6, key: 'waffles', category: 'Something sweet', name: 'Waffles', description: 'A warm café treat.' },
    { ...details, rank: 7, key: 'desserts', category: 'Something sweet', name: 'Desserts', description: 'Something sweet to finish.' },
  ],
  outlets: [
    ['Kanker', '20.263561,81.5017065', '0x3a2efdf5dedc5ebf:0x9383b1f40a9bcfe1'],
    ['Raipur', '21.2345127,81.6513642', '0x3a28ddd85232a4c5:0x291c19aa2664e58a'],
    ['Bhilai', '21.2191091,81.3230708', '0x3a293d439967e93b:0x45a9d33db2abc43e'],
    ['Jagdalpur', '19.0902751,82.0260876', '0x3a301300614aeccb:0x250e6a58c9b63e4'],
  ].map(([city, pin, feature], rank) => ({
    ...details, city, rank, key: city.toLowerCase(),
    placeUrl: 'https://www.google.com/maps?cid=' + BigInt(feature.split(':')[1]).toString(),
    mapEmbed: 'https://www.google.com/maps?q=' + pin + '&z=17&output=embed',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=' + pin,
  })),
  gallery,
  settings: {
    ...details, key: 'site', instagram: 'https://www.instagram.com/sukoonthecafeindia/',
    story: 'Come in for coffee, stay for something to eat, and make a little time for the people you came with. There’s room for a quiet moment on your own, too.',
    storyImage: gallery[1],
  },
}

export const menuHighlights = ['specialty-coffee', 'pizza', 'pesto-pasta', 'hot-chocolate', 'soups']

export function publicMenu(item: MenuItem): MenuItem {
  if (item.priceVerified) return item
  const { priceInPaise: _price, priceVerified: _verified, ...publicItem } = item
  return publicItem
}

