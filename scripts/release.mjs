#!/usr/bin/env node
/**
 * Publie une nouvelle version de LitaBible en une commande :
 *   npm run release            -> 1.0.0 -> 1.0.1 (correctif)
 *   npm run release -- minor   -> 1.0.0 -> 1.1.0 (nouveautés)
 *   npm run release -- major   -> 1.0.0 -> 2.0.0
 *   npm run release -- 1.4.0   -> version exacte
 *   npm run release -- current -> publie la version actuelle d'app.json (première Release)
 *
 * Étapes : vérifications -> app.json (version + versionCode) -> commit -> tag vX.Y.Z -> push.
 * GitHub Actions construit alors l'APK signé et publie la Release ; Obtainium la propose aux téléphones.
 */
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const APP_JSON = 'apps/mobile/app.json'
const REPO = 'https://github.com/SERGELEBON/litabibleMobileApp'

const run = (cmd) => execSync(cmd, { stdio: 'inherit' })
const out = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim()
const fail = (msg) => {
  console.error(`\n✖ ${msg}\n`)
  process.exit(1)
}

// 1. Pré-requis : branche main, à jour, sans modification en cours.
if (out('git branch --show-current') !== 'main') fail('Publie depuis la branche main.')
if (out('git status --porcelain')) fail('Des modifications ne sont pas commitées. Commit ou annule-les d’abord.')
run('git fetch --quiet origin main')
if (out('git rev-list --count HEAD..origin/main') !== '0') fail('La branche main est en retard sur GitHub : fais git pull.')

// 2. Calcul de la nouvelle version.
const appJson = JSON.parse(readFileSync(APP_JSON, 'utf8'))
const current = appJson.expo.version
const [maj, min, pat] = current.split('.').map(Number)
const arg = process.argv[2] ?? 'patch'
const next =
  arg === 'current' ? current
  : arg === 'major' ? `${maj + 1}.0.0`
  : arg === 'minor' ? `${maj}.${min + 1}.0`
  : arg === 'patch' ? `${maj}.${min}.${pat + 1}`
  : /^\d+\.\d+\.\d+$/.test(arg) ? arg
  : fail(`Argument inconnu « ${arg} » (patch | minor | major | current | X.Y.Z).`)
const tag = `v${next}`
if (out(`git tag -l ${tag}`)) fail(`Le tag ${tag} existe déjà.`)

// 3. Vérifications qualité avant de publier.
console.log(`\n▶ Vérifications (types, lint, tests) avant ${tag}…`)
run('bash scripts/check-images.sh')
run('npm run typecheck')
run('npm run lint')
run('npm test')

// 4. Mise à jour d'app.json : le versionCode Android doit toujours augmenter.
if (next !== current) {
  appJson.expo.version = next
  appJson.expo.android.versionCode = (appJson.expo.android.versionCode ?? 0) + 1
  writeFileSync(APP_JSON, `${JSON.stringify(appJson, null, 2)}\n`)
  run(`git add ${APP_JSON}`)
  run(`git commit -m "LitaBible ${next}"`)
}

// 5. Tag et envoi : GitHub Actions prend le relais.
run(`git tag -a ${tag} -m "LitaBible ${next}"`)
run('git push origin main')
run(`git push origin ${tag}`)

console.log(`\n✔ LitaBible ${next} (versionCode ${appJson.expo.android.versionCode}) envoyé.`)
console.log(`  Suivi du build : ${REPO}/actions`)
console.log(`  Release        : ${REPO}/releases\n`)
