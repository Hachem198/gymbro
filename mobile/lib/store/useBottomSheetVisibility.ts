import { create } from "zustand";

type BottomSheetVisibilityState = {
  /** Set of visible bottom sheet IDs */
  visibleBottomSheets: Set<string>;
  /** Whether any bottom sheet is currently visible */
  isAnyBottomSheetVisible: boolean;
  /** Register a bottom sheet as visible */
  registerBottomSheet: (id: string) => void;
  /** Unregister a bottom sheet as visible */
  unregisterBottomSheet: (id: string) => void;
};

export const useBottomSheetVisibility = create<BottomSheetVisibilityState>(
  (set, get) => ({
    visibleBottomSheets: new Set(),
    isAnyBottomSheetVisible: false,

    registerBottomSheet: (id: string) => {
      const { visibleBottomSheets } = get();
      const newSet = new Set(visibleBottomSheets);
      newSet.add(id);

      set({
        visibleBottomSheets: newSet,
        isAnyBottomSheetVisible: newSet.size > 0,
      });
    },

    unregisterBottomSheet: (id: string) => {
      const { visibleBottomSheets } = get();
      const newSet = new Set(visibleBottomSheets);
      newSet.delete(id);

      set({
        visibleBottomSheets: newSet,
        isAnyBottomSheetVisible: newSet.size > 0,
      });
    },

    isBottomSheetVisible: (id: string) => {
      const { visibleBottomSheets } = get();
      return visibleBottomSheets.has(id);
    },
  }),
);
