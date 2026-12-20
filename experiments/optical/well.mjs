import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// This source is intentionally not part of the public directory.
// Credit and licensed image link are in assets/production-manifest.md.
const raw=await readFile('references/captures/encore/well/choice-0.jpg')
if (createHash('sha256').update(raw).digest('hex')!=='43d24689ac5a0c5ef41ce06f0d3fa9d28c2a920f7bede09c7cd6271ebb523eb2') {
  throw new Error('Please check image provenance before regenerating the crops.')
}
for (const [size,width] of [['compact',820],['wide',1900]]) {
  const file='public/images/well-'+size+'.webp'
  const result=await sharp(raw).resize(width).webp({quality:85,effort:6}).toFile(file)
  console.log(file,result.size)
}
