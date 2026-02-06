import type { DevelopmentCard, PlayerColor } from '../types/game'
import type { ResourceType } from '../types/board'

export const BUILDING_COSTS: Record<string, Record<ResourceType, number>> = {
  road:       { brick: 1, lumber: 1, ore: 0, grain: 0, wool: 0 },
  settlement: { brick: 1, lumber: 1, ore: 0, grain: 1, wool: 1 },
  city:       { brick: 0, lumber: 0, ore: 3, grain: 2, wool: 0 },
  dev_card:   { brick: 0, lumber: 0, ore: 1, grain: 1, wool: 1 },
}

export const PLAYER_COLORS: PlayerColor[] = ['red', 'blue', 'orange', 'white']

export const PLAYER_NAMES: string[] = ['You', 'Alice (AI)', 'Bob (AI)', 'Carol (AI)']

export const DEV_CARD_DECK: DevelopmentCard[] = [
  ...Array<DevelopmentCard>(14).fill('knight'),
  ...Array<DevelopmentCard>(5).fill('victory_point'),
  ...Array<DevelopmentCard>(2).fill('road_building'),
  ...Array<DevelopmentCard>(2).fill('year_of_plenty'),
  ...Array<DevelopmentCard>(2).fill('monopoly'),
]

export const VP_TO_WIN = 10
export const LONGEST_ROAD_MIN = 5
export const LARGEST_ARMY_MIN = 3
export const MAX_HAND_FOR_ROBBER = 7
export const BANK_STARTING_AMOUNT = 19
export const MAX_SETTLEMENTS = 5
export const MAX_CITIES = 4
export const MAX_ROADS = 15

export const RESOURCE_TYPES: ResourceType[] = ['brick', 'lumber', 'ore', 'grain', 'wool']
