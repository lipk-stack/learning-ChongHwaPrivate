# Visual and Interaction QA Report

Date: 18 July 2026  
Method: Codex in-app browser against the local Vite app  
Viewports: 1440 × 1024 desktop and 414 × 896 iPhone 11 reference

## Walkthrough completed

- Three-step onboarding with learner name, motivation preferences and parent PIN.
- Daily plan and exam-preparation disclaimer.
- Entrance and Junior One course-stage switching.
- All 17 Junior One subject tabs visible in the semantic browser tree.
- Interactive lesson navigation and knowledge check.
- Correct answer recorded as mastery, streak, stars and XP.
- Chinese question answered from the Chinese mathematics lesson despite being asked from another lesson.
- Tutor response included two clickable lesson citations and a confidence label.
- Mobile bottom navigation and collapsed tutor sheet.
- Browser console error/warning check.

## Measured results

| Check | Result |
|---|---|
| Desktop document width | client width 1440, scroll width 1440 |
| Mobile daily-plan width | client width 399, scroll width 399 (15px browser scrollbar area) |
| Mobile lesson width | client width 414, scroll width 414 |
| Mobile course width | client width 399, scroll width 399 |
| Browser warnings/errors | none |
| Automated tests | 11 passed |
| npm audit | 0 vulnerabilities |

## Fidelity ledger

| Design commitment | Implementation | Status |
|---|---|---|
| Calm notebook studio | White paper surfaces, pale-blue canvas and ruled lesson background | Retained |
| Cobalt primary, coral insight accent | Navigation/actions in cobalt; exam/reward details in coral | Retained |
| Persistent subject rail on desktop | Scrollable left rail on lessons, including dual-track subjects | Retained |
| Tutor beside the lesson | Evidence-based tutor panel on desktop; bottom sheet on iPhone | Retained and adapted |
| Five-step lesson path | Purpose, concept, exploration, check and summary stepper | Retained |
| Equation balance interaction | Staged balance activity for the Junior One linear-equation lesson | Retained with simpler controls than the concept |
| Mobile bottom navigation | Today, Courses, Practice, Ask Teacher and Progress | Retained |
| Desktop lesson as primary concept | Added a distinct Today dashboard for daily planning and assessment countdown | Intentional addition |
| Notes/tutor tabs in concept | First release prioritises the tutor; learner notes are deferred | Intentional deviation |
| Photorealistic illustrated balance | CSS/vector balance keeps the app fast and fully offline | Intentional deviation |

## Evidence

- [Desktop Today](qa/today-desktop.png)
- [Desktop lesson and tutor](qa/lesson-desktop.png)
- [iPhone 11 Today](qa/today-iphone11.png)
- [iPhone 11 lesson](qa/lesson-iphone11.png)
- [iPhone 11 Junior One courses](qa/courses-iphone11.png)
- [Desktop visual concept](design/learning-studio-desktop.png)
- [iPhone visual concept](design/learning-studio-iphone11.png)

