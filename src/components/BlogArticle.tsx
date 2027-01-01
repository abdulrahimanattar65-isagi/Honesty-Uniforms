import { Link, useParams } from 'react-router-dom';
import articles from '../data/blogArticles.json';
import { content } from '../data/content';
import { SectionCTA } from './SectionCTA';
import './blog-article.css';

export function BlogArticle() {
  const { slug } = useParams();
  const article = articles.find(item => item.slug === slug);
  if (!article) return <section className="page-width section-space"><h1>Article not found</h1><Link className="text-link" to="/">Back to home</Link></section>;
  const insight = content.blogs.items.find(item => new URL(item.url).pathname === `/blog/${slug}`);
  return <><article className="blog-article page-width section-space">
    <Link className="text-link" to="/">Back to home</Link>
    <header><p className="eyebrow">Insights &amp; Updates</p><h1>{article.title}</h1><p className="blog-article-meta">{article.date && <time dateTime={article.date}>{article.dateLabel}</time>}<span>Business</span></p></header>
    {insight && <img className="blog-article-cover" src={insight.image} alt={article.title} width="1200" height="800" />}
    <div className="blog-article-body" dangerouslySetInnerHTML={{ __html: article.html }} />
  </article><SectionCTA heading="Put these ideas into your team’s uniforms." description="Explore our collections or speak with us about uniforms designed around your organization." label="Discuss your uniforms" showProducts /></>;
}
