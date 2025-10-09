/**
 * SwipeRow component
 * Handles left-swipe gesture to reveal Delete button
 * Uses pointer/touch events with translateX and CSS transforms
 */

import { useState, useRef, useEffect } from 'react';

interface SwipeRowProps {
  children: React.ReactNode;
  onDelete: () => void;
  deleteLabel?: string;
}

export function SwipeRow({ children, onDelete, deleteLabel = 'Delete' }: SwipeRowProps) {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const SWIPE_THRESHOLD = 80;
  const DELETE_BUTTON_WIDTH = 80;
  const DRAG_START_THRESHOLD = 5; // Minimum pixels to start drag

  const handleStart = (clientX: number) => {
    setIsPointerDown(true);
    startXRef.current = clientX;
    currentXRef.current = translateX;
  };

  const handleMove = (clientX: number) => {
    if (!isPointerDown) return;

    const diff = clientX - startXRef.current;

    // Only start dragging if moved beyond threshold
    if (!isDragging && Math.abs(diff) > DRAG_START_THRESHOLD) {
      setIsDragging(true);
    }

    if (isDragging) {
      const newTranslateX = currentXRef.current + diff;

      // Allow both left swipe (to reveal) and right swipe (to close)
      // Clamp between -DELETE_BUTTON_WIDTH (fully open) and 0 (closed)
      const clampedX = Math.max(-DELETE_BUTTON_WIDTH, Math.min(0, newTranslateX));
      setTranslateX(clampedX);
    }
  };

  const handleEnd = () => {
    setIsPointerDown(false);

    if (isDragging) {
      setIsDragging(false);

      // Snap to revealed or closed state
      if (translateX < -SWIPE_THRESHOLD / 2) {
        setTranslateX(-DELETE_BUTTON_WIDTH);
      } else {
        setTranslateX(0);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    handleStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Don't prevent default - allow clicks to propagate
    // Only track the start position
    handleStart(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    handleMove(e.clientX);
  };

  const handlePointerUp = () => {
    handleEnd();
  };

  const handleDelete = () => {
    setTranslateX(0);
    onDelete();
  };

  useEffect(() => {
    if (isPointerDown) {
      const handleWindowPointerUp = () => {
        handleEnd();
      };

      window.addEventListener('pointerup', handleWindowPointerUp);
      return () => window.removeEventListener('pointerup', handleWindowPointerUp);
    }
  }, [isPointerDown, isDragging, translateX]);

  return (
    <div ref={containerRef} className="relative overflow-hidden">
      {/* Delete button (behind the content) */}
      <div className="absolute inset-y-0 right-0 flex items-center justify-center bg-red-600 text-white"
           style={{ width: DELETE_BUTTON_WIDTH }}>
        <button
          onClick={handleDelete}
          className="w-full h-full tap-target flex items-center justify-center font-semibold"
        >
          {deleteLabel}
        </button>
      </div>

      {/* Swipeable content */}
      <div
        className="relative bg-light-bg dark:bg-dark-bg transition-transform"
        style={{
          transform: `translateX(${translateX}px)`,
          transitionDuration: isDragging ? '0ms' : '300ms'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={isDragging ? handlePointerMove : undefined}
        onPointerUp={isDragging ? handlePointerUp : undefined}
      >
        {children}
      </div>
    </div>
  );
}
