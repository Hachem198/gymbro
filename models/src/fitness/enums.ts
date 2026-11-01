export enum DifficultyLevel {
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
}

export enum TargetIntensity {
  LOW = "low",
  MODERATE = "moderate",
  HIGH = "high",
}

export enum BodyPart {
  ARMS = "arms",
  CHEST = "chest",
  NECK = "neck",
  SHOULDERS = "shoulders",
  WAIST = "waist",
  UPPER_LEGS = "upper legs",
  LOWER_LEGS = "lower legs",
  BACK = "back",
  FULL_BODY = "full body",
  CARDIO = "cardio",
}

export enum Equipment {
  STEPMILL_MACHINE = "stepmill machine",
  ELLIPTICAL_MACHINE = "elliptical machine",
  TRAP_BAR = "trap bar",
  TIRE = "tire",
  STATIONARY_BIKE = "stationary bike",
  WHEEL_ROLLER = "wheel roller",
  SMITH_MACHINE = "smith machine",
  HAMMER = "hammer",
  SKIERG_MACHINE = "skierg machine",
  ROLLER = "roller",
  RESISTANCE_BAND = "resistance band",
  BOSU_BALL = "bosu ball",
  WEIGHTED = "weighted",
  OLYMPIC_BARBELL = "olympic barbell",
  KETTLEBELL = "kettlebell",
  UPPER_BODY_ERGOMETER = "upper body ergometer",
  SLED_MACHINE = "sled machine",
  EZ_BARBELL = "ez barbell",
  DUMBBELL = "dumbbell",
  ROPE = "rope",
  BARBELL = "barbell",
  BAND = "band",
  STABILITY_BALL = "stability ball",
  MEDICINE_BALL = "medicine ball",
  ASSISTED = "assisted",
  LEVERAGE_MACHINE = "leverage machine",
  CABLE = "cable",
  BODY_WEIGHT = "body weight",
}

export enum Activity {
  RUNNING = "running",
  CYCLING = "cycling",
  SWIMMING = "swimming",
  HIKING = "hiking",
  YOGA = "yoga",
  HIIT = "hiit",
  STRENGTH = "strength",
  MOBILITY = "mobility",
  OTHER = "other",
  PILATES = "pilates",
}

export enum Environment {
  HOME = "home",
  GYM = "gym",
  OUTDOOR = "outdoor",
}

export enum Muscle {
  SHINS = "shins",
  HANDS = "hands",
  STERNOCLEIDOMASTOID = "sternocleidomastoid",
  SOLEUS = "soleus",
  INNER_THIGHS = "inner thighs",
  LOWER_ABS = "lower abs",
  GRIP_MUSCLES = "grip muscles",
  ABDOMINALS = "abdominals",
  WRIST_EXTENSORS = "wrist extensors",
  WRIST_FLEXORS = "wrist flexors",
  LATISSIMUS_DORSI = "latissimus dorsi",
  UPPER_CHEST = "upper chest",
  ROTATOR_CUFF = "rotator cuff",
  WRISTS = "wrists",
  GROIN = "groin",
  BRACHIALIS = "brachialis",
  DELTOIDS = "deltoids",
  FEET = "feet",
  ANKLES = "ankles",
  TRAPEZIUS = "trapezius",
  REAR_DELTOIDS = "rear deltoids",
  CHEST = "chest",
  QUADRICEPS = "quadriceps",
  BACK = "back",
  CORE = "core",
  SHOULDERS = "shoulders",
  ANKLE_STABILIZERS = "ankle stabilizers",
  RHOMBOIDS = "rhomboids",
  OBLIQUES = "obliques",
  LOWER_BACK = "lower back",
  HIP_FLEXORS = "hip flexors",
  LEVATOR_SCAPULAE = "levator scapulae",
  ABDUCTORS = "abductors",
  SERRATUS_ANTERIOR = "serratus anterior",
  TRAPS = "traps",
  FOREARMS = "forearms",
  DELTS = "delts",
  BICEPS = "biceps",
  UPPER_BACK = "upper back",
  SPINE = "spine",
  CARDIOVASCULAR_SYSTEM = "cardiovascular system",
  TRICEPS = "triceps",
  ADDUCTORS = "adductors",
  HAMSTRINGS = "hamstrings",
  GLUTES = "glutes",
  PECTORALS = "pectorals",
  CALVES = "calves",
  LATS = "lats",
  QUADS = "quads",
  ABS = "abs",
}

export enum Gender {
  MALE = "male",
  FEMALE = "female",
}

export enum Level {
  BEGINNER = "beginner",
  INTERMEDIATE = "intermediate",
  ADVANCED = "advanced",
}
export enum Goal {
  CARDIO_EXERCISE_FOR_FAT_LOSS = "CARDIO_EXERCISE_FOR_FAT_LOSS",
  STRENGTH_TRAINING_FOR_MUSCLE_GAIN = "STRENGTH_TRAINING_FOR_MUSCLE_GAIN",
  HIGH_INTENSITY_INTERVAL_TRAINING_FOR_FAT_LOSS = "HIGH_INTENSITY_INTERVAL_TRAINING_FOR_FAT_LOSS",
  FUNCTIONAL_TRAINING_FOR_OVERALL_FITNESS = "FUNCTIONAL_TRAINING_FOR_OVERALL_FITNESS",
}

export const BODY_PARTS = Object.values(BodyPart);
export const EQUIPMENTS = Object.values(Equipment);
export const GENDERS = Object.values(Gender);
export const GOALS = Object.values(Goal);
export const LEVELS = Object.values(Level);
export const TARGET_INTENSITY = Object.values(TargetIntensity);
export const ENVIRONMENTS = Object.values(Environment);
export const ACTIVITIES = Object.values(Activity);
export const DIFFICULTY_LEVELS = Object.values(DifficultyLevel);
export const MUSCLES = Object.values(Muscle);
