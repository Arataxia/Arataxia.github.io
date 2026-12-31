export const site = {
  name: 'ἀταραξίa',
  tagline: 'Life with Ataraxia',
  author: '견유',
  companionSites: [
    {
      name: '연구 · 전공 아카이브',
      desc: '계산광학·ONN 연구, 논문 해설, 전공 스터디 노트',
      // 전문가 사이트 배포 주소가 확정되면 아래 URL만 채우면 바로 외부 링크로 활성화됩니다.
      url: '',
    },
  ],
  socials: [
    { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@kyeon_yu' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/kyeon_yu' },
    { id: 'threads', label: 'Threads', url: 'https://www.threads.net/@kyeon_yu' },
  ] as const,
};
