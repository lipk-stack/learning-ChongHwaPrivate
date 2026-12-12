# 知行伴学 · CHPH Tutor

A private, multilingual tutor for a learner at Chong Hwa Independent High School Kuala Lumpur (KL main campus). Junior One (初一) is the main course; the Primary 6 entrance material stays as a bridge for revising primary-school basics.

This is an installable Progressive Web App (PWA), not an App Store app. It runs in a laptop browser and is designed at iPhone 11 dimensions. The core curriculum, progress engine and grounded question answering work without a paid AI service.

## What is included

- Junior One home screen: a daily plan that mixes subjects and puts newly added lessons and questions first.
- Junior One lessons across 17 subject areas, mapped to the school's course list, the UEC (Dong Zong) junior syllabus and KSSM Form 1 (see `docs/SYLLABUS_MAP.md`).
- Multi-question mastery checks (five questions sampled per attempt, choices shuffled).
- Unit tests per Junior One subject, a "new today" set, and four 30-second sprint games (24-point, 成语接龙, peribahasa, spelling bee).
- The 283-question Primary 6 bank and four reading passages from the earlier version, as 小六衔接 revision.
- 27 Primary 6 bridge lessons across 华文, Bahasa Melayu, English, mathematics and science, and a ten-question diagnostic.
- Content that grows daily without code changes: JSON files in `src/content/`, checked by `npm run check:content` (see `docs/CONTENT_TOPUP.md`).
- Chinese-first mathematics and science explanations with important English terms.
- English-answering government-track Mathematics and Science variants.
- Five-step interactive lessons: purpose, concept, exploration, knowledge check and summary.
- Stories, clue puzzles, personal competition and music activities.
- Per-lesson mastery, XP, stars, streaks and 1–30-day spaced review.
- A multilingual local tutor that searches only the authored syllabus library, cites matching lessons and refuses unsupported questions.
- Parent PIN screen, progress overview, optional chat visibility, backup, restore and free device-transfer link.
- Offline PWA assets after the first successful HTTPS load.

The app is not affiliated with the school and does not claim that its entrance preparation is an official 2027 examination specification.

## Run on a laptop

Requirements: Node.js 22 LTS or newer and npm.

```powershell
npm install
npm run dev
```

Open `http://localhost:4173`. The development server also shows a LAN address that can be opened on an iPhone connected to the same Wi-Fi while the laptop server remains running.

For the production build:

```powershell
npm run build
npm run preview
```

The deployable static app is written to `dist/`.

## Use on an iPhone 11 without the App Store

For normal use and offline installation, upload the contents of `dist/` to any free static host that provides HTTPS. No server-side code or database is required.

On the iPhone:

1. Open the HTTPS site in Safari.
2. Tap the Share button.
3. Choose **Add to Home Screen**.
4. Open **知行伴学** from the new home-screen icon once while online so the lesson library can be cached.

An HTTP LAN address is useful for testing, but reliable service-worker offline support requires HTTPS (localhost is the development exception on the laptop).

## Move progress between laptop and iPhone

Open **Settings → Parent area**, enter the local parent PIN, then use either:

- **Copy transfer link** — open the copied link on the other family device; or
- **Download backup** and **Import backup** — move the JSON file manually.

The transfer payload is stored in the URL fragment and is not automatically posted to the host, but it is not password-encrypted. Anyone who receives the full link can read it. Use it only between trusted family devices, then discard it.

This first release intentionally uses manual transfer instead of automatic cloud sync. Automatic sync would require a family account, an external service and an explicit child-data/privacy choice.

## Question answering model

The included tutor is deterministic and free:

1. It tokenises Chinese, BM and English questions.
2. It searches lesson titles, objectives, key points, vocabulary, examples and tags.
3. It composes an explanation from the highest-scoring lesson.
4. It links the one or two lessons used as evidence.
5. It refuses when the evidence score is insufficient.

It does not search the open web, use a paid API or pretend that an unsupported school rule is known. A future hosted-model integration should retain these citations and refusal gates.

## Curriculum evidence

School information was verified on 18 July 2026 from:

- [2027 Junior One admissions information](https://www.chonghwakl.edu.my/2026/05/04/20260504-jiaowuchu-chklzhaosheng-news/)
- [Junior One curriculum overview](https://www.chonghwakl.edu.my/%E5%88%9D%E4%B8%80%E8%AF%BE%E7%A8%8B%E7%AE%80%E4%BB%8B/)
- [Dual-track curriculum explanation](https://www.chonghwakl.edu.my/dept-main/odept-bkurikulum/dept-bkurikulum-shuangguizhi/)

The school information reviewed confirms the 3 October 2026 assessment date but does not publish a detailed 2027 test syllabus. The app therefore labels entrance material as ability preparation and uses Standard Six foundations rather than calling it an official paper scope.

Curriculum source files are in `src/data/`. Each lesson carries source IDs. Add or revise content there after receiving the school’s 2027 book list, notices, worksheets or teacher guidance.

## Privacy boundaries

- Learner profile, progress and chat history are stored in that browser by default.
- There are no analytics, advertisements, child account or remote database.
- External web fonts were deliberately removed so the interface does not contact a font provider.
- The parent PIN is a household UI guardrail, not cryptographic authentication.
- Clearing site data removes local progress unless a backup was made.
- A transfer link is portable, but not encrypted.

## Quality checks

```powershell
npm test
npm run build
npm run test:stress
npm audit
```

The current verification baseline is:

- 5 test files and 11 tests passing;
- 123 lessons with unique IDs, valid answers and valid source references;
- PWA manifest, 192px/512px icons and service worker included;
- 100 repeated preview asset requests passing;
- zero npm audit vulnerabilities;
- no browser console errors;
- no horizontal overflow at 414px or 1440px browser test widths.

See [the implementation plan](docs/IMPLEMENTATION_PLAN.md) and [the visual QA report](docs/QA_REPORT.md).

## Repository map

```text
src/data/       curriculum and source registry
src/lib/        mastery, storage, transfer and grounded tutor
src/state/      application state
src/views/      learner and parent screens
src/components/ navigation, onboarding and tutor panel
src/test/       automated logic and UI checks
public/icons/   PWA install icons
docs/design/    approved visual direction
docs/qa/        browser screenshots
```
