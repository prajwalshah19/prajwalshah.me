import { client } from './sanity';
import { visibleArticle } from './articleData';
import { PortableTextContent } from '../types/portableText';

export interface RecentItem {
  _id: string;
  _type: 'project' | 'article';
  title: string;
  slug: string;
  date: string;
  summary?: PortableTextContent | null;
}

export const getRecent = async (): Promise<RecentItem[]> =>
  client.fetch(`*[defined(slug.current) && defined(date) && (_type == "project" || (${visibleArticle} && comingSoon != true))] | order(date desc, _id asc)[0...3] {
    _id, _type, date,
    "title": coalesce(title, name),
    "slug": slug.current,
    "summary": coalesce(excerpt, description)
  }`);
