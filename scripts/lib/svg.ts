const SVG_ROOT = /<svg\b[^>]*>/;
const SVG_TAG = /^<svg\b/;
const ABSOLUTE_WIDTH = /\swidth\s*=\s*["'][^"'%]+["']/;
const ABSOLUTE_HEIGHT = /\sheight\s*=\s*["'][^"'%]+["']/;
const SIZE_ATTRIBUTES = /\s(?:width|height)\s*=\s*["'][^"']*["']/g;
const VIEW_BOX = /\sviewBox\s*=\s*["']([^"']+)["']/;
const VIEW_BOX_SEPARATOR = /[\s,]+/;

/**
 * A browser cannot rasterise an SVG without an intrinsic size into a WebGL texture: the
 * flag cloth renders black. Adds width/height from the viewBox when the root lacks them.
 */
export function ensureIntrinsicSize(svg: string): string {
  const root = svg.match(SVG_ROOT)?.[0];
  if (!root)
    throw new Error('not an SVG document');

  const hasWidth = ABSOLUTE_WIDTH.test(root);
  const hasHeight = ABSOLUTE_HEIGHT.test(root);
  if (hasWidth && hasHeight)
    return svg;

  const viewBox = root.match(VIEW_BOX)?.[1];
  if (!viewBox)
    throw new Error('SVG has neither a size nor a viewBox');
  const [, , width, height] = viewBox.trim().split(VIEW_BOX_SEPARATOR).map(Number);

  const sized = root
    .replace(SIZE_ATTRIBUTES, '')
    .replace(SVG_TAG, `<svg width="${width}" height="${height}"`);

  return svg.replace(root, sized);
}
