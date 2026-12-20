import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// Only these four reviewed views. See assets/production-manifest.md for photographers.
const views = [
  ['vern2','kalamalka',.53,'59eea15ca7c621617bd53253014fc4add3228903fa76e74664fdf2fabda63946'],
  ['sample0','river',.52,'502df4406e2dbd4b5f3bbe55fb40fd72b37532d51f8a1f87494bb68057caa6cf'],
  ['sample5','street',.54,'2c97c9ad12a1c45a3e9727276014b583c410fbbc7250622eed1cedbb5bcf93bb'],
  ['sample2','regina',.44,'80a67150fc64cbd41a79c2d47234f0ed8d315735e2fc05f1d9a050937490b8b8']
]
for(const [file, name, center, digest] of views) {
  const source = await readFile('references/captures/encore/team/'+file+'.jpg')
  if(createHash('sha256').update(source).digest('hex') !== digest) throw new Error('Unexpected source for '+file)
  const original = sharp(source)
  const {width,height} = await original.metadata()
  const h = Math.min(height,Math.round(width*.63))
  const top = Math.min(height-h, Math.max(0, Math.round(height*center-h*.5)))
  const crop = original.extract({left:0, top, width, height:h})
  const path = 'public/places/'+name
  const small = await crop.clone().resize(208).webp({quality:79,effort:6}).toFile(path+'-sm.webp')
  const wide = await crop.clone().resize(912).avif({quality:54,effort:6}).toFile(path+'.avif')
  console.log(name,small.size,wide.size)
}
