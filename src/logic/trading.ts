import type { ResourceType } from '../types/board'
import type { GameState } from '../types/game'
import { RESOURCE_TYPES } from '../constants/game-constants'

export function getBankTradeRatio(state: GameState, playerId: number, resource: ResourceType): number {
  const player = state.players[playerId]!
  let ratio = 4

  // Check for 3:1 generic port or 2:1 specific port
  const allVertices = [...player.settlements, ...player.cities]
  for (const vId of allVertices) {
    const vertex = state.board.vertexById[vId]
    if (!vertex?.port) continue
    if (vertex.port === resource) {
      return 2 // Best possible
    }
    if (vertex.port === '3:1' && ratio > 3) {
      ratio = 3
    }
  }

  return ratio
}

export function canBankTrade(state: GameState, playerId: number, give: ResourceType, receive: ResourceType): boolean {
  if (give === receive) return false
  const player = state.players[playerId]!
  const ratio = getBankTradeRatio(state, playerId, give)
  return player.resources[give] >= ratio && state.bank[receive] > 0
}

export function executeBankTrade(state: GameState, playerId: number, give: ResourceType, receive: ResourceType): void {
  const player = state.players[playerId]!
  const ratio = getBankTradeRatio(state, playerId, give)
  player.resources[give] -= ratio
  state.bank[give] += ratio
  player.resources[receive] += 1
  state.bank[receive] -= 1
}

export function getAvailableBankTrades(state: GameState, playerId: number): Array<{ give: ResourceType; receive: ResourceType }> {
  const trades: Array<{ give: ResourceType; receive: ResourceType }> = []
  for (const give of RESOURCE_TYPES) {
    for (const receive of RESOURCE_TYPES) {
      if (canBankTrade(state, playerId, give, receive)) {
        trades.push({ give, receive })
      }
    }
  }
  return trades
}
