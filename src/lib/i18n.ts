export type Lang = 'ko' | 'en' | 'ja';
export const LANGS: Lang[] = ['ko', 'en', 'ja'];

export function stripLangPrefix(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : '/' + pathname;
  const match = clean.match(/^\/(en|ja)(\/.*)?$/);
  if (!match) return clean;
  return match[2] || '/';
}

export function withLang(pathname: string, lang: Lang): string {
  const base = stripLangPrefix(pathname);
  if (lang === 'ko') return base;
  return base === '/' ? `/${lang}/` : `/${lang}${base}`;
}

export function localeTag(lang: Lang): string {
  return lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-US' : 'ja-JP';
}

export const categoryNames: Record<number, Record<Lang, string>> = {
  1: { ko: '0. 공지사항', en: '0. Notice', ja: '0. お知らせ' },
  324: { ko: '1. 향유/비평', en: '1. Enjoyment / Critique', ja: '1. 享有・批評' },
  328: { ko: '1.1 독서기록', en: '1.1 Reading Notes', ja: '1.1 読書記録' },
  326: { ko: '2. 사유/생산', en: '2. Thought / Creation', ja: '2. 思惟・生産' },
  334: { ko: '2.1 MBTI의 인지역학', en: '2.1 Cognitive Mechanics of MBTI', ja: '2.1 MBTIの認知力学' },
  223: { ko: '3. 관리/수행', en: '3. Care / Practice', ja: '3. 管理・修行' },
  229: { ko: '3.1 영양보급', en: '3.1 Nutrition', ja: '3.1 栄養補給' },
  225: { ko: '3.2 육체단련', en: '3.2 Physical Training', ja: '3.2 肉体鍛錬' },
  227: { ko: '3.3 정신수행', en: '3.3 Mental Practice', ja: '3.3 精神修行' },
  233: { ko: '3.4 생체실험', en: '3.4 Self-Experiments', ja: '3.4 生体実験' },
  400: { ko: '4. 유희/탐닉', en: '4. Play / Immersion', ja: '4. 遊戯・耽溺' },
  401: { ko: '4.1 게임', en: '4.1 Games', ja: '4.1 ゲーム' },
  402: { ko: '4.2 문화/음악', en: '4.2 Culture & Music', ja: '4.2 文化・音楽' },
  403: { ko: '4.3 스포츠', en: '4.3 Sports', ja: '4.3 スポーツ' },
};

export function categoryLabel(id: number, fallback: string, lang: Lang): string {
  return categoryNames[id]?.[lang] ?? fallback;
}

export const ui = {
  author: { ko: '견유', en: 'Gyeonyu', ja: '犬儒 (견유)' },
  skip: { ko: '본문으로', en: 'Skip to content', ja: '本文へスキップ' },
  nav: {
    aria: { ko: '주 메뉴', en: 'Main navigation', ja: 'メインメニュー' },
    about: { ko: '소개', en: 'About', ja: '紹介' },
    sitemap: { ko: '사이트 맵', en: 'Sitemap', ja: 'サイトマップ' },
    search: { ko: '검색', en: 'Search', ja: '検索' },
  },
  home: {
    notice: { ko: 'Notice', en: 'Notice', ja: 'Notice' },
    recent: { ko: 'Recent Posts', en: 'Recent Posts', ja: 'Recent Posts' },
    empty: { ko: '게시된 글이 없습니다.', en: 'No posts published yet.', ja: 'まだ投稿がありません。' },
    pageAria: { ko: '페이지', en: 'Pagination', ja: 'ページ移動' },
  },
  toc: {
    title: { ko: '목차', en: 'Contents', ja: '目次' },
  },
  archive: {
    viewAria: { ko: '보기 방식', en: 'View mode', ja: '表示形式' },
    outlineView: { ko: '목차 보기', en: 'Outline', ja: '目次表示' },
    gridView: { ko: '카드 보기', en: 'Cards', ja: 'カード表示' },
    ungrouped: { ko: '기타 글', en: 'Other Posts', ja: 'その他の記事' },
    badgeNew: { ko: 'NEW', en: 'NEW', ja: 'NEW' },
    badgeUpdated: { ko: 'UPDATED', en: 'UPDATED', ja: 'UPDATED' },
  },
  revision: {
    updatedLabel: { ko: '수정', en: 'Updated', ja: '更新' },
    historyTitle: { ko: '버전 이력', en: 'Version History', ja: '改訂履歴' },
    colVersion: { ko: '버전', en: 'Version', ja: '版' },
    colDate: { ko: '날짜', en: 'Date', ja: '日付' },
    colSummary: { ko: '변경 내용 및 이유', en: 'Changes & Reason', ja: '変更内容と理由' },
    colLink: { ko: '보기', en: 'View', ja: '確認' },
    initialNote: { ko: '초판 작성', en: 'Initial version', ja: '初版公開' },
    currentVersion: { ko: '현재 버전', en: 'Current', ja: '最新版' },
    checkVersion: { ko: '확인하기', en: 'View', ja: '確認する' },
    changedLabel: { ko: '바뀐 내용', en: 'What changed', ja: '変更内容' },
    reasonLabel: { ko: '바꾼 이유', en: 'Why', ja: '変更理由' },
    viewPrevious: { ko: '이전 버전 아카이브 보기', en: 'View archived version', ja: '旧版アーカイブを見る' },
    jumpToHistory: { ko: '이력 보기', en: 'History', ja: '履歴' },
    archiveBannerPrefix: {
      ko: '이 글은 수정 전 아카이브 버전입니다',
      en: 'You are viewing an archived earlier version',
      ja: 'このページは改訂前のアーカイブ版です',
    },
    backToLatest: {
      ko: '최신 버전으로 이동',
      en: 'Go to latest version',
      ja: '最新版へ戻る',
    },
  },
  adjacent: {
    aria: { ko: '이전 글과 다음 글', en: 'Previous and next posts', ja: '前後の記事' },
    prev: { ko: '← 이전 글', en: '← Previous', ja: '← 前の記事' },
    next: { ko: '다음 글 →', en: 'Next →', ja: '次の記事 →' },
  },
  related: {
    prev: { ko: '« 이전', en: '« Prev', ja: '« 前へ' },
    next: { ko: '다음 »', en: 'Next »', ja: '次へ »' },
  },
  sidebar: {
    categoryAria: { ko: '블로그 카테고리', en: 'Blog categories', ja: 'ブログカテゴリー' },
    sitesAria: { ko: '그 외 사이트', en: 'Other sites', ja: 'その他のサイト' },
    socialAria: { ko: '소셜 링크', en: 'Social links', ja: 'ソーシャルリンク' },
    comingSoon: { ko: '(오픈 예정)', en: '(Coming Soon)', ja: '(公開予定)' },
    pendingSuffix: { ko: '(준비 중)', en: '(Coming Soon)', ja: '(準備中)' },
    researchSiteName: {
      ko: '전공/연구 아카이브',
      en: 'Research Archive',
      ja: '研究・専攻アーカイブ',
    },
    researchSiteDesc: {
      ko: '계산광학·ONN 연구, 논문 해설, 전공 스터디 노트',
      en: 'Computational optics, ONN research, paper explainers & study notes',
      ja: '計算光学・ONN研究、論文解説、専攻スタディノート',
    },
  },
  translation: {
    autoBanner: {
      ko: '',
      en: 'Auto-translated from Korean (manual refinement planned).',
      ja: '韓国語からの自動翻訳です（今後手動で校正予定）。',
    },
    fallbackBanner: {
      ko: '',
      en: 'English translation is being prepared — displaying the Korean original for now.',
      ja: '日本語訳を準備中のため、現在は韓国語原文を表示しています。',
    },
    readOriginal: {
      ko: '한국어 원문',
      en: 'Read Korean original',
      ja: '韓国語原文を見る',
    },
  },
  search: {
    title: { ko: '검색', en: 'Search', ja: '検索' },
    label: { ko: '제목 또는 본문', en: 'Title or content', ja: 'タイトルまたは本文' },
    button: { ko: '검색', en: 'Search', ja: '検索' },
    searching: { ko: '검색 중…', en: 'Searching…', ja: '検索中…' },
    empty: { ko: '검색 결과가 없습니다.', en: 'No matching results.', ja: '検索結果がありません。' },
    countSuffix: { ko: '개 검색 결과', en: ' results', ja: '件の結果' },
    error: {
      ko: '검색 데이터를 불러오지 못했습니다. 다시 시도해 주세요.',
      en: 'Could not load the search index. Please try again.',
      ja: '検索データを読み込めませんでした。もう一度お試しください。',
    },
  },
} as const;
