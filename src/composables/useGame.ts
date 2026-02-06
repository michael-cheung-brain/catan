import { computed, shallowRef, triggerRef } from 'vue'
import type { GameState, GameAction } from '../types/game'
import type { ResourceType } from '../types/board'
import { generateBoard } from '../logic/board-generator'
import { createInitialState, dispatch, getValidSettlementVertices, getValidRoadEdges, getValidCityVertices, getValidRobberTiles, getStealablePlayerIds, getLastSetupSettlement } from '../logic/game-engine'
import { getVictoryPoints } from '../logic/scoring'
import { canAfford, totalCards } from '../logic/resource-manager'
import { canPlayDevCard } from '../logic/dev-cards'
import { getBankTradeRatio } from '../logic/trading'
import { getAIAction } from '../logic/ai/ai-player'
import { BUILDING_COSTS, RESOURCE_TYPES } from '../constants/game-constants'

// Singleton state
const state = shallowRef<GameState>(createInitialState(generateBoard()))
let aiRunning = false

function triggerUpdate() {
  triggerRef(state)
}

function dispatchAction(action: GameAction) {
  dispatch(state.value, action)
  triggerUpdate()
  scheduleAI()
}

function scheduleAI() {
  if (aiRunning) return
  const s = state.value
  if (s.phase === 'game_over') return

  // Check if current player is AI and needs to act
  const currentPlayerId = getCurrentPlayerId()
  if (currentPlayerId === null) return

  const player = s.players[currentPlayerId]
  if (!player || player.isHuman) {
    // For discard phase, check if AI needs to discard
    if (s.phase === 'robber_discard' && s.discardQueue.length > 0) {
      const discardPlayer = s.players[s.discardQueue[0]!]
      if (discardPlayer && !discardPlayer.isHuman) {
        runAI(discardPlayer.id)
      }
    }
    return
  }

  runAI(currentPlayerId)
}

function getCurrentPlayerId(): number | null {
  const s = state.value
  if (s.phase === 'robber_discard') {
    return s.discardQueue[0] ?? null
  }
  if (s.phase === 'setup_settlement' || s.phase === 'setup_road') {
    return s.currentPlayer
  }
  return s.currentPlayer
}

function runAI(playerId: number) {
  aiRunning = true
  const delay = 300 + Math.random() * 500

  setTimeout(() => {
    aiRunning = false
    const s = state.value
    if (s.phase === 'game_over') return

    const action = getAIAction(s, playerId)
    if (action) {
      dispatch(s, action)
      triggerUpdate()
      // AI may need multiple actions per turn
      scheduleAI()
    }
  }, delay)
}

function newGame() {
  const board = generateBoard()
  state.value = createInitialState(board)
  aiRunning = false
  triggerUpdate()
  scheduleAI()
}

function startGame() {
  scheduleAI()
}

export function useGame() {
  const phase = computed(() => state.value.phase)
  const currentPlayer = computed(() => state.value.players[state.value.currentPlayer]!)
  const humanPlayer = computed(() => state.value.players[0]!)
  const isHumanTurn = computed(() => {
    const s = state.value
    if (s.phase === 'robber_discard') {
      return s.discardQueue[0] === 0
    }
    return s.currentPlayer === 0
  })
  const lastRoll = computed(() => state.value.lastRoll)
  const log = computed(() => state.value.log)
  const winner = computed(() => state.value.winner !== null ? state.value.players[state.value.winner]! : null)
  const players = computed(() => state.value.players)
  const board = computed(() => state.value.board)
  const turnNumber = computed(() => state.value.turnNumber)
  const discardQueue = computed(() => state.value.discardQueue)

  const validSettlements = computed(() => {
    const s = state.value
    if (!isHumanTurn.value) return []
    if (s.phase === 'setup_settlement') return getValidSettlementVertices(s, 0, true)
    if (s.phase === 'main') return getValidSettlementVertices(s, 0, false)
    return []
  })

  const validRoads = computed(() => {
    const s = state.value
    if (!isHumanTurn.value) return []
    if (s.phase === 'setup_road') {
      const adj = getLastSetupSettlement() ?? undefined
      return getValidRoadEdges(s, 0, adj)
    }
    if (s.phase === 'main' || s.phase === 'road_building_1' || s.phase === 'road_building_2') {
      return getValidRoadEdges(s, 0)
    }
    return []
  })

  const validCities = computed(() => {
    const s = state.value
    if (!isHumanTurn.value || s.phase !== 'main') return []
    return getValidCityVertices(s, 0)
  })

  const validRobberTiles = computed(() => {
    const s = state.value
    if (!isHumanTurn.value || s.phase !== 'robber_move') return []
    return getValidRobberTiles(s)
  })

  const stealablePlayers = computed(() => {
    const s = state.value
    if (!isHumanTurn.value || s.phase !== 'robber_steal') return []
    return getStealablePlayerIds(s, s.robberTileId, 0)
  })

  const canBuild = computed(() => {
    const s = state.value
    const p = s.players[0]!
    return {
      road: canAfford(p, BUILDING_COSTS['road']!) && getValidRoadEdges(s, 0).length > 0 && p.roadSupply > 0,
      settlement: canAfford(p, BUILDING_COSTS['settlement']!) && getValidSettlementVertices(s, 0, false).length > 0 && p.settlementSupply > 0,
      city: canAfford(p, BUILDING_COSTS['city']!) && getValidCityVertices(s, 0).length > 0 && p.citySupply > 0,
      dev_card: canAfford(p, BUILDING_COSTS['dev_card']!) && s.devCardDeck.length > 0,
    }
  })

  const canPlayCards = computed(() => {
    const s = state.value
    return {
      knight: canPlayDevCard(s, 0, 'knight'),
      road_building: canPlayDevCard(s, 0, 'road_building'),
      year_of_plenty: canPlayDevCard(s, 0, 'year_of_plenty'),
      monopoly: canPlayDevCard(s, 0, 'monopoly'),
    }
  })

  const humanMustDiscard = computed(() => {
    const s = state.value
    if (s.phase !== 'robber_discard') return 0
    if (s.discardQueue[0] !== 0) return 0
    return Math.floor(totalCards(s.players[0]!) / 2)
  })

  const bankTradeRatios = computed(() => {
    const s = state.value
    const ratios: Record<ResourceType, number> = { brick: 4, lumber: 4, ore: 4, grain: 4, wool: 4 }
    for (const r of RESOURCE_TYPES) {
      ratios[r] = getBankTradeRatio(s, 0, r)
    }
    return ratios
  })

  function getPlayerVP(playerId: number): number {
    return getVictoryPoints(state.value.players[playerId]!)
  }

  return {
    state,
    phase,
    currentPlayer,
    humanPlayer,
    isHumanTurn,
    lastRoll,
    log,
    winner,
    players,
    board,
    turnNumber,
    discardQueue,
    validSettlements,
    validRoads,
    validCities,
    validRobberTiles,
    stealablePlayers,
    canBuild,
    canPlayCards,
    humanMustDiscard,
    bankTradeRatios,
    dispatchAction,
    newGame,
    startGame,
    getPlayerVP,
  }
}
