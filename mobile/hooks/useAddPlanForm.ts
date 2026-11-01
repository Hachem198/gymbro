import {
  Goal,
  Level,
  type BodyPart,
  type Environment,
  type Equipment,
} from "@/lib/config/fitness";
import { useCallback, useState } from "react";
import i18n from "../lib/i18n";
import {
  buildLocalPlan,
  useFitnessStore,
  type LocalPlanDraft,
} from "../lib/fitness-store";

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

export const useAddPlanForm = ({
  onSubmit,
  onCancel,
}: UseAddPlanFormProps): UseAddPlanFormReturn => {
  const commitGeneratedPlan = useFitnessStore(
    (state) => state.commitGeneratedPlan,
  );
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
    goal: Goal.CARDIO_EXERCISE_FOR_FAT_LOSS,
    level: Level.INTERMEDIATE,
    duration: "",
    notes: "",
  });

  const handleFormDataChange = useCallback(
    (
      field: keyof PlanFormData,
      value: string | string[] | Environment[] | Equipment[] | BodyPart[],
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleSubmit = useCallback(async () => {
    try {
      setIsSubmitting(true);
      setCurrentView("loading");
      console.log("Building local plan with data:", formData);
      const result = buildLocalPlan({
        goal: formData.goal,
        environments: formData.environments,
        level: formData.level || Level.INTERMEDIATE,
        sessionsPerWeek: formData.sessionsPerWeek,
        duration: formData.duration,
        language: i18n.language,
      });
      console.log("Local plan ready:", result.planId);
      setGeneratedPlan(result);
      setCurrentView("review");
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error generating plan:", error);
      setIsSubmitting(false);
      setCurrentView("form");
    }
  }, [formData]);

  const handleFormCancel = useCallback(() => {
    onCancel?.();
  }, [onCancel]);

  const handleClose = useCallback(() => {
    setCurrentView("form");
    setGeneratedPlan(null);
  }, []);

  const handleConfirmPlan = useCallback(() => {
    if (generatedPlan) {
      commitGeneratedPlan(generatedPlan);
    }
    onSubmit?.(formData);
  }, [commitGeneratedPlan, formData, generatedPlan, onSubmit]);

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
