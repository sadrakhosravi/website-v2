/** Required elements are part of the statically rendered homepage. */
export function required<T extends Element = HTMLElement>(selector: string, parent: ParentNode = document): T {
  const element = parent.querySelector<T>(selector)
  if (!element) throw new Error(`Missing element ${selector}`)
  return element
}
