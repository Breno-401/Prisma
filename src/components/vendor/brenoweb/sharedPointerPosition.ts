export interface SharedPointerPosition {
  clientX: number
  clientY: number
  pointerType: string
}

type PointerListener = (position: SharedPointerPosition | null) => void

const listeners = new Set<PointerListener>()

export function publishSharedPointerPosition(position: SharedPointerPosition) {
  for (const listener of listeners) listener(position)
}

export function clearSharedPointerPosition() {
  for (const listener of listeners) listener(null)
}

export function subscribeToSharedPointerPosition(listener: PointerListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
