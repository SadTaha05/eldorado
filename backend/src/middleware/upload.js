// Receives pictures from a form (multipart/form-data) and keeps them in memory.
// Nothing is written to the disk before the image service has checked the content.
import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

const MEGABYTE = 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png']

export const wrongPictureType = (fileName) =>
  new ApiError(415, 41501, `"${fileName}" is not a JPEG or PNG picture. Please choose another file.`)

function toApiError(error, req, { maxFiles, maxMegabytes }) {
  if (!(error instanceof multer.MulterError)) return error
  if (error.code === 'LIMIT_FILE_SIZE') {
    return new ApiError(413, 41302, `"${req.lastFileName}" is too large. A picture can have at most ${maxMegabytes} MB.`)
  }
  if (['LIMIT_FILE_COUNT', 'LIMIT_UNEXPECTED_FILE'].includes(error.code)) {
    const message = `You can upload at most ${maxFiles} ${maxFiles === 1 ? 'picture' : 'pictures'}.`
    return ApiError.badRequest(message, { fields: { images: message } })
  }
  return ApiError.badRequest('The form could not be read. Please try again.')
}

// Example: uploadPictures('images', { maxFiles: 6, maxMegabytes: 5 })
// The files are in req.files, the text fields in req.body.
export function uploadPictures(fieldName, { maxFiles, maxMegabytes }) {
  const receive = multer({
    storage: multer.memoryStorage(),
    defParamCharset: 'utf8', // file names can have accents or Chinese letters
    limits: { fileSize: maxMegabytes * MEGABYTE, fields: 20, fieldSize: 20 * 1024 },
    fileFilter: (req, file, done) => {
      req.lastFileName = file.originalname
      done(ALLOWED_TYPES.includes(file.mimetype) ? null : wrongPictureType(file.originalname), true)
    },
  }).array(fieldName, maxFiles)

  return (req, res, next) => {
    receive(req, res, (error) => next(error && toApiError(error, req, { maxFiles, maxMegabytes })))
  }
}
