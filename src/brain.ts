// Top-view brain (front = top) as a node network: no outline, nodes thin out at the edges.
// Coordinates in a 0..400 x 0..520 box; left hemisphere x < 200.

export type Side = 'L' | 'R'
export type Lobe = 'frontal' | 'parietal' | 'occipital'
export type RegionKey = `${Side}-${Lobe}`
export type BrainNode = { x: number; y: number; r: number; region: RegionKey }

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Left hemisphere as a superellipse, wider towards the back; <= 1 inside, > 1 outside.
function shape(x: number, y: number): number {
  const cy = 262
  const ry = 226
  const rx = 120 + 14 * ((y - cy) / ry)
  const cx = 196 - rx * 0.62 // centre inside, so the midline ends curve away (front/back notches)
  if (x > 191) return 2 // keep the longitudinal fissure open
  return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
}

// Lobe boundaries (central & parieto-occipital sulci), as lines in left-hemisphere coords.
function lobe(x: number, y: number): Lobe {
  const central = 246 - (x / 200) * 54
  const parietoOcc = 338 + (x / 200) * 20
  return y < central ? 'frontal' : y < parietoOcc ? 'parietal' : 'occipital'
}

function hemisphere(side: Side, seed: number): BrainNode[] {
  const r = rng(seed)
  const nodes: BrainNode[] = []
  const MIN = 12
  for (let tries = 0; tries < 25000; tries++) {
    const x = -60 + r() * 260
    const y = r() * 530
    const s = shape(x, y)
    // soft silhouette: a few stray nodes just outside the shape
    if (s > 1 && (s > 1.35 || r() > (1.35 - s) * 1.4)) continue
    const min = s > 1 ? MIN * 1.6 : MIN
    if (nodes.some((n) => (n.x - x) ** 2 + (n.y - y) ** 2 < min * min)) continue
    const hub = r() < 0.08
    nodes.push({ x, y, r: hub ? 2.8 + r() * 1.4 : 1.1 + r() * 1.1, region: `${side}-${lobe(x, y)}` })
  }
  if (side === 'R') for (const n of nodes) n.x = 400 - n.x
  return nodes
}

// Each node links to its nearest neighbours (same hemisphere only).
function link(nodes: BrainNode[], k = 4, maxDist = 32): [BrainNode, BrainNode][] {
  const seen = new Set<string>()
  const edges: [BrainNode, BrainNode][] = []
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
      .filter(({ j, d }) => j !== i && d < maxDist * maxDist)
      .sort((p, q) => p.d - q.d)
      .slice(0, k)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`
        if (!seen.has(key)) {
          seen.add(key)
          edges.push([a, nodes[j]])
        }
      })
  })
  return edges
}

const left = hemisphere('L', 11)
const right = hemisphere('R', 29)
export const NODES = [...left, ...right]
export const EDGES = [...link(left), ...link(right)].map(([a, b]) => [NODES.indexOf(a), NODES.indexOf(b)] as const)

export function regionCenter(key: RegionKey): [number, number] {
  const ns = NODES.filter((n) => n.region === key)
  return [ns.reduce((s, n) => s + n.x, 0) / ns.length, ns.reduce((s, n) => s + n.y, 0) / ns.length]
}

// neighbours per node (links only exist inside one hemisphere, so signals never cross the midline)
export const ADJ: number[][] = NODES.map(() => [])
for (const [a, b] of EDGES) {
  ADJ[a].push(b)
  ADJ[b].push(a)
}

/** Index of the node closest to (x, y) within maxDist, or -1. */
export function nearestNode(x: number, y: number, maxDist = 28): number {
  let best = -1
  let bd = maxDist * maxDist
  NODES.forEach((n, i) => {
    const d = (n.x - x) ** 2 + (n.y - y) ** 2
    if (d < bd) {
      bd = d
      best = i
    }
  })
  return best
}

export function nearestRegion(x: number, y: number, maxDist = 28): RegionKey | null {
  const i = nearestNode(x, y, maxDist)
  return i < 0 ? null : NODES[i].region
}
