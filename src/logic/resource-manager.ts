import type { ResourceType } from '../types/board'
import type { GameState, Player } from '../types/game'
import { RESOURCE_TYPES } from '../constants/game-constants'

export function canAfford(player: Player, cost: Record<ResourceType, number>): boolean {
  for (const r of RESOURCE_TYPES) {
    if ((cost[r] ?? 0) > player.resources[r]) return false
  }
  return true
}

export function deductResources(player: Player, cost: Record<ResourceType, number>): void {
  for (const r of RESOURCE_TYPES) {
    player.resources[r] -= cost[r] ?? 0
  }
}

export function addResources(player: Player, resources: Partial<Record<ResourceType, number>>): void {
  for (const r of RESOURCE_TYPES) {
    player.resources[r] += resources[r] ?? 0
  }
}

export function totalCards(player: Player): number {
  let sum = 0
  for (const r of RESOURCE_TYPES) {
    sum += player.resources[r]
  }
  return sum
}

export function giveFromBank(state: GameState, playerId: number, resource: ResourceType, amount: number): void {
  const player = state.players[playerId]!
  const actual = Math.min(amount, state.bank[resource])
  state.bank[resource] -= actual
  player.resources[resource] += actual
}

export function returnToBank(state: GameState, playerId: number, resource: ResourceType, amount: number): void {
  const player = state.players[playerId]!
  const actual = Math.min(amount, player.resources[resource])
  player.resources[resource] -= actual
  state.bank[resource] += actual
}

export function stealRandomResource(state: GameState, thiefId: number, victimId: number): ResourceType | null {
  const victim = state.players[victimId]!
  const available: ResourceType[] = []
  for (const r of RESOURCE_TYPES) {
    for (let i = 0; i < victim.resources[r]; i++) {
      available.push(r)
    }
  }
  if (available.length === 0) return null

  const idx = Math.floor(Math.random() * available.length)
  const stolen = available[idx]!
  victim.resources[stolen]--
  state.players[thiefId]!.resources[stolen]++
  return stolen
}
