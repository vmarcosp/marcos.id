# Working on marcos.id

Read `DESIGN.md` and `PRODUCT.md` before changing the interface or published content.

## Build

- Use pnpm with the Node.js version range in `package.json`.
- Run `pnpm dev` for local development. Astro compiles pages, TypeScript, MDX, and Tailwind together.
- Run `pnpm check` and `pnpm build` before finishing a change. Use `pnpm preview` to inspect the static output in `dist/`.
- Keep URLs compatible with existing inbound links. The deployment serves directory indexes and a custom `404.html`.

## Pages and content

- Place shared document metadata, navigation and the footer in `src/layouts/Layout.astro`.
- Use the catalog component for Projects, Featured, Snippets, and Writing. Detail pages share the reading layout.
- Put article sources in `articles/<slug>.md(x)`. Require a title, description, and ISO date. Use kebab-case slugs. Prefix a draft filename with an underscore.
- Put snippets in `src/content/snippets/`. Their frontmatter defines the index entry. Snippets feed the public sitemap. Keep Writing routes in `src/preview/writing/` and out of the public menu and build.
- Edit project and featured data in `src/lib/catalog.ts`. Keep the original English copy and link destinations when editing the presentation.

## Interaction

Render text, navigation, and illustrations in the static document. Enhance the home sculpture and catalog engravings in the browser. Respect reduced motion and verify pointer, touch, and keyboard behavior. Check the smallest supported layout with long titles and code blocks.
