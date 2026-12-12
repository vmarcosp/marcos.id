import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import writingMarkup from './src/lib/writing-markup.mjs'

export default defineConfig({
  site: 'https://marcos.id',
  output: 'static',
  compressHTML: true,
  integrations: [mdx()],
  markdown: {
    processor: unified({ rehypePlugins: [writingMarkup], smartypants: false }),
  },
  vite: { plugins: [tailwindcss()] },
})
