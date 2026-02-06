import type { DevelopmentCard, GameState } from '../types/game'
import { DEV_CARD_DECK } from '../constants/game-constants'

function shuffle<T>(array: T[]): T[] {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = temp
  }
  return arr
}

export function createDevCardDeck(): DevelopmentCard[] {
  return shuffle([...DEV_CARD_DECK])
}

export function drawDevCard(state: GameState, playerId: number): DevelopmentCard | null {
  if (state.devCardDeck.length === 0) return null
  const card = state.devCardDeck.pop()!
  const player = state.players[playerId]!
  // New cards can't be played this turn
  player.newDevCards.push(card)
  return card
}

export function canPlayDevCard(state: GameState, playerId: number, card: DevelopmentCard): boolean {
  const player = state.players[playerId]!
  if (player.devCardPlayedThisTurn && card !== 'victory_point') return false
  // VP cards are passive, don't actually "play" them
  if (card === 'victory_point') return false
  return player.devCards.includes(card)
}

export function removeDevCard(player: { devCards: DevelopmentCard[] }, card: DevelopmentCard): void {
  const idx = player.devCards.indexOf(card)
  if (idx >= 0) player.devCards.splice(idx, 1)
}
