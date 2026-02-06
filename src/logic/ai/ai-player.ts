import type { GameState, GameAction } from '../../types/game'
import type { ResourceType } from '../../types/board'
import { BUILDING_COSTS, RESOURCE_TYPES } from '../../constants/game-constants'
import { canAfford, totalCards } from '../resource-manager'
import { getValidSettlementVertices, getValidRoadEdges, getValidCityVertices, getValidRobberTiles, getStealablePlayerIds } from '../game-engine'
import { canPlayDevCard } from '../dev-cards'
import { getAvailableBankTrades } from '../trading'
import { scoreSetupVertex, scoreTileForRobber, getBestStealTarget, evaluateBuildPriorities, getBestSettlementVertex, getResourceSurplus } from './ai-evaluators'

export function getAIAction(state: GameState, playerId: number): GameAction | null {
  const player = state.players[playerId]!

  switch (state.phase) {
    case 'setup_settlement': {
      const valid = getValidSettlementVertices(state, playerId, true)
      if (valid.length === 0) return null
      const isSecond = state.setupRound === 2
      // Pick best vertex
      let bestId = valid[0]!
      let bestScore = -Infinity
      for (const vId of valid) {
        const score = scoreSetupVertex(state, playerId, vId, isSecond)
        if (score > bestScore) {
          bestScore = score
          bestId = vId
        }
      }
      return { type: 'place_settlement', vertexId: bestId }
    }

    case 'setup_road': {
      const valid = getValidRoadEdges(state, playerId)
      if (valid.length === 0) return null
      // Pick random valid road during setup
      const idx = Math.floor(Math.random() * valid.length)
      return { type: 'place_road', edgeId: valid[idx]! }
    }

    case 'roll_dice':
      return { type: 'roll_dice' }

    case 'robber_discard': {
      // Discard half, keeping most valuable resources
      if (state.discardQueue[0] !== playerId) return null
      const cards = totalCards(player)
      const mustDiscard = Math.floor(cards / 2)
      const discard: Record<ResourceType, number> = { brick: 0, lumber: 0, ore: 0, grain: 0, wool: 0 }

      // Discard resources we have the most of first
      const sorted = [...RESOURCE_TYPES].sort((a, b) => player.resources[b] - player.resources[a])
      let remaining = mustDiscard
      for (const r of sorted) {
        if (remaining <= 0) break
        const canDiscard = Math.min(player.resources[r], remaining)
        // Keep at least 1 of each if possible
        const keep = Math.min(1, player.resources[r])
        const toDiscard = Math.min(canDiscard, player.resources[r] - keep)
        if (toDiscard > 0) {
          discard[r] = toDiscard
          remaining -= toDiscard
        }
      }
      // If still need to discard more, take from anything
      if (remaining > 0) {
        for (const r of sorted) {
          if (remaining <= 0) break
          const extra = Math.min(player.resources[r] - (discard[r] ?? 0), remaining)
          if (extra > 0) {
            discard[r] = (discard[r] ?? 0) + extra
            remaining -= extra
          }
        }
      }

      return { type: 'discard_resources', resources: discard }
    }

    case 'robber_move': {
      const validTiles = getValidRobberTiles(state)
      if (validTiles.length === 0) return null
      // Score each tile
      let bestTile = validTiles[0]!
      let bestScore = -Infinity
      for (const tileId of validTiles) {
        const score = scoreTileForRobber(state, tileId, playerId)
        if (score > bestScore) {
          bestScore = score
          bestTile = tileId
        }
      }
      return { type: 'move_robber', tileId: bestTile }
    }

    case 'robber_steal': {
      const stealable = getStealablePlayerIds(state, state.robberTileId, playerId)
      if (stealable.length === 0) return { type: 'steal_nobody' }
      const target = getBestStealTarget(state, state.robberTileId, playerId, stealable)
      return { type: 'steal_resource', targetPlayerId: target }
    }

    case 'road_building_1':
    case 'road_building_2': {
      const valid = getValidRoadEdges(state, playerId)
      if (valid.length === 0) return null
      const idx = Math.floor(Math.random() * valid.length)
      return { type: 'place_road', edgeId: valid[idx]! }
    }

    case 'main': {
      // 1. Play knight if robber is on our tile or close to largest army
      if (canPlayDevCard(state, playerId, 'knight')) {
        const robberOnOurTile = state.board.vertices.some(v =>
          v.adjacentTiles.includes(state.robberTileId) &&
          (player.settlements.includes(v.id) || player.cities.includes(v.id))
        )
        const closeToLargestArmy = player.knightsPlayed >= 2
        if (robberOnOurTile || closeToLargestArmy) {
          return { type: 'play_knight' }
        }
      }

      // 2. Try building in priority order
      const priorities = evaluateBuildPriorities(state, playerId)
      for (const p of priorities) {
        switch (p.action) {
          case 'city': {
            if (canAfford(player, BUILDING_COSTS['city']!)) {
              const valid = getValidCityVertices(state, playerId)
              if (valid.length > 0) {
                return { type: 'place_city', vertexId: valid[0]! }
              }
            }
            break
          }
          case 'settlement': {
            if (canAfford(player, BUILDING_COSTS['settlement']!)) {
              const valid = getValidSettlementVertices(state, playerId, false)
              if (valid.length > 0) {
                const best = getBestSettlementVertex(state, playerId, valid)
                return { type: 'place_settlement', vertexId: best }
              }
            }
            break
          }
          case 'dev_card': {
            if (canAfford(player, BUILDING_COSTS['dev_card']!)) {
              return { type: 'buy_dev_card' }
            }
            break
          }
          case 'road': {
            if (canAfford(player, BUILDING_COSTS['road']!)) {
              const valid = getValidRoadEdges(state, playerId)
              if (valid.length > 0) {
                // Pick road closest to a good unbuilt vertex
                const idx = Math.floor(Math.random() * Math.min(3, valid.length))
                return { type: 'place_road', edgeId: valid[idx]! }
              }
            }
            break
          }
        }
      }

      // 3. Play road building if we have it and have roads to place
      if (canPlayDevCard(state, playerId, 'road_building')) {
        const valid = getValidRoadEdges(state, playerId)
        if (valid.length > 0 && player.roadSupply > 0) {
          return { type: 'play_road_building' }
        }
      }

      // 4. Bank trade if holding 4+ of one resource
      const surplus = getResourceSurplus(player)
      if (surplus) {
        const trades = getAvailableBankTrades(state, playerId)
        if (trades.length > 0) {
          // Trade for a resource we need
          const needed = RESOURCE_TYPES.filter(r => player.resources[r] === 0)
          const goodTrade = trades.find(t => t.give === surplus && needed.includes(t.receive))
          if (goodTrade) {
            return { type: 'bank_trade', give: goodTrade.give, receive: goodTrade.receive }
          }
          // Or just trade for anything we have less of
          const anyTrade = trades.find(t => t.give === surplus)
          if (anyTrade) {
            return { type: 'bank_trade', give: anyTrade.give, receive: anyTrade.receive }
          }
        }
      }

      // 5. Play year of plenty / monopoly if we have them
      if (canPlayDevCard(state, playerId, 'year_of_plenty')) {
        const needed = RESOURCE_TYPES.filter(r => player.resources[r] === 0)
        const r1 = needed[0] ?? 'ore'
        const r2 = needed[1] ?? 'grain'
        return { type: 'play_year_of_plenty', resources: [r1, r2] }
      }
      if (canPlayDevCard(state, playerId, 'monopoly')) {
        // Pick resource most held by opponents
        let bestR: ResourceType = 'ore'
        let bestTotal = 0
        for (const r of RESOURCE_TYPES) {
          let total = 0
          for (const p of state.players) {
            if (p.id !== playerId) total += p.resources[r]
          }
          if (total > bestTotal) {
            bestTotal = total
            bestR = r
          }
        }
        if (bestTotal > 0) {
          return { type: 'play_monopoly', resource: bestR }
        }
      }

      // 6. End turn
      return { type: 'end_turn' }
    }

    default:
      return null
  }
}
