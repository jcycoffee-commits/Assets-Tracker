
import { ACCOUNT_COLORS_PALETTE } from '../constants';

export function getNextAccountColor(existingColors: string[]): string {
  if (ACCOUNT_COLORS_PALETTE.length === 0) return '#CCCCCC'; // Fallback
  
  const colorCounts: Record<string, number> = {};
  ACCOUNT_COLORS_PALETTE.forEach(color => colorCounts[color] = 0);
  
  existingColors.forEach(color => {
    if (colorCounts[color] !== undefined) {
      colorCounts[color]++;
    }
  });
  
  let minCount = Infinity;
  let nextColor = ACCOUNT_COLORS_PALETTE[0];
  
  for (const color of ACCOUNT_COLORS_PALETTE) {
    if (colorCounts[color] < minCount) {
      minCount = colorCounts[color];
      nextColor = color;
    }
  }
  return nextColor;
}

/**
 * Determines if text should be light or dark based on background color luminance.
 * Uses a simplified luminance calculation and threshold.
 * @param hexColor Background color in hex format (e.g., #RRGGBB)
 * @returns 'light' or 'dark'
 */
export function getContrastTextColor(hexColor: string): 'light' | 'dark' {
  if (!hexColor || hexColor.length < 4) return 'dark'; // Default for invalid

  let r, g, b;
  if (hexColor.length === 4) { // #RGB
    r = parseInt(hexColor[1] + hexColor[1], 16);
    g = parseInt(hexColor[2] + hexColor[2], 16);
    b = parseInt(hexColor[3] + hexColor[3], 16);
  } else { // #RRGGBB
    r = parseInt(hexColor.substring(1, 3), 16);
    g = parseInt(hexColor.substring(3, 5), 16);
    b = parseInt(hexColor.substring(5, 7), 16);
  }

  // Calculate luminance (simplified)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.5 ? 'dark' : 'light';
}
