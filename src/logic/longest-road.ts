import type { GameState } from '../types/game'
import { LONGEST_ROAD_MIN } from '../constants/game-constants'

function computePlayerRoadLength(state: GameState, playerId: number): number {
  const player = state.players[playerId]!
  if (player.roads.length === 0) return 0

  const playerRoads = new Set(player.roads)
  const board = state.board

  // Build adjacency for road edges
  // For each vertex, find all player roads connected to it
  const vertexToRoads = new Map<string, string[]>()
  for (const edgeId of playerRoads) {
    const edge = board.edgeById[edgeId]
    if (!edge) continue
    for (const vId of edge.vertices) {
      if (!vertexToRoads.has(vId)) vertexToRoads.set(vId, [])
      vertexToRoads.get(vId)!.push(edgeId)
    }
  }

  // Check if a vertex is blocked by an opponent building
  const blockedVertices = new Set<string>()
  for (const p of state.players) {
    if (p.id === playerId) continue
    for (const vId of p.settlements) blockedVertices.add(vId)
    for (const vId of p.cities) blockedVertices.add(vId)
  }

  let maxLength = 0

  // DFS from each road endpoint
  function dfs(edgeId: string, visited: Set<string>): number {
    visited.add(edgeId)
    const edge = board.edgeById[edgeId]!
    let best = 1

    for (const vId of edge.vertices) {
      // Can't pass through opponent buildings
      if (blockedVertices.has(vId)) continue

      const roads = vertexToRoads.get(vId) ?? []
      for (const nextEdge of roads) {
        if (visited.has(nextEdge)) continue
        const len = 1 + dfs(nextEdge, visited)
        if (len > best) best = len
      }
    }

    visited.delete(edgeId)
    return best
  }

  for (const edgeId of playerRoads) {
    const len = dfs(edgeId, new Set())
    if (len > maxLength) maxLength = len
  }

  return maxLength
}

export function updateLongestRoad(state: GameState): void {
  let longestLength = 0
  let longestPlayer = -1

  // Find current holder
  let currentHolder = -1
  for (const p of state.players) {
    if (p.hasLongestRoad) currentHolder = p.id
  }

  for (const player of state.players) {
    const len = computePlayerRoadLength(state, player.id)
    if (len >= LONGEST_ROAD_MIN && len > longestLength) {
      longestLength = len
      longestPlayer = player.id
    } else if (len >= LONGEST_ROAD_MIN && len === longestLength && player.id === currentHolder) {
      // Ties go to current holder
      longestPlayer = currentHolder
    }
  }

  for (const player of state.players) {
    const had = player.hasLongestRoad
    player.hasLongestRoad = player.id === longestPlayer
    if (!had && player.hasLongestRoad) {
      state.log.push({ message: `${player.name} takes Longest Road!`, playerColor: player.color })
    }
  }
}
