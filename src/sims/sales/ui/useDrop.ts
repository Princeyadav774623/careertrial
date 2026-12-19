'use client';
import { useCallback, useRef } from 'react';

/** Drop zones for Motion's `drag`: find which registered element is under the pointer. */
export function useDrop<Id extends string>() {
  const zones = useRef(new Map<Id, HTMLElement>());
  const zone = useCallback(
    (id: Id) => (element: HTMLElement | null) => {
      if (element) zones.current.set(id, element);
      else zones.current.delete(id);
    },
    [],
  );
  const zoneAt = useCallback((event: MouseEvent | TouchEvent | PointerEvent): Id | null => {
    const at = 'changedTouches' in event ? event.changedTouches[0] : event;
    for (const [id, element] of zones.current) {
      const r = element.getBoundingClientRect();
      if (at.clientX >= r.left && at.clientX <= r.right && at.clientY >= r.top && at.clientY <= r.bottom) return id;
    }
    return null;
  }, []);
  return { zone, zoneAt };
}
