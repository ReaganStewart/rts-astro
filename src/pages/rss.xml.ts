import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedWriting } from '../lib/writing';

export async function GET(context: APIContext) {
  const posts = await getPublishedWriting();
  return rss({
    title: 'RTS AI · Writing',
    description: 'Articles and think pieces by Reagan Stewart on owning your software, practical AI, and careful engineering for smaller businesses.',
    site: context.site ?? 'https://reaganstewart.com',
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.example ? '[Example placeholder] ' + post.data.title : post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedDate,
      categories: [post.data.category],
      author: 'Reagan Stewart',
      link: '/writing/' + post.id + '/',
    })),
    customData: '<language>en-us</language>',
  });
}
