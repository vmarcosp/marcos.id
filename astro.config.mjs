import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import writingMarkup from './src/lib/writing-markup.mjs'

const writingPreview = process.env.WRITING_PREVIEW === '1'

export default defineConfig({
  site: 'https://marcos.id',
  output: 'static',
  compressHTML: true,
  outDir: writingPreview ? './.writing-preview' : './dist',
  integrations: [
    mdx(),
    ...(writingPreview ? [{
      name: 'private-writing-preview',
      hooks: {
        'astro:config:setup': ({ injectRoute }) => {
          injectRoute({ pattern: '/writing', entrypoint: './src/preview/writing/index.astro' })
          injectRoute({ pattern: '/writing/[slug]', entrypoint: './src/preview/writing/[slug].astro' })
        },
      },
    }] : []),
  ],
  markdown: {
    processor: unified({ rehypePlugins: [writingMarkup], smartypants: false }),
  },
  vite: { plugins: [tailwindcss()] },
})
