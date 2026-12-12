#!/usr/bin/env node
// Prints where the Junior One content is thinnest, so a daily top-up knows what to add next.
// Usage: npm run content:stats
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const contentDir = join(root, 'src/content/junior-one');
const registry = JSON.parse(readFileSync(join(root, 'src/content/syllabus.json'), 'utf8'));

// Lessons written in TypeScript: topic('id', ...) inside each subject file.
const tsLessons = new Map();
for (const file of ['juniorCore.ts', 'juniorHumanities.ts', 'juniorCreative.ts']) {
  const text = readFileSync(join(root, 'src/data', file), 'utf8');
  let subject = null;
  for (const line of text.split('\n')) {
    const subjectMatch = line.match(/^\s{4}id: '([^']+)'/);
    if (subjectMatch) subject = subjectMatch[1];
    const lessonMatch = line.match(/topic\(\s*'([^']+)'/);
    if (lessonMatch && subject) tsLessons.set(lessonMatch[1], subject);
  }
}

const perLesson = new Map([...tsLessons].map(([id, subject]) => [id, { subject, questions: 0 }]));
const perCode = new Map(registry.codes.map((code) => [code.code, { subjects: code.subjects, lessons: 0, questions: 0 }]));
const perDay = new Map();

for (const name of readdirSync(contentDir).filter((file) => file.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(contentDir, name), 'utf8'));
  for (const lesson of data.lessons ?? []) {
    perLesson.set(lesson.id, { subject: data.subjectId, questions: perLesson.get(lesson.id)?.questions ?? 0 });
    for (const code of lesson.syllabus ?? []) if (perCode.has(code)) perCode.get(code).lessons += 1;
  }
  for (const question of data.questions ?? []) {
    const entry = perLesson.get(question.lessonId);
    if (entry) entry.questions += 1;
    for (const code of question.syllabus ?? []) if (perCode.has(code)) perCode.get(code).questions += 1;
    perDay.set(question.addedOn, (perDay.get(question.addedOn) ?? 0) + 1);
  }
}

const bySubject = new Map();
for (const [id, entry] of perLesson) {
  const row = bySubject.get(entry.subject) ?? { lessons: 0, questions: 0, empty: [] };
  row.lessons += 1;
  row.questions += entry.questions;
  if (entry.questions === 0) row.empty.push(id);
  bySubject.set(entry.subject, row);
}

console.log('Questions per subject (lessons with no questions listed after):');
for (const [subject, row] of [...bySubject].sort((a, b) => a[1].questions / a[1].lessons - b[1].questions / b[1].lessons)) {
  const empty = row.empty.length ? `  no questions: ${row.empty.join(', ')}` : '';
  console.log(`  ${subject.padEnd(18)} ${String(row.questions).padStart(4)} questions / ${String(row.lessons).padStart(3)} lessons${empty}`);
}

console.log('\nThinnest lessons that already have questions (fewest first):');
[...perLesson]
  .filter(([, entry]) => entry.questions > 0)
  .sort((a, b) => a[1].questions - b[1].questions)
  .slice(0, 15)
  .forEach(([id, entry]) => console.log(`  ${id.padEnd(36)} ${entry.questions}`));

console.log('\nSyllabus codes with no lesson or question yet:');
const uncovered = [...perCode].filter(([, entry]) => entry.lessons === 0 && entry.questions === 0).map(([code]) => code);
console.log(uncovered.length ? `  ${uncovered.join('\n  ')}` : '  none');

console.log('\nQuestions added per day (latest 7):');
[...perDay].sort().slice(-7).forEach(([day, count]) => console.log(`  ${day}  ${count}`));
