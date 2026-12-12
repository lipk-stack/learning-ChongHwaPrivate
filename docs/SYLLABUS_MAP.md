# Junior One syllabus map: UEC (统考) and KSSM Form 1 (政府考)

Chong Hwa KL runs a dual track. Junior One students follow the school's UEC-track subjects (taught in Chinese,
Dong Zong textbooks) and, for some subjects, a government-track (KSSM) version taught in Malay or English that
leads to PT3-era Form 1 work, UASA assessments and eventually SPM in Form 5. This map lists what each Junior One
subject in the app covers, which track it follows, where the two tracks overlap, and the source for each line.

Every lesson and question in `src/content/junior-one/*.json` carries one or more codes from
`src/content/syllabus.json`. The codes are the machine-readable version of this page.

Last checked: 2026-12-12.

## Sources

| Id | Source | What it gives |
| --- | --- | --- |
| `chkl-junior-one-curriculum` | [Chong Hwa KL 初一课程简介](https://www.chonghwakl.edu.my/%E5%88%9D%E4%B8%80%E8%AF%BE%E7%A8%8B%E7%AE%80%E4%BB%8B/) | The school's own Junior One subject list, textbooks, units and assessment types. Main source. |
| `chkl-dual-track` | Chong Hwa KL dual-track page (in `src/data/sources.ts`) | Which subjects follow UEC and which follow KSSM. |
| `kssm-dskp-math-f1` | KSSM Mathematics Form 1 DSKP (Ministry of Education, 2016), PDF copy on asiemodel.net | The 13 Form 1 Mathematics chapters. |
| `kssm-science-f1` | [Pandai KSSM Form 1 Science chapter list](https://app.pandai.org/app/learn/kssm-f1/kssm-sc) | The 9 Form 1 Science chapters. A study platform's list, cross-checked against the school page; not the ministry DSKP itself. |
| `uec-math-syllabus-2026` | [Dong Zong UEC Junior Mathematics 考试纲要 2026](https://uec.dongzong.my/wp-content/uploads/2026/07/J04-2026-0623.pdf) | UEC Junior Mathematics scope: arithmetic, algebra, geometry, statistics, sets. Covers all three junior years with no per-year split. |

## Subject by subject

### 华文 (j1-chinese, UEC)

Source: school page. Dong Zong 初中华文 Junior One textbooks (上、下册), 14 units.

| Code | Covers |
| --- | --- |
| `uec-j1-zh-units` | Textbook units: reading narrative and expository texts. |
| `uec-j1-zh-accumulation` | 名句、成语、歇后语 to memorise. |
| `uec-j1-zh-grammar` | 语音、语调、句子类型、词的感情色彩, plus 修辞 and 标点 at Junior One level. |
| `uec-j1-zh-writing` | 记叙文 writing. |

### Bahasa Melayu (j1-bm, UEC paper, KSSM textbook alongside)

Source: school page. Taught for the UEC BM paper (Karangan, Rumusan, Petikan dan kefahaman, Sistem Bahasa) using
the Dong Zong Form 1 book together with the KSSM Tingkatan 1 textbook.

| Code | Covers |
| --- | --- |
| `uec-j1-bm-karangan`, `uec-j1-bm-rumusan`, `uec-j1-bm-petikan`, `uec-j1-bm-sistem-bahasa` | The four UEC paper sections. |
| `kssm-f1-bm-tatabahasa`, `kssm-f1-bm-peribahasa` | KSSM Form 1 grammar (imbuhan, penjodoh bilangan) and peribahasa. Overlaps with Sistem Bahasa. |

### English (j1-english, school programme at CEFR A2)

Source: school page. THiNK 1, Ready for CEFR A2, Grammar Builder 1; comprehension, grammar, vocabulary, reading
response, composition and summary; spelling, speaking and listening assessments; UASA model tests.

Codes: `school-j1-en-comprehension`, `school-j1-en-grammar`, `school-j1-en-vocabulary`, `school-j1-en-writing`,
`school-j1-en-listening-speaking`, and `kssm-f1-en-cefr-a2` for the CEFR A2 target shared with KSSM.

### 数学 (j1-math-zh, UEC) and Mathematics (j1-mathematics-en, KSSM)

The school page lists 数学 Junior One as: extending primary arithmetic, properties of natural numbers, algebraic
expressions, introduction to linear equations, and basic geometry. English-medium Mathematics follows the
government Form 1 outline.

| KSSM Form 1 chapter (`kssm-f1-math-n`) | UEC 数学 (school list / UEC 考纲) | In the app |
| --- | --- | --- |
| 1 Rational numbers | 延深小学算术、自然数的性质 (`uec-j1-math-arithmetic`, `uec-j1-math-natural`) | Both tracks |
| 2 Factors and multiples | 自然数的性质 | Both tracks |
| 3 Squares, roots, cubes | Arithmetic | KSSM lesson |
| 4 Ratios, rates and proportions | 比与比例 (arithmetic) | Both tracks |
| 5 Algebraic expressions | 代数式 (`uec-j1-math-algebra`) | Both tracks |
| 6 Linear equations | 一元一次方程式 | Both tracks |
| 7 Linear inequalities | Algebra (UEC 考纲; year not stated) | KSSM lesson |
| 8 Lines and angles | 几何的基本概念 (`uec-j1-math-geometry`) | Both tracks |
| 9 Basic polygons | 几何 | Both tracks |
| 10 Perimeter and area | 几何 | Both tracks |
| 11 Introduction to sets | 集合 (`uec-math-sets`; year not stated) | KSSM lesson |
| 12 Data handling | 统计 (`uec-math-statistics`; year not stated) | KSSM lesson |
| 13 Pythagoras theorem | Geometry (UEC 考纲; year not stated) | KSSM lesson |

Overlap: rational numbers, factors and multiples, ratio, algebraic expressions, linear equations, lines and
angles, polygons, perimeter and area. The UEC syllabus does not say which junior year teaches sets, statistics,
inequalities or Pythagoras, so the app only teaches those in the KSSM subject for now.

### 科学 (j1-science-zh, UEC) and Science (j1-science-en, KSSM)

| School 科学 (生化 `uec-j1-sci-bio-n`, 物理 `uec-j1-sci-phy-n`) | KSSM Form 1 (`kssm-f1-sci-n`) |
| --- | --- |
| 认识科学、实验室 | 1 Scientific investigation |
| 细胞 | 2 Cell as the basic unit of life |
| 感觉器官与反应 | 3 Coordination and response |
| 生殖、植物的一生 | 4 Reproduction |
| 物质、生活中的水与溶解 | 5 Matter |
| (not in the school 科学 list) | 6 The periodic table |
| (not in the school 科学 list) | 7 Air |
| 光 is not listed for 科学 | 8 Light and optics |
| 岩石与土壤、地球 | 9 Earth |
| 测量、声音、力与压强、水的密度、天体 | (not in KSSM Form 1) |

The school's English Science list (investigation, cell, matter, earth, light and optics, coordination and response,
reproduction) leaves out the periodic table and air. The app adds both to j1-science-en because they are KSSM
Form 1 chapters that lead to SPM; they are marked with KSSM codes only.

### History, Sejarah, 地理, Geografi

From the school page: 历史 (UEC) has six units (`uec-j1-hist-1..6`); Sejarah (KSSM) has five
(`kssm-f1-sej-1..5`: Pengenalan Ilmu Sejarah, Zaman Air Batu, Zaman Prasejarah, Tamadun Dunia dan Sumbangannya,
Pelaksanaan Kajian Kes). 地理 (UEC) has four topic groups (`uec-j1-geo-1..4`): reading maps and finding where we
live; Malaysia's landforms, climate and ecology; population, settlement and transport; and primary, secondary and
tertiary industry. Geografi (KSSM) has four (`kssm-f1-geo-1..4`): direction, position and sketch maps of Malaysia;
the Earth, landforms and drainage (Malaysia and Southeast Asia); population and settlement (Malaysia and Southeast
Asia); and water resources and domestic waste.

Lessons in 历史 (`j1-history-zh`), by UEC unit (12 December 2026: 17 lessons, each with a detailed lesson and
3–5 questions):

| Unit | Lessons | Lines up with KSSM Sejarah |
| --- | --- | --- |
| 1 历史和历史学习 | `j1-history-method`, `j1-history-time` (公元、世纪、年代) | `kssm-f1-sej-1` Pengenalan Ilmu Sejarah |
| 2 人类文明的起源与四大古文明 | `j1-history-civilisations`, `j1-history-prehistory`, `j1-history-mesopotamia-egypt`, `j1-history-indus-china` | `kssm-f1-sej-2..4` Zaman Air Batu, Prasejarah, Tamadun Dunia |
| 3 世界三大宗教 | `j1-history-religions`, `j1-history-buddhism`, `j1-history-christianity`, `j1-history-islam` | — |
| 4 15至17世纪马来半岛王国 | `j1-history-malay-kingdoms`, `j1-history-malacca-government` | — (Melaka is Form 2 KSSM) |
| 5 中国近代以前的政治与文化 | `j1-history-china`, `j1-history-qin-han`, `j1-history-china-heritage` | `kssm-f1-sej-4` Tamadun Dunia dan Sumbangannya |
| 6 欧洲近代以前的政治与文化 | `j1-history-europe`, `j1-history-greece-rome` | `kssm-f1-sej-4` Tamadun Dunia dan Sumbangannya |

Lessons in 地理 (`j1-geography-zh`), by UEC topic group (16 lessons):

| Topic group | Lessons | Lines up with KSSM Geografi |
| --- | --- | --- |
| 1 地图 | `j1-geo-map`, `j1-geo-direction` (方位角), `j1-geo-latlong` (经纬度), `j1-geo-scale` (比例尺) | `kssm-f1-geo-1` |
| 2 地形、气候与生态 | `j1-geo-physical`, `j1-geo-landforms`, `j1-geo-rivers`, `j1-geo-climate`, `j1-geo-ecosystems` | `kssm-f1-geo-2` (landforms, drainage) |
| 3 人口、聚落与交通 | `j1-geo-population`, `j1-geo-population-malaysia`, `j1-geo-settlements`, `j1-geo-transport` | `kssm-f1-geo-3` |
| 4 三级产业 | `j1-geo-economy`, `j1-geo-primary`, `j1-geo-secondary-tertiary` | — |

The school page lists units, not lesson-level detail, so the split into lessons is the app's own. Facts in the new
lessons were checked against museum, statistics-office, MetMalaysia and encyclopaedia sources; figures that sources
disagree on (for example the lengths of the Rajang and Pahang rivers, or the length of the North–South Expressway)
are left out rather than guessed. KSSM Sejarah Form 1 covers the Ice Age and prehistory in more detail than UEC
Junior One; Southeast Asian landforms and water and domestic waste (`kssm-f1-geo-4`) have no 地理 lesson yet.

### RBT, computing, music, art, PE, guidance

School programme only (`school-j1-rbt`, `school-j1-computing`, `school-j1-music`, `school-j1-art`, `school-j1-pe`,
`school-j1-guidance`). These lessons exist; their quiz questions are among the next top-ups.

## Caveats

- SPM is taken in Form 5. Form 1 KSSM is the start of that path; PT3 was abolished in 2022 and Form 1–3 use school-based UASA.
- The KSSM Science list comes from a study platform, not the ministry DSKP; check it against the DSKP if a chapter seems missing.
- UEC Junior Mathematics publishes one syllabus for three years. Topic order within Junior One follows the school page, not Dong Zong.
- Nothing here is an official exam specification. The school page is the authority for what Chong Hwa KL teaches in Junior One.
