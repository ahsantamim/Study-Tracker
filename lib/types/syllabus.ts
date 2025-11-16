// Updated hierarchical syllabus data types

export interface DescriptionPoint {
  id: string;
  text: string;
  completed: boolean;
  notes?: string;
  completedAt?: number;
  createdAt: number;
}

export interface ProblemItem {
  id: string;
  title: string;
  url?: string;
  status: "not_started" | "solved" | "review_needed";
  notes: string; // Required for problems
  completed: boolean;
  completedAt?: number;
  createdAt: number;
}

export type ModuleItem =
  | { type: "description"; data: DescriptionPoint }
  | { type: "problem"; data: ProblemItem };

export interface Module {
  id: string;
  branchId: string;
  title: string;
  description?: string;
  startDate: number; // Timestamp (required)
  endDate?: number; // Timestamp (optional)
  progress: number; // Auto-calculated percentage
  createdAt: number;
  updatedAt: number;
}

export interface Branch {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

export interface StudyLog {
  id: string;
  userId: string;
  branchId: string;
  moduleId: string;
  itemId?: string; // Optional - can log at module level
  itemType?: "description" | "problem"; // Type of item if itemId is provided
  timestamp: number;
  notes: string;
  timeSpent: number; // Minutes
  learningSummary?: string;
  nextSteps?: string;
  createdAt: number;
}

// Helper types
export interface ModuleWithItems extends Module {
  descriptionPoints: DescriptionPoint[];
  problemItems: ProblemItem[];
}

export interface BranchWithModules extends Branch {
  modules: Module[];
}

// Progress calculation helpers
export interface ProgressStats {
  totalItems: number;
  completedItems: number;
  percentage: number;
}
