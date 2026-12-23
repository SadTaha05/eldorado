// The same limits as on the server. Checking here first saves the user a long upload.
export const MAX_PICTURES = 6
const MAX_MEGABYTES = 5
const ALLOWED_TYPES = ['image/jpeg', 'image/png']

// Splits the chosen files into good ones and one error text.
export function checkPictures(files, alreadyUsed) {
  const wrongType = files.find((file) => !ALLOWED_TYPES.includes(file.type))
  if (wrongType) return { good: [], error: `"${wrongType.name}" is not a JPEG or PNG picture.` }

  const tooLarge = files.find((file) => file.size > MAX_MEGABYTES * 1024 * 1024)
  if (tooLarge) return { good: [], error: `"${tooLarge.name}" is too large. A picture can have at most ${MAX_MEGABYTES} MB.` }

  const free = MAX_PICTURES - alreadyUsed
  if (files.length > free) {
    return { good: files.slice(0, free), error: `An item can have at most ${MAX_PICTURES} pictures.` }
  }
  return { good: files, error: '' }
}
