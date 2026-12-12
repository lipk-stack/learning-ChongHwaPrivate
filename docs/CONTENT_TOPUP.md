# Daily content top-up

Junior One lessons, quiz questions and game rounds live in plain JSON files under `src/content/`.
Adding content never needs a code change: append items to the right file, run the checks, commit.
Netlify builds `main` (see `netlify.toml`), so a commit to `main` that passes the checks goes live.

## Where things go

| What | File | Array |
| --- | --- | --- |
| New quiz question for a Junior One lesson | `src/content/junior-one/<subjectId>.json` | `questions` |
| New Junior One lesson | `src/content/junior-one/<subjectId>.json` | `lessons` |
| New module (chapter group) for a subject | `src/content/junior-one/<subjectId>.json` | `modules` |
| New round for a game | `src/content/games/<gameId>.json` | `rounds` |
| Syllabus code (rarely needed) | `src/content/syllabus.json` | `codes` |

Subject files (one per subject id): `j1-chinese`, `j1-bm`, `j1-english`, `j1-math-zh`, `j1-mathematics-en`,
`j1-science-zh`, `j1-science-en`, `j1-history-zh`, `j1-sejarah`, `j1-geography-zh`, `j1-geografi`, `j1-rbt`,
`j1-computing`, `j1-music`, `j1-art`, `j1-pe`, `j1-guidance`. To start a subject that has no file yet, create
`{ "subjectId": "<id>", "modules": [], "lessons": [], "questions": [] }`.

Games: `twenty-four` (数学), `idiom-chain` (华文), `peribahasa` (BM), `spelling-bee` (English).

Always append at the end of an array. Never edit or delete an existing item's `id`: learners' progress is stored by id.

## Formats

### Question

```json
{
  "id": "j1-math-en-ratio-q4",
  "lessonId": "j1-math-en-ratio",
  "prompt": "A recipe uses flour and sugar in the ratio 5 : 2. How much sugar is needed for 750 g of flour?",
  "choices": ["150 g", "300 g", "375 g", "1 875 g"],
  "answer": 1,
  "explanation": "750 ÷ 5 = 150 g per part, so sugar = 2 × 150 = 300 g.",
  "difficulty": 2,
  "syllabus": ["kssm-f1-math-4"],
  "addedOn": "2026-12-13"
}
```

- `id`: lowercase-kebab-case, unique across all content. Convention: `<lessonId>-q<n>` with the next free number.
- `lessonId`: an existing Junior One lesson id (from `src/data/junior*.ts` or a `lessons` entry in the same file).
- `choices`: 3 or 4 different options. `answer` is the 0-based index of the correct one. The app shuffles choices.
- `explanation`: why the answer is right (and, ideally, the trap in the most tempting wrong option).
- `difficulty`: 1 基础, 2 进阶, 3 挑战.
- `syllabus`: one or more codes from `src/content/syllabus.json` that the item teaches.
- `addedOn`: the date it was added (YYYY-MM-DD, Malaysia time). The home screen shows the latest day's additions
  and puts lessons with new questions first in the daily plan.

### Lesson

```json
{
  "id": "j1-math-en-ratio",
  "moduleId": "j1-math-en-relationships",
  "title": "Ratios, rates and proportions",
  "summary": "A ratio compares quantities of the same kind; a rate compares different kinds; a proportion says two ratios are equal.",
  "points": ["Simplify a ratio by dividing both parts by their HCF.", "Use the unitary method: find one part, then scale."],
  "terms": [["ratio", "comparison of two quantities of the same kind", "比"]],
  "example": "Rate: 180 km in 3 h is 60 km/h.",
  "activity": "puzzle",
  "minutes": 15,
  "syllabus": ["kssm-f1-math-4"],
  "addedOn": "2026-12-13"
}
```

`terms` items are `[term, meaning]` or `[term, meaning, translation]`. `activity` is one of
`story, puzzle, quiz, sort, match, listen, create, reflect`. `minutes` is 5–40. Every new lesson needs
at least 3 questions in `questions` the same day, so its mastery check is not trivial.

### Module

```json
{ "id": "j1-math-en-relationships", "title": "Relationship and Algebra", "description": "Ratios, algebraic expressions, equations and inequalities.", "syllabus": ["kssm-f1-math-4"] }
```

### Game round

```json
{ "prompt": "上一个成语：一心一意", "answer": "意气风发", "wrongs": ["三心二意", "全力以赴", "名列前茅"], "hint": "以「意」开头", "addedOn": "2026-12-13" }
```

For `twenty-four`, add `"chips": [1, 3, 4, 6]`; the answer must use exactly those numbers and equal 24, and every wrong
option must be valid arithmetic that does not equal 24 (the validator computes this).

## Content rules

- Language: BM, Sejarah, Geografi and RBT items are in Bahasa Melayu; English, Mathematics and Science items are in English;
  华文, 历史 and 地理 items are in Chinese; 数学 and 科学 items are in Chinese with key English terms in brackets.
  The validator rejects Chinese characters in the non-Chinese subjects.
- Accuracy first: one clearly correct answer, no trick wording, facts checked against the syllabus map
  (`docs/SYLLABUS_MAP.md`) or a reliable source. Work every maths item out before writing it.
- Age: written for a 12–13-year-old Junior One student. Original wording; never copy a textbook or past paper.
- Coverage: prefer lessons and syllabus codes with the fewest questions. The check below prints counts.

## Daily routine (what a scheduled run does)

1. `git checkout main && git pull --ff-only`
2. `npm ci` (first run in a fresh environment only)
3. `npm run content:stats` and pick the thinnest areas (fewest questions per lesson, syllabus codes with no lesson).
4. Append the day's items, all with today's `addedOn`. Default size: 12–20 questions across at least 4 subjects,
   plus at most 2 new lessons (each with 3+ questions) and 2–4 game rounds.
5. `npm run check:content` — schema validation, then the full test suite, then the production build. All must pass.
6. If anything fails, fix the new items (never loosen the validator or tests) and run step 5 again.
   If it still fails, commit nothing and report the error.
7. `git add src/content && npm run content:guard`. The guard fails if anything outside `src/content/` is staged;
   a top-up commit may only change content files.
8. `git commit -m "content: daily top-up YYYY-MM-DD (N questions, M lessons)"` and `git push origin main`.
   If the push is rejected because `main` moved, `git pull --rebase` and repeat from step 5.
9. Netlify rebuilds `main`; the app shows the new items after the next load (PWA cache refreshes automatically).
