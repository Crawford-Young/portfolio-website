import type { Project, ProjectCategory } from '@/types'

export const projectSections: ReadonlyArray<{
  readonly category: ProjectCategory
  readonly title: string
}> = [
  { category: 'web', title: 'Web, apps and tools' },
  { category: 'games', title: 'Games' },
]

export const projects: Project[] = [
  {
    slug: 'component-library',
    category: 'web',
    title: '@crawfordyoung/ui Component Library',
    description:
      'Production-quality React component library built on Radix UI primitives, styled with Tailwind CSS and CVA. Components ship with tests, Storybook stories and automated accessibility checks.',
    tech: ['React', 'TypeScript', 'Radix UI', 'Storybook', 'CVA'],
    url: 'https://ui.crawfordyoung.dev',
    repo: 'https://github.com/Crawford-Young/component-library',
    npm: 'https://www.npmjs.com/package/@crawfordyoung/ui',
    flagship: true,
    pitch:
      'A production React component library built on Radix primitives — tested, checked for accessibility, and documented in Storybook.',
    ctaLabel: 'Open Storybook',
    screenshot: {
      src: '/screenshots/ui.png',
      width: 1440,
      height: 900,
      alt: "The library's Storybook, open on its page of color tokens, with the component list beside it.",
    },
  },
  {
    slug: 'strate',
    category: 'web',
    title: 'Strate',
    description:
      'A desktop app that draws running Claude Code agents as a live tree, showing who is working, what each one costs and which one is waiting on you, plus an audit of past work.',
    tech: ['Rust', 'Tauri', 'React', 'TypeScript', 'SQLite'],
    repo: 'https://github.com/Crawford-Young/strate',
    inProgress: true,
  },
  {
    slug: 'edge-deck',
    category: 'web',
    title: 'edge-deck',
    description:
      'A fullscreen touch app for a 2560 by 720 strip display, with one setup for running a stream through OBS and another for keeping an eye on Claude Code agents and GitHub.',
    tech: ['Rust', 'Tauri', 'React', 'TypeScript', 'd3-force'],
    repo: 'https://github.com/Crawford-Young/edge-deck',
    inProgress: true,
    screenshot: {
      src: '/screenshots/edge-deck.png',
      width: 2560,
      height: 720,
      alt: "edge-deck's Code view: two agents waiting for an answer, a graph of running agents, and a list of GitHub pull requests and issues.",
      caption: 'The Code view, with sample data.',
    },
  },
  {
    slug: 'carsickyak-site',
    category: 'web',
    title: 'CarsickYak',
    description:
      'The home page for my CarsickYak streaming channel, with a live badge, the latest videos, a page of song covers and a ladder tracking my climbs back to old peak ranks.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', '@crawfordyoung/ui', 'Zod', 'Playwright'],
    url: 'https://carsickyak.crawfordyoung.dev',
    repo: 'https://github.com/Crawford-Young/carsickyak-site',
    screenshot: {
      src: '/screenshots/carsickyak.jpg',
      width: 1440,
      height: 640,
      alt: "CarsickYak's home page: the yak logo over a mountain sunset, the line 'chief vibe officer', and a badge saying the stream is offline.",
    },
  },
  {
    slug: 'claude-config',
    category: 'web',
    title: 'claude-config',
    description:
      'My public setup for working with Claude Code: layered project standards, written workflows, narrow agent roles and small Node hooks, with a setup script and tests that run on every push.',
    tech: ['Node.js', 'JavaScript', 'Bash', 'PowerShell', 'Claude Code'],
    repo: 'https://github.com/Crawford-Young/claude-config',
  },
  {
    slug: 'creator-coach',
    category: 'web',
    title: 'Creator Coach',
    description:
      "A creator dashboard that collects Twitch and YouTube numbers once a day and charts them on one page, next to an eight-step questionnaire meant for the coaching half that isn't built yet.",
    tech: ['Next.js', 'TypeScript', 'MongoDB', 'Auth.js', 'D3', 'Zod'],
    repo: 'https://github.com/Crawford-Young/creator-coach',
    inProgress: true,
    screenshot: {
      src: '/screenshots/creator-coach.png',
      width: 1440,
      height: 900,
      alt: "Creator Coach's overview page: Twitch follower and YouTube subscriber counts with trend lines, and charts of both over 90 days.",
      caption: 'The overview page, with sample data.',
    },
  },
  {
    slug: 'portfolio-website',
    category: 'web',
    title: 'Portfolio Website',
    description:
      'Personal website built with Next.js and @crawfordyoung/ui, with a few motion effects. Deployed on Vercel.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    url: 'https://crawfordyoung.dev',
    repo: 'https://github.com/Crawford-Young/portfolio-website',
  },
  {
    slug: 'cybond',
    category: 'web',
    title: 'Cybond',
    description:
      'A week calendar for your habits, with a social layer — weekly targets, an AI assistant that proposes events you approve, optional Google Calendar connection, and schedule sharing with per-event privacy.',
    tech: ['Next.js', 'TypeScript', 'AI SDK', 'Neon', 'Drizzle', 'Auth.js', 'Stripe'],
    url: 'https://cybond.crawfordyoung.dev',
    flagship: true,
    pitch:
      'A week calendar for the habits you want to keep. Give each one a weekly target, let Cy, the built-in AI assistant, propose events you approve, and share your week with friends at the level of detail you choose.',
    ctaLabel: 'Try it live',
    screenshot: {
      src: '/screenshots/cybond.png',
      width: 1440,
      height: 900,
      alt: "Cybond's week calendar, filled with color-coded events such as morning runs, deep work and gym sessions.",
      caption: 'The week calendar, with sample data.',
    },
  },
  {
    slug: 'web-dev-club',
    category: 'web',
    title: 'Web Dev Weekly Projects',
    description: 'Weekly project challenges for the Auburn University Web Development Club.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/Crawford-Young/WebDev',
  },
  {
    slug: 'ai-chess-bot',
    category: 'web',
    title: 'Chess Puzzle Generator',
    description:
      "AI that analyses player game history and assigns personalised puzzles targeting each player's weaknesses.",
    tech: ['Python', 'AI/ML'],
  },
  {
    slug: 'instrument-tuner',
    category: 'web',
    title: "Cy's Music",
    description:
      'Browser music toolkit — chromatic tuner, note detector, metronome, and Metronome Duel, a head-to-head tempo battle game.',
    tech: ['Next.js', 'TypeScript', 'Web Audio'],
    url: 'https://music.crawfordyoung.dev',
    repo: 'https://github.com/Crawford-Young/InstrumentTuner',
    flagship: true,
    pitch:
      'Tune up, keep time, then settle it in Metronome Duel — a head-to-head tempo battle with health bars and a multiplier that grows with every round you win. A full music toolkit, right in the browser.',
    ctaLabel: 'Open the app',
    screenshot: {
      src: '/screenshots/tuner.png',
      width: 1440,
      height: 900,
      alt: 'The tuner page set to guitar: a needle gauge, buttons for the six strings and a Start button.',
    },
  },
  {
    slug: 'metroduel',
    category: 'games',
    title: 'MetroDuel',
    description:
      'An iPhone game about judging tempo, where two players tap out or guess the same target and the closer one deals the damage, against a friend or four computer opponents.',
    tech: ['Expo', 'React Native', 'TypeScript', 'Zustand', 'NativeWind'],
    repo: 'https://github.com/Crawford-Young/metroduel',
    inProgress: true,
    screenshot: {
      src: '/screenshots/metroduel.png',
      width: 780,
      height: 1688,
      alt: "MetroDuel's New match screen: tap or guess the BPM, play the AI or a friend on one phone, and pick an AI tier.",
      caption: 'The New match screen.',
    },
  },
  {
    slug: 'what-is-dark',
    category: 'games',
    title: 'What Is Dark',
    description:
      "A first-person parkour game in Godot, with Source-style movement and a darkness that creeps up behind you fastest when you aren't looking at it.",
    tech: ['Godot 4', 'GDScript', 'GUT', 'Blender'],
    repo: 'https://github.com/Crawford-Young/what-is-dark',
    inProgress: true,
  },
  {
    slug: 'dog-eat-dog',
    category: 'games',
    title: 'Dog Eat Dog',
    description:
      'A Godot game about a small dog with an office job, where every part of the day is a minigame and how well you sleep decides how hard tomorrow is.',
    tech: ['Godot 4', 'GDScript', 'GUT', 'GitHub Actions'],
    repo: 'https://github.com/Crawford-Young/dog-eat-dog',
    inProgress: true,
  },
  {
    slug: 'camp-director',
    category: 'games',
    title: 'Camp Director',
    description:
      'A Roblox tycoon where you run a summer camp: build cabins and activities, hire counselors, and fetch back the campers who wander off into the woods.',
    tech: ['Roblox', 'Luau', 'Rojo', 'Lune'],
    repo: 'https://github.com/Crawford-Young/camp-director',
    inProgress: true,
  },
  {
    slug: 'flatline',
    category: 'games',
    title: 'Flatline',
    description:
      'A third-person shooter in Godot, set inside a dying body, where you play a white blood cell keeping bacteria off the lung tissue. Early work, with no art yet.',
    tech: ['Godot 4', 'GDScript', 'GUT', 'Node.js'],
    repo: 'https://github.com/Crawford-Young/flatline',
    inProgress: true,
    screenshot: {
      src: '/screenshots/flatline.png',
      width: 1440,
      height: 900,
      alt: 'A greybox fight in Flatline: four green bacteria close in on a plain grey figure and a red dome of lung tissue inside a grid-lined chamber, with health, oxygen, dash and ammo shown in the corner.',
      caption: 'An early greybox build, before any art pass.',
    },
  },
  {
    slug: 'ai-pacman',
    category: 'games',
    title: 'AI Pacman',
    description:
      'Pacman with AI agents using search algorithms and reinforcement learning for autonomous play.',
    tech: ['Python', 'AI/ML'],
  },
  {
    slug: 'html-idle-game',
    category: 'games',
    title: 'HTML Idle Game',
    description:
      'Browser-based incremental game built with vanilla HTML, CSS, and JavaScript. No frameworks, no build step.',
    tech: ['HTML', 'CSS', 'JavaScript'],
  },
]
