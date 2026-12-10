export type QuestDifficulty = "beginner" | "intermediate" | "pro" | "master";

export type QuestLocalizedText = string | Record<string, string>;

export type QuestPortRole = "in" | "out" | "lock";

export type QuestMarker =
  | {
    role: "in" | "out";
    name: string;
    bitWidth?: number;
  }
  | {
    role: "lock";
  };

export type QuestCombinationalVector = {
  label?: string;
  inputs: Record<string, number>;
  expected: Record<string, number>;
};

export type QuestSequentialStep = {
  label?: string;
  inputs: Record<string, number>;
  clock?: string;
  ticks?: number;
  expected?: Record<string, number>;
};

export type QuestConstraints = {
  allowedGates?: string[];
  forbiddenGates?: string[];
  maxGates?: number;
  parGates?: number;
};

export type QuestTestSuite =
  | {
    mode: "combinational";
    vectors: QuestCombinationalVector[];
    validator?: undefined;
    maxRows?: undefined;
  }
  | {
    mode: "combinational";
    validator: string;
    maxRows?: number;
    vectors?: undefined;
  }
  | {
    mode: "sequential";
    steps: QuestSequentialStep[];
  };

export type QuestDefinition = {
  id: string;
  difficulty: QuestDifficulty;
  title: QuestLocalizedText;
  summary: QuestLocalizedText;
  starterSrc: string;
  circuitId?: string;
  palette: string[];
  constraints?: QuestConstraints;
  hints: QuestLocalizedText[];
  tests: QuestTestSuite;
};

export type QuestOutputValue = number | "undefined" | "unconnected";

export type QuestCaseResult = {
  index: number;
  label: string;
  passed: boolean;
  inputs: Record<string, number>;
  expected: Record<string, number>;
  actual: Record<string, QuestOutputValue>;
};

export type QuestConstraintViolation =
  | {
    kind: "forbiddenGate";
    gateType: string;
    symbolId: string;
  }
  | {
    kind: "disallowedGate";
    gateType: string;
    symbolId: string;
  }
  | {
    kind: "maxGatesExceeded";
    gateCount: number;
    maxGates: number;
  };

export type QuestEvaluationResult = {
  questId: string;
  passed: boolean;
  totalCases: number;
  passedCases: number;
  cases: QuestCaseResult[];
  firstFailure: QuestCaseResult | null;
  gateCount: number;
  parGates?: number;
  parAchieved: boolean;
  constraintViolations: QuestConstraintViolation[];
  oscillation: boolean;
  error?: string;
};

export type QuestProgressEntry = {
  questId: string;
  solved: boolean;
  bestGateCount: number | null;
  parAchieved: boolean;
  updatedAt: string;
};

export type QuestProgressMap = Record<string, QuestProgressEntry>;

export type QuestAssetResolver = {
  readText: (relativePath: string) => Promise<string>;
};
