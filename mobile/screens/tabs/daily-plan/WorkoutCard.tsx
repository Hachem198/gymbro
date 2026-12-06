import React, { useMemo } from "react";
import { Text, View, TouchableOpacity } from "react-native";
import { useThemeColors } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import AlertTriangle from "lucide-react-native/dist/esm/icons/triangle-alert";
import CheckCircle2 from "lucide-react-native/dist/esm/icons/circle-check";
import Circle from "lucide-react-native/dist/esm/icons/circle";
import Dumbbell from "lucide-react-native/dist/esm/icons/dumbbell";
import HeartPulse from "lucide-react-native/dist/esm/icons/heart-pulse";
import type {
  GymbroScheduleWorkout,
  FitnessPlanExercise,
} from "@/lib/types/fitness";
import { triggerHapticSoft } from "../../../utils/haptics";

interface WorkoutCardProps {
  workout: GymbroScheduleWorkout;
  exercisesDetails: FitnessPlanExercise[];
  completed: number;
  total: number;
  onExercisePress: (exercise: FitnessPlanExercise) => void;
  planName?: string;
  onMovePress?: () => void;
}

type ExerciseStatus = "completed" | "pending" | "overdue";

type ExerciseWithStatus = {
  detail: FitnessPlanExercise;
  status: ExerciseStatus;
};

function formatMinutesToHM(minutes: number): string {
  if (!minutes || minutes <= 0) return "0min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;

  if (h > 0) {
    if (m === 0) {
      return `${h}h`;
    }
    return `${h}h ${m}min`;
  }

  return `${m}min`;
}

function getDateKey(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

const InfoBadge: React.FC<{
  label: string;
  icon?: React.ReactNode;
  backgroundColor: string;
  textColor: string;
}> = ({ label, icon, backgroundColor, textColor }) => (
  <View
    className="flex-row items-center rounded-full px-2 py-1"
    style={{ backgroundColor }}
  >
    {icon ? <View className="mr-1">{icon}</View> : null}
    <Text className="text-xs font-medium" style={{ color: textColor }}>
      {label}
    </Text>
  </View>
);

const WorkoutHeader: React.FC<{
  planName?: string;
  planLabel: string;
  workoutName: string;
  TypeIcon: typeof Dumbbell;
  typeLabel: string;
  colors: ReturnType<typeof useThemeColors>;
  showWarning: boolean;
  warningLabel: string;
  contentPaddingRight?: number;
}> = ({
  planName,
  planLabel,
  workoutName,
  TypeIcon,
  typeLabel,
  colors,
  showWarning,
  warningLabel,
  contentPaddingRight = 0,
}) => (
  <View className="mb-4">
    {planName ? (
      <View
        className="mb-2"
        style={contentPaddingRight ? { paddingRight: contentPaddingRight } : undefined}
      >
        <Text
          className="text-[11px] font-semibold uppercase tracking-wide"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {planLabel}
        </Text>
        <Text
          className="text-sm font-semibold"
          style={{ color: colors.gymbro.foreground }}
          numberOfLines={1}
        >
          {planName}
        </Text>
      </View>
    ) : null}

    <View
      className="flex-row items-center gap-2"
      style={
        !planName && contentPaddingRight
          ? { paddingRight: contentPaddingRight }
          : undefined
      }
    >
      <TypeIcon size={20} color={colors.gymbro.primary} />
      <Text
        className="flex-1 text-lg font-semibold capitalize"
        style={{ color: colors.gymbro.foreground }}
        numberOfLines={2}
      >
        {workoutName}
      </Text>
    </View>

    <View className="mt-3 flex-row flex-wrap items-center gap-2">
      <InfoBadge
        label={typeLabel}
        backgroundColor={colors.gymbro.primary + "20"}
        textColor={colors.gymbro.primary}
      />
      {showWarning ? (
        <InfoBadge
          label={warningLabel}
          backgroundColor={colors.warning + "20"}
          textColor={colors.warning}
          icon={<AlertTriangle size={14} color={colors.warning} />}
        />
      ) : null}
    </View>
  </View>
);

const WorkoutProgress: React.FC<{
  progressPct: number;
  progressLabel: string;
  colors: ReturnType<typeof useThemeColors>;
}> = ({ progressPct, progressLabel, colors }) => (
  <View className="mb-4">
    <View
      className="h-2 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: colors.gymbro.muted }}
    >
      <View
        className="h-2 rounded-full"
        style={{
          width: `${progressPct}%`,
          backgroundColor: colors.gymbro.primary,
        }}
      />
    </View>
    <Text
      className="mt-2 text-xs font-medium"
      style={{ color: colors.gymbro.mutedForeground }}
    >
      {progressLabel}
    </Text>
  </View>
);

const WorkoutStat: React.FC<{
  label: string;
  value: string;
  colors: ReturnType<typeof useThemeColors>;
}> = ({ label, value, colors }) => (
  <View className="min-w-[80px]">
    <Text
      className="text-[11px] font-semibold uppercase tracking-wide"
      style={{ color: colors.gymbro.mutedForeground }}
    >
      {label}
    </Text>
    <Text
      className="mt-1 text-base font-semibold"
      style={{ color: colors.gymbro.foreground }}
    >
      {value}
    </Text>
  </View>
);

const WorkoutMetrics: React.FC<{
  stats: { key: string; label: string; value: string }[];
  colors: ReturnType<typeof useThemeColors>;
}> = ({ stats, colors }) => (
  <View className="mt-2 flex-row flex-wrap gap-4">
    {stats.map((stat) => (
      <WorkoutStat
        key={stat.key}
        label={stat.label}
        value={stat.value}
        colors={colors}
      />
    ))}
  </View>
);

const ExerciseStatusItem: React.FC<{
  exercise: FitnessPlanExercise;
  status: ExerciseStatus;
  statusLabel: string;
  colors: ReturnType<typeof useThemeColors>;
  onPress: () => void;
}> = ({ exercise, status, statusLabel, colors, onPress }) => {
  const config = {
    completed: {
      Icon: CheckCircle2,
      background: colors.success + "15",
      iconColor: colors.success,
      labelColor: colors.success,
    },
    pending: {
      Icon: Circle,
      background: colors.gymbro.muted,
      iconColor: colors.gymbro.mutedForeground,
      labelColor: colors.gymbro.mutedForeground,
    },
    overdue: {
      Icon: AlertTriangle,
      background: colors.warning + "20",
      iconColor: colors.warning,
      labelColor: colors.warning,
    },
  }[status];

  const handlePress = () => {
    triggerHapticSoft();
    onPress();
  };

  return (
    <TouchableOpacity
      className="flex-row items-center justify-between rounded-xl px-3 py-2"
      style={{ backgroundColor: config.background }}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View className="flex-row items-center">
        <config.Icon size={16} color={config.iconColor} />
        <Text
          className="ml-2 text-sm font-medium capitalize"
          style={{ color: colors.gymbro.foreground }}
          numberOfLines={2}
        >
          {exercise.name}
        </Text>
      </View>
      <Text
        className="text-xs font-semibold"
        style={{ color: config.labelColor }}
      >
        {statusLabel}
      </Text>
    </TouchableOpacity>
  );
};

const ExerciseStatusList: React.FC<{
  title: string;
  emptyLabel: string;
  exercises: ExerciseWithStatus[];
  colors: ReturnType<typeof useThemeColors>;
  statusLabels: Record<ExerciseStatus, string>;
  onExercisePress: (exercise: FitnessPlanExercise) => void;
}> = ({
  title,
  emptyLabel,
  exercises,
  colors,
  statusLabels,
  onExercisePress,
}) => (
  <View className="mb-4">
    <Text
      className="mb-3 text-xs font-semibold uppercase tracking-wide"
      style={{ color: colors.gymbro.mutedForeground }}
    >
      {title}
    </Text>

    {exercises.length === 0 ? (
      <View className="rounded-xl bg-transparent px-3 py-2">
        <Text
          className="text-xs"
          style={{ color: colors.gymbro.mutedForeground }}
        >
          {emptyLabel}
        </Text>
      </View>
    ) : (
      <View className="gap-2">
        {exercises.map((item, index) => (
          <ExerciseStatusItem
            key={`${item.detail.exerciseId}-${index}`}
            exercise={item.detail}
            status={item.status}
            statusLabel={statusLabels[item.status]}
            colors={colors}
            onPress={() => {
              triggerHapticSoft();
              onExercisePress(item.detail);
            }}
          />
        ))}
      </View>
    )}
  </View>
);

const WorkoutNotes: React.FC<{
  notes?: string;
  label: string;
  colors: ReturnType<typeof useThemeColors>;
}> = ({ notes, label, colors }) => {
  if (!notes) return null;

  return (
    <View className="mt-4 rounded-xl bg-transparent">
      <Text
        className="mb-1 text-xs font-semibold uppercase tracking-wide"
        style={{ color: colors.gymbro.mutedForeground }}
      >
        {label}
      </Text>
      <Text
        className="text-sm"
        style={{ color: colors.gymbro.foreground }}
      >
        {notes}
      </Text>
    </View>
  );
};

export const WorkoutCard: React.FC<WorkoutCardProps> = ({
  workout,
  exercisesDetails,
  completed,
  total,
  onExercisePress,
  planName,
  onMovePress,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const progressPct = total > 0 ? Math.min(100, (completed / total) * 100) : 0;
  const TypeIcon = workout.type === "cardio" ? HeartPulse : Dumbbell;

  const workoutDayKey = getDateKey(workout.date);
  const todayKey = getDateKey(Date.now());
  const isPastDate = workoutDayKey < todayKey;

  const exercisesMap = useMemo(() => {
    const map = new Map<string, FitnessPlanExercise>();
    exercisesDetails.forEach((exercise) => {
      map.set(exercise.exerciseId, exercise);
    });
    return map;
  }, [exercisesDetails]);

  const exercisesWithStatus = useMemo<ExerciseWithStatus[]>(() => {
    const list: ExerciseWithStatus[] = [];
    workout.exercisesIds.forEach((assignment) => {
      const detail = exercisesMap.get(assignment.exerciseId);
      if (!detail) return;
      const status: ExerciseStatus = assignment.isCompleted
        ? "completed"
        : isPastDate
          ? "overdue"
          : "pending";
      list.push({ detail, status });
    });
    return list;
  }, [workout.exercisesIds, exercisesMap, isPastDate]);

  const pendingExercises = exercisesWithStatus.filter(
    (item) => item.status !== "completed",
  );
  const hasOverdueExercises = pendingExercises.some(
    (item) => item.status === "overdue",
  );

  const totalSets = exercisesDetails.reduce(
    (sum, ex) => sum + (ex.sets || 0),
    0,
  );

  const totalReps = exercisesDetails.reduce((sum, ex) => {
    if (ex.reps && Array.isArray(ex.reps)) {
      return sum + ex.reps.reduce((repSum, rep) => repSum + rep, 0);
    }
    return sum;
  }, 0);

  const stats = [
    {
      key: "duration",
      label: t("gymbro.workout.duration", "Duration"),
      value: formatMinutesToHM(workout.durationMin),
    },
    typeof workout.targetKm === "number"
      ? {
          key: "distance",
          label: t("gymbro.workout.distance", "Distance"),
          value: `${workout.targetKm} km`,
        }
      : null,
    {
      key: "exercises",
      label: t("gymbro.workout.exercisesCount", "Exercises"),
      value: total.toString(),
    },
    totalSets > 0
      ? {
          key: "sets",
          label: t("gymbro.workout.sets", "Sets"),
          value: totalSets.toString(),
        }
      : null,
    totalReps > 0
      ? {
          key: "reps",
          label: t("gymbro.workout.reps", "Reps"),
          value: totalReps.toString(),
        }
      : null,
  ].filter(
    (stat): stat is { key: string; label: string; value: string } =>
      stat !== null,
  );

  const progressLabel = t("gymbro.workout.exercisesProgress", {
    completed,
    total,
    defaultValue: "{{completed}} of {{total}} exercises",
  });

  const planLabel = t("gymbro.workout.planLabel", {
    defaultValue: "Plan",
  });

  const warningLabel = t("gymbro.workout.overdueWarning", {
    defaultValue: "Missed exercises",
  });

  const statusLabels: Record<ExerciseStatus, string> = {
    completed: t("gymbro.workout.exerciseStatus.completed", {
      defaultValue: "Done",
    }),
    pending: t("gymbro.workout.exerciseStatus.pending", {
      defaultValue: "Pending",
    }),
    overdue: t("gymbro.workout.exerciseStatus.overdue", {
      defaultValue: "Missed",
    }),
  };

  const exercisesTitle = t("gymbro.workout.exercises", "Exercises");
  const emptyExercisesLabel = t(
    "gymbro.workout.noExercisesFound",
    "No exercises found for this workout",
  );

  const notesLabel = t("gymbro.workout.notes", "Notes");

  const firstInteractiveExercise =
    pendingExercises[0]?.detail ?? exercisesWithStatus[0]?.detail;

  const handleCardPress = () => {
    if (firstInteractiveExercise) {
      triggerHapticSoft();
      onExercisePress(firstInteractiveExercise);
    }
  };

  return (
    <View
      className="mb-6 rounded-3xl"
      style={{
        backgroundColor: colors.gymbro.card,
        borderColor: hasOverdueExercises
          ? colors.warning
          : colors.gymbro.border,
        borderWidth: 0,
      }}
    >
      <TouchableOpacity
        className="flex-1 p-4"
        onPress={handleCardPress}
        activeOpacity={0.85}
      >
        <WorkoutHeader
          planName={planName}
          planLabel={planLabel}
          workoutName={workout.name}
          TypeIcon={TypeIcon}
          typeLabel={
            workout.type === "cardio"
              ? t("gymbro.workout.cardio", "Cardio")
              : t("gymbro.workout.strength", "Strength")
          }
          colors={colors}
          showWarning={hasOverdueExercises}
          warningLabel={warningLabel}
          contentPaddingRight={
            onMovePress && !workout.completed ? 156 : 0
          }
        />

        <WorkoutProgress
          progressPct={progressPct}
          progressLabel={progressLabel}
          colors={colors}
        />

        <ExerciseStatusList
          title={exercisesTitle}
          emptyLabel={emptyExercisesLabel}
          exercises={exercisesWithStatus}
          colors={colors}
          statusLabels={statusLabels}
          onExercisePress={onExercisePress}
        />

        <WorkoutMetrics stats={stats} colors={colors} />

        <WorkoutNotes
          notes={workout.notes}
          label={notesLabel}
          colors={colors}
        />
      </TouchableOpacity>

      {onMovePress && !workout.completed ? (
        <TouchableOpacity
          className="absolute right-3 top-3 rounded-full px-3 py-1.5"
          style={{ backgroundColor: colors.gymbro.primary, zIndex: 2 }}
          onPress={() => {
            console.log("Move session pressed", {
              workoutId: workout._id,
              workoutName: workout.name,
            });
            triggerHapticSoft();
            onMovePress();
          }}
          activeOpacity={0.8}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: colors.gymbro.foreground }}
          >
            Déplacer la séance
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
