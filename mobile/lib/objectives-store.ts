import type {
  CustomGoalItem,
  ObjectiveMetric,
  ObjectiveRecurrence,
} from "@gymbro/models";
import { create } from "zustand";
import { api } from "./api";
import { showErrorToast } from "./toast";

export type ObjectiveInput = {
  metric: ObjectiveMetric;
  title?: string;
  unit?: string;
  targetValue: number;
  recurrence: ObjectiveRecurrence | null;
  startDate: string;
  endDate?: string;
};

type LoadOptions = {
  silent?: boolean;
};

type ObjectivesState = {
  objectives: CustomGoalItem[];
  isLoading: boolean;
  load: (options?: LoadOptions) => Promise<void>;
  create: (input: ObjectiveInput) => Promise<void>;
  update: (id: string, input: ObjectiveInput) => Promise<void>;
  setProgress: (id: string, currentValue: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function goalsPath(): string {
  return `/goals?today=${localDateKey()}`;
}

function failureMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export const useObjectivesStore = create<ObjectivesState>((set, get) => ({
  objectives: [],
  isLoading: false,

  load: async (options) => {
    if (!options?.silent) set({ isLoading: true });
    const today = localDateKey();
    try {
      const objectives = await api<CustomGoalItem[]>(`/goals?today=${today}`);
      set({ objectives, isLoading: false });
      console.log("Objectives loaded", { count: objectives.length, today });
    } catch (error) {
      console.error("Failed to load objectives", error);
      set({ isLoading: false });
      if (!options?.silent) {
        showErrorToast(failureMessage(error, "Impossible de charger les objectifs"));
      }
    }
  },

  create: async (input) => {
    try {
      console.log("Creating objective", input.metric, input.recurrence);
      await api(goalsPath(), { method: "POST", body: input });
      await get().load({ silent: true });
    } catch (error) {
      console.error("Failed to create objective", error);
      showErrorToast(failureMessage(error, "Impossible de créer l'objectif"));
      throw error;
    }
  },

  update: async (id, input) => {
    try {
      console.log("Updating objective", id, input.metric);
      await api(`/goals/${id}?today=${localDateKey()}`, {
        method: "PUT",
        body: input,
      });
      await get().load({ silent: true });
    } catch (error) {
      console.error("Failed to update objective", id, error);
      showErrorToast(failureMessage(error, "Impossible de modifier l'objectif"));
      throw error;
    }
  },

  setProgress: async (id, currentValue) => {
    try {
      console.log("Updating objective progress", id, currentValue);
      await api(`/goals/${id}/progress?today=${localDateKey()}`, {
        method: "PATCH",
        body: { currentValue },
      });
      await get().load({ silent: true });
    } catch (error) {
      console.error("Failed to update objective progress", id, error);
      showErrorToast(failureMessage(error, "Impossible de mettre à jour"));
      throw error;
    }
  },

  remove: async (id) => {
    try {
      console.log("Deleting objective", id);
      await api(`/goals/${id}`, { method: "DELETE" });
      set((state) => ({
        objectives: state.objectives.filter((objective) => objective.id !== id),
      }));
    } catch (error) {
      console.error("Failed to delete objective", id, error);
      showErrorToast(failureMessage(error, "Impossible de supprimer l'objectif"));
      throw error;
    }
  },
}));
