import type { GameState } from '../../types/game'
import type { ResourceType } from '../../types/board'
import { PROBABILITY_DOTS, TERRAIN_TO_RESOURCE } from '../../constants/board-data'
import { RESOURCE_TYPES } from '../../constants/game-constants'
import { getValidSettlementVertices, getValidRoadEdges } from '../game-engine'

export function scoreSetupVertex(state: GameState, playerId: number, vertexId: string, isSecond: boolean): number {
  const vertex = state.board.vertexById[vertexId]
  if (!vertex) return 0

  let score = 0
  const resourceTypes = new Set<ResourceType>()

  // First settlement resources for diversity check
  const player = state.players[playerId]!
  const firstSettlementResources = new Set<ResourceType>()
  if (isSecond && player.settlements.length > 0) {
    const firstVertex = state.board.vertexById[player.settlements[0]!]
    if (firstVertex) {
      for (const tileId of firstVertex.adjacentTiles) {
        const tile = state.board.tiles[tileId]
        if (tile) {
          const r = TERRAIN_TO_RESOURCE[tile.terrain]
          if (r) firstSettlementResources.add(r)
        }
      }
    }
  }

  for (const tileId of vertex.adjacentTiles) {
    const tile = state.board.tiles[tileId]
    if (!tile || tile.terrain === 'desert') continue

    const dots = tile.number ? (PROBABILITY_DOTS[tile.number] ?? 0) : 0
    score += dots

    const resource = TERRAIN_TO_RESOURCE[tile.terrain]
    if (resource) {
      resourceTypes.add(resource)
      // For second settlement, prefer resources not covered by first
      if (isSecond && !firstSettlementResources.has(resource)) {
        score += 2
      }
    }
  }

  // Diversity bonus
  score += resourceTypes.size * 2

  // Port bonus
  if (vertex.port) {
    score += 2
    // Extra bonus if port matches adjacent resource
    if (vertex.port !== '3:1' && resourceTypes.has(vertex.port)) {
      score += 3
    }
  }

  return score
}

export function scoreTileForRobber(state: GameState, tileId: number, robbingPlayerId: number): number {
  const tile = state.board.tiles[tileId]
  if (!tile) return -Infinity

  const dots = tile.number ? (PROBABILITY_DOTS[tile.number] ?? 0) : 0
  let score = 0

  const tileVertices = state.board.vertices.filter(v => v.adjacentTiles.includes(tileId))
  for (const v of tileVertices) {
    for (const p of state.players) {
      if (p.id === robbingPlayerId) {
        // Penalize own buildings heavily
        if (p.settlements.includes(v.id)) score -= 10
        if (p.cities.includes(v.id)) score -= 20
      } else {
        if (p.settlements.includes(v.id)) score += dots
        if (p.cities.includes(v.id)) score += dots * 2
      }
    }
  }

  return score
}

export function getBestStealTarget(state: GameState, _tileId: number, _robbingPlayerId: number, candidates: number[]): number {
  // Steal from player with most VP (simplified: most buildings)
  let bestId = candidates[0]!
  let bestScore = -1
  for (const pid of candidates) {
    const p = state.players[pid]!
    const score = p.settlements.length + p.cities.length * 2 + (p.hasLongestRoad ? 2 : 0) + (p.hasLargestArmy ? 2 : 0)
    if (score > bestScore) {
      bestScore = score
      bestId = pid
    }
  }
  return bestId
}

export interface BuildPriority {
  action: string
  score: number
}

export function evaluateBuildPriorities(state: GameState, playerId: number): BuildPriority[] {
  const player = state.players[playerId]!
  const priorities: BuildPriority[] = []

  // City: highest priority if affordable
  if (player.cities.length < 4 && player.settlements.length > 0) {
    // Score cities by production value of the vertex
    let bestCityScore = 0
    for (const vId of player.settlements) {
      const vertex = state.board.vertexById[vId]
      if (!vertex) continue
      let vScore = 0
      for (const tileId of vertex.adjacentTiles) {
        const tile = state.board.tiles[tileId]
        if (tile?.number) vScore += PROBABILITY_DOTS[tile.number] ?? 0
      }
      bestCityScore = Math.max(bestCityScore, vScore)
    }
    priorities.push({ action: 'city', score: 50 + bestCityScore })
  }

  // Settlement
  const validSettlements = getValidSettlementVertices(state, playerId, false)
  if (validSettlements.length > 0 && player.settlementSupply > 0) {
    let bestScore = 0
    for (const vId of validSettlements) {
      const s = scoreSetupVertex(state, playerId, vId, false)
      bestScore = Math.max(bestScore, s)
    }
    priorities.push({ action: 'settlement', score: 40 + bestScore })
  }

  // Dev card
  if (state.devCardDeck.length > 0) {
    priorities.push({ action: 'dev_card', score: 25 })
  }

  // Road (toward good vertex)
  const validRoads = getValidRoadEdges(state, playerId)
  if (validRoads.length > 0 && player.roadSupply > 0) {
    priorities.push({ action: 'road', score: 15 })
  }

  return priorities.sort((a, b) => b.score - a.score)
}

export function getBestSettlementVertex(state: GameState, playerId: number, candidates: string[]): string {
  let bestId = candidates[0]!
  let bestScore = -Infinity
  for (const vId of candidates) {
    const score = scoreSetupVertex(state, playerId, vId, false)
    if (score > bestScore) {
      bestScore = score
      bestId = vId
    }
  }
  return bestId
}

export function getResourceSurplus(player: { resources: Record<ResourceType, number> }): ResourceType | null {
  let maxR: ResourceType | null = null
  let maxCount = 3
  for (const r of RESOURCE_TYPES) {
    if (player.resources[r] > maxCount) {
      maxCount = player.resources[r]
      maxR = r
    }
  }
  return maxR
}
