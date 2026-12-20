export function bindPreview(links: NodeListOf<HTMLAnchorElement>, show: (link?: HTMLAnchorElement) => void) {
  let focused: HTMLAnchorElement | undefined
  let pointed: HTMLAnchorElement | undefined
  let current: HTMLAnchorElement | undefined

  function update() {
    const next = focused ?? pointed
    if (current === next) return
    current = next
    show(next)
  }

  for (const link of links) {
    link.addEventListener('pointerenter', () => {
      pointed = link
      update()
    })
    link.addEventListener('pointerleave', () => {
      pointed = undefined
      update()
    })
    link.addEventListener('focus', () => {
      focused = link.matches(':focus-visible') ? link : undefined
      update()
    })
    link.addEventListener('blur', () => {
      focused = undefined
      update()
    })
  }
}
