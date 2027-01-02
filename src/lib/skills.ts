export interface SkillEntry {
  slug: string
  name: string
  description: string
  command: string
  example: string
  video?: { src: string; poster: string; caption: string }
  overview: string
  usage: string[]
  requirements: string[]
  sourceDir?: string
}

export function skillLinks({ slug, sourceDir = 'config/shared/agents/skills' }: SkillEntry) {
  const repo = 'https://github.com/vmarcosp/dotfiles'
  const path = `${sourceDir}/${slug}`
  return {
    directory: `${repo}/tree/main/${path}`,
    source: `${repo}/blob/main/${path}/SKILL.md`,
  }
}

export const skills: SkillEntry[] = [
  {
    slug: 'deliberate',
    name: 'Deliberate',
    description: 'Get an independent opinion before making a difficult decision.',
    command: '/deliberate',
    example: '/deliberate standard Should we split this change into two releases?',
    overview: 'I use Deliberate when an engineering decision deserves a second opinion. It briefs another agent with the evidence, options, and constraints, without revealing my preferred answer.',
    usage: [
      'Use quick for a reversible decision or a sanity check.',
      'Use standard for a difficult design call or a failed verification step.',
      'Use council for two independent opinions when the decision is expensive to reverse.',
      'Compare the opinions, choose an option, and record the reasoning.',
    ],
    requirements: [
      'An agent that can start independent sessions or a headless agent CLI.',
      'Access to the relevant repository and evidence for the decision.',
    ],
  },
  {
    slug: 'demo',
    name: 'Demo',
    description: 'Record a product walkthrough or capture an unedited browser test.',
    command: '/demo',
    example: '/demo Record a 20-second walkthrough of https://marcos.id/studio/goodies/ showing how to find a skill and copy its example.',
    video: {
      src: '/videos/demo.mp4',
      poster: '/videos/demo.webp',
      caption: 'I recorded this silent walkthrough with Demo. From the home page, I open Goodies, select Deliberate, and copy its example.',
    },
    overview: 'I use Demo to show how a feature works. For a walkthrough, I plan the clicks, scrolls, and close-ups. For QA, I keep the original timing, including loading screens and failed steps.',
    usage: [
      'Start with a URL and one task you want to show.',
      'For a walkthrough, rehearse the steps in Chromium and review the rendered MP4.',
      'For QA, run a Playwright flow with assertions. Keep the original WebM, MP4 copy, and event log together.',
    ],
    requirements: [
      'Bash, Node.js 20 or later, npm, FFmpeg with libx264, and ffprobe.',
      'The launcher installs the pinned dependencies and downloads Chromium if it cannot find a local copy.',
    ],
  },
  {
    slug: 'forge',
    name: 'Forge',
    description: 'Take a change from a task to a reviewed, green pull request.',
    command: '/forge',
    example: '/forge standard Add pagination to the search results',
    overview: 'Forge runs the engineering loop I use for small and medium changes. It plans, implements, reviews, fixes findings, and checks the pull request before handing it back.',
    usage: [
      'Use lite for a small change and one review.',
      'Use standard for the usual implementation and review loop.',
      'Use heavy for risky changes that need deeper planning, review, and QA.',
      'Override the model or effort for individual roles when the task calls for it.',
    ],
    requirements: [
      'A Git repository with a remote and an authenticated GitHub CLI.',
      'A coding agent with delegation and access to the repository checks.',
      'The project’s acceptance criteria, test commands, and pull request policy.',
    ],
  },
  {
    slug: 'notification',
    sourceDir: 'skills',
    name: 'Notification',
    description: 'Let an agent get your attention when it needs your input.',
    command: '/notification',
    example: 'notification "Review ready" "The tests passed. Take a look at the PR." --tone info',
    overview: 'I use this skill when an agent needs my attention while I work in another window. It sends a desktop notification for a decision, a blocked task, or a completed long-running operation.',
    usage: [
      'Use the info tone for progress and review requests.',
      'Use the alert tone for failures and urgent decisions.',
      'Ask your agent to send a notification or run the bundled script from a terminal.',
    ],
    requirements: [
      'Bash and a desktop session. To run the example as written, add the skill’s scripts directory to your PATH.',
      'osascript on macOS, or omarchy-notification-send or notify-send on Linux.',
    ],
  },
  {
    slug: 'orchestrate',
    sourceDir: 'config/macos/agents/skills',
    name: 'Orchestrate',
    description: 'Coordinate a multi-phase engineering run from an approved RFC.',
    command: '/orchestrate',
    example: '/orchestrate Prepare the run from the approved RFC',
    overview: 'I use Orchestrate for work that spans several sessions and phases. It prepares the run with Junji, supervises execution through Yokai, reviews each phase, and drives the final review and QA.',
    usage: [
      'Start with an approved RFC and a run ID.',
      'Prepare the phases, verification checks, models, and iteration limit.',
      'Watch the run and review each completed phase before proceeding.',
      'Finish with review, QA, and verification of the pull request.',
    ],
    requirements: [
      'Koi with the Junji and Yokai skills, the yokai CLI, and a configured model backend.',
      'A coding agent that can delegate tasks and monitor background runs.',
      'Bash on macOS or Linux, a Git worktree, and a private directory for run logs.',
    ],
  },
  {
    slug: 'pr-explainer',
    name: 'PR Explainer',
    description: 'Understand a pull request through diagrams, questions, and a short quiz.',
    command: '/pr-explainer',
    example: '/pr-explainer Explain the current pull request',
    overview: 'I use PR Explainer when I want to understand a change from the perspective of the person using the product. It reads the diff, explains the behavior in rounds, and gives me time to ask questions before moving on.',
    usage: [
      'Start with a pull request URL, number, or the diff on your current branch.',
      'Follow the overview and diagrams for the current round.',
      'Ask questions about the behavior or the code behind it.',
      'When you are ready, answer the quiz or skip it and move to the next round.',
    ],
    requirements: [
      'A coding agent with access to the actual diff and surrounding code.',
      'GitHub CLI access for remote pull requests.',
    ],
  },
]
