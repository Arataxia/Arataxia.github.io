import { buildSearchIndex } from '../../lib/search';

export async function GET() {
  return Response.json(await buildSearchIndex('ja'));
}
