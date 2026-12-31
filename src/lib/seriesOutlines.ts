import type { Lang } from './i18n';

export interface SeriesOutlineSection {
  code: string;
  title: Record<Lang, string>;
  routes?: string[];
  children?: SeriesOutlineSection[];
}

// Declarative reading-order outline for series archive pages, keyed by category ID.
export const seriesOutlines: Record<number, SeriesOutlineSection[]> = {
  334: [
    {
      code: '0',
      title: {
        ko: 'MBTI의 인지역학',
        en: 'Cognitive Mechanics of MBTI',
        ja: 'MBTIの認知力学',
      },
      routes: ['/ataraxia/28/'],
    },
    {
      code: '1',
      title: {
        ko: 'MBTI의 4가지 기본 척도',
        en: 'The Four Basic Dichotomies',
        ja: 'MBTIの4つの基本指標',
      },
      routes: ['/ataraxia/618/', '/ataraxia/882/', '/ataraxia/888/', '/ataraxia/913/'],
    },
    {
      code: '2',
      title: {
        ko: '유형역동',
        en: 'Type Dynamics',
        ja: 'タイプ力学（類型力動）',
      },
      routes: [
        '/ataraxia/924/',
        '/ataraxia/929/',
        '/ataraxia/947/',
        '/ataraxia/957/',
        '/ataraxia/982/',
        '/ataraxia/996/',
      ],
    },
    {
      code: '3',
      title: {
        ko: '8기능 기본',
        en: 'Fundamentals of the 8 Functions',
        ja: '8機能の基本',
      },
      children: [
        {
          code: '3-1',
          title: {
            ko: '주체감각(Si)과 객체감각(Se)',
            en: 'Subjective Sensing (Si) vs Objective Sensing (Se)',
            ja: '主体感覚(Si)と客体感覚(Se)',
          },
          routes: ['/ataraxia/1019/', '/ataraxia/1027/', '/ataraxia/1035/', '/ataraxia/1069/'],
        },
        {
          code: '3-2',
          title: {
            ko: '주체직관(Ni)과 객체직관(Ne)',
            en: 'Subjective Intuition (Ni) vs Objective Intuition (Ne)',
            ja: '主体直観(Ni)と客体直観(Ne)',
          },
          routes: ['/ataraxia/1193/', '/ataraxia/1201/'],
        },
      ],
    },
  ],
};
