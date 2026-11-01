import React, { useRef, useCallback, useEffect } from "react";
import { Platform } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

type HorizontalScrollableViewProps = Omit<
  React.ComponentProps<typeof ScrollView>,
  "horizontal"
> & {
  setDrawerSwipe?: (enabled: boolean) => void;
  children?: React.ReactNode;
};

export function HorizontalScrollableView({
  setDrawerSwipe,
  onScrollBeginDrag,
  onScrollEndDrag,
  onMomentumScrollEnd,
  onMomentumScrollBegin,
  onTouchStart,
  onTouchEnd,
  showsHorizontalScrollIndicator = false,
  decelerationRate = Platform.OS === "android" ? "fast" : "normal",
  scrollEventThrottle = 16,
  children,
  ...props
}: HorizontalScrollableViewProps) {
  const isScrollingRef = useRef(false);
  const touchStartTimeRef = useRef(0);

  // Ensure drawer is enabled on mount and unmount
  useEffect(() => {
    return () => {
      if (isScrollingRef.current) {
        setDrawerSwipe?.(true);
      }
    };
  }, [setDrawerSwipe]);

  const handleTouchStart = useCallback(
    (e: Parameters<NonNullable<typeof onTouchStart>>[0]) => {
      touchStartTimeRef.current = Date.now();
      // Disable drawer immediately on touch for iOS
      if (Platform.OS === "ios") {
        setDrawerSwipe?.(false);
      }
      onTouchStart?.(e);
    },
    [setDrawerSwipe, onTouchStart]
  );

  const handleTouchEnd = useCallback(
    (e: Parameters<NonNullable<typeof onTouchEnd>>[0]) => {
      // Re-enable drawer after a short delay on iOS if not scrolling
      if (Platform.OS === "ios") {
        const touchDuration = Date.now() - touchStartTimeRef.current;
        if (touchDuration < 100 && !isScrollingRef.current) {
          setDrawerSwipe?.(true);
        }
      }
      onTouchEnd?.(e);
    },
    [setDrawerSwipe, onTouchEnd]
  );

  const handleScrollBeginDrag = useCallback(
    (e: Parameters<NonNullable<typeof onScrollBeginDrag>>[0]) => {
      isScrollingRef.current = true;
      setDrawerSwipe?.(false);
      onScrollBeginDrag?.(e);
    },
    [setDrawerSwipe, onScrollBeginDrag]
  );

  const handleMomentumScrollBegin = useCallback(
    (e: Parameters<NonNullable<typeof onMomentumScrollBegin>>[0]) => {
      isScrollingRef.current = true;
      setDrawerSwipe?.(false);
      onMomentumScrollBegin?.(e);
    },
    [setDrawerSwipe, onMomentumScrollBegin]
  );

  const handleScrollEndDrag = useCallback(
    (e: Parameters<NonNullable<typeof onScrollEndDrag>>[0]) => {
      // On iOS, re-enable immediately if no momentum
      if (Platform.OS === "ios") {
        const velocity = e.nativeEvent.velocity?.x ?? 0;
        if (Math.abs(velocity) < 0.1) {
          isScrollingRef.current = false;
          setDrawerSwipe?.(true);
        }
      }
      onScrollEndDrag?.(e);
    },
    [setDrawerSwipe, onScrollEndDrag]
  );

  const handleMomentumScrollEnd = useCallback(
    (e: Parameters<NonNullable<typeof onMomentumScrollEnd>>[0]) => {
      isScrollingRef.current = false;
      setDrawerSwipe?.(true);
      onMomentumScrollEnd?.(e);
    },
    [setDrawerSwipe, onMomentumScrollEnd]
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      decelerationRate={decelerationRate}
      scrollEventThrottle={scrollEventThrottle}
      // Android-specific optimizations
      nestedScrollEnabled={Platform.OS === "android"}
      removeClippedSubviews={Platform.OS === "android"}
      disableIntervalMomentum={Platform.OS === "android"}
      // iOS-specific touch handling
      onTouchStart={Platform.OS === "ios" ? handleTouchStart : onTouchStart}
      onTouchEnd={Platform.OS === "ios" ? handleTouchEnd : onTouchEnd}
      // Gesture handler integration
      waitFor={props.waitFor}
      simultaneousHandlers={props.simultaneousHandlers}
      // Scroll event handlers
      onScrollBeginDrag={handleScrollBeginDrag}
      onScrollEndDrag={handleScrollEndDrag}
      onMomentumScrollBegin={handleMomentumScrollBegin}
      onMomentumScrollEnd={handleMomentumScrollEnd}
      {...props}
    >
      {children}
    </ScrollView>
  );
}
