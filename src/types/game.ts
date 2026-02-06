import type { ResourceType, BoardState } from './board'

export type PlayerColor = 'red' | 'blue' | 'orange' | 'white'

export interface Player {
  id: number
  name: string
  color: PlayerColor
  isHuman: boolean
  resources: Record<ResourceType, number>
  devCards: DevelopmentCard[]
  knightsPlayed: number
  settlements: string[]   // vertex IDs
  cities: string[]        // vertex IDs
  roads: string[]         // edge IDs
  settlementSupply: number
  citySupply: number
  roadSupply: number
  hasLongestRoad: boolean
  hasLargestArmy: boolean
  devCardPlayedThisTurn: boolean
  newDevCards: DevelopmentCard[] // bought this turn, can't play until next
}

export type DevelopmentCard = 'knight' | 'victory_point' | 'road_building' | 'year_of_plenty' | 'monopoly'

export type GamePhase =
  | 'setup_settlement'
  | 'setup_road'
  | 'roll_dice'
  | 'robber_discard'
  | 'robber_move'
  | 'robber_steal'
  | 'main'
  | 'road_building_1'
  | 'road_building_2'
  | 'year_of_plenty'
  | 'monopoly'
  | 'game_over'

export type GameAction =
  | { type: 'place_settlement'; vertexId: string }
  | { type: 'place_road'; edgeId: string }
  | { type: 'place_city'; vertexId: string }
  | { type: 'roll_dice' }
  | { type: 'discard_resources'; resources: Partial<Record<ResourceType, number>> }
  | { type: 'move_robber'; tileId: number }
  | { type: 'steal_resource'; targetPlayerId: number }
  | { type: 'steal_nobody' }
  | { type: 'buy_dev_card' }
  | { type: 'play_knight' }
  | { type: 'play_road_building' }
  | { type: 'play_year_of_plenty'; resources: [ResourceType, ResourceType] }
  | { type: 'play_monopoly'; resource: ResourceType }
  | { type: 'bank_trade'; give: ResourceType; receive: ResourceType }
  | { type: 'end_turn' }

export interface DiceRoll {
  die1: number
  die2: number
  total: number
}

export interface LogEntry {
  message: string
  playerColor?: PlayerColor
}

export interface GameState {
  phase: GamePhase
  board: BoardState
  players: Player[]
  currentPlayer: number // player id (0-3)
  turnNumber: number
  setupRound: number    // 1 or 2
  setupOrder: number[]  // player id order for setup
  setupIndex: number    // index into setupOrder
  lastRoll: DiceRoll | null
  robberTileId: number
  devCardDeck: DevelopmentCard[]
  bank: Record<ResourceType, number>
  log: LogEntry[]
  winner: number | null  // player id or null
  discardQueue: number[] // player ids that still need to discard
}

export interface BuildCost {
  brick?: number
  lumber?: number
  ore?: number
  grain?: number
  wool?: number
}
