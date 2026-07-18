# 知行伴学 · CHPH Tutor — Comprehensive Implementation Plan

Updated: 18 July 2026  
Target learner: 12-year-old Standard Six student at SRJK (C) Chung Hwa (P)  
Target school: Chong Hwa Independent High School Kuala Lumpur, main campus  
First release scope: 2027 entrance-assessment preparation and Junior One

## 1. Product outcome

Build one calm, encouraging learning studio that works as an installable website on an iPhone 11 and as a normal website on a laptop. It must help the learner prepare for admission without pretending to know an unpublished examination scope, then remain useful throughout Junior One.

Success means the learner can:

- see one manageable daily plan;
- learn a topic through a short explanation, example and interactive task;
- practise the five entrance-preparation subjects;
- browse Junior One subjects in their expected teaching and answering language;
- ask a syllabus-related question and see which lesson supports the answer;
- revisit weak topics through spaced review;
- enjoy stories, puzzles, personal competition and music-related activities;
- use the core experience offline after the first load.

Success means the parent can:

- see coverage, diagnostic score, streak, attempts and mastery;
- control whether learner questions are visible;
- move data between family devices without a paid service;
- make and restore a local backup;
- reset progress deliberately behind a PIN screen.

## 2. Evidence and scope policy

### Confirmed school information

- The target is the KL main campus.
- The 2027 entrance assessment is scheduled for 3 October 2026.
- The current school Junior One curriculum page and dual-track explanation are the source of truth for Junior One subject coverage and language policy.

### Deliberate limitation

The school has not published a detailed 2027 entrance-test syllabus in the information reviewed on 18 July 2026. Entrance content is therefore labelled “ability preparation”, based on Standard Six foundations and historically relevant languages/mathematics/science skills. It must never be presented as an official 2027 paper specification or an admission predictor.

### Content language rules

| Area | Primary lesson language | Support language |
|---|---|---|
| 华文 / Chinese | Simplified Chinese | Key terminology where useful |
| Bahasa Melayu | Bahasa Melayu | Short Chinese clarification only where needed |
| English | English | Short Chinese clarification only where needed |
| Math and Science independent-school track | Chinese-first explanation | Preserve important English terms |
| Mathematics / Science government track | English | Chinese conceptual bridge |
| History / Geography dual track | Follow the school track represented by the subject | Cross-language vocabulary |
| Music, art, computer, guidance and practical subjects | Chinese-first | Standard English technical terms |

## 3. Release structure

### Release A — Entrance readiness

- Five-subject baseline diagnostic.
- Entrance skill library for Chinese, BM, English, mathematics and science.
- Adaptive daily plan prioritising unfinished and due-review lessons.
- Personal-best challenge rather than a public leaderboard.
- Clear exam-date countdown and scope disclaimer.

### Release B — Junior One bridge

- Current school-subject map across core, humanities, technology, creative, physical and guidance subjects.
- A first set of complete micro-lessons for every subject, not empty placeholder cards.
- Chinese-first math/science bridging with English terminology.
- Government-track English-answering variants where applicable.

### Release C — Ongoing enrichment

- More teacher- or parent-provided worksheets and school notices.
- Larger question banks and exam-style timed papers.
- Optional hosted AI and automatic account sync only if the family later chooses a provider and accepts the privacy/cost implications.

## 4. Experience architecture

```mermaid
flowchart LR
  A[Onboarding] --> B[Five-subject diagnostic]
  B --> C[Daily plan]
  C --> D[Interactive lesson]
  D --> E[Knowledge check]
  E --> F[Mastery and spaced review]
  D --> G[Grounded tutor]
  G --> H[Lesson citations]
  F --> C
  I[Parent dashboard] --> F
  I --> J[Backup or transfer link]
```

Primary learner navigation:

1. Today — daily focus, countdown, coverage and momentum.
2. Courses — entrance/Junior One switch, subject map, module and lesson browsing.
3. Practice — diagnostic, quick subject drills and personal-best challenge.
4. Ask Teacher — multilingual grounded Q&A with lesson citations.
5. Progress — mastery, attempts, achievements and review status.

Secondary navigation:

- Settings — nickname, study duration, motivation preferences and parent PIN.
- Parent — private progress, chat policy, backups, device transfer and reset.

## 5. Lesson model

Every lesson contains:

1. A short problem, story or reason to care.
2. Two or three observable learning objectives.
3. The central relationship or reasoning steps.
4. Vocabulary in the correct subject language.
5. A worked example where appropriate.
6. An interactive activity such as balance, reveal, sort, match, puzzle, listen, create or reflect.
7. A scored knowledge check with an explanation.
8. A summary and a scheduled review interval.
9. Source identifiers and search tags for grounded Q&A.

## 6. Adaptation and motivation

- Mastery is stored per lesson from 0–100.
- A correct/strong attempt schedules a longer interval; a weak attempt returns sooner.
- The daily plan orders due reviews, unfinished entrance work and selected Junior One bridge lessons.
- XP, stars, streaks and achievements make progress visible but do not punish mistakes.
- Competition is against the learner’s previous best, avoiding an unsafe public child leaderboard.
- Stories introduce context; puzzles require prediction before revealing clues; music is a real subject and an engagement mode.

## 7. Tutor safety model

Version one is a free, deterministic, on-device retrieval tutor:

1. Tokenise the question across Chinese, BM and English.
2. Expand a small set of curriculum synonym groups.
3. Search only authored lesson titles, objectives, explanations, vocabulary, examples and tags.
4. Compose an answer from the highest matching lesson.
5. Attach clickable lesson citations and a confidence label.
6. Refuse with a useful prompt when the evidence score is too low.

It does not make open-web claims, fabricate a school rule or silently use a paid API. A future model integration must preserve retrieval citations and refusal behaviour.

## 8. Privacy, parent controls and data portability

- Profile, progress and chat history stay in browser storage by default.
- No advertising, analytics tracker or child account is required.
- Parent functions sit behind a local PIN. This is a household guardrail, not high-security authentication.
- Device transfer uses either a JSON backup or a URL fragment containing the snapshot.
- A URL fragment is not normally sent as an HTTP request, but the transfer payload is not encrypted; the UI must say this plainly.
- Automatic cloud sync is excluded from the free, credential-free first release because it would require an external account/service and a child-data decision.

## 9. Technical architecture

- React + TypeScript for the interface and state model.
- Vite for a small production build.
- Progressive Web App manifest and service worker for installation and offline reuse.
- LocalStorage for profile/progress persistence.
- Static, typed curriculum modules for auditability and offline availability.
- Vitest + Testing Library for logic and interaction checks.
- No backend is required for the first release.

Device requirements:

- iPhone 11 Safari: 414 × 896 CSS-pixel reference, safe-area insets, bottom navigation and 44px targets.
- Laptop browsers: responsive desktop notebook workspace, keyboard focus and readable max widths.
- Reduced-motion preference respected.

## 10. Visual direction

“Learning Studio Notebook”:

- white paper surfaces over a very pale blue canvas;
- cobalt blue for navigation, confidence and primary actions;
- coral as a small insight/reward accent;
- serif display type for lesson titles and system sans-serif for controls;
- ruled-paper lines, stamps and simple balance/notebook motifs;
- no cartoon mascot, noisy gradient or casino-like reward treatment.

Reference concepts are stored in `docs/design/` for desktop and iPhone 11.

## 11. Verification gates

The release is not complete until all gates pass:

- TypeScript and production build succeed.
- PWA manifest, icons and service worker appear in the build.
- Curriculum IDs are unique; every lesson has objectives, key points, checks and a valid source.
- Entrance coverage has exactly five prepared subjects.
- Junior One coverage contains all currently mapped school subject areas.
- Tutor returns citations for covered questions and refuses unrelated questions.
- Backup/transfer snapshot round-trips without losing Unicode text.
- Mastery, spaced review and streak logic are deterministic under fixed dates.
- Browser flow works from onboarding through lesson completion.
- Desktop and iPhone 11 screenshots are inspected against the visual references.
- No horizontal overflow at 414px and all primary mobile controls remain reachable.
- Dependency audit is reviewed and high/critical production vulnerabilities are removed.

## 12. Acceptance checklist

- [x] Learner, campus, language, cost and motivation requirements confirmed.
- [x] Current official school sources recorded with verification date.
- [x] Product architecture and visual direction defined.
- [x] Typed entrance and Junior One curriculum scaffolded with authored lessons.
- [x] Daily plan, practice, lessons, mastery, tutor, progress and parent screens implemented.
- [x] Offline PWA build compiles.
- [x] Automated curriculum, tutor, storage and mastery tests pass.
- [x] App icons and install metadata verified in final build.
- [x] Full desktop and iPhone browser walkthrough passes.
- [x] README contains installation, data-transfer and content-maintenance instructions.
