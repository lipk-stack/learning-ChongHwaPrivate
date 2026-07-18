import { lessonRefs } from '../data/curriculum';
import type { ChatCitation, LanguageCode, LessonRef } from '../types';

export interface TutorAnswer {
  text: string;
  language: LanguageCode;
  citations: ChatCitation[];
  confidence: 'high' | 'medium' | 'low';
  matches: LessonRef[];
}

const synonymGroups = [
  ['移项', '变号', '方程', 'equation', '等式', 'balance'],
  ['细胞', 'cell', 'nucleus', '细胞核', 'organelle'],
  ['作文', '写作', 'karangan', 'composition', 'writing'],
  ['阅读', '理解', 'pemahaman', 'comprehension', 'reading'],
  ['历史', 'sejarah', '文明', 'tamadun', 'civilisation'],
  ['地理', 'geografi', '地图', 'map', 'peta'],
  ['声音', 'sound', '音高', 'pitch', 'music', '音乐'],
  ['scratch', '程序', 'programming', '变量', 'variable', '循环', 'loop'],
];

const stopWords = new Set([
  'a', 'an', 'and', 'are', 'can', 'do', 'does', 'explain', 'for', 'from', 'how', 'i', 'in', 'is', 'it',
  'of', 'on', 'or', 'please', 'the', 'this', 'to', 'what', 'when', 'where', 'which', 'who', 'why', 'with',
  'apa', 'adakah', 'bagaimana', 'dan', 'dari', 'di', 'ialah', 'itu', 'ini', 'ke', 'mengapa', 'saya', 'yang',
]);

function normalise(value: string): string {
  return value.toLowerCase().replace(/[，。！？、,.!?;:()（）“”'"\-–—]/g, ' ');
}

function tokens(value: string): Set<string> {
  const clean = normalise(value);
  const result = new Set<string>();
  for (const word of clean.split(/\s+/).filter(Boolean)) {
    if (stopWords.has(word)) continue;
    result.add(word);
    if (/^[a-z]+s$/.test(word) && word.length > 4) result.add(word.slice(0, -1));
  }
  const han = [...clean].filter((character) => /\p{Script=Han}/u.test(character));
  han.forEach((character) => result.add(character));
  for (let index = 0; index < han.length - 1; index += 1) result.add(`${han[index]}${han[index + 1]}`);
  synonymGroups.forEach((group) => {
    if (group.some((term) => clean.includes(term))) group.forEach((term) => result.add(term));
  });
  return result;
}

function searchableText(entry: LessonRef): string {
  const { subject, module, lesson } = entry;
  return [
    subject.name,
    subject.englishName,
    ...subject.officialScope,
    module.title,
    lesson.title,
    lesson.summary,
    ...lesson.objectives,
    ...lesson.keyPoints,
    ...lesson.vocabulary.flatMap((item) => [item.term, item.meaning, item.translation ?? '']),
    lesson.workedExample ?? '',
    ...lesson.tags,
  ].join(' ');
}

const searchIndex = lessonRefs.map((entry) => ({ entry, tokens: tokens(searchableText(entry)) }));

function score(queryTokens: Set<string>, candidateTokens: Set<string>, subjectId?: string, entry?: LessonRef): number {
  let total = 0;
  queryTokens.forEach((token) => {
    if (candidateTokens.has(token)) total += token.length > 1 ? 3 : 1;
  });
  // A selected subject can rank a genuine match, but must never turn an
  // unrelated question into a syllabus-grounded answer.
  if (total > 0 && subjectId && entry?.subject.id === subjectId) total += 6;
  return total;
}

function responseLanguage(query: string, entry?: LessonRef): LanguageCode {
  if (/\b(apa|mengapa|bagaimana|bagaimanakah|ialah|adakah|jelaskan|huraikan|apakah|siapa|bila|mana|mengenal|pasti)\b/i.test(query)) return 'ms';
  if (/\b(what|why|how|who|where|when|explain|does|is|are|can|tell|show)\b/i.test(query)) return 'en';
  if (!/\p{Script=Han}/u.test(query) && /[a-z]{2,}/i.test(query)) return 'en';
  return entry?.lesson.language ?? 'zh';
}

function citationsFor(matches: LessonRef[]): ChatCitation[] {
  return matches.slice(0, 2).map(({ subject, module, lesson }) => ({
    subjectId: subject.id,
    lessonId: lesson.id,
    label: `${subject.name} › ${module.title} › ${lesson.title}`,
  }));
}

function compose(entry: LessonRef, language: LanguageCode): string {
  const { lesson } = entry;
  const points = lesson.keyPoints.slice(0, 3);
  const example = lesson.workedExample;
  if (language === 'ms') {
    return [
      `Mari kaitkan soalan ini dengan pelajaran “${lesson.title}”.`,
      lesson.summary,
      `Langkah penting:\n${points.map((point, index) => `${index + 1}. ${point}`).join('\n')}`,
      example ? `Contoh: ${example}` : '',
      'Cuba terangkan semula satu langkah dengan ayat sendiri. Jika ada bahagian tertentu yang mengelirukan, tanya bahagian itu sahaja.',
    ].filter(Boolean).join('\n\n');
  }
  if (language === 'en') {
    return [
      `Let’s connect your question to “${lesson.title}”.`,
      lesson.summary,
      `Key reasoning:\n${points.map((point, index) => `${index + 1}. ${point}`).join('\n')}`,
      example ? `Example: ${example}` : '',
      'Now explain one step back in your own words. Ask about the exact step that still feels unclear.',
    ].filter(Boolean).join('\n\n');
  }
  return [
    `我们从《${lesson.title}》里的核心关系开始。`,
    lesson.summary,
    `关键步骤：\n${points.map((point, index) => `${index + 1}. ${point}`).join('\n')}`,
    example ? `例子：${example}` : '',
    '现在请你用自己的话说回其中一步；哪一步还不清楚，就继续追问那一步。',
  ].filter(Boolean).join('\n\n');
}

export function answerQuestion(query: string, subjectId?: string): TutorAnswer {
  const queryTokens = tokens(query);
  const ranked = searchIndex
    .map((candidate) => ({
      ...candidate,
      score: score(queryTokens, candidate.tokens, subjectId, candidate.entry),
    }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const matches = ranked.filter((candidate) => candidate.score > 0).slice(0, 3).map((candidate) => candidate.entry);
  const language = responseLanguage(query, top?.entry);
  if (!top || top.score < 5 || matches.length === 0) {
    const text = language === 'ms'
      ? 'Saya belum menemui bukti yang cukup dalam sukatan yang disahkan untuk menjawab dengan yakin. Nyatakan mata pelajaran atau topik, contohnya “Matematik pecahan” atau “Sejarah Zaman Prasejarah”.'
      : language === 'en'
        ? 'I could not find enough evidence in the verified syllabus library to answer confidently. Name the subject or topic, for example “English summary writing” or “Science cells”.'
        : '我在已核对的课程资料中还找不到足够证据来可靠作答。请加上科目或课题，例如“数学分数”或“科学细胞”。';
    return { text, language, citations: [], confidence: 'low', matches: [] };
  }
  return {
    text: compose(top.entry, language),
    language,
    citations: citationsFor(matches),
    confidence: top.score >= 10 ? 'high' : 'medium',
    matches,
  };
}
