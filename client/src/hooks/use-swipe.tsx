import { useRef, useCallback } from "react";

interface SwipeOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUpdate?: (deltaX: number) => void;
  onSwipeEnd?: () => void;
  threshold?: number;
}

export function useSwipe({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUpdate,
  onSwipeEnd,
  threshold = 100,
}: SwipeOptions) {
  const startX = useRef(0);
  const currentX = useRef(0);
  const isDragging = useRef(false);
  const cardRef = useRef<HTMLElement | null>(null);

  const handleStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    startX.current = clientX;
    currentX.current = clientX;
    isDragging.current = true;
    
    const target = e.currentTarget as HTMLElement;
    cardRef.current = target;
    target.style.transition = '';
  }, []);

  const handleMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging.current || !cardRef.current) return;
    
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    currentX.current = clientX;
    
    const deltaX = currentX.current - startX.current;
    const rotation = deltaX * 0.1;
    
    cardRef.current.style.transform = `translateX(${deltaX}px) rotate(${rotation}deg)`;
    
    onSwipeUpdate?.(deltaX);
  }, [onSwipeUpdate]);

  const handleEnd = useCallback(() => {
    if (!isDragging.current || !cardRef.current) return;
    
    const deltaX = currentX.current - startX.current;
    
    if (Math.abs(deltaX) > threshold) {
      // Swipe action
      if (deltaX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
      }
    } else {
      // Snap back
      cardRef.current.style.transition = 'transform 0.3s ease-out';
      cardRef.current.style.transform = '';
    }
    
    isDragging.current = false;
    onSwipeEnd?.();
  }, [onSwipeLeft, onSwipeRight, onSwipeEnd, threshold]);

  return { handleStart, handleMove, handleEnd };
}
