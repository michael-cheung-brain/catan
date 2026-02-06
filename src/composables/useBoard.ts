import type { HexTile, Port } from '../types/board'
import { ROW_LENGTHS } from '../constants/board-data'

export const HEX_SIZE = 60
export const hexWidth = HEX_SIZE * Math.sqrt(3)
export const hexHeight = HEX_SIZE * 2
export const vertSpacing = hexHeight * 0.75
export const horizSpacing = hexWidth
export const maxCols = Math.max(...ROW_LENGTHS)

export function getTileX(tile: HexTile): number {
  const rowCols = ROW_LENGTHS[tile.row]!
  const rowOffset = ((maxCols - rowCols) * horizSpacing) / 2
  return rowOffset + tile.col * horizSpacing
}

export function getTileY(tile: HexTile): number {
  return tile.row * vertSpacing
}

export function getTileCenter(tile: HexTile): { cx: number; cy: number } {
  return {
    cx: getTileX(tile) + hexWidth / 2,
    cy: getTileY(tile) + hexHeight / 2,
  }
}

// Side: 0=top, 1=top-right, 2=bottom-right, 3=bottom, 4=bottom-left, 5=top-left
const SIDE_ANGLES = [270, 330, 30, 90, 150, 210]

export function getPortPosition(port: Port, tiles: HexTile[]): { x: number; y: number } {
  const tile = tiles.find(t => t.row === port.edge.row && t.col === port.edge.col)
  if (!tile) return { x: 0, y: 0 }

  const cx = getTileX(tile) + hexWidth / 2
  const cy = getTileY(tile) + hexHeight / 2

  const angleDeg = SIDE_ANGLES[port.edge.side]!
  const angleRad = (angleDeg * Math.PI) / 180
  const distance = HEX_SIZE * 1.25

  return {
    x: cx + Math.cos(angleRad) * distance - 20,
    y: cy + Math.sin(angleRad) * distance - 14,
  }
}

export const boardWidth = maxCols * horizSpacing + 80
export const boardHeight = (ROW_LENGTHS.length - 1) * vertSpacing + hexHeight + 80
