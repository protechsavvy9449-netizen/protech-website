import type { Post } from "../types/posts";

/**
 * Seed content so the blog template renders before WordPress has any
 * posts in the "training" category (currently zero — see
 * src/api/posts.js). Swap for live data by flipping VITE_USE_MOCK_POSTS
 * to "false" once WP is populated — see src/lib/posts.ts and the README.
 *
 * Images are inline SVG placeholders (no stock photography shipped in the
 * repo) tinted per category so the layout reads correctly at a glance;
 * replace `image`/`imageAlt` with real WP featured-image URLs post-launch.
 */

function placeholderImage(seed: string, tint: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <rect width="800" height="450" fill="${tint}"/>
    <rect width="800" height="450" fill="url(#g-${seed})" opacity="0.5"/>
    <defs>
      <linearGradient id="g-${seed}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/>
        <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
    </defs>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const AUTHORS = {
  priya: { name: "Priya Nair", avatar: null },
  arjun: { name: "Arjun Mehta", avatar: null },
  sana: { name: "Sana Fernandes", avatar: null },
};

const trainingPosts: Post[] = [
  {
    id: "tr-1",
    slug: "designing-onboarding-programs-that-stick",
    category: "training",
    title: "Designing Onboarding Programs That Actually Stick",
    excerpt: "Most new-hire onboarding is forgotten within a week. Here's the framework we use to make the first 90 days count.",
    content: `<p>Most new-hire onboarding is forgotten within a week. The problem isn't the content — it's the delivery model. A single orientation week front-loads information nobody retains.</p>
      <h2>Spread it over 90 days</h2>
      <p>Break onboarding into three phases: orient (week 1), apply (weeks 2-4), and integrate (months 2-3). Each phase has its own goals and its own assessment.</p>
      <blockquote>Retention triples when training is paired with an immediate, low-stakes task to apply it on.</blockquote>
      <h3>What we measure</h3>
      <ul><li>Time to first independent contribution</li><li>Manager-reported confidence at 30/60/90 days</li><li>Voluntary attrition in the first 6 months</li></ul>
      <p>Teams that adopt a phased model see meaningfully faster ramp times, without adding headcount to the training function.</p>`,
    date: "2026-08-28",
    image: placeholderImage("tr1", "#0B1E3D"),
    imageAlt: "Abstract navy gradient representing structured onboarding",
    author: AUTHORS.priya,
    readTimeMinutes: 6,
  },
  {
    id: "tr-2",
    slug: "cloud-labs-vs-sandbox-environments",
    category: "training",
    title: "Cloud Labs vs. Sandbox Environments: What's the Difference?",
    excerpt: "Both let learners practice hands-on. The distinction matters when you're budgeting for a cohort of 200.",
    content: `<p>Both let learners practice hands-on. The distinction matters when you're budgeting for a cohort of 200.</p>
      <h2>Sandbox environments</h2>
      <p>Shared, persistent, lower cost per seat — but state leaks between learners without careful reset scripting.</p>
      <h2>Cloud labs</h2>
      <p>Ephemeral, isolated per learner, provisioned on demand. Higher infrastructure cost, near-zero support overhead.</p>
      <p>For certification-track courses (AWS, Kubernetes), we default to cloud labs — the isolation is worth the marginal cost.</p>`,
    date: "2026-08-19",
    image: placeholderImage("tr2", "#1A3560"),
    imageAlt: "Abstract navy gradient representing cloud infrastructure",
    author: AUTHORS.arjun,
    readTimeMinutes: 5,
  },
  {
    id: "tr-3",
    slug: "measuring-training-roi-that-executives-believe",
    category: "training",
    title: "Measuring Training ROI in a Way Executives Actually Believe",
    excerpt: "Completion rates don't move budget. Here's what does, and how to instrument it from day one.",
    content: `<p>Completion rates don't move budget. Here's what does, and how to instrument it from day one.</p>
      <h2>Tie training to a business metric before it starts</h2>
      <p>Pick one number the sponsoring team already tracks — ticket resolution time, deployment frequency, defect rate — and baseline it before training begins.</p>
      <h3>Report the delta, not the activity</h3>
      <p>"87% completion" is an activity metric. "22% faster incident resolution" is an ROI metric. Executives fund the second kind.</p>`,
    date: "2026-08-05",
    image: placeholderImage("tr3", "#0B1E3D"),
    imageAlt: "Abstract navy gradient representing analytics",
    author: AUTHORS.sana,
    readTimeMinutes: 7,
  },
  {
    id: "tr-4",
    slug: "upskilling-vs-reskilling-choosing-the-right-track",
    category: "training",
    title: "Upskilling vs. Reskilling: Choosing the Right Track for Your Team",
    excerpt: "They solve different problems. Picking the wrong one wastes a quarter and a budget line.",
    content: `<p>They solve different problems. Picking the wrong one wastes a quarter and a budget line.</p>
      <p>Upskilling deepens an existing role. Reskilling moves someone into a different one entirely. The signal to watch is attrition risk versus role obsolescence risk — they call for different programs.</p>`,
    date: "2026-07-22",
    image: placeholderImage("tr4", "#1A3560"),
    imageAlt: "Abstract navy gradient representing career growth",
    author: AUTHORS.priya,
    readTimeMinutes: 4,
  },
  {
    id: "tr-5",
    slug: "building-an-internal-lms-vs-buying-one",
    category: "training",
    title: "Building an Internal LMS vs. Buying One",
    excerpt: "We've done both for clients. The build case is narrower than most procurement decks suggest.",
    content: `<p>We've done both for clients. The build case is narrower than most procurement decks suggest.</p>
      <p>Buy when your requirements are 80% standard (course delivery, tracking, certificates). Build only when a genuinely unique workflow — say, compliance sign-off chains specific to your industry — can't be configured into an off-the-shelf platform.</p>`,
    date: "2026-07-10",
    image: placeholderImage("tr5", "#0B1E3D"),
    imageAlt: "Abstract navy gradient representing software platforms",
    author: AUTHORS.arjun,
    readTimeMinutes: 8,
  },
  {
    id: "tr-6",
    slug: "project-based-training-that-mirrors-real-sprints",
    category: "training",
    title: "Project-Based Training That Mirrors Real Sprints",
    excerpt: "Toy projects don't transfer. Structuring practice work like an actual two-week sprint does.",
    content: `<p>Toy projects don't transfer. Structuring practice work like an actual two-week sprint does.</p>
      <p>Give learners a backlog, a standup cadence, and a demo at the end — not just a spec. The friction of prioritization is half the skill being taught.</p>`,
    date: "2026-06-30",
    image: placeholderImage("tr6", "#1A3560"),
    imageAlt: "Abstract navy gradient representing agile sprints",
    author: AUTHORS.sana,
    readTimeMinutes: 5,
  },
];

export const MOCK_POSTS: Post[] = [...trainingPosts];

export function getMockPostsByCategory(category: "training"): Post[] {
  return MOCK_POSTS
    .filter((p) => p.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getMockPostBySlug(category: "training", slug: string): Post | null {
  return MOCK_POSTS.find((p) => p.category === category && p.slug === slug) ?? null;
}
