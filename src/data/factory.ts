import type {
  ActivityKind,
  CurriculumStage,
  KnowledgeCheck,
  LanguageCode,
  Lesson,
  Module,
  Subject,
  VocabularyItem,
} from '../types';

export interface TopicSeed {
  id: string;
  title: string;
  summary: string;
  points: string[];
  terms?: Array<[string, string, string?]>;
  example?: string;
  story?: string;
  activity?: ActivityKind;
  minutes?: number;
  check?: {
    prompt: string;
    correct: string;
    distractors: [string, string];
    explanation: string;
  };
  tags?: string[];
}

export interface ModuleSeed {
  id: string;
  title: string;
  description: string;
  topics: TopicSeed[];
}

interface SubjectSeed {
  id: string;
  name: string;
  shortName: string;
  englishName: string;
  stage: CurriculumStage;
  language: LanguageCode;
  answerLanguage: string;
  accent: string;
  description: string;
  officialScope: string[];
  sourceIds: string[];
  modules: ModuleSeed[];
}

export const defaultPrompt: Record<LanguageCode, string> = {
  zh: '哪一项最符合本课重点？',
  ms: 'Pernyataan manakah paling tepat tentang pelajaran ini?',
  en: 'Which statement best matches this lesson?',
  'zh-en': '哪一项正确说明本课概念？ Which statement is correct?',
};

const defaultDistractors: Record<LanguageCode, [string, string]> = {
  zh: ['只要背下术语，不需要理解关系。', '所有题目都能用同一个步骤直接作答。'],
  ms: ['Cukup menghafal istilah tanpa memahami hubungan.', 'Semua soalan boleh dijawab dengan satu langkah yang sama.'],
  en: ['Memorising the term is enough; relationships do not matter.', 'Every question can be solved with exactly the same single step.'],
  'zh-en': ['只需背术语；relationships are not important.', '每一道题都只需要 the same single step.'],
};

function makeCheck(seed: TopicSeed, language: LanguageCode): KnowledgeCheck {
  const correct = seed.check?.correct ?? seed.points[0] ?? seed.summary;
  const distractors = seed.check?.distractors ?? defaultDistractors[language];
  return {
    id: `${seed.id}-check-1`,
    prompt: seed.check?.prompt ?? defaultPrompt[language],
    choices: [
      { id: 'a', text: correct },
      { id: 'b', text: distractors[0] },
      { id: 'c', text: distractors[1] },
    ],
    answerId: 'a',
    explanation: seed.check?.explanation ?? seed.summary,
    points: 10,
  };
}

function makeVocabulary(terms: TopicSeed['terms']): VocabularyItem[] {
  return (terms ?? []).map(([term, meaning, translation]) => ({ term, meaning, translation }));
}

function makeLesson(
  seed: TopicSeed,
  language: LanguageCode,
  sourceIds: string[],
  moduleTitle: string,
): Lesson {
  return {
    id: seed.id,
    title: seed.title,
    subtitle: moduleTitle,
    language,
    minutes: seed.minutes ?? 14,
    activity: seed.activity ?? 'puzzle',
    summary: seed.summary,
    story: seed.story,
    objectives: [seed.points[0] ?? seed.summary, seed.points[1] ?? '能把概念应用在新的题目中。'],
    keyPoints: seed.points,
    vocabulary: makeVocabulary(seed.terms),
    workedExample: seed.example,
    checks: [makeCheck(seed, language)],
    sourceIds,
    tags: seed.tags ?? [],
  };
}

export function makeSubject(seed: SubjectSeed): Subject {
  const modules: Module[] = seed.modules.map((module) => ({
    id: module.id,
    title: module.title,
    description: module.description,
    lessons: module.topics.map((topic) => makeLesson(topic, seed.language, seed.sourceIds, module.title)),
  }));

  return {
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    englishName: seed.englishName,
    stage: seed.stage,
    language: seed.language,
    answerLanguage: seed.answerLanguage,
    accent: seed.accent,
    description: seed.description,
    officialScope: seed.officialScope,
    modules,
  };
}

