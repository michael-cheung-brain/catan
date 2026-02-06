import type { GameState } from '../types/game'
import { TERRAIN_TO_RESOURCE } from '../constants/board-data'
import { giveFromBank } from './resource-manager'

// Snake draft: 0,1,2,3,3,2,1,0
export function generateSetupOrder(): number[] {
  return [0, 1, 2, 3, 3, 2, 1, 0]
}

export function distributeStartingResources(state: GameState, playerId: number, vertexId: string): void {
  const vertex = state.board.vertexById[vertexId]
  if (!vertex) return

  for (const tileId of vertex.adjacentTiles) {
    const tile = state.board.tiles[tileId]
    if (!tile || tile.terrain === 'desert') continue
    const resource = TERRAIN_TO_RESOURCE[tile.terrain]
    if (resource) {
      giveFromBank(state, playerId, resource, 1)
    }
  }
}
