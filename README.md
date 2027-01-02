# marcos.id

My personal site for projects, technical snippets, agent skills, talks, and longer notes. Astro builds the site as static HTML. TypeScript handles the interactions and Tailwind supplies the shared layout utilities.

## Local development

Use Node.js 22.23.4 or later and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm check` for type diagnostics. Run `pnpm build` and `pnpm preview` to inspect the production output. Deploy the contents of `dist/` to a static host that serves directory indexes and uses `404.html` for missing paths.

## Publishing

Add an article under `articles/` using a lowercase, kebab-case filename and a Markdown or MDX extension. The filename becomes its URL under `/writing/`.

```yaml
---
title: A place for the longer note
description: Snippets stay short. This is where a note can take a minute.
date: "2026-09-26"
---
```

Add technical snippets under `src/content/snippets/`. Follow an existing file for its index label, title, category, description, date, and order. Snippets and skills appear in Goodies at `/studio/goodies/`. Add a skill to `src/lib/skills.ts` with its published skill name as the slug, invocation, example, and requirements. The detail page derives the source link and install command from the slug and source directory (config/shared/agents/skills by default). Verify the command in a clean project before publishing. Both have individual pages and appear in the sitemap. Writing is a private preview. Run `WRITING_PREVIEW=1 pnpm build` and `WRITING_PREVIEW=1 pnpm preview`, then open `/writing/`. The preview builds into `.writing-preview/`. Only `dist/` goes to the public host.

Project and featured entries live in `src/lib/catalog.ts`. Design decisions live in [DESIGN.md](DESIGN.md).
