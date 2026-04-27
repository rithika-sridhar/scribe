// ─── Shared Types ────────────────────────────────────────────────────────────

export type Role = 'admin' | 'annotator' | 'reviewer';

export type ProjectType = 'swe' | 'rlhf' | 'multilingual' | 'media';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'review' | 'approved' | 'rejected';

export type QueueType = 'L0' | 'L1';

export type MediaType = 'image' | 'video' | 'audio';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  assignedProjects: string[];
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  type: ProjectType;
  users: string[];
  workflows: WorkflowConfig;
  createdAt: string;
  createdBy: string;
}

export interface WorkflowConfig {
  requiresReview: boolean;
  rubricId?: string;
  customFields?: FieldDefinition[];
}

export interface FieldDefinition {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'url' | 'rating' | 'boolean';
  options?: string[];
  required: boolean;
  description?: string;
}

export interface Task {
  id: string;
  projectId: string;
  type: ProjectType;
  queue: QueueType;
  status: TaskStatus;
  data: TaskData;
  annotations: Annotation[];
  assignedTo?: string;
  createdAt: string;
}

export type TaskData =
  | SWETaskData
  | RLHFTaskData
  | MultilingualTaskData
  | MediaTaskData;

export interface SWETaskData {
  kind: 'swe';
  prTitle: string;
  prDescription: string;
  diff: string;
  repoUrl?: string;
  language: string;
}

export interface RLHFTaskData {
  kind: 'rlhf';
  prompt: string;
  responses: { id: string; model: string; content: string }[];
}

export interface MultilingualTaskData {
  kind: 'multilingual';
  sourceLanguage: string;
  targetLanguage: string;
  sourceText: string;
  targetText: string;
}

export interface MediaTaskData {
  kind: 'media';
  mediaType: MediaType;
  mediaUrl: string;
  transcript?: string;
}

export interface Annotation {
  id: string;
  taskId: string;
  userId: string;
  responses: Record<string, unknown>;
  rubricScores: Record<string, number>;
  notes: string;
  timeSpentSeconds: number;
  submittedAt: string;
}

export interface Review {
  id: string;
  taskId: string;
  annotationId: string;
  reviewerId: string;
  score: number;
  feedback: string;
  decision: 'approved' | 'rejected';
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  taskId?: string;
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
}

export interface RubricTemplate {
  id: string;
  name: string;
  projectType: ProjectType;
  fields: FieldDefinition[];
  createdBy: string;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  activeUsers: number;
  totalTimeTrackedSeconds: number;
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  userId: string;
  userName: string;
  action: string;
  target: string;
  timestamp: string;
}
