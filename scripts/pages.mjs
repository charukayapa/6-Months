import {cpSync, existsSync, readdirSync, unlinkSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Publish only the production bundle. Keep the source and local backups outside Pages.
cpSync('dist', 'docs', {recursive: true})
writeFileSync('docs/.nojekyll', '')

// Remove obsolete hashed Vite files after a rebuild, preserving unrelated files.
for (const file of readdirSync('docs/assets', {withFileTypes: true})) {
  if (!file.isFile() || !/-[\w-]{8}\.(css|js|woff2?)$/.test(file.name)) continue
  if (!existsSync(join('dist/assets', file.name))) unlinkSync(join('docs/assets', file.name))
}
