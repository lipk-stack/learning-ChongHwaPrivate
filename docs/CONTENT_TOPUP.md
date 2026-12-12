# Daily content top-up

Junior One lessons, detailed lesson text, quiz questions and game rounds live in plain JSON files under
`src/content/`. Adding content never needs a code change: append items to the right file, run the checks, commit.

Every lesson opens on its detailed lesson (a "guide") before its questions, so **a new lesson always ships with its
guide the same day**, and the validator refuses a lesson without one.

Hosting: Cloudflare Pages project `highschool-tutor` (https://highschool-tutor.pages.dev) is connected to this repository and
builds `main` with `npm run build` into `dist` (Node 22). A commit to `main` that passes the checks goes live in a
few minutes; other branches get a preview address. Netlify is no longer used for this app.

The app is **high school only**, starting with Junior One. Never add Primary 6 / Standard Six (小六), primary-school
exam or entrance-test material: the validator refuses a `src/content/bridge` folder and any curriculum stage other
than `junior-one`.

## Where things go

| What | File | Array |
| --- | --- | --- |
| New quiz question for a Junior One lesson | `src/content/junior-one/<subjectId>.json` | `questions` |
| New Junior One lesson | `src/content/junior-one/<subjectId>.json` | `lessons` |
| Detailed lesson for a lesson (required for every new lesson) | `src/content/lessons/<subjectId>.json` | `guides` |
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
its detailed lesson in `src/content/lessons/<subjectId>.json` and at least 3 questions in `questions` the same day,
so the student has something to read first and its mastery check is not trivial.

### Detailed lesson (guide)

Goes in `src/content/lessons/<subjectId>.json` (`{ "subjectId": "<id>", "guides": [] }`), one per lesson, matched
by `lessonId`. The student reads it before the questions, so it must teach everything the lesson's questions test.

```json
{
  "lessonId": "j1-math-en-ratio",
  "addedOn": "2026-12-13",
  "hook": "One or two sentences linking the topic to the student's life and saying what they will be able to do.",
  "sections": [
    {
      "heading": "What is a ratio?",
      "body": ["Explanation paragraph.", "Another paragraph."],
      "bullets": ["optional", "optional"],
      "table": { "caption": "optional", "headers": ["Ratio", "Simplest form"], "rows": [["12 : 18", "2 : 3"], ["15 : 5", "3 : 1"]] },
      "note": "Optional Remember box: one key rule."
    }
  ],
  "examples": [
    {
      "title": "Sharing in a ratio",
      "problem": "Share RM 60 between Ali and Mei in the ratio 2 : 3.",
      "steps": ["Total parts = 2 + 3 = 5.", "One part = RM 60 ÷ 5 = RM 12.", "Ali: 2 × 12 = RM 24; Mei: 3 × 12 = RM 36."],
      "answer": "Ali gets RM 24 and Mei gets RM 36."
    }
  ],
  "terms": [["ratio", "a comparison of two quantities of the same kind", "比"]],
  "mistakes": ["Writing the ratio in the wrong order: 'boys to girls' means boys first."],
  "summary": ["A ratio compares quantities of the same kind.", "Simplify by dividing by the HCF.", "Share by finding one part first."]
}
```

- `sections` 3–7 (each `heading` and 1–5 `body` paragraphs; optional `bullets` 2–8, `table` with 2–5 headers and
  2–12 rows of the same width, `note`), `examples` 2–5 worked examples (easy to harder, at least one in the style
  of the lesson's questions), `terms` at least 3, `mistakes` 2–6, `summary` 3–6.
- Aim for 500–900 English words (900–1,600 Chinese characters). Use a table where it helps. Plain text only:
  no Markdown or HTML; real symbols (× ÷ − ≤ ≥ ° ² √ π).
- Same language rules as questions. In BM, English, Mathematics, Science, Sejarah, Geografi and RBT, Chinese is
  allowed only as a term's translation (third item of a `terms` entry).
- Work every number out with code and check every fact; if a fact can't be confirmed, leave it out.
- If an existing lesson gets new questions on something its guide doesn't teach yet, add a paragraph, example or
  table row to that guide in the same commit (edit the guide; keep its `lessonId`).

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
- Level: high school only (Junior One for now). Revising an earlier idea is fine only when a Junior One lesson
  needs it, written as part of that lesson, never as a separate primary-school set.
- Age: written for a 12–13-year-old Junior One student. Original wording; never copy a textbook or past paper.
- Coverage: prefer lessons and syllabus codes with the fewest questions. The check below prints counts.
- 历史 and 地理 are part of every rotation: include at least one question for `j1-history-zh` or
  `j1-geography-zh` in each daily run. Their lesson lists, by UEC unit, are in `docs/SYLLABUS_MAP.md`. Good next
  lessons there: 地理 on Southeast Asia's landforms and on water resources (they line up with KSSM Geografi), and
  历史 on Johor, Aceh and Portuguese Malacca after 1511.

## Daily routine (what a scheduled run does)

1. `git checkout main && git pull --ff-only`
2. `npm ci` (first run in a fresh environment only)
3. `npm run content:stats` and pick the thinnest areas (fewest questions per lesson, syllabus codes with no lesson).
4. Append the day's items, all with today's `addedOn`. Default size: 12–20 questions across at least 4 subjects,
   plus at most 2 new lessons and 2–4 game rounds. Each new lesson comes with, in this order: its detailed lesson
   (guide) in `src/content/lessons/<subjectId>.json`, then 3+ questions that the guide teaches. When new questions
   for an existing lesson test something its guide does not cover, extend that guide in the same run.
5. `npm run check:content` — schema validation, then the full test suite, then the production build. All must pass.
6. If anything fails, fix the new items (never loosen the validator or tests) and run step 5 again.
   If it still fails, commit nothing and report the error.
7. `git add src/content && npm run content:guard`. The guard fails if anything outside `src/content/` is staged;
   a top-up commit may only change content files.
8. `git commit -m "content: daily top-up YYYY-MM-DD (N questions, M lessons)"` and `git push origin main`.
   If the push is rejected because `main` moved, `git pull --rebase` and repeat from step 5.
9. Cloudflare Pages (`highschool-tutor`) rebuilds `main` and publishes it at https://highschool-tutor.pages.dev, usually within
   a few minutes. The app shows the new items after the next load (PWA cache refreshes automatically). If the
   build fails there, the live site keeps the last good version; the checks in step 5 run the same build.
