import type { GameState, Player } from '../types/game'
import { VP_TO_WIN } from '../constants/game-constants'

export function getVictoryPoints(player: Player): number {
  let vp = 0
  vp += player.settlements.length  // 1 VP each
  vp += player.cities.length * 2   // 2 VP each
  if (player.hasLongestRoad) vp += 2
  if (player.hasLargestArmy) vp += 2
  // VP dev cards count even if not "played"
  vp += player.devCards.filter(c => c === 'victory_point').length
  vp += player.newDevCards.filter(c => c === 'victory_point').length
  return vp
}

export function checkWinner(state: GameState): number | null {
  for (const player of state.players) {
    if (getVictoryPoints(player) >= VP_TO_WIN) {
      return player.id
    }
  }
  return null
}
