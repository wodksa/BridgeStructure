import { useCallback, useEffect, useMemo, useState } from "react";
import { lessons } from "../data/lessons";
import { removeStorageValue, readStorageJson, writeStorageJson } from "../utils/storage";
import type {
  AiTutorUsageState,
  ForceLabRecord,
  LearningState,
  LessonProgressRecord,
  LessonStatus,
  QuizAttemptRecord,
  QuizRecord,
  RepairLabRecord,
  StructureLabRecord,
} from "../types";

const learningStateKey = "bridge-course-learning-state";
const stateChangedEvent = "bridge-course-learning-state-changed";

const legacyKeys = [
  "qiaogou_zhike_learning_state",
  "qiaogou_zhike_quiz_latest",
  "qiaogou_zhike_quiz_attempts",
  "qiaogou_zhike_quiz_score",
  "qiaogou_zhike_wrong_questions",
  "qiaogou_zhike_knowledge_mastery",
  "qiaogou_zhike_completed_lessons",
  "qiaogou_zhike_learning_time_seconds",
];

function nowIso() {
  return new Date().toISOString();
}

function createLessonRecord(lessonId: string): LessonProgressRecord {
  return {
    lessonId,
    status: "not-started",
    progress: 0,
    startedAt: null,
    completedAt: null,
    lastActiveAt: null,
  };
}

function createStructureLabRecord(): StructureLabRecord {
  return {
    visited: false,
    clickedParts: [],
    exploded: false,
    restored: false,
    completed: false,
    updatedAt: null,
  };
}

function createForceLabRecord(): ForceLabRecord {
  return {
    visited: false,
    changedLoad: false,
    changedBridgeType: false,
    startedSimulation: false,
    answeredQuestions: false,
    completed: false,
    updatedAt: null,
  };
}

function createRepairLabRecord(): RepairLabRecord {
  return {
    visited: false,
    selectedDamageTypes: [],
    generatedAdvice: false,
    completed: false,
    updatedAt: null,
  };
}

function createQuizRecord(): QuizRecord {
  return {
    hasStarted: false,
    mode: null,
    topic: null,
    score: null,
    total: null,
    correctCount: null,
    wrongQuestionIds: [],
    weakKnowledgePoints: [],
    completedAt: null,
  };
}

function createAiTutorRecord(): AiTutorUsageState {
  return {
    questionCount: 0,
    recentQuestions: [],
    lastAskedAt: null,
  };
}

export function createEmptyLearningState(): LearningState {
  return {
    lessonProgress: Object.fromEntries(lessons.map((lesson) => [lesson.id, createLessonRecord(lesson.id)])),
    structureLab: createStructureLabRecord(),
    forceLab: createForceLabRecord(),
    repairLab: createRepairLabRecord(),
    quiz: createQuizRecord(),
    aiTutor: createAiTutorRecord(),
    lastActiveAt: null,
  };
}

function clampProgress(value: unknown) {
  const progress = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return Math.min(100, Math.max(0, Math.round(progress)));
}

function normalizeLessonStatus(value: unknown, progress: number): LessonStatus {
  if (value === "completed" || progress >= 100) {
    return "completed";
  }

  if (value === "in-progress" || progress > 0) {
    return "in-progress";
  }

  return "not-started";
}

function normalizeLessonRecord(lessonId: string, value: Partial<LessonProgressRecord> | undefined): LessonProgressRecord {
  const progress = clampProgress(value?.progress);
  const status = normalizeLessonStatus(value?.status, progress);

  return {
    lessonId,
    status,
    progress,
    startedAt: value?.startedAt ?? null,
    completedAt: status === "completed" ? value?.completedAt ?? null : null,
    lastActiveAt: value?.lastActiveAt ?? null,
  };
}

function normalizeLearningState(value: Partial<LearningState> | null): LearningState {
  const empty = createEmptyLearningState();

  if (!value || typeof value !== "object") {
    return empty;
  }

  return {
    lessonProgress: Object.fromEntries(
      lessons.map((lesson) => [lesson.id, normalizeLessonRecord(lesson.id, value.lessonProgress?.[lesson.id])]),
    ),
    structureLab: {
      ...empty.structureLab,
      ...(value.structureLab ?? {}),
      clickedParts: Array.isArray(value.structureLab?.clickedParts) ? value.structureLab.clickedParts.map(String) : [],
      updatedAt: value.structureLab?.updatedAt ?? null,
    },
    forceLab: {
      ...empty.forceLab,
      ...(value.forceLab ?? {}),
      updatedAt: value.forceLab?.updatedAt ?? null,
    },
    repairLab: {
      ...empty.repairLab,
      ...(value.repairLab ?? {}),
      selectedDamageTypes: Array.isArray(value.repairLab?.selectedDamageTypes)
        ? value.repairLab.selectedDamageTypes.map(String)
        : [],
      updatedAt: value.repairLab?.updatedAt ?? null,
    },
    quiz: {
      ...empty.quiz,
      ...(value.quiz ?? {}),
      wrongQuestionIds: Array.isArray(value.quiz?.wrongQuestionIds) ? value.quiz.wrongQuestionIds.map(String) : [],
      weakKnowledgePoints: Array.isArray(value.quiz?.weakKnowledgePoints)
        ? value.quiz.weakKnowledgePoints.map(String)
        : [],
      completedAt: value.quiz?.completedAt ?? null,
    },
    aiTutor: {
      ...empty.aiTutor,
      ...(value.aiTutor ?? {}),
      recentQuestions: Array.isArray(value.aiTutor?.recentQuestions) ? value.aiTutor.recentQuestions.map(String).slice(0, 5) : [],
      lastAskedAt: value.aiTutor?.lastAskedAt ?? null,
    },
    lastActiveAt: value.lastActiveAt ?? null,
  };
}

function touchLesson(
  state: LearningState,
  lessonId: string,
  progress: number,
  completed = false,
): LearningState {
  const current = state.lessonProgress[lessonId] ?? createLessonRecord(lessonId);
  const time = nowIso();
  const nextProgress = completed ? 100 : Math.max(current.progress, progress);
  const status = nextProgress >= 100 ? "completed" : nextProgress > 0 ? "in-progress" : "not-started";

  return {
    ...state,
    lessonProgress: {
      ...state.lessonProgress,
      [lessonId]: {
        ...current,
        progress: nextProgress,
        status,
        startedAt: current.startedAt ?? (nextProgress > 0 ? time : null),
        completedAt: status === "completed" ? current.completedAt ?? time : null,
        lastActiveAt: time,
      },
    },
    lastActiveAt: time,
  };
}

export function getLearningState() {
  return normalizeLearningState(readStorageJson<Partial<LearningState>>(learningStateKey));
}

export function saveLearningState(state: LearningState) {
  writeStorageJson(learningStateKey, normalizeLearningState(state));
}

export function updateLearningState(updater: (state: LearningState) => LearningState) {
  const nextState = normalizeLearningState(updater(getLearningState()));
  saveLearningState(nextState);
  window.dispatchEvent(new Event(stateChangedEvent));
  return nextState;
}

export function resetLearningState() {
  removeStorageValue(learningStateKey);
  legacyKeys.forEach(removeStorageValue);
  window.dispatchEvent(new Event(stateChangedEvent));
}

export function getLessonProgressRecord(state: LearningState, lessonId: string) {
  return state.lessonProgress[lessonId] ?? createLessonRecord(lessonId);
}

export function getLessonStatusLabel(status: LessonStatus) {
  if (status === "completed") {
    return "已完成";
  }

  if (status === "in-progress") {
    return "学习中";
  }

  return "未开始";
}

export function formatRecordTime(value: string | null) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function recordLessonVisit(lessonId: string) {
  return updateLearningState((state) => touchLesson(state, lessonId, 20));
}

export function completeLesson(lessonId: string) {
  return updateLearningState((state) => touchLesson(state, lessonId, 100, true));
}

export function setLessonStatus(lessonId: string, status: LessonStatus) {
  const progress = status === "completed" ? 100 : status === "in-progress" ? 20 : 0;
  return updateLearningState((state) => touchLesson(state, lessonId, progress, status === "completed"));
}

export function recordStructureLabVisited() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        structureLab: {
          ...state.structureLab,
          visited: true,
          updatedAt: time,
        },
      },
      "structure",
      20,
    );
  });
}

export function recordStructurePartClick(partId: string) {
  return updateLearningState((state) => {
    const time = nowIso();
    const clickedParts = Array.from(new Set([...state.structureLab.clickedParts, partId]));
    const nextState = {
      ...state,
      structureLab: {
        ...state.structureLab,
        visited: true,
        clickedParts,
        updatedAt: time,
      },
    };

    return touchLesson(nextState, "structure", clickedParts.length >= 3 ? 60 : 20);
  });
}

export function recordStructureExplode(action: "exploded" | "restored") {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        structureLab: {
          ...state.structureLab,
          visited: true,
          exploded: state.structureLab.exploded || action === "exploded",
          restored: state.structureLab.restored || action === "restored",
          updatedAt: time,
        },
      },
      "structure",
      80,
    );
  });
}

export function completeStructureLab() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        structureLab: {
          ...state.structureLab,
          visited: true,
          completed: true,
          updatedAt: time,
        },
      },
      "structure",
      100,
      true,
    );
  });
}

export function recordForceLabVisited() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        forceLab: {
          ...state.forceLab,
          visited: true,
          updatedAt: time,
        },
      },
      "force",
      20,
    );
  });
}

export function recordForceLoadChanged() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        forceLab: {
          ...state.forceLab,
          visited: true,
          changedLoad: true,
          updatedAt: time,
        },
      },
      "force",
      40,
    );
  });
}

export function recordForceBridgeTypeChanged() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        forceLab: {
          ...state.forceLab,
          visited: true,
          changedBridgeType: true,
          updatedAt: time,
        },
      },
      "force",
      60,
    );
  });
}

export function recordForceSimulationStarted() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        forceLab: {
          ...state.forceLab,
          visited: true,
          startedSimulation: true,
          updatedAt: time,
        },
      },
      "force",
      80,
    );
  });
}

export function recordForceQuestionsAnswered() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        forceLab: {
          ...state.forceLab,
          visited: true,
          answeredQuestions: true,
          completed: true,
          updatedAt: time,
        },
      },
      "force",
      100,
      true,
    );
  });
}

export function recordRepairLabVisited() {
  return updateLearningState((state) => ({
    ...state,
    repairLab: {
      ...state.repairLab,
      visited: true,
      updatedAt: nowIso(),
    },
    lastActiveAt: nowIso(),
  }));
}

export function recordRepairDamageSelected(damageType: string) {
  return updateLearningState((state) => {
    const time = nowIso();
    return {
      ...state,
      repairLab: {
        ...state.repairLab,
        visited: true,
        selectedDamageTypes: Array.from(new Set([...state.repairLab.selectedDamageTypes, damageType])),
        updatedAt: time,
      },
      lastActiveAt: time,
    };
  });
}

export function recordRepairAdviceGenerated() {
  return updateLearningState((state) => {
    const time = nowIso();
    return {
      ...state,
      repairLab: {
        ...state.repairLab,
        visited: true,
        generatedAdvice: true,
        updatedAt: time,
      },
      lastActiveAt: time,
    };
  });
}

export function completeRepairLab() {
  return updateLearningState((state) => {
    const time = nowIso();
    return touchLesson(
      {
        ...state,
        repairLab: {
          ...state.repairLab,
          visited: true,
          completed: true,
          updatedAt: time,
        },
      },
      "repair",
      100,
      true,
    );
  });
}

export function recordQuizPageVisited() {
  return updateLearningState((state) => touchLesson(state, "report", 20));
}

export function recordQuizStarted(mode: "local" | "ai", topic: string | null) {
  return updateLearningState((state) =>
    touchLesson(
      {
        ...state,
        quiz: {
          ...state.quiz,
          hasStarted: true,
          mode,
          topic,
        },
      },
      "report",
      40,
    ),
  );
}

export function recordQuizCompleted(record: QuizAttemptRecord) {
  return updateLearningState((state) =>
    touchLesson(
      {
        ...state,
        quiz: {
          hasStarted: true,
          mode: record.mode,
          topic: record.topic,
          score: record.score,
          total: record.totalScore,
          correctCount: record.correctCount,
          wrongQuestionIds: record.wrongQuestions.map((item) => item.id),
          weakKnowledgePoints: Array.from(new Set(record.wrongQuestions.map((item) => item.knowledgePoint))),
          completedAt: record.completedAt,
        },
      },
      "report",
      80,
    ),
  );
}

export function recordQuizResultViewed() {
  return updateLearningState((state) => touchLesson(state, "report", 100, true));
}

export function saveQuizAttemptToLearningState(record: QuizAttemptRecord) {
  return recordQuizCompleted(record);
}

export function recordAiTutorQuestion(question: string) {
  const trimmed = question.trim();
  if (!trimmed) {
    return getLearningState();
  }

  return updateLearningState((state) => {
    const time = nowIso();
    return {
      ...state,
      aiTutor: {
        questionCount: state.aiTutor.questionCount + 1,
        recentQuestions: [trimmed, ...state.aiTutor.recentQuestions.filter((item) => item !== trimmed)].slice(0, 5),
        lastAskedAt: time,
      },
      lastActiveAt: time,
    };
  });
}

export function markExperimentCompleted(experimentKey: "structureLab" | "forceLab" | "repairLab") {
  if (experimentKey === "structureLab") {
    return completeStructureLab();
  }

  if (experimentKey === "forceLab") {
    return recordForceQuestionsAnswered();
  }

  return completeRepairLab();
}

export function getOverallProgress(state: LearningState) {
  const records = lessons.map((lesson) => getLessonProgressRecord(state, lesson.id).progress);
  if (!records.length) {
    return 0;
  }

  return Math.round(records.reduce((sum, value) => sum + value, 0) / records.length);
}

export function useLearningState() {
  const [state, setState] = useState(getLearningState);

  useEffect(() => {
    const refresh = () => setState(getLearningState());
    window.addEventListener("storage", refresh);
    window.addEventListener(stateChangedEvent, refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(stateChangedEvent, refresh);
    };
  }, []);

  const update = useCallback((updater: (state: LearningState) => LearningState) => {
    const nextState = updateLearningState(updater);
    setState(nextState);
    return nextState;
  }, []);

  return useMemo(
    () => ({
      state,
      update,
      overallProgress: getOverallProgress(state),
    }),
    [state, update],
  );
}
