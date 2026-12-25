// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';

const base = '/';

/** Rewrites absolute "/..." markdown image and link paths so they resolve under `base`. */
function rewriteInternalPaths() {
  return (tree) => {
    function visit(node) {
      if ((node.type === 'image' || node.type === 'link') && typeof node.url === 'string' && node.url.startsWith('/')) {
        node.url = (base + '/' + node.url).replace(/\/{2,}/g, '/');
      }
      if (node.children) node.children.forEach(visit);
    }
    visit(tree);
  };
}

/** Opens external links (live demos, source recipes, etc.) in a new tab; internal "/..." links stay in the same tab. */
function externalLinksInNewTab() {
  return (tree) => {
    function visit(node) {
      if (node.type === 'element' && node.tagName === 'a' && /^https?:\/\//i.test(node.properties?.href ?? '')) {
        node.properties.target = '_blank';
        node.properties.rel = 'noopener noreferrer';
      }
      if (node.children) node.children.forEach(visit);
    }
    visit(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://chrisrangelux.com',
  base,
  // Old Squarespace URLs that still get visits. Any other /home/... path is caught in 404.astro.
  redirects: {
    '/home': '/',
    '/about-dsaefa': '/about/',
    '/home/olaiyas-cradle-capital-one-design-pro-bono': '/work/olaiyas-cradle/',
    '/home/coding-journey-pathway': '/work/',
    '/home/service-design-in-the-classroom-98': '/work/',
  },
  integrations: [mdx(), sitemap()],
  // Astro 7 defaults to 'jsx', which drops the spaces between inline elements on separate lines.
  compressHTML: true,
  vite: {
    build: {
      // Vite 8's default target rewrites media queries to range syntax and drops -webkit-backdrop-filter,
      // which breaks mobile layouts on Safari before 16.4. This is Vite 7's default target.
      cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16.0'],
    },
  },
  markdown: {
    // Astro 7's default processor doesn't run remark/rehype plugins; unified() does.
    processor: unified({
      remarkPlugins: [rewriteInternalPaths],
      rehypePlugins: [externalLinksInNewTab],
    }),
  },
});
