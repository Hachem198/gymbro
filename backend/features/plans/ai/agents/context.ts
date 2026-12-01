export type PlanUserContext = {
  profile: {
    gender: string;
    heightCm: number;
    weightKg: number;
    yearOfBirth: number;
    age: number;
  };
  goal: string;
  level: string;
  environments: string[];
  bodyParts: string[];
  equipment: string[];
  notes?: string;
};
