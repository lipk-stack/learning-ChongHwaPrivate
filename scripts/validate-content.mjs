#!/usr/bin/env node
// Validates every content data file before it can reach the live app.
// Usage: node scripts/validate-content.mjs   (exit code 1 on any error)
// See docs/CONTENT_TOPUP.md for the file formats.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = join(root, 'src', 'content');
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    err(path.replace(root + '/', ''), `invalid JSON (${error.message})`);
    return null;
  }
}

const isText = (value, min = 1) => typeof value === 'string' && value.trim().length >= min;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CJK = /[㐀-鿿]/;
const tomorrow = new Date(Date.now() + 36 * 3_600_000).toISOString().slice(0, 10);

// Subjects whose learner-facing text must not contain Chinese characters.
const NON_CHINESE_SUBJECTS = new Set(['j1-bm', 'j1-english', 'j1-mathematics-en', 'j1-science-en', 'j1-sejarah', 'j1-geografi', 'j1-rbt']);
const LESSON_ACTIVITIES = new Set(['story', 'puzzle', 'quiz', 'sort', 'match', 'listen', 'create', 'reflect']);

// ---- IDs already authored in TypeScript (src/data/*.ts) ----
const tsIds = { subjects: new Set(), modules: new Set(), lessons: new Set() };
for (const file of readdirSync(join(root, 'src', 'data')).filter((name) => name.endsWith('.ts'))) {
  const text = readFileSync(join(root, 'src', 'data', file), 'utf8');
  for (const match of text.matchAll(/topic\(\s*'([^']+)'/g)) tsIds.lessons.add(match[1]);
  for (const match of text.matchAll(/^\s{4}id: '([^']+)'/gm)) tsIds.subjects.add(match[1]);
  for (const match of text.matchAll(/^\s{8}id: '([^']+)'/gm)) tsIds.modules.add(match[1]);
}

// ---- Syllabus registry ----
const syllabus = readJson(join(contentDir, 'syllabus.json'));
const syllabusCodes = new Map((syllabus?.codes ?? []).map((entry) => [entry.code, entry]));
const sourcesText = readFileSync(join(root, 'src', 'data', 'sources.ts'), 'utf8');
const sourceIds = new Set([...sourcesText.matchAll(/id: '([^']+)'/g)].map((match) => match[1]));
for (const entry of syllabus?.codes ?? []) {
  if (!sourceIds.has(entry.sourceId)) err('syllabus.json', `${entry.code} cites unknown sourceId ${entry.sourceId}`);
}

function checkSyllabus(where, codes, subjectId) {
  if (!Array.isArray(codes) || codes.length === 0) return err(where, 'syllabus must list at least one code from src/content/syllabus.json');
  for (const code of codes) {
    const entry = syllabusCodes.get(code);
    if (!entry) err(where, `unknown syllabus code "${code}"`);
    else if (subjectId && !entry.subjects.includes(subjectId)) warn(where, `syllabus code "${code}" is not mapped to ${subjectId}`);
  }
}

function checkDate(where, value) {
  if (!DATE.test(value ?? '')) return err(where, 'addedOn must be YYYY-MM-DD');
  if (value > tomorrow) err(where, `addedOn ${value} is in the future`);
}

// ---- Junior One subject files ----
const seenIds = new Set();
const claim = (where, id, kind) => {
  if (!isText(id) || !ID.test(id)) return err(where, `${kind} id "${id}" must be lowercase-kebab-case`);
  if (seenIds.has(id) || (kind === 'lesson' && tsIds.lessons.has(id)) || (kind === 'module' && tsIds.modules.has(id))) {
    err(where, `duplicate ${kind} id "${id}"`);
  }
  seenIds.add(id);
};

const juniorDir = join(contentDir, 'junior-one');
const totals = { files: 0, modules: 0, lessons: 0, questions: 0, today: 0 };
// Malaysia time (UTC+8), the learner's day.
const today = new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10);
const contentLessons = new Map();
const files = existsSync(juniorDir) ? readdirSync(juniorDir).filter((name) => name.endsWith('.json')).sort() : [];

for (const file of files) {
  const where = `junior-one/${file}`;
  const data = readJson(join(juniorDir, file));
  if (!data) continue;
  totals.files += 1;
  const subjectId = basename(file, '.json');
  if (data.subjectId !== subjectId) err(where, `subjectId must be "${subjectId}" (the file name)`);
  if (!tsIds.subjects.has(subjectId)) err(where, `subject "${subjectId}" does not exist in src/data`);
  for (const key of ['modules', 'lessons', 'questions']) {
    if (!Array.isArray(data[key])) err(where, `"${key}" must be an array`);
  }
  const localModules = new Set();
  for (const [index, module] of (data.modules ?? []).entries()) {
    const at = `${where} modules[${index}]`;
    claim(at, module.id, 'module');
    localModules.add(module.id);
    if (!isText(module.title, 2)) err(at, 'title is required');
    if (!isText(module.description, 4)) err(at, 'description is required');
    checkSyllabus(at, module.syllabus, subjectId);
    totals.modules += 1;
  }
  for (const [index, lesson] of (data.lessons ?? []).entries()) {
    const at = `${where} lessons[${index}] ${lesson.id ?? ''}`;
    claim(at, lesson.id, 'lesson');
    contentLessons.set(lesson.id, subjectId);
    if (!localModules.has(lesson.moduleId) && !tsIds.modules.has(lesson.moduleId)) err(at, `moduleId "${lesson.moduleId}" not found`);
    if (!isText(lesson.title, 2)) err(at, 'title is required');
    if (!isText(lesson.summary, 10)) err(at, 'summary must be a full sentence');
    if (!Array.isArray(lesson.points) || lesson.points.length < 2 || !lesson.points.every((point) => isText(point, 4))) err(at, 'points needs at least 2 sentences');
    if (lesson.terms !== undefined && (!Array.isArray(lesson.terms) || !lesson.terms.every((term) => Array.isArray(term) && term.length >= 2 && term.length <= 3 && term.every((part) => isText(part))))) err(at, 'terms must be [term, meaning, translation?] lists');
    if (lesson.activity !== undefined && !LESSON_ACTIVITIES.has(lesson.activity)) err(at, `activity must be one of ${[...LESSON_ACTIVITIES].join(', ')}`);
    if (lesson.minutes !== undefined && !(Number.isInteger(lesson.minutes) && lesson.minutes >= 5 && lesson.minutes <= 40)) err(at, 'minutes must be 5–40');
    if (NON_CHINESE_SUBJECTS.has(subjectId) && CJK.test([lesson.title, lesson.summary, ...(lesson.points ?? [])].join(' '))) err(at, 'contains Chinese characters in a non-Chinese subject');
    checkSyllabus(at, lesson.syllabus, subjectId);
    checkDate(at, lesson.addedOn);
    if (lesson.addedOn === today) totals.today += 1;
    totals.lessons += 1;
  }
  for (const [index, question] of (data.questions ?? []).entries()) {
    const at = `${where} questions[${index}] ${question.id ?? ''}`;
    claim(at, question.id, 'question');
    const owner = contentLessons.get(question.lessonId);
    if (!tsIds.lessons.has(question.lessonId) && owner === undefined) err(at, `lessonId "${question.lessonId}" not found`);
    if (owner !== undefined && owner !== subjectId) err(at, `lessonId "${question.lessonId}" belongs to ${owner}`);
    if (!isText(question.prompt, 4)) err(at, 'prompt is required');
    const choices = question.choices;
    if (!Array.isArray(choices) || choices.length < 3 || choices.length > 4) err(at, 'choices must have 3 or 4 options');
    else {
      if (!choices.every((choice) => isText(choice))) err(at, 'every choice must be non-empty text');
      if (new Set(choices.map((choice) => String(choice).trim())).size !== choices.length) err(at, 'choices must be different from each other');
      if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= choices.length) err(at, 'answer must be the 0-based index of the correct choice');
    }
    if (!isText(question.explanation, 8)) err(at, 'explanation must say why the answer is right');
    if (![1, 2, 3].includes(question.difficulty)) err(at, 'difficulty must be 1, 2 or 3');
    if (NON_CHINESE_SUBJECTS.has(subjectId) && CJK.test([question.prompt, ...(choices ?? []), question.explanation].join(' '))) err(at, 'contains Chinese characters in a non-Chinese subject');
    checkSyllabus(at, question.syllabus, subjectId);
    checkDate(at, question.addedOn);
    if (question.addedOn === today) totals.today += 1;
    totals.questions += 1;
  }
}

// ---- Games ----
const gameTotals = {};
function evaluateArithmetic(expression) {
  const normalized = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-');
  if (!/^[\d\s+\-*/().]+$/.test(normalized)) return Number.NaN;
  try {
    return Function(`"use strict"; return (${normalized});`)();
  } catch {
    return Number.NaN;
  }
}
const numbersIn = (expression) => (expression.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join(',');

const gamesDir = join(contentDir, 'games');
for (const file of existsSync(gamesDir) ? readdirSync(gamesDir).filter((name) => name.endsWith('.json')).sort() : []) {
  const where = `games/${file}`;
  const game = readJson(join(gamesDir, file));
  if (!game) continue;
  if (game.id !== basename(file, '.json')) err(where, `id must be "${basename(file, '.json')}"`);
  for (const key of ['title', 'icon', 'howto', 'subjectId']) if (!isText(game[key])) err(where, `${key} is required`);
  if (!Array.isArray(game.rounds) || game.rounds.length < 4) err(where, 'needs at least 4 rounds');
  const prompts = new Set();
  for (const [index, round] of (game.rounds ?? []).entries()) {
    const at = `${where} rounds[${index}]`;
    if (!isText(round.prompt)) err(at, 'prompt is required');
    if (prompts.has(round.prompt)) err(at, 'duplicate prompt');
    prompts.add(round.prompt);
    if (!isText(round.answer)) err(at, 'answer is required');
    if (!Array.isArray(round.wrongs) || round.wrongs.length !== 3 || new Set([round.answer, ...round.wrongs]).size !== 4) err(at, 'wrongs must be 3 different options that differ from the answer');
    if (round.addedOn !== undefined) checkDate(at, round.addedOn);
    if (game.id === 'twenty-four') {
      const chips = (round.chips ?? []).slice().sort((a, b) => a - b).join(',');
      if (Math.abs(evaluateArithmetic(round.answer) - 24) > 1e-9) err(at, `answer "${round.answer}" does not equal 24`);
      if (numbersIn(round.answer) !== chips) err(at, `answer must use exactly the numbers ${chips}`);
      for (const wrong of round.wrongs ?? []) {
        const value = evaluateArithmetic(wrong);
        if (Number.isNaN(value)) err(at, `wrong option "${wrong}" is not valid arithmetic`);
        else if (Math.abs(value - 24) < 1e-9) err(at, `wrong option "${wrong}" also equals 24`);
      }
    }
  }
  gameTotals[game.id] = game.rounds?.length ?? 0;
}

// ---- Primary 6 bridge bank ----
const bankPath = join(contentDir, 'bridge', 'primary6-bank.json');
let bankCount = 0;
if (existsSync(bankPath)) {
  const bank = readJson(bankPath);
  const bankIds = new Set();
  const checkBankQuestion = (at, question) => {
    if (bankIds.has(question.id)) err(at, `duplicate bank id ${question.id}`);
    bankIds.add(question.id);
    if (!isText(question.prompt)) err(at, 'prompt is required');
    if (question.type === 'mcq') {
      if (!Array.isArray(question.choices) || !Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.choices.length) err(at, 'mcq needs choices and a valid answer index');
    } else if (question.type === 'fill') {
      if (!Array.isArray(question.accept) || !question.accept.every((value) => isText(value))) err(at, 'fill needs accept: [answers]');
    } else err(at, 'type must be mcq or fill');
    if (!isText(question.explanation, 4)) err(at, 'explanation is required');
    bankCount += 1;
  };
  for (const subject of bank?.subjects ?? []) subject.questions.forEach((question, index) => checkBankQuestion(`bridge ${subject.id}[${index}]`, question));
  for (const passage of bank?.passages ?? []) {
    if (!isText(passage.body, 40)) err(`bridge ${passage.id}`, 'passage body missing');
    passage.questions.forEach((question, index) => checkBankQuestion(`bridge ${passage.id}[${index}]`, question));
  }
}

// ---- Report ----
for (const line of warnings) console.warn(`warning  ${line}`);
if (errors.length) {
  for (const line of errors) console.error(`ERROR    ${line}`);
  console.error(`\n${errors.length} error(s). Nothing should be committed until these are fixed.`);
  process.exit(1);
}
console.log(
  `Content OK: ${totals.files} subject files, ${totals.modules} modules, ${totals.lessons} lessons, ${totals.questions} questions` +
    ` (${totals.today} added today), games ${JSON.stringify(gameTotals)}, bridge bank ${bankCount} questions.`,
);
