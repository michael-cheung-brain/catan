import type { HexTile, Port, Vertex, Edge, PortType } from '../types/board'
import { ROW_LENGTHS } from '../constants/board-data'

const HEX_SIZE = 60
const hexWidth = HEX_SIZE * Math.sqrt(3)
const hexHeight = HEX_SIZE * 2
const vertSpacing = hexHeight * 0.75
const horizSpacing = hexWidth
const maxCols = Math.max(...ROW_LENGTHS)

function getTileCenter(tile: HexTile): { cx: number; cy: number } {
  const rowCols = ROW_LENGTHS[tile.row]!
  const rowOffset = ((maxCols - rowCols) * horizSpacing) / 2
  const cx = rowOffset + tile.col * horizSpacing + hexWidth / 2
  const cy = tile.row * vertSpacing + hexHeight / 2
  return { cx, cy }
}

function getHexVertexPositions(cx: number, cy: number): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number }> = []
  for (let k = 0; k < 6; k++) {
    const angleDeg = 60 * k - 90 // pointy-top: first vertex at top
    const angleRad = (angleDeg * Math.PI) / 180
    positions.push({
      x: cx + HEX_SIZE * Math.cos(angleRad),
      y: cy + HEX_SIZE * Math.sin(angleRad),
    })
  }
  return positions
}

function makeVertexKey(x: number, y: number): string {
  return `${Math.round(x * 10) / 10}_${Math.round(y * 10) / 10}`
}

function makeEdgeKey(vKey1: string, vKey2: string): string {
  return vKey1 < vKey2 ? `${vKey1}|${vKey2}` : `${vKey2}|${vKey1}`
}

// Side: 0=top, 1=top-right, 2=bottom-right, 3=bottom, 4=bottom-left, 5=top-left
// Pointy-top vertex indices: 0=top, 1=top-right, 2=bottom-right, 3=bottom, 4=bottom-left, 5=top-left
// Side s connects vertex s and (s+1)%6
function getSideVertexIndices(side: number): [number, number] {
  return [side, (side + 1) % 6]
}

export interface BoardGraph {
  vertices: Vertex[]
  edges: Edge[]
  vertexById: Record<string, Vertex>
  edgeById: Record<string, Edge>
}

export function computeBoardGraph(tiles: HexTile[], ports: Port[]): BoardGraph {
  const vertexMap = new Map<string, Vertex>()
  const edgeMap = new Map<string, Edge>()
  const tileVertexKeys: Map<number, string[]> = new Map()

  // Build port lookup: "row_col_side" -> PortType
  const portLookup = new Map<string, PortType>()
  for (const port of ports) {
    const key = `${port.edge.row}_${port.edge.col}_${port.edge.side}`
    portLookup.set(key, port.type)
  }

  // For each tile, compute 6 vertices and 6 edges
  for (const tile of tiles) {
    const { cx, cy } = getTileCenter(tile)
    const corners = getHexVertexPositions(cx, cy)
    const vKeys: string[] = []

    for (let k = 0; k < 6; k++) {
      const corner = corners[k]!
      const vKey = makeVertexKey(corner.x, corner.y)
      vKeys.push(vKey)

      if (!vertexMap.has(vKey)) {
        vertexMap.set(vKey, {
          id: vKey,
          adjacentTiles: [tile.id],
          adjacentVertices: [],
          adjacentEdges: [],
          port: null,
          pixelX: corner.x,
          pixelY: corner.y,
        })
      } else {
        const v = vertexMap.get(vKey)!
        if (!v.adjacentTiles.includes(tile.id)) {
          v.adjacentTiles.push(tile.id)
        }
      }
    }

    tileVertexKeys.set(tile.id, vKeys)

    // Create edges for this hex
    for (let k = 0; k < 6; k++) {
      const vKey1 = vKeys[k]!
      const vKey2 = vKeys[(k + 1) % 6]!
      const eKey = makeEdgeKey(vKey1, vKey2)

      if (!edgeMap.has(eKey)) {
        const c1 = corners[k]!
        const c2 = corners[(k + 1) % 6]!
        edgeMap.set(eKey, {
          id: eKey,
          vertices: [vKey1, vKey2],
          adjacentTiles: [tile.id],
          pixelX1: c1.x,
          pixelY1: c1.y,
          pixelX2: c2.x,
          pixelY2: c2.y,
        })
      } else {
        const e = edgeMap.get(eKey)!
        if (!e.adjacentTiles.includes(tile.id)) {
          e.adjacentTiles.push(tile.id)
        }
      }
    }
  }

  // Build adjacency: for each edge, its two vertices are adjacent to each other
  for (const edge of edgeMap.values()) {
    const [vKey1, vKey2] = edge.vertices
    const v1 = vertexMap.get(vKey1)!
    const v2 = vertexMap.get(vKey2)!

    if (!v1.adjacentVertices.includes(vKey2)) {
      v1.adjacentVertices.push(vKey2)
    }
    if (!v2.adjacentVertices.includes(vKey1)) {
      v2.adjacentVertices.push(vKey1)
    }
    if (!v1.adjacentEdges.includes(edge.id)) {
      v1.adjacentEdges.push(edge.id)
    }
    if (!v2.adjacentEdges.includes(edge.id)) {
      v2.adjacentEdges.push(edge.id)
    }
  }

  // Assign ports to vertices
  for (const port of ports) {
    const tile = tiles.find(t => t.row === port.edge.row && t.col === port.edge.col)
    if (!tile) continue
    const vKeys = tileVertexKeys.get(tile.id)
    if (!vKeys) continue

    const [vi1, vi2] = getSideVertexIndices(port.edge.side)
    const vKey1 = vKeys[vi1]!
    const vKey2 = vKeys[vi2]!

    const v1 = vertexMap.get(vKey1)!
    const v2 = vertexMap.get(vKey2)!
    if (!v1.port) v1.port = port.type
    if (!v2.port) v2.port = port.type
  }

  const vertices = Array.from(vertexMap.values())
  const edges = Array.from(edgeMap.values())

  const vertexById: Record<string, Vertex> = {}
  for (const v of vertices) {
    vertexById[v.id] = v
  }
  const edgeById: Record<string, Edge> = {}
  for (const e of edges) {
    edgeById[e.id] = e
  }

  return { vertices, edges, vertexById, edgeById }
}
