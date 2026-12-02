import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { byDateDesc, excerpt } from '../lib/content';

export async function GET(context) {
  const notes = await getCollection('notes', ({ data }) => !data.draft);
  const posts = await getCollection('blog', ({ data }) => !data.draft);

  const items = [
    ...posts.map((post) => ({
      id: post.id,
      data: post.data,
      title: post.data.title,
      description: post.data.summary ?? excerpt(post.body),
      link: `/blog/${post.id}/`,
    })),
    ...notes.map((note) => ({
      id: note.id,
      data: note.data,
      title: `Note: ${note.data.title}`,
      description: excerpt(note.body),
      link: `/notes/${note.id}/`,
    })),
  ].sort(byDateDesc);

  return rss({
    title: 'Sanjay Kumar Panda — Notes & Blog',
    description: 'Short engineering notes and full-read blog posts by Sanjay Panda.',
    site: context.site,
    items: items.map((item) => ({
      title: item.title,
      pubDate: item.data.date ?? new Date(),
      description: item.description,
      link: item.link,
    })),
  });
}
