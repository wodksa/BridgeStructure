export type LessonSection = {
  heading: string;
  content: string;
  mediaType?: "text" | "image" | "3d" | "experiment" | "quiz" | "ai" | "repair";
};

export type LessonStatus = "not-started" | "in-progress" | "completed";

export type Lesson = {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  objectives: string[];
  keyPoints: string[];
  difficulty: string[];
  route: string;
  status: LessonStatus;
  relatedBridgeId: string;
  sections: LessonSection[];
};

export type LearningPathItem = {
  title: string;
  description: string;
  route: string;
};

export type FeatureItem = {
  title: string;
  description: string;
  detail: string;
};

export type AncientBridge = {
  id: string;
  name: string;
  dynasty: string;
  location: string;
  type: string;
  buildYear: string;
  shortIntro: string;
  history: string;
  structureFeatures: string[];
  culturalValue: string;
  teachingFocus: string[];
  tags: string[];
  image: string;
};

export type QuizType = "single" | "multiple" | "judge";
export type QuizDifficulty = "基础" | "进阶" | "挑战";

export type QuizQuestion = {
  id: string;
  type: QuizType;
  stem: string;
  options?: string[];
  answer: string | string[] | boolean;
  analysis: string;
  knowledgePoint: string;
  difficulty: QuizDifficulty;
  reviewLessonTitle: string;
  reviewRoute: string;
  score: number;
};

export type QuizAnswerValue = string | string[] | boolean;

export type QuizWrongQuestion = {
  id: string;
  stem: string;
  userAnswer: QuizAnswerValue | null;
  correctAnswer: QuizAnswerValue;
  knowledgePoint: string;
  reviewLessonTitle: string;
  reviewRoute: string;
};

export type KnowledgeMastery = {
  knowledgePoint: string;
  total: number;
  correct: number;
  percent: number;
};

export type QuizAttemptRecord = {
  completedAt: string;
  mode: "local" | "ai";
  topic: string | null;
  score: number;
  totalScore: number;
  correctCount: number;
  correctRate: number;
  wrongQuestions: QuizWrongQuestion[];
  learningTimeSeconds: number;
  mastery: KnowledgeMastery[];
};

export type ExperimentKey = "structureLab" | "forceLab" | "repairLab";

export type LessonProgressRecord = {
  lessonId: string;
  status: LessonStatus;
  progress: number;
  startedAt: string | null;
  completedAt: string | null;
  lastActiveAt: string | null;
};

export type StructureLabRecord = {
  visited: boolean;
  clickedParts: string[];
  exploded: boolean;
  restored: boolean;
  completed: boolean;
  updatedAt: string | null;
};

export type ForceLabRecord = {
  visited: boolean;
  changedLoad: boolean;
  changedBridgeType: boolean;
  startedSimulation: boolean;
  answeredQuestions: boolean;
  completed: boolean;
  updatedAt: string | null;
};

export type RepairLabRecord = {
  visited: boolean;
  selectedDamageTypes: string[];
  generatedAdvice: boolean;
  completed: boolean;
  updatedAt: string | null;
};

export type QuizRecord = {
  hasStarted: boolean;
  mode: "local" | "ai" | null;
  topic: string | null;
  score: number | null;
  total: number | null;
  correctCount: number | null;
  wrongQuestionIds: string[];
  weakKnowledgePoints: string[];
  completedAt: string | null;
};

export type AiTutorUsageState = {
  questionCount: number;
  recentQuestions: string[];
  lastAskedAt: string | null;
};

export type LearningState = {
  lessonProgress: Record<string, LessonProgressRecord>;
  structureLab: StructureLabRecord;
  forceLab: ForceLabRecord;
  repairLab: RepairLabRecord;
  quiz: QuizRecord;
  aiTutor: AiTutorUsageState;
  lastActiveAt: string | null;
};

export type AiLearningReportText = {
  strengths: string;
  weaknesses: string;
  nextSteps: string[];
  encouragement: string;
  summary: string;
  recommendedCourses: string[];
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};

export type AiTeachingAdvice = {
  reteachPoints: string[];
  focusStudents: string[];
  classroomActivities: string[];
  afterClassTasks: string[];
  reviewPath: string[];
  reflection: string;
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};

export type AiKnowledgeTopic = {
  id: string;
  title: string;
  keywords: string[];
  summary: string;
  detail: string;
  teachingTips: string[];
  relatedLessonIds: string[];
};

export type TutorLevel = "primary" | "middle" | "college" | "expert";

export type TutorContextSource = "course" | "structure" | "force" | "repair" | "ai-page";

export type TutorContext = {
  source?: TutorContextSource;
  lessonId?: string;
  topic?: string;
  level?: TutorLevel;
  progress?: number;
};

export type TutorTopic = {
  id: string;
  title: string;
  keywords: string[];
  knowledgeTags: string[];
  answerByLevel: Record<TutorLevel, string>;
  analogyByLevel: Record<TutorLevel, string>;
  thinkingQuestion: string;
  recommendedAction?: string;
  recommendedRoute?: string;
};

export type TutorAnswer = {
  topicId: string;
  topicTitle: string;
  answer: string;
  analogy: string;
  thinkingQuestion: string;
  knowledgeTags: string[];
  recommendedAction?: string;
  recommendedRoute?: string;
  suggestedActions: string[];
  safetyNote: string;
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};

export type GeneratedQuiz = {
  topic: string;
  question: string;
  type: "single" | "multiple" | "judge";
  options: string[];
  answer: string;
  analysis: string;
  knowledgeTags: string[];
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};

export type LearningProgressInput = {
  progressPercent?: number;
  weakKnowledgePoints?: string[];
  lastScore?: number;
};

export type LearningSuggestion = {
  summary: string;
  actions: string[];
  knowledgeTags: string[];
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};

export type RepairAdvice = {
  damageType: string;
  advice: string;
  steps: string[];
  protectionPrinciples: string[];
  caution: string;
  aiMeta?: import("../services/ai/types").AiRuntimeMeta;
};
