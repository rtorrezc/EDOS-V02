export type Stage =
  | "Idea"
  | "Validación"
  | "Construcción"
  | "Lanzamiento"
  | "Crecimiento"
  | "Escalamiento";

export type Project = {
  id: string;
  user_id: string;
  name: string;
  idea: string;
  stage: Stage;
  goal_90: string;
  blocker: string | null;
  problem: string | null;
  customer: string | null;
  value_proposition: string | null;
  next_step: string | null;
  progress: number;
  created_at: string;
  updated_at: string;
};

export type GPSAnalysis = {
  understanding: string;
  real_goal: string;
  primary_problem: string;
  first_customer: string;
  opportunity: string;
  main_risk: string;
  recommended_stage: Stage;
  priority: string;
  next_step: string;
  completion_criteria: string;
  encouragement: string;
};
