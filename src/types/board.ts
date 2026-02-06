export type TerrainType = 'hills' | 'forest' | 'mountains' | 'fields' | 'pasture' | 'desert'

export type ResourceType = 'brick' | 'lumber' | 'ore' | 'grain' | 'wool'

export interface HexTile {
  id: number
  terrain: TerrainType
  number: number | null
  hasRobber: boolean
  row: number
  col: number
}

export type PortType = '3:1' | ResourceType

export interface Port {
  id: number
  type: PortType
  edge: {
    row: number
    col: number
    side: number // 0-5 clockwise from top
  }
}

export interface Vertex {
  id: string
  adjacentTiles: number[]
  adjacentVertices: string[]
  adjacentEdges: string[]
  port: PortType | null
  pixelX: number
  pixelY: number
}

export interface Edge {
  id: string
  vertices: [string, string]
  adjacentTiles: number[]
  pixelX1: number
  pixelY1: number
  pixelX2: number
  pixelY2: number
}

export interface BoardState {
  tiles: HexTile[]
  ports: Port[]
  vertices: Vertex[]
  edges: Edge[]
  vertexById: Record<string, Vertex>
  edgeById: Record<string, Edge>
}
