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
];

export const sourceMap = new Map(sources.map((source) => [source.id, source]));

