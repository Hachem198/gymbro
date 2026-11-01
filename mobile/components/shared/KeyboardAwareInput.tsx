import React, { useContext, createContext, type ReactNode } from "react";
import { TextInput, type TextInputProps } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";

interface BottomSheetContextValue {
  isInsideBottomSheet: boolean;
}

const BottomSheetContext = createContext<BottomSheetContextValue>({
  isInsideBottomSheet: false,
});

/**
 * Provider to mark that inputs are inside a BottomSheetModal.
 * Wrap your BottomSheetModal content with this provider.
 *
 * @example
 * ```tsx
 * <BottomSheetModal>
 *   <BottomSheetInputProvider>
 *     <KeyboardAwareInput value={text} onChangeText={setText} />
 *   </BottomSheetInputProvider>
 * </BottomSheetModal>
 * ```
 */
export const BottomSheetInputProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <BottomSheetContext.Provider value={{ isInsideBottomSheet: true }}>
      {children}
    </BottomSheetContext.Provider>
  );
};

interface KeyboardAwareInputProps extends TextInputProps {
  /**
   * Force use of BottomSheetTextInput even if not detected inside a sheet.
   * Useful when the component hierarchy doesn't allow automatic detection.
   */
  isInsideBottomSheet?: boolean;
}

/**
 * A reusable TextInput component that automatically uses BottomSheetTextInput
 * when inside a BottomSheetModal context, and regular TextInput otherwise.
 *
 * This component handles keyboard behavior automatically:
 * - Uses BottomSheetTextInput inside bottom sheets for proper keyboard coordination
 * - Falls back to regular TextInput in normal views
 * - Accepts all standard TextInput props
 *
 * @example
 * ```tsx
 * // Inside a BottomSheetModal (with provider)
 * <BottomSheetInputProvider>
 *   <KeyboardAwareInput
 *     value={text}
 *     onChangeText={setText}
 *     placeholder="Enter text..."
 *   />
 * </BottomSheetInputProvider>
 *
 * // Or explicitly mark as inside bottom sheet
 * <KeyboardAwareInput
 *   isInsideBottomSheet
 *   value={text}
 *   onChangeText={setText}
 * />
 * ```
 */
export const KeyboardAwareInput = React.forwardRef<
  TextInput,
  KeyboardAwareInputProps
>(({ isInsideBottomSheet, ...props }, ref) => {
  const context = useContext(BottomSheetContext);
  const shouldUseBottomSheet =
    isInsideBottomSheet ?? context.isInsideBottomSheet;

  if (shouldUseBottomSheet) {
    return (
      <BottomSheetTextInput
        ref={ref as React.Ref<React.ComponentRef<typeof BottomSheetTextInput>>}
        {...props}
      />
    );
  }

  return <TextInput ref={ref} {...props} />;
});

KeyboardAwareInput.displayName = "KeyboardAwareInput";
