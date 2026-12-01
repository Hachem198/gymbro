import {
  Goal,
  Level,
  type BodyPart,
  type Environment,
  type Equipment,
} from "@/lib/config/fitness";
import { useCallback, useRef, useState } from "react";
import { api } from "../lib/api";
import { useFitnessStore, type LocalPlanDraft } from "../lib/fitness-store";
import { mapServerPlan, type ServerPlan } from "../lib/mapServerPlan";
import { showErrorToast } from "../lib/toast";

export type ViewState = "form" | "loading" | "review";

interface UseAddPlanFormProps {
  onSubmit?: (data: PlanFormData) => void;
  onCancel?: () => void;
}

export interface PlanFormData {
  sessionsPerWeek?: string;
  environments: Environment[];
  equipments?: Equipment[];
  bodyParts?: BodyPart[];
  goal: Goal;
  level?: Level;
  duration?: string;
  notes?: string;
}

interface UseAddPlanFormReturn {
  currentView: ViewState;
  isSubmitting: boolean;
  formData: PlanFormData;
  generatedPlan: LocalPlanDraft | null;
  isFormValid: boolean;
  canSubmit: boolean;
  handleFormDataChange: (
    field: keyof PlanFormData,
    value: string | string[] | Environment[] | Equipment[] | BodyPart[],
  ) => void;
  handleSubmit: () => Promise<void>;
  handleFormCancel: () => void;
  handleClose: () => void;
  handleConfirmPlan: () => void;
  setCurrentView: (view: ViewState) => void;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export const useAddPlanForm = ({
  onSubmit,
  onCancel,
}: UseAddPlanFormProps): UseAddPlanFormReturn => {
  const saveExpandedPlan = useFitnessStore((state) => state.saveExpandedPlan);
  const deletePlan = useFitnessStore((state) => state.deletePlan);
  const [currentView, setCurrentView] = useState<ViewState>("form");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<LocalPlanDraft | null>(
    null,
  );
  const [formData, setFormData] = useState<PlanFormData>({
    sessionsPerWeek: "",
    environments: [],
    equipments: [],
    bodyParts: [],
    goal: Goal.FAT_LOSS_CARDIO,
    level: Level.INTERMEDIATE,
    duration: "",
    notes: "",
  });
  const pendingPlanIdRef = useRef<string | null>(null);
  const keepPlanRef = useRef(false);
  const requestRef = useRef(0);

  const handleFormDataChange = useCallback(
    (
      field: keyof PlanFormData,
      value: string | string[] | Environment[] | Equipment[] | BodyPart[],
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const discardPlan = useCallback(
    async (planId: string, removeLocal: boolean) => {
      try {
        await api(`/plans/${planId}`, { method: "DELETE" });
        if (removeLocal) deletePlan(planId);
        console.log("Dismissed plan", planId);
      } catch (error) {
        const message = errorMessage(error, "Failed to delete plan");
        console.error(message, error);
        showErrorToast(message);
      }
    },
    [deletePlan],
  );

  const handleSubmit = useCallback(async () => {
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    const previousPlanId = pendingPlanIdRef.current;
    pendingPlanIdRef.current = null;
    keepPlanRef.current = false;

    try {
      setIsSubmitting(true);
      setCurrentView("loading");

      if (previousPlanId) {
        await discardPlan(previousPlanId, true);
        if (requestRef.current !== requestId) return;
      }

      const data = await api<ServerPlan>("/plans", {
        method: "POST",
        body: {
          goal: formData.goal,
          level: formData.level,
          environments: formData.environments,
          bodyParts: formData.bodyParts ?? [],
          equipment: formData.equipments ?? [],
          sessionsPerWeek: Number(formData.sessionsPerWeek) || 3,
          durationInWeeks: Number(formData.duration) || 8,
          notes: formData.notes,
          startDate: localDateKey(new Date()),
        },
      });

      if (requestRef.current !== requestId) {
        await discardPlan(String(data.id), false);
        return;
      }

      const mapped = mapServerPlan(data);
      saveExpandedPlan(mapped.plan, mapped.workouts);
      pendingPlanIdRef.current = mapped.plan.planId;
      setGeneratedPlan(mapped.plan);
      setCurrentView("review");
    } catch (error) {
      if (requestRef.current !== requestId) return;
      const message = errorMessage(error, "Failed to create plan");
      console.error(message, error);
      showErrorToast(message);
      setCurrentView("form");
    } finally {
      setIsSubmitting(false);
    }
  }, [discardPlan, formData, saveExpandedPlan]);

  const handleFormCancel = useCallback(() => {
    onCancel?.();
  }, [onCancel]);

  const handleClose = useCallback(() => {
    requestRef.current += 1;
    const planId = pendingPlanIdRef.current;
    const keep = keepPlanRef.current;
    pendingPlanIdRef.current = null;
    keepPlanRef.current = false;
    setCurrentView("form");
    setGeneratedPlan(null);
    if (planId && !keep) {
      void discardPlan(planId, true);
    }
  }, [discardPlan]);

  const handleConfirmPlan = useCallback(() => {
    keepPlanRef.current = true;
    pendingPlanIdRef.current = null;
    onSubmit?.(formData);
  }, [formData, onSubmit]);

  const isFormValid = !!formData.goal && formData.environments.length > 0;
  const canSubmit = !isSubmitting && isFormValid;

  return {
    currentView,
    isSubmitting,
    formData,
    generatedPlan,
    isFormValid,
    canSubmit,
    handleFormDataChange,
    handleSubmit,
    handleFormCancel,
    handleClose,
    handleConfirmPlan,
    setCurrentView,
  };
};
