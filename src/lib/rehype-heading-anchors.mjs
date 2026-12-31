import { visit } from 'unist-util-visit';
import { toText } from 'hast-util-to-text';

// Rende i titoli h2 e h3 link a sé stessi, nelle pagine Markdown con
// `ancore: true` nel frontmatter. L'id è senza accenti, per avere URL leggibili.
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export default function rehypeHeadingAnchors() {
  return (tree, file) => {
    if (!file.data.astro?.frontmatter?.ancore) return;

    visit(tree, 'element', (node) => {
      if (node.tagName !== 'h2' && node.tagName !== 'h3') return;
      const id = slugify(toText(node));
      node.properties.id = id;
      node.properties.className = ['scroll-offset-header'];
      node.children = [
        {
          type: 'element',
          tagName: 'a',
          properties: { href: `#${id}`, className: ['heading-anchor'] },
          children: node.children,
        },
      ];
    });
  };
}
