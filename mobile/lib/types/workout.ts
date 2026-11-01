import type {
  ACTIVITIES,
  EQUIPMENTS,
  ENVIRONMENTS,
  TARGET_INTENSITY,
} from "@/lib/config/fitness";

export interface WorkoutFormData {
  planId?: string;
  date: number;
  activityType?: (typeof ACTIVITIES)[number];
  equipments?: (typeof EQUIPMENTS)[number];
  environment?: (typeof ENVIRONMENTS)[number];
  exercises?: WorkoutExercise[];
  durationMin: number;
  distanceKm?: number;
  caloriesBurned?: number;
  steps?: number;
  heartRateAvg?: number;
  heartRateMax?: number;
  averageSpeed?: number;
  averagePace?: number;
  intensity?: (typeof TARGET_INTENSITY)[number];
  notes?: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets?: number;
  reps?: number | number[];
  restTime?: number;
}

export interface WorkoutFormProps {
  onSubmit: (workout: WorkoutFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
  initialData?: WorkoutFormData;
  fromCompletedExercise?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormFieldProps {
  label: string;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

export interface SelectFieldProps extends FormFieldProps {
  options: SelectOption[];
  placeholder?: string;
}
