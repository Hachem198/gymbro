import { Icon } from "../../ui/Icon";
import { useThemeColors } from "@/contexts/ThemeContext";
import { Text, TouchableOpacity, View } from "react-native";
import { Segments } from "../../shared/segments";

export interface OnboardingStepProps {
  children: React.ReactNode;
  title?: string;
  onSkip?: () => void;
  onNext?: () => void;
  total?: number;
  current?: number;
}

type Compound<T> = React.FC<OnboardingStepProps> & T;
type HelperTextProps = { children: React.ReactNode };
type ContentProps = { children: React.ReactNode };
type TitleProps = { children: React.ReactNode };
type ProgressProps = { total: number; current: number };
type ActionsProps = {
  onSkip?: () => void;
  onNext?: () => void;
  onBack?: () => void;
  isNextEnabled: boolean;
  finishLabel?: string;
  nextLabel?: string;
  totalSteps: number;
  step: number;
};

const Step: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const colors = useThemeColors();

  return (
    <>
      <View
        className="mt-8 flex-1 px-10"
        style={{ backgroundColor: colors.fitnessBuddy.background }}
      >
        {children}
      </View>
    </>
  );
};
const Title: React.FC<TitleProps> = ({ children }) => {
  const colors = useThemeColors();
  return (
    <Text
      className="text-center text-2xl font-bold"
      style={{ color: colors.fitnessBuddy.foreground }}
    >
      {children}
    </Text>
  );
};

const Content: React.FC<ContentProps> = ({ children }) => {
  return <View className="flex-1">{children}</View>;
};

const Progress: React.FC<ProgressProps> = ({ total, current }) => {
  return <Segments totalSteps={total} step={current} />;
};

const Actions: React.FC<ActionsProps> = ({
  onNext,
  onBack,
  isNextEnabled,
  totalSteps,
  step,
  finishLabel,
  nextLabel,
}) => {
  const colors = useThemeColors();
  return (
    <View className=" mb-10 flex-row gap-4 pb-10">
      {step > 0 && (
        <TouchableOpacity
          className="h-14 w-14 items-center justify-center rounded-2xl"
          onPress={onBack}
        >
          <Icon name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      )}

      <TouchableOpacity
        onPress={onNext}
        className="h-14 flex-1 flex-row items-center justify-center rounded-2xl"
        style={{
          backgroundColor: colors.fitnessBuddy.primary,
          opacity: isNextEnabled ? 1 : 0.5,
        }}
        disabled={!isNextEnabled}
      >
        <Text
          className="text-base font-semibold"
          style={{ color: colors.fitnessBuddy.background }}
        >
          {step === totalSteps - 1 ? finishLabel : nextLabel}
        </Text>
        <Icon name="chevron-forward"
          size={20}
          color={
            isNextEnabled ? colors.fitnessBuddy.background : colors.textMuted
          }
          className="ml-2"
        />
      </TouchableOpacity>
    </View>
  );
};
const HelperText: React.FC<HelperTextProps> = ({ children }) => {
  const colors = useThemeColors();
  return (
    <Text
      className="bottom-4 mt-8 text-center text-sm opacity-70"
      style={{ color: colors.textSecondary }}
    >
      {children}
    </Text>
  );
};

export const OnBoardingStep = Step as Compound<{
  Title: React.FC<TitleProps>;
  Content: React.FC<ContentProps>;
  Progress: React.FC<ProgressProps>;
  Actions: React.FC<ActionsProps>;
  HelperText: React.FC<HelperTextProps>;
}>;
OnBoardingStep.Title = Title;
OnBoardingStep.Content = Content;
OnBoardingStep.Progress = Progress;
OnBoardingStep.Actions = Actions;
OnBoardingStep.HelperText = HelperText;
