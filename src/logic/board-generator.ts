import type { BoardState, HexTile, Port } from '../types/board'
import {
  TERRAIN_POOL,
  NUMBER_POOL,
  ROW_LENGTHS,
  PORT_TYPE_POOL,
  PORT_EDGE_POSITIONS,
} from '../constants/board-data'
import { computeBoardGraph } from './board-graph'

function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = temp
  }
  return arr
}

export function generateBoard(): BoardState {
  const terrains = shuffle(TERRAIN_POOL)
  const numbers = shuffle(NUMBER_POOL)

  const tiles: HexTile[] = []
  let tileIndex = 0
  let numberIndex = 0

  for (let row = 0; row < ROW_LENGTHS.length; row++) {
    const cols = ROW_LENGTHS[row]!
    for (let col = 0; col < cols; col++) {
      const terrain = terrains[tileIndex]!
      const isDesert = terrain === 'desert'
      tiles.push({
        id: tileIndex,
        terrain,
        number: isDesert ? null : numbers[numberIndex++]!,
        hasRobber: isDesert,
        row,
        col,
      })
      tileIndex++
    }
  }

  const portTypes = shuffle(PORT_TYPE_POOL)
  const ports: Port[] = PORT_EDGE_POSITIONS.map((edge, i) => ({
    id: i,
    type: portTypes[i]!,
    edge,
  }))

  const graph = computeBoardGraph(tiles, ports)

  return { tiles, ports, ...graph }
}
