import { clearSharedPointerPosition, publishSharedPointerPosition } from '@/components/vendor/brenoweb/sharedPointerPosition';

let consumers = 0;
const publish = (event: PointerEvent) => publishSharedPointerPosition({ clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType });

// Both formations share a single native listener and the original pointer bus.
export function acquirePointerPublisher() {
  if (consumers++ === 0) {
    window.addEventListener('pointermove', publish, { passive: true });
    window.addEventListener('blur', clearSharedPointerPosition);
    document.addEventListener('pointerleave', clearSharedPointerPosition);
  }
  return () => {
    if (--consumers === 0) {
      window.removeEventListener('pointermove', publish);
      window.removeEventListener('blur', clearSharedPointerPosition);
      document.removeEventListener('pointerleave', clearSharedPointerPosition);
      clearSharedPointerPosition();
    }
  };
}
