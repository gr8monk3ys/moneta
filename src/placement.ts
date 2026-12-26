import { listCurriculum } from './data.js';
import { ApiError } from './errors.js';
import type { FinanceLevel, LessonItem } from './types.js';

const QUESTIONS_PER_LEVEL = 2;

export interface PlacementQuestion {
  itemId: string;
  prompt: string;
  choices: string[];
}

// The first multiple-choice question of the first lessons at each level, easiest
// first, so the check always follows the curriculum the app ships.
function placementItems(): LessonItem[] {
  const taken = new Map<FinanceLevel, number>();
  const items: LessonItem[] = [];

  for (const lesson of listCurriculum(true)) {
    const count = taken.get(lesson.level) ?? 0;
    const item = lesson.items.find((entry) => entry.format === 'mcq');
    if (count < QUESTIONS_PER_LEVEL && item) {
      taken.set(lesson.level, count + 1);
      items.push(item);
    }
  }

  return items;
}

/** Placement questions as learners see them: no answers, no level hints. */
export function listPlacementQuestions(): PlacementQuestion[] {
  return placementItems().map((item) => ({
    itemId: item.itemId,
    prompt: item.prompt,
    choices: item.choices ?? []
  }));
}

/** Grades the check. An unanswered question counts as wrong; a repeated one counts once. */
export function gradePlacement(answers: Array<{ itemId: string; answer: string }>): { correctAnswers: number; totalQuestions: number } {
  const byItemId = new Map(placementItems().map((item) => [item.itemId, item] as const));
  const lastAnswer = new Map(answers.map((entry) => [entry.itemId, entry.answer] as const));

  let correctAnswers = 0;
  for (const [itemId, answer] of lastAnswer) {
    const item = byItemId.get(itemId);
    if (!item) {
      throw new ApiError(400, 'Placement answers contained an unknown itemId');
    }
    if (answer === item.correctAnswer) {
      correctAnswers += 1;
    }
  }

  return { correctAnswers, totalQuestions: byItemId.size };
}
