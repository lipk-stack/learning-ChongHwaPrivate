import type { SourceReference } from '../types';

export const sources: SourceReference[] = [
  {
    id: 'chkl-2027-enrolment',
    title: '隆中华 2027 学年初一新生招生资讯',
    url: 'https://www.chonghwakl.edu.my/2026/05/04/20260504-jiaowuchu-chklzhaosheng-news/',
    note: '确认吉隆坡校本部招生、五科 UASA 保送参考与 2026-10-03 新生评估日期。',
    verifiedAt: '2026-07-18',
  },
  {
    id: 'chkl-junior-one-curriculum',
    title: '吉隆坡中华独中初一课程简介',
    url: 'https://www.chonghwakl.edu.my/%E5%88%9D%E4%B8%80%E8%AF%BE%E7%A8%8B%E7%AE%80%E4%BB%8B/',
    note: '初一各科、课本、主题及评量形式的主要学校来源。',
    verifiedAt: '2026-07-18',
  },
  {
    id: 'chkl-dual-track',
    title: '隆中华双轨制课程说明',
    url: 'https://www.chonghwakl.edu.my/dept-main/odept-bkurikulum/dept-bkurikulum-shuangguizhi/',
    note: '说明独中统考与政府课程并行，以及各科出题与作答语言。',
    verifiedAt: '2026-07-18',
  },
  {
    id: 'entrance-practice-scope',
    title: '入学评估能力准备范围',
    note: '以六年级五科核心能力与学校历届新生考试科目作练习规划；不是校方公布的 2027 考试范围。',
    verifiedAt: '2026-07-18',
  },
  {
    id: 'kssm-dskp-math-f1',
    title: 'KSSM Mathematics Form 1 DSKP (KPM, 2016)',
    url: 'https://asiemodel.net/wp-content/uploads/2022/08/DSKP-Mathematics-Form-1.pdf',
    note: 'Ministry of Education curriculum and assessment standard: 13 Form 1 topics from Rational Numbers to the Pythagoras Theorem. Read from a hosted copy of the official document.',
    verifiedAt: '2026-12-12',
  },
  {
    id: 'kssm-science-f1',
    title: 'KSSM Science Form 1 chapter list',
    url: 'https://app.pandai.org/app/learn/kssm-f1/kssm-sc',
    note: 'Nine Form 1 chapters (Scientific Investigation to Earth). Seven of them also appear on the Chong Hwa KL English-track Science list.',
    verifiedAt: '2026-12-12',
  },
  {
    id: 'uec-math-syllabus-2026',
    title: '马来西亚全国华文独中初中统一考试 数学 考试纲要（2026 年）',
    url: 'https://uec.dongzong.my/wp-content/uploads/2026/07/J04-2026-0623.pdf',
    note: '董总初中统考数学范围：算术、代数、几何、统计、集合论。考纲涵盖初中三年，没有标明各年级内容。',
    verifiedAt: '2026-12-12',
  },
  {
    id: 'chkl-entrance-past-papers',
    title: '隆中华小六历届入学试题（修订版）整理题库',
    note: '2026 年 6 月整理的 283 题与 4 篇阅读理解，作为升初一的衔接复习，不代表初一考试范围。',
    verifiedAt: '2026-06-28',
  },
];

export const sourceMap = new Map(sources.map((source) => [source.id, source]));

