import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
  type BottomSheetFooterProps,
  type BottomSheetProps,
} from "@gorhom/bottom-sheet";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useBottomSheetVisibility } from "@/lib/store";
import React, { useCallback, useEffect, useRef } from "react";
import { BottomSheetInputProvider } from "./KeyboardAwareInput";

interface ExpandableBottomSheetProps extends BottomSheetProps {
  /** Reference to the bottom sheet for external control */
  bottomSheetRef: React.RefObject<BottomSheet | null> | null;
  /** Array of snap points for the bottom sheet */
  snapPoints: string[];
  /** Whether the sheet should expand automatically when content changes */
  autoExpand?: boolean;
  /** Content to render inside the bottom sheet */
  children: React.ReactNode;
  /** Callback when the sheet is closed */
  onClose?: () => void;
  /** Whether to enable pan down to close */
  enablePanDownToClose?: boolean;
  /** Custom backdrop opacity */
  backdropOpacity?: number;
  /** Custom background color override */
  backgroundColor?: string;
  /** Custom handle indicator color override */
  handleIndicatorColor?: string;
  /** Initial index for the bottom sheet (-1 for closed, 0+ for snap points) */
  initialIndex?: number;
  /** Whether to use BottomSheetScrollView instead of BottomSheetView for better scroll handling */
  useScrollView?: boolean;
  /** Footer component to render at the bottom of the sheet */
  footerComponent?: React.FC<BottomSheetFooterProps>;
  /** Unique identifier for this bottom sheet (auto-generated if not provided) */
  bottomSheetId?: string;
  /** Custom padding bottom for scroll view content (default: 200) */
  scrollViewPaddingBottom?: number;
}

/**
 * A reusable expandable bottom sheet component that provides consistent
 * behavior and styling across the application.
 *
 * Features:
 * - Automatic expansion based on content
 * - Consistent theming and styling
 * - Customizable snap points
 * - Backdrop handling
 * - Accessibility support
 *
 * @example
 * ```tsx
 * const MyComponent = () => {
 *   const bottomSheetRef = useRef<BottomSheet>(null);
 *
 *   return (
 *     <ExpandableBottomSheet
 *       bottomSheetRef={bottomSheetRef}
 *       snapPoints={["50%", "90%"]}
 *       autoExpand
 *     >
 *       <YourContent />
 *     </ExpandableBottomSheet>
 *   );
 * };
 * ```
 */
export const ExpandableBottomSheet: React.FC<ExpandableBottomSheetProps> = ({
  bottomSheetRef,
  snapPoints,
  autoExpand = false,
  children,
  onClose,
  enablePanDownToClose = true,
  backdropOpacity = 0.5,
  backgroundColor,
  handleIndicatorColor,
  initialIndex = -1,
  useScrollView = false,
  footerComponent,
  bottomSheetId,
  scrollViewPaddingBottom = 200,
  ...props
}) => {
  const colors = useThemeColors();
  const registerBottomSheet = useBottomSheetVisibility(
    (state) => state.registerBottomSheet,
  );
  const unregisterBottomSheet = useBottomSheetVisibility(
    (state) => state.unregisterBottomSheet,
  );

  // Generate a unique ID for this bottom sheet if not provided
  const idRef = useRef(
    bottomSheetId || `bottom-sheet-${Math.random().toString(36).substr(2, 9)}`,
  );
  const bottomSheetIdValue = idRef.current;

  const defaultBackgroundColor =
    backgroundColor || colors.budgetBuddy.background;
  const defaultHandleColor =
    handleIndicatorColor || colors.budgetBuddy.foreground + "20";

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={backdropOpacity}
      />
    ),
    [backdropOpacity],
  );

  const handleClose = useCallback(() => {
    unregisterBottomSheet(bottomSheetIdValue);
    bottomSheetRef?.current?.close();
    onClose?.();
  }, [bottomSheetRef, onClose, unregisterBottomSheet, bottomSheetIdValue]);

  // Handle bottom sheet state changes
  const handleChange = useCallback(
    (index: number) => {
      if (index >= 0) {
        registerBottomSheet(bottomSheetIdValue);
      } else {
        unregisterBottomSheet(bottomSheetIdValue);
      }
    },
    [registerBottomSheet, unregisterBottomSheet, bottomSheetIdValue],
  );

  // Auto-expand when content changes if autoExpand is enabled
  useEffect(() => {
    if (autoExpand && snapPoints.length > 1) {
      bottomSheetRef?.current?.snapToIndex(snapPoints.length - 1);
    }
  }, [autoExpand, snapPoints, bottomSheetRef]);

  // Register on mount if initial index is >= 0
  useEffect(() => {
    if (initialIndex >= 0) {
      registerBottomSheet(bottomSheetIdValue);
    }
    return () => {
      unregisterBottomSheet(bottomSheetIdValue);
    };
  }, [
    initialIndex,
    registerBottomSheet,
    unregisterBottomSheet,
    bottomSheetIdValue,
  ]);

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={initialIndex}
      snapPoints={snapPoints}
      enablePanDownToClose={enablePanDownToClose}
      enableContentPanningGesture={!useScrollView}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backdropComponent={renderBackdrop}
      onClose={handleClose}
      onChange={handleChange}
      handleIndicatorStyle={{ backgroundColor: defaultBackgroundColor }}
      handleStyle={{
        backgroundColor: defaultHandleColor,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
      }}
      footerComponent={footerComponent}
      // Accessibility
      accessible
      accessibilityLabel="Bottom sheet dialog"
      {...props}
    >
      <BottomSheetInputProvider>
        {useScrollView ? (
          <BottomSheetScrollView
            className="flex-1"
            style={{
              backgroundColor: defaultBackgroundColor,
              minHeight: "100%",
              flex: 1,
            }}
            contentContainerStyle={{ 
              flexGrow: 1, 
              paddingBottom: scrollViewPaddingBottom 
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </BottomSheetScrollView>
        ) : (
          <BottomSheetView
            className="flex-1"
            style={{
              backgroundColor: defaultBackgroundColor,
              minHeight: "100%",
              flex: 1,
            }}
          >
            {children}
          </BottomSheetView>
        )}
      </BottomSheetInputProvider>
    </BottomSheet>
  );
};

export default ExpandableBottomSheet;
