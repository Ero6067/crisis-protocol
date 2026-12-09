// Checks backend/data/characters.js for missing or malformed fields.
// Run with `npm run check:data`. Exits with code 1 and lists every problem it finds.
import characters from '../backend/data/characters.js'

const problems = []
const fail = (who, msg) => problems.push(`${who}: ${msg}`)

const YES_NO = ['yes', 'no']
const SPEEDS = ['S', 'M', 'L']
const ATTACK_TYPES = ['Physical', 'Energy', 'Mystic']
const POWER_TYPES = ['Active', 'Reactive', 'Passive', 'Leadership']
const BASES = ['35mm', '40mm', '50mm', '65mm', 'TBD']
const GRUNTS = ['hydra-troopers', 'hand-ninjas'] // grunt cards have no threat value

const isInt = (v, min = -Infinity, max = Infinity) => Number.isInteger(v) && v >= min && v <= max
const isText = (v) => typeof v === 'string' && v.trim() !== ''
// Ranges are numbers, or a letter plus a number for beam (B4), area (A2) and similar attacks.
const isRange = (v) => isInt(v, 1, 10) || (typeof v === 'string' && /^[A-Z]\d+$/.test(v))

function checkStats(who, s, partial) {
  if (!s || typeof s !== 'object') return fail(who, 'statistics missing')
  const has = (k) => !partial || k in s
  if (has('health') && !isInt(s.health, 1, 30)) fail(who, `stamina ${s.health} is not a number from 1 to 30`)
  if (has('speed') && !SPEEDS.includes(s.speed)) fail(who, `speed ${s.speed} is not S, M or L`)
  if (has('height') && !isInt(s.height, 1, 6)) fail(who, `size ${s.height} is not a number from 1 to 6`)
}

function checkDefence(who, d, partial) {
  if (!d || typeof d !== 'object') return fail(who, 'defence missing')
  for (const k of ['physical', 'energy', 'mystic']) {
    if ((!partial || k in d) && !isInt(d[k], 0, 8)) fail(who, `${k} defence ${d[k]} is not a number from 0 to 8`)
  }
}

function checkAttacks(who, attacks) {
  if (!Array.isArray(attacks) || attacks.length === 0) return fail(who, 'no attacks')
  const names = new Set()
  attacks.forEach((a, i) => {
    const w = `${who} attack ${a?.name || i + 1}`
    if (!isText(a?.name)) fail(w, 'name missing')
    if (names.has(a?.name)) fail(w, 'listed twice')
    names.add(a?.name)
    if (!ATTACK_TYPES.includes(a?.type)) fail(w, `type ${a?.type} is not Physical, Energy or Mystic`)
    if (!isRange(a?.range)) fail(w, `range ${a?.range} is not valid`)
    if (!isInt(a?.damage, 1, 20)) fail(w, `strength ${a?.damage} is not a number from 1 to 20`)
    if (!isInt(a?.cost, 0, 10)) fail(w, `power cost ${a?.cost} is not a number from 0 to 10`)
    if (!Array.isArray(a?.desc) || !a.desc.every(isText)) fail(w, 'desc must be a list of text lines')
    if (a?.special !== undefined && !(Array.isArray(a.special) && a.special.every((x) => isText(x?.keyword))))
      fail(w, 'special entries need a keyword')
  })
}

function checkPowers(who, powers) {
  if (!Array.isArray(powers) || powers.length === 0) return fail(who, 'no superpowers')
  const names = new Set()
  powers.forEach((p, i) => {
    const w = `${who} superpower ${p?.name || i + 1}`
    if (typeof p !== 'object' || p === null) return fail(w, 'must be an object with name and type')
    if (!isText(p.name)) fail(w, 'name missing')
    if (names.has(p.name)) fail(w, 'listed twice')
    names.add(p.name)
    if (!POWER_TYPES.includes(p.type)) fail(w, `type ${p.type} is not ${POWER_TYPES.join(', ')}`)
    const costed = p.type === 'Active' || p.type === 'Reactive'
    // 'X' means the player chooses how much power to spend.
    if (costed && !(isInt(p.cost, 0, 10) || p.cost === 'X')) fail(w, `${p.type} power needs a cost from 0 to 10, or X`)
    if (!costed && p.cost !== undefined) fail(w, `${p.type} power should not have a cost`)
    if (p.text !== undefined && !isText(p.text)) fail(w, 'text is empty')
  })
}

if (!Array.isArray(characters) || characters.length === 0) {
  console.error('characters.js does not export a list of characters')
  process.exit(1)
}

const seen = new Set()
for (const c of characters) {
  const who = c?.index || c?.name || '(no index)'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c?.index || '')) fail(who, 'index must be lowercase words joined by hyphens')
  if (seen.has(c.index)) fail(who, 'index is used twice')
  seen.add(c.index)
  if (!isText(c.name)) fail(who, 'name missing')
  if (typeof c.alias !== 'string') fail(who, 'alias must be text (it may be empty)')
  if (!/^(CP|CA|CPE|MCP)\d+$/.test(c.expansion || '')) fail(who, `expansion ${c.expansion} is not a pack code like CP01`)
  if (!YES_NO.includes(c.owned)) fail(who, `owned must be 'yes' or 'no', not ${c.owned}`)
  if (!YES_NO.includes(c.painted)) fail(who, `painted must be 'yes' or 'no', not ${c.painted}`)
  if (c.painted === 'yes' && c.owned !== 'yes') fail(who, 'painted but not owned')
  if (!BASES.includes(c.baseType)) fail(who, `base ${c.baseType} is not one of ${BASES.join(', ')}`)
  if (!isText(c.image)) fail(who, 'image missing')
  if (c.imageFocus) {
    const { x, y, zoom } = c.imageFocus
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) fail(who, 'imageFocus x and y must be from 0 to 100')
    if (!(zoom >= 1 && zoom <= 5)) fail(who, 'imageFocus zoom must be from 1 to 5')
  }
  if (!Array.isArray(c.affiliation) || !c.affiliation.every(isText)) fail(who, 'affiliation must be a list of names')
  else if (c.affiliation.length === 0 && !GRUNTS.includes(c.index)) fail(who, 'no affiliation listed')

  // Grunts have no threat; a stub may not have one until AMG publishes its card.
  const points = c.statistics?.points
  if (GRUNTS.includes(c.index)) {
    if (points !== null) fail(who, `grunts have no threat, but this has ${points}`)
  } else if (!isInt(points, 1, 10) && !(c.dataStatus === 'stub' && points === null)) {
    fail(who, `threat ${points} is not a number from 1 to 10`)
  }

  if (c.dataStatus === 'stub') {
    // Stubs are waiting for their stat card, so only check what they already have.
    if (c.attacks?.length || c.superpowers?.length) fail(who, "has attacks or superpowers but is still marked 'stub'")
    continue
  }
  if (c.dataStatus !== undefined) fail(who, `dataStatus ${c.dataStatus} is not 'stub'`)

  checkStats(who, c.statistics)
  checkDefence(who, c.defence)
  checkAttacks(who, c.attacks)
  checkPowers(who, c.superpowers)

  if (c.injured !== undefined) {
    const w = `${who} (injured)`
    const extra = Object.keys(c.injured).filter((k) => !['statistics', 'defence', 'attacks', 'superpowers'].includes(k))
    if (extra.length) fail(w, `unknown fields ${extra.join(', ')}`)
    if (Object.keys(c.injured).length === 0) fail(w, 'injured block is empty')
    if (c.injured.statistics) checkStats(w, c.injured.statistics, true)
    if (c.injured.defence) checkDefence(w, c.injured.defence, true)
    if (c.injured.attacks) checkAttacks(w, c.injured.attacks)
    if (c.injured.superpowers) checkPowers(w, c.injured.superpowers)
  }
}

const stubs = characters.filter((c) => c.dataStatus === 'stub').length
if (problems.length) {
  console.error(`Found ${problems.length} problem(s) in ${characters.length} characters:\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(`All ${characters.length} characters look good (${stubs} still waiting for stat cards).`)
