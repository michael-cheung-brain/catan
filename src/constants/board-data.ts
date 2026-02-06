import type { TerrainType, ResourceType, PortType } from '../types/board'

export const TERRAIN_COLORS: Record<TerrainType, string> = {
  hills: '#c45a2c',
  forest: '#2d6a1e',
  mountains: '#6b6b6b',
  fields: '#e8c43a',
  pasture: '#7ec850',
  desert: '#e8d5a3',
}

export const TERRAIN_LABELS: Record<TerrainType, string> = {
  hills: 'Hills',
  forest: 'Forest',
  mountains: 'Mountains',
  fields: 'Fields',
  pasture: 'Pasture',
  desert: 'Desert',
}

// 19 tiles total: 3 hills, 4 forest, 3 mountains, 4 fields, 4 pasture, 1 desert
export const TERRAIN_POOL: TerrainType[] = [
  'hills', 'hills', 'hills',
  'forest', 'forest', 'forest', 'forest',
  'mountains', 'mountains', 'mountains',
  'fields', 'fields', 'fields', 'fields',
  'pasture', 'pasture', 'pasture', 'pasture',
  'desert',
]

// 18 number tokens (no 7)
export const NUMBER_POOL: number[] = [
  2, 3, 3, 4, 4, 5, 5, 6, 6,
  8, 8, 9, 9, 10, 10, 11, 11, 12,
]

// Row layout: 3-4-5-4-3
export const ROW_LENGTHS = [3, 4, 5, 4, 3]

// 9 ports: 4 generic 3:1, 5 resource-specific 2:1
export const PORT_TYPE_POOL: PortType[] = [
  '3:1', '3:1', '3:1', '3:1',
  'brick', 'lumber', 'ore', 'grain', 'wool',
]

// Fixed port edge positions around the perimeter (row, col, side)
// Side: 0=top, 1=top-right, 2=bottom-right, 3=bottom, 4=bottom-left, 5=top-left
export const PORT_EDGE_POSITIONS: Array<{ row: number; col: number; side: number }> = [
  { row: 0, col: 0, side: 5 }, // top-left edge of first row
  { row: 0, col: 1, side: 0 }, // top edge
  { row: 0, col: 2, side: 1 }, // top-right edge of first row
  { row: 1, col: 3, side: 1 }, // right side upper
  { row: 2, col: 4, side: 2 }, // right side middle
  { row: 3, col: 3, side: 2 }, // right side lower
  { row: 4, col: 2, side: 3 }, // bottom-right
  { row: 4, col: 1, side: 3 }, // bottom
  { row: 4, col: 0, side: 4 }, // bottom-left
]

// Number of dots representing probability (times out of 36)
export const PROBABILITY_DOTS: Record<number, number> = {
  2: 1,
  3: 2,
  4: 3,
  5: 4,
  6: 5,
  8: 5,
  9: 4,
  10: 3,
  11: 2,
  12: 1,
}

export const TERRAIN_TO_RESOURCE: Partial<Record<TerrainType, ResourceType>> = {
  hills: 'brick',
  forest: 'lumber',
  mountains: 'ore',
  fields: 'grain',
  pasture: 'wool',
}

export const RESOURCE_COLORS: Record<string, string> = {
  brick: '#c45a2c',
  lumber: '#2d6a1e',
  ore: '#6b6b6b',
  grain: '#e8c43a',
  wool: '#7ec850',
}
