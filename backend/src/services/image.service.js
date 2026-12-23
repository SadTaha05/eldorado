// Checks, shrinks and stores the pictures that users upload.
//
// Why every picture is written again by the server:
//   1. A file can lie about its type. Only a real picture survives the decoding.
//   2. Phone photos contain the GPS position. The new file has no such data.
//   3. A 4 MB photo becomes a file of about 100 kB, so pages load fast.
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { removeFile } from '../utils/removeFile.js'
import { wrongPictureType } from '../middleware/upload.js'

const ALLOWED_FORMATS = ['jpeg', 'png']
const MAX_PIXELS = 64_000_000 // protects the memory against "decompression bombs"
const QUALITY = 82

const fullPath = (filePath) => path.join(env.uploadFolder, filePath)

async function checkContent(file) {
  const info = await sharp(file.buffer, { limitInputPixels: false })
    .metadata()
    .catch(() => null)
  if (!info || !ALLOWED_FORMATS.includes(info.format)) throw wrongPictureType(file.originalname)
  if (info.width * info.height > MAX_PIXELS) {
    throw new ApiError(413, 41303, `"${file.originalname}" has too many pixels. Please use a smaller picture.`)
  }
}

// Stores one picture and returns its path inside the upload folder, for example items/3f0c.webp
// fit 'inside' keeps the whole picture, fit 'cover' cuts it to the exact size.
export async function savePicture(file, { folder, width, height, fit = 'inside' }) {
  await checkContent(file)

  const targetFolder = `${env.uploadPrefix}${folder}`
  const filePath = `${targetFolder}/${randomUUID()}.webp` // the name from the user is never used
  await fs.mkdir(fullPath(targetFolder), { recursive: true })

  try {
    await sharp(file.buffer, { limitInputPixels: MAX_PIXELS })
      .autoOrient() // phones store the rotation as a note, so turn the picture first
      .resize({ width, height, fit, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(fullPath(filePath))
  } catch {
    await deletePictures([filePath])
    throw wrongPictureType(file.originalname) // the picture is damaged
  }
  return filePath
}

// All pictures or none: if one is wrong, the others are deleted again.
export async function savePictures(files, options) {
  const saved = []
  try {
    for (const file of files) saved.push(await savePicture(file, options))
    return saved
  } catch (error) {
    await deletePictures(saved)
    throw error
  }
}

// The demo pictures belong to the project, so they always stay.
export async function deletePictures(filePaths) {
  const own = filePaths.filter((filePath) => filePath && !filePath.startsWith('demo/'))
  await Promise.all(own.map((filePath) => removeFile(fullPath(filePath))))
}
