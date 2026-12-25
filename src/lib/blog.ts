import { getCollection } from 'astro:content';
import wordpress from '../wordpress.json';

export const { terms } = wordpress;
const categories = new Map(terms.category.map(term => [term.id, term]));

function categoryDepth(id: number): number {
  const parent = categories.get(id)?.parent;
  return parent ? 1 + categoryDepth(parent) : 0;
}

export function primaryCategory(ids: number[]) {
  return terms.category
    .filter(term => ids.includes(term.id))
    .sort((a, b) => categoryDepth(b.id) - categoryDepth(a.id))[0];
}

export const fallbackImage = '/uploads/2025/10/castle-and-sea.png';
export const posts = async () => (await getCollection('posts')).sort(
  (a, b) => b.data.date.getTime() - a.data.date.getTime(),
);
export const pageLink = (page: number) => page === 1 ? '/' : '/page/' + page + '/';
