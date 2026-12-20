export const projects = [
  {
    name: "Scena",
    description: "An open-source tool for creating and reviewing HTML artifacts with coding agents.",
    label: "Creator",
    href: "https://scena.marcos.id",
  },
  {
    name: "yugen.nvim",
    description: "An elegant and minimalist dark theme for Neovim.",
    label: "Creator",
    href: "https://github.com/bettervim/yugen.nvim",
  },
  {
    name: "BetterTmux",
    description: "A TMUX framework that lets you configure TMUX with TypeScript and React.",
    label: "Creator",
    href: "https://github.com/bettervim/better-tmux",
  },
  {
    name: "FastCheckout",
    description: "VTEX's new Checkout platform as a service.",
    label: "Engineer",
    href: "https://www.youtube.com/watch?v=TDJG1aIUWec",
  },
  {
    name: "BetterVim",
    description: "Neovim distribution as a service.",
    label: "co-Creator",
    href: "https://bettervim.com",
  },
  {
    name: "ES2077",
    description: "The world's first ReScript course as an educational tool.",
    label: "co-Creator",
    href: "https://es77.dev",
  },
  {
    name: "Ancestor",
    description: "Primitive UI library and utility-first toolkit for ReScript.",
    label: "Creator",
    href: "https://github.com/rescriptbr/ancestor",
  },
  {
    name: "ReForm",
    description: "ReScript and React library for enhancing forms.",
    label: "Maintainer",
    href: "https://github.com/rescriptbr/reform",
  },
  {
    name: "ReSchema",
    description: "Schema validation library for ReScript.",
    label: "Maintainer",
    href: "https://github.com/rescriptbr/reschema",
  },
]

export const featured = [
  {
    name: "ReScript in Practice — pt. I",
    description: "Vedovelli's Youtube Channel",
    label: "Talk",
    href: "https://www.youtube.com/watch?v=koN94Wc_DTc",
  },
  {
    name: "ReScript in Practice — pt. II",
    description: "Vedovelli's Youtube Channel",
    label: "Talk",
    href: "https://www.youtube.com/watch?v=vzgAS3W-l2w",
  },
  {
    name: "What's ReScript?",
    description: "Lukin Co's Youtube Channel",
    label: "Talk",
    href: "https://www.youtube.com/watch?v=tNgyRo2fhwU",
  },
  {
    name: "ReScript: EcmaScript 2077",
    description: "React Conf Brazil",
    label: "Talk",
    href: "https://www.youtube.com/watch?v=ZY4n7B0pZFw",
  },
  {
    name: "An Introduction to ReScript",
    description: "Taverna da Programação",
    label: "Podcast",
    href: "https://open.spotify.com/episode/2vwK5oQRaHNtWe7bwdwVHk",
  },
  {
    name: "ReScript The Bet of Millions",
    description: "Front in Floripa",
    label: "Talk",
    href: "https://pitchdeck.hypermatic.com/slides/la1dou1306210?token=Mmc3WTN3UXNeSWRjcjI%3D",
  },
  {
    name: "Marcos Oliveira's Dotfiles",
    description: ".Dotfiles Newsletter",
    label: "Article",
    href: "https://dotfiles.substack.com/p/37-marcos-vinicius-oliveira-pereira",
  },
]

export type CatalogKind = 'projects' | 'featured' | 'snippets' | 'writing' | 'goodies' | 'skills'

export interface CatalogEntry {
  name: string
  description: string
  label: string
  href: string
  date?: string
}

export function itemList(entries: CatalogEntry[], site: URL, kind: CatalogKind, name?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: entries.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: entry.name,
        description: kind === 'featured' ? entry.name : entry.description,
        author: { '@type': 'Person', name: 'Marcos Oliveira' },
        url: new URL(entry.href, site).href,
        dateCreated: kind === 'snippets' ? entry.date : undefined,
      },
    })),
  }
}
