import type { BoardState } from '../types/board'
import type { GameState, GameAction, Player, DiceRoll } from '../types/game'
import { BUILDING_COSTS, PLAYER_COLORS, PLAYER_NAMES, BANK_STARTING_AMOUNT, MAX_SETTLEMENTS, MAX_CITIES, MAX_ROADS, MAX_HAND_FOR_ROBBER, LARGEST_ARMY_MIN, RESOURCE_TYPES } from '../constants/game-constants'
import { TERRAIN_TO_RESOURCE } from '../constants/board-data'
import { canAfford, deductResources, totalCards, giveFromBank, stealRandomResource, returnToBank } from './resource-manager'
import { generateSetupOrder, distributeStartingResources } from './game-setup'
import { createDevCardDeck, drawDevCard, canPlayDevCard, removeDevCard } from './dev-cards'
import { updateLongestRoad } from './longest-road'
import { getVictoryPoints, checkWinner } from './scoring'
import { executeBankTrade, canBankTrade, getBankTradeRatio } from './trading'

function createPlayer(id: number, isHuman: boolean): Player {
  return {
    id,
    name: PLAYER_NAMES[id]!,
    color: PLAYER_COLORS[id]!,
    isHuman,
    resources: { brick: 0, lumber: 0, ore: 0, grain: 0, wool: 0 },
    devCards: [],
    knightsPlayed: 0,
    settlements: [],
    cities: [],
    roads: [],
    settlementSupply: MAX_SETTLEMENTS,
    citySupply: MAX_CITIES,
    roadSupply: MAX_ROADS,
    hasLongestRoad: false,
    hasLargestArmy: false,
    devCardPlayedThisTurn: false,
    newDevCards: [],
  }
}

export function createInitialState(board: BoardState): GameState {
  const setupOrder = generateSetupOrder()
  const desertTile = board.tiles.find(t => t.terrain === 'desert')

  return {
    phase: 'setup_settlement',
    board,
    players: [
      createPlayer(0, true),
      createPlayer(1, false),
      createPlayer(2, false),
      createPlayer(3, false),
    ],
    currentPlayer: setupOrder[0]!,
    turnNumber: 0,
    setupRound: 1,
    setupOrder,
    setupIndex: 0,
    lastRoll: null,
    robberTileId: desertTile?.id ?? 0,
    devCardDeck: createDevCardDeck(),
    bank: { brick: BANK_STARTING_AMOUNT, lumber: BANK_STARTING_AMOUNT, ore: BANK_STARTING_AMOUNT, grain: BANK_STARTING_AMOUNT, wool: BANK_STARTING_AMOUNT },
    log: [{ message: 'Game started! Place your first settlement.' }],
    winner: null,
    discardQueue: [],
  }
}

function rollDice(): DiceRoll {
  const die1 = Math.floor(Math.random() * 6) + 1
  const die2 = Math.floor(Math.random() * 6) + 1
  return { die1, die2, total: die1 + die2 }
}

// ---- Validity queries ----

export function getValidSettlementVertices(state: GameState, playerId: number, isSetup: boolean): string[] {
  const player = state.players[playerId]!
  if (player.settlementSupply <= 0) return []

  const allBuiltVertices = new Set<string>()
  const allBuiltAdjacent = new Set<string>()
  for (const p of state.players) {
    for (const vId of [...p.settlements, ...p.cities]) {
      allBuiltVertices.add(vId)
      const vertex = state.board.vertexById[vId]
      if (vertex) {
        for (const adj of vertex.adjacentVertices) {
          allBuiltAdjacent.add(adj)
        }
      }
    }
  }

  const playerRoads = new Set(player.roads)

  return state.board.vertices
    .filter(v => {
      // Can't build on occupied vertex
      if (allBuiltVertices.has(v.id)) return false
      // Distance rule: no adjacent buildings
      if (allBuiltAdjacent.has(v.id)) return false
      // During setup, any valid vertex is ok
      if (isSetup) return true
      // During main game, must be adjacent to own road
      for (const eId of v.adjacentEdges) {
        if (playerRoads.has(eId)) return true
      }
      return false
    })
    .map(v => v.id)
}

export function getValidRoadEdges(state: GameState, playerId: number, mustAdjoinVertex?: string): string[] {
  const player = state.players[playerId]!
  if (player.roadSupply <= 0) return []

  const allBuiltEdges = new Set<string>()
  for (const p of state.players) {
    for (const eId of p.roads) allBuiltEdges.add(eId)
  }

  const playerRoads = new Set(player.roads)
  const playerBuildings = new Set([...player.settlements, ...player.cities])

  // Blocked vertices: opponent buildings that block road extension
  const blockedVertices = new Set<string>()
  for (const p of state.players) {
    if (p.id === playerId) continue
    for (const vId of [...p.settlements, ...p.cities]) blockedVertices.add(vId)
  }

  return state.board.edges
    .filter(e => {
      if (allBuiltEdges.has(e.id)) return false

      // If must adjoin specific vertex (setup road)
      if (mustAdjoinVertex) {
        return e.vertices.includes(mustAdjoinVertex)
      }

      // Must connect to own settlement/city/road
      for (const vId of e.vertices) {
        if (playerBuildings.has(vId)) return true
        // Can connect through own roads, but not through opponent buildings
        if (!blockedVertices.has(vId)) {
          const vertex = state.board.vertexById[vId]
          if (vertex) {
            for (const adjEdge of vertex.adjacentEdges) {
              if (playerRoads.has(adjEdge)) return true
            }
          }
        }
      }
      return false
    })
    .map(e => e.id)
}

export function getValidCityVertices(state: GameState, playerId: number): string[] {
  const player = state.players[playerId]!
  if (player.citySupply <= 0) return []
  return [...player.settlements]
}

export function getValidRobberTiles(state: GameState): number[] {
  return state.board.tiles
    .filter(t => t.id !== state.robberTileId)
    .map(t => t.id)
}

export function getStealablePlayerIds(state: GameState, tileId: number, robbingPlayerId: number): number[] {
  const tile = state.board.tiles[tileId]
  if (!tile) return []

  const vertex = state.board.vertices.filter(v => v.adjacentTiles.includes(tileId))
  const playerIds = new Set<number>()

  for (const v of vertex) {
    for (const p of state.players) {
      if (p.id === robbingPlayerId) continue
      if (p.settlements.includes(v.id) || p.cities.includes(v.id)) {
        if (totalCards(p) > 0) {
          playerIds.add(p.id)
        }
      }
    }
  }

  return Array.from(playerIds)
}

function distributeResources(state: GameState, roll: number): void {
  for (const tile of state.board.tiles) {
    if (tile.number !== roll) continue
    if (tile.id === state.robberTileId) continue

    const resource = TERRAIN_TO_RESOURCE[tile.terrain]
    if (!resource) continue

    const tileVertices = state.board.vertices.filter(v => v.adjacentTiles.includes(tile.id))
    for (const v of tileVertices) {
      for (const player of state.players) {
        if (player.settlements.includes(v.id)) {
          giveFromBank(state, player.id, resource, 1)
        }
        if (player.cities.includes(v.id)) {
          giveFromBank(state, player.id, resource, 2)
        }
      }
    }
  }
}

function advanceSetup(state: GameState): void {
  state.setupIndex++
  if (state.setupIndex >= state.setupOrder.length) {
    // Setup complete, start first turn
    state.phase = 'roll_dice'
    state.currentPlayer = 0
    state.turnNumber = 1
    state.log.push({ message: 'Setup complete! Game begins.' })
    return
  }
  state.currentPlayer = state.setupOrder[state.setupIndex]!
  state.setupRound = state.setupIndex < 4 ? 1 : 2
  state.phase = 'setup_settlement'
}

function updateLargestArmy(state: GameState): void {
  let largestCount = 0
  let largestPlayer = -1
  let currentHolder = -1

  for (const p of state.players) {
    if (p.hasLargestArmy) currentHolder = p.id
  }

  for (const player of state.players) {
    if (player.knightsPlayed >= LARGEST_ARMY_MIN && player.knightsPlayed > largestCount) {
      largestCount = player.knightsPlayed
      largestPlayer = player.id
    } else if (player.knightsPlayed >= LARGEST_ARMY_MIN && player.knightsPlayed === largestCount && player.id === currentHolder) {
      largestPlayer = currentHolder
    }
  }

  for (const player of state.players) {
    const had = player.hasLargestArmy
    player.hasLargestArmy = player.id === largestPlayer
    if (!had && player.hasLargestArmy) {
      state.log.push({ message: `${player.name} takes Largest Army!`, playerColor: player.color })
    }
  }
}

function checkAndSetWinner(state: GameState): boolean {
  const winnerId = checkWinner(state)
  if (winnerId !== null) {
    state.winner = winnerId
    state.phase = 'game_over'
    state.log.push({ message: `${state.players[winnerId]!.name} wins with ${getVictoryPoints(state.players[winnerId]!)} victory points!`, playerColor: state.players[winnerId]!.color })
    return true
  }
  return false
}

// Store the last setup settlement for road adjacency
let lastSetupSettlement: string | null = null

export function getLastSetupSettlement(): string | null {
  return lastSetupSettlement
}

export function dispatch(state: GameState, action: GameAction): GameState {
  const player = state.players[state.currentPlayer]!

  switch (action.type) {
    case 'place_settlement': {
      if (state.phase !== 'setup_settlement' && state.phase !== 'main') break
      const isSetup = state.phase === 'setup_settlement'
      const valid = getValidSettlementVertices(state, player.id, isSetup)
      if (!valid.includes(action.vertexId)) break

      if (!isSetup) {
        if (!canAfford(player, BUILDING_COSTS['settlement']!)) break
        deductResources(player, BUILDING_COSTS['settlement']!)
      }

      player.settlements.push(action.vertexId)
      player.settlementSupply--
      state.log.push({ message: `${player.name} built a settlement`, playerColor: player.color })

      if (isSetup) {
        // Round 2: give starting resources
        if (state.setupRound === 2) {
          distributeStartingResources(state, player.id, action.vertexId)
        }
        lastSetupSettlement = action.vertexId
        state.phase = 'setup_road'
      } else {
        updateLongestRoad(state)
        checkAndSetWinner(state)
      }
      break
    }

    case 'place_road': {
      if (state.phase !== 'setup_road' && state.phase !== 'main' && state.phase !== 'road_building_1' && state.phase !== 'road_building_2') break

      const isSetup = state.phase === 'setup_road'
      const adjVertex = isSetup ? lastSetupSettlement ?? undefined : undefined
      const valid = getValidRoadEdges(state, player.id, adjVertex)
      if (!valid.includes(action.edgeId)) break

      if (state.phase === 'main') {
        if (!canAfford(player, BUILDING_COSTS['road']!)) break
        deductResources(player, BUILDING_COSTS['road']!)
      }

      player.roads.push(action.edgeId)
      player.roadSupply--

      if (isSetup) {
        state.log.push({ message: `${player.name} built a road`, playerColor: player.color })
        advanceSetup(state)
      } else if (state.phase === 'road_building_1') {
        state.log.push({ message: `${player.name} built a road (Road Building 1/2)`, playerColor: player.color })
        // Check if there are valid edges for second road
        const nextValid = getValidRoadEdges(state, player.id)
        if (nextValid.length > 0 && player.roadSupply > 0) {
          state.phase = 'road_building_2'
        } else {
          state.phase = 'main'
          updateLongestRoad(state)
        }
      } else if (state.phase === 'road_building_2') {
        state.log.push({ message: `${player.name} built a road (Road Building 2/2)`, playerColor: player.color })
        state.phase = 'main'
        updateLongestRoad(state)
      } else {
        state.log.push({ message: `${player.name} built a road`, playerColor: player.color })
        updateLongestRoad(state)
      }
      checkAndSetWinner(state)
      break
    }

    case 'place_city': {
      if (state.phase !== 'main') break
      const valid = getValidCityVertices(state, player.id)
      if (!valid.includes(action.vertexId)) break
      if (!canAfford(player, BUILDING_COSTS['city']!)) break

      deductResources(player, BUILDING_COSTS['city']!)
      // Remove from settlements, add to cities
      const idx = player.settlements.indexOf(action.vertexId)
      if (idx >= 0) player.settlements.splice(idx, 1)
      player.cities.push(action.vertexId)
      player.citySupply--
      player.settlementSupply++ // Get settlement piece back
      state.log.push({ message: `${player.name} built a city`, playerColor: player.color })
      checkAndSetWinner(state)
      break
    }

    case 'roll_dice': {
      if (state.phase !== 'roll_dice') break
      const roll = rollDice()
      state.lastRoll = roll
      state.log.push({ message: `${player.name} rolled ${roll.die1} + ${roll.die2} = ${roll.total}`, playerColor: player.color })

      if (roll.total === 7) {
        // Check who needs to discard
        const discardPlayers = state.players.filter(p => totalCards(p) > MAX_HAND_FOR_ROBBER)
        if (discardPlayers.length > 0) {
          state.discardQueue = discardPlayers.map(p => p.id)
          state.phase = 'robber_discard'
        } else {
          state.phase = 'robber_move'
        }
      } else {
        distributeResources(state, roll.total)
        state.phase = 'main'
      }
      break
    }

    case 'discard_resources': {
      if (state.phase !== 'robber_discard') break
      // Allow any player in the discard queue to discard
      const discardPlayerId = state.discardQueue[0]
      if (discardPlayerId === undefined) break
      const discardPlayer = state.players[discardPlayerId]!
      const cards = totalCards(discardPlayer)
      const mustDiscard = Math.floor(cards / 2)

      let discardCount = 0
      for (const r of RESOURCE_TYPES) {
        discardCount += action.resources[r] ?? 0
      }
      if (discardCount !== mustDiscard) break

      // Verify player has these resources
      let valid = true
      for (const r of RESOURCE_TYPES) {
        if ((action.resources[r] ?? 0) > discardPlayer.resources[r]) { valid = false; break }
      }
      if (!valid) break

      for (const r of RESOURCE_TYPES) {
        const amt = action.resources[r] ?? 0
        returnToBank(state, discardPlayerId, r, amt)
      }
      state.log.push({ message: `${discardPlayer.name} discarded ${discardCount} cards`, playerColor: discardPlayer.color })

      state.discardQueue.shift()
      if (state.discardQueue.length === 0) {
        state.phase = 'robber_move'
      }
      break
    }

    case 'move_robber': {
      if (state.phase !== 'robber_move') break
      const validTiles = getValidRobberTiles(state)
      if (!validTiles.includes(action.tileId)) break

      // Update robber position on tiles
      const oldTile = state.board.tiles.find(t => t.id === state.robberTileId)
      if (oldTile) oldTile.hasRobber = false
      const newTile = state.board.tiles.find(t => t.id === action.tileId)
      if (newTile) newTile.hasRobber = true
      state.robberTileId = action.tileId

      state.log.push({ message: `${player.name} moved the robber`, playerColor: player.color })

      const stealable = getStealablePlayerIds(state, action.tileId, player.id)
      if (stealable.length > 0) {
        state.phase = 'robber_steal'
      } else {
        state.phase = 'main'
      }
      break
    }

    case 'steal_resource': {
      if (state.phase !== 'robber_steal') break
      const stealable = getStealablePlayerIds(state, state.robberTileId, player.id)
      if (!stealable.includes(action.targetPlayerId)) break

      const stolen = stealRandomResource(state, player.id, action.targetPlayerId)
      const victim = state.players[action.targetPlayerId]!
      if (stolen) {
        state.log.push({ message: `${player.name} stole a resource from ${victim.name}`, playerColor: player.color })
      }
      state.phase = 'main'
      break
    }

    case 'steal_nobody': {
      if (state.phase !== 'robber_steal') break
      state.phase = 'main'
      break
    }

    case 'buy_dev_card': {
      if (state.phase !== 'main') break
      if (!canAfford(player, BUILDING_COSTS['dev_card']!)) break
      if (state.devCardDeck.length === 0) break

      deductResources(player, BUILDING_COSTS['dev_card']!)
      const card = drawDevCard(state, player.id)
      if (card) {
        state.log.push({ message: `${player.name} bought a development card`, playerColor: player.color })
      }
      break
    }

    case 'play_knight': {
      if (state.phase !== 'main') break
      if (!canPlayDevCard(state, player.id, 'knight')) break

      removeDevCard(player, 'knight')
      player.devCardPlayedThisTurn = true
      player.knightsPlayed++
      updateLargestArmy(state)
      state.log.push({ message: `${player.name} played a Knight`, playerColor: player.color })
      state.phase = 'robber_move'
      break
    }

    case 'play_road_building': {
      if (state.phase !== 'main') break
      if (!canPlayDevCard(state, player.id, 'road_building')) break
      const validRoads = getValidRoadEdges(state, player.id)
      if (validRoads.length === 0 || player.roadSupply <= 0) break

      removeDevCard(player, 'road_building')
      player.devCardPlayedThisTurn = true
      state.log.push({ message: `${player.name} played Road Building`, playerColor: player.color })
      state.phase = 'road_building_1'
      break
    }

    case 'play_year_of_plenty': {
      if (state.phase !== 'main') break
      if (!canPlayDevCard(state, player.id, 'year_of_plenty')) break

      removeDevCard(player, 'year_of_plenty')
      player.devCardPlayedThisTurn = true

      const [r1, r2] = action.resources
      giveFromBank(state, player.id, r1, 1)
      giveFromBank(state, player.id, r2, 1)
      state.log.push({ message: `${player.name} played Year of Plenty (${r1}, ${r2})`, playerColor: player.color })
      break
    }

    case 'play_monopoly': {
      if (state.phase !== 'main') break
      if (!canPlayDevCard(state, player.id, 'monopoly')) break

      removeDevCard(player, 'monopoly')
      player.devCardPlayedThisTurn = true

      let totalStolen = 0
      for (const p of state.players) {
        if (p.id === player.id) continue
        const amount = p.resources[action.resource]
        if (amount > 0) {
          p.resources[action.resource] = 0
          player.resources[action.resource] += amount
          totalStolen += amount
        }
      }
      state.log.push({ message: `${player.name} played Monopoly on ${action.resource} (took ${totalStolen})`, playerColor: player.color })
      break
    }

    case 'bank_trade': {
      if (state.phase !== 'main') break
      if (!canBankTrade(state, player.id, action.give, action.receive)) break
      executeBankTrade(state, player.id, action.give, action.receive)
      const ratio = getBankTradeRatio(state, player.id, action.give)
      state.log.push({ message: `${player.name} traded ${ratio} ${action.give} for 1 ${action.receive}`, playerColor: player.color })
      break
    }

    case 'end_turn': {
      if (state.phase !== 'main') break

      // Move new dev cards to playable hand
      player.devCards.push(...player.newDevCards)
      player.newDevCards = []
      player.devCardPlayedThisTurn = false

      // Advance to next player
      state.currentPlayer = (state.currentPlayer + 1) % 4
      state.turnNumber++
      state.phase = 'roll_dice'
      state.lastRoll = null
      break
    }
  }

  return state
}
