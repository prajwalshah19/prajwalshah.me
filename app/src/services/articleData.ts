import { client } from './sanity';
import { PortableTextContent } from '../types/portableText';

export interface Article {
  _id: string;
  title: string;
  slug: { current: string };
  excerpt?: PortableTextContent | null;
  date?: string | null;
  link?: string | null;
  content?: string | null;
  comingSoon?: boolean;
}

export type ArticleSummary = Pick<
  Article,
  '_id' | 'title' | 'slug' | 'excerpt' | 'date' | 'comingSoon'
>;

// Temporarily hide this article without deleting its CMS content. Remove to restore.
const visibleArticle = `_type == "article" && slug.current != "but-what-about-the-consumer"`;

export const getArticleSummaries = async (): Promise<ArticleSummary[]> => {
  const query = `*[${visibleArticle} && defined(slug.current)] | order(date desc, _id asc) {
    _id, title, slug, excerpt, date, comingSoon
  }`;
  const articles = await client.fetch<ArticleSummary[]>(query);
  return articles;
};

export const getArticles = async (): Promise<Article[]> => {
  const query = `*[${visibleArticle}] | order(date desc) {
      _id,
      title,
      slug,
      excerpt,
      date,
      link,
      comingSoon,
      content
    }`;
  return await client.fetch(query);
};

export const getArticleBySlug = async (
  slug: string
): Promise<Article | null> => {
  const query = `*[${visibleArticle} && slug.current == $slug][0] {
      _id,
      title,
      slug,
      excerpt,
      date,
      link,
      comingSoon,
      content
    }`;
  const article = await client.fetch<Article | null>(query, { slug });
  return article;
};
