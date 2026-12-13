/** Required elements are part of the statically rendered homepage. */
export function required<T extends Element = HTMLElement>(selector: string, parent: ParentNode = document): T {
  const element = parent.querySelector<T>(selector)
  if (!element) throw new Error(`Missing element ${selector}`)
  return element
}

/** A 2D canvas off the page: workers have no document, and the main-thread fallback may lack OffscreenCanvas. */
export function canvas2d(width: number, height: number, settings?: CanvasRenderingContext2DSettings) {
  if (typeof document === 'undefined') return new OffscreenCanvas(width, height).getContext('2d', settings)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d', settings)
}
