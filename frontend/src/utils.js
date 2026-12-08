// Small helpers shared by the roster and detail screens.

const SPEED_NAMES = { S: 'Short', M: 'Medium', L: 'Long' }

export const speedName = (s) => SPEED_NAMES[s] || s || '—'

export const show = (v) => (v === null || v === undefined || v === '' ? '—' : v)

export const isYes = (v) => v === 'yes' || v === true

export const isStub = (c) => c.dataStatus === 'stub'

// "CP01" -> ["CP", 1], "CPE03" -> ["CPE", 3], "MCP09" -> ["MCP", 9]
const splitCode = (code = '') => {
  const m = code.match(/^([A-Z]+)(\d+)/)
  return m ? [m[1], parseInt(m[2], 10)] : [code, 0]
}

const PREFIX_ORDER = { CP: 0, CPE: 1, CA: 2, MCP: 3 }

export const compareExpansion = (a, b) => {
  const [pa, na] = splitCode(a)
  const [pb, nb] = splitCode(b)
  const oa = PREFIX_ORDER[pa] ?? 9
  const ob = PREFIX_ORDER[pb] ?? 9
  return oa - ob || na - nb
}

export const initials = (name = '') =>
  name
    .replace(/\(.*?\)/g, '')
    .replace(/^The /i, '')
    .split(/[\s,-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

// Superpowers are stored either as plain names or as { name, type, cost, text }.
export const powerName = (p) => (typeof p === 'string' ? p : p.name)

// Local images live in /public ("images/home/..."); linked images are full URLs.
export const imageSrc = (c) => {
  if (!c.image) return ''
  if (/^https?:\/\//i.test(c.image)) return c.image
  return `/${c.image.replace(/^\/+/, '')}`
}
