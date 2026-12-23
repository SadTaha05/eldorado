// Imports every file in a folder whose name ends with the given text.
// Thanks to this, a new model or route file works without changing a shared file.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export async function loadFolder(folder, ending) {
  const fileNames = fs
    .readdirSync(folder)
    .filter((name) => name.endsWith(ending))
    .sort()

  const modules = []
  for (const name of fileNames) {
    modules.push(await import(pathToFileURL(path.join(folder, name)).href))
  }
  return modules
}
