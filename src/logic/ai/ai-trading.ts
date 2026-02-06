import type { ResourceType } from '../../types/board'
import type { Player } from '../../types/game'
import { RESOURCE_TYPES } from '../../constants/game-constants'

export function wouldAcceptTrade(
  aiPlayer: Player,
  give: Partial<Record<ResourceType, number>>,
  receive: Partial<Record<ResourceType, number>>,
): boolean {
  // AI accepts if it gains a resource it has 0-1 of and gives away a resource it has 3+ of
  let gainsNeeded = false
  let givesExcess = true

  for (const r of RESOURCE_TYPES) {
    const receiveAmt = receive[r] ?? 0
    if (receiveAmt > 0 && aiPlayer.resources[r] <= 1) {
      gainsNeeded = true
    }
    const giveAmt = give[r] ?? 0
    if (giveAmt > 0 && aiPlayer.resources[r] < giveAmt + 2) {
      givesExcess = false
    }
  }

  return gainsNeeded && givesExcess
}
