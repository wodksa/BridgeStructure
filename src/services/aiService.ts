import {
  askTutor as askModernTutor,
  formatTutorAnswer,
  type TutorContext,
  type TutorLevel,
} from "./aiTutorService";

export type { TutorLevel };

export type TutorRequest = {
  question: string;
  level: TutorLevel;
  context?: string;
};

export type TutorResponse = {
  answer: string;
  relatedKnowledge: string[];
  suggestedActions: string[];
};

export async function askTutor(request: TutorRequest): Promise<TutorResponse> {
  const context: TutorContext = {
    topic: request.context,
    level: request.level,
  };
  const response = await askModernTutor(request.question, context);

  return {
    answer: formatTutorAnswer(response),
    relatedKnowledge: response.knowledgeTags,
    suggestedActions: response.suggestedActions,
  };
}
