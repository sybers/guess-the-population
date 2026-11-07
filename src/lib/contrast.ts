const HEX_COLOR = /^#?([0-9a-f]{6})$/i;

function relativeLuminance(hex: string): number {
  const match = HEX_COLOR.exec(hex.trim());
  if (!match)
    throw new Error(`Expected a 6-digit hex color, got "${hex}"`);

  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(match[1].slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}
