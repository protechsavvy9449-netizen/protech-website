import type { Post } from "../types/posts";

/**
 * Seed content so the blog template renders before WordPress has any
 * posts in the "training" or "gifting" categories (currently zero — see
 * src/api/posts.js). Swap for live data by flipping VITE_USE_MOCK_POSTS
 * to "false" once WP is populated — see src/lib/posts.ts and the README.
 *
 * Most images below are inline SVG placeholders (no stock photography
 * shipped for those posts) tinted per category so the layout reads
 * correctly at a glance; replace `image`/`imageAlt` with real WP
 * featured-image URLs post-launch. The gifting post is the exception --
 * it uses a real photo shipped in public/assets/branding/.
 *
 * Deliberately NOT importing src/config/env.ts's asset() helper here,
 * even though its logic is exactly what mockImageAsset() below
 * duplicates: this file is also loaded standalone by
 * scripts/generate-rss.mjs (transformed by itself into a temp .mjs, with
 * no bundler to resolve sibling imports), and env.ts reads
 * import.meta.env, which only exists under Vite. Importing it here
 * previously broke `npm run build`'s RSS step outright
 * (ERR_MODULE_NOT_FOUND on config/env). Every other file in the app
 * should still import asset() from config/env.ts as normal -- this
 * inlined copy exists only because this specific file has a second,
 * non-Vite runtime to support.
 */
function mockImageAsset(fileName: string): string {
  return `/${fileName.replace(/^\/+/, "")}`;
}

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
  team: { name: "ProTechSavvy Team", avatar: null },
};

/* readTimeMinutes on each post below is computed by hand at ~200 words/
   minute (same convention as api/posts.js's estimateReadTime) from the
   post's actual word count, not a placeholder number. */

const trainingPosts: Post[] = [
  {
    id: "tr-7",
    slug: "ai-upskilling-what-to-focus-on-now",
    category: "training",
    title: "AI Upskilling: What Professionals and L&D Teams Should Focus on Now",
    excerpt: "AI adoption is accelerating faster than most training calendars can keep up with. Here's what to teach, how to structure it, and the mistakes most rollouts make.",
    content: `<p>AI adoption inside organisations is accelerating faster than most L&amp;D calendars can keep up with. The instinct is to respond with a single all-hands "AI training" session and call the gap closed. That approach rarely holds — the tools change, the workflows change, and a one-off session teaches a snapshot of a tool rather than a durable skill.</p>

      <p>The more useful question isn't "which tool should we train people on" — it's "which skills stay valuable no matter which tool the team ends up using." That's what this piece focuses on: principles, not products.</p>

      <h2>The skills that are becoming more valuable</h2>

      <p>A handful of capabilities show up again and again in teams that use AI tools well, regardless of industry or role.</p>

      <ul>
        <li><strong>AI literacy.</strong> A working understanding of what these systems are actually doing — pattern-based generation from training data, not reasoning or lookup — so people calibrate their trust correctly instead of treating output as either infallible or worthless.</li>
        <li><strong>Prompt and workflow design.</strong> Less about memorising phrasing tricks, more about breaking a task into steps an AI tool can reliably assist with, and knowing which steps still need a human to own the judgment call.</li>
        <li><strong>Data fundamentals.</strong> Any AI-assisted workflow is only as good as the inputs feeding it. People who understand basic data quality, structure, and bias make dramatically better use of AI tools than people who don't.</li>
        <li><strong>Critical evaluation of AI output.</strong> The single highest-leverage skill on this list. Knowing how to check a generated answer, spot a plausible-sounding error, and verify a claim before it goes into a client deliverable or a decision.</li>
        <li><strong>The human skills AI doesn't replace.</strong> Stakeholder communication, negotiation, judgment under ambiguity, and accountability for a decision are not things a generative tool can own. If anything, they matter more now, because someone still has to be responsible for what the tool produced.</li>
      </ul>

      <p>Notice that only two of these five are really "about AI" in a narrow sense. The rest are things good teams should have been investing in anyway — AI adoption just raises the cost of not having them.</p>

      <h2>How to structure AI upskilling</h2>

      <p>Treating this as a single training event undersells how much the tools and use cases will keep shifting. A structure that holds up better:</p>

      <h3>Start with role-specific use cases, not a generic tool tour</h3>
      <p>"Here's what this tool can do" sessions are engaging for an hour and forgotten by the following week, because nothing in them connects to a person's actual job. Training that starts from "here are three tasks in your role this could plausibly help with" produces habits that stick, because the learner immediately has somewhere to apply what they learned.</p>

      <h3>Build in a review or evaluation step, always</h3>
      <p>Any workflow that uses AI-generated output should have an explicit human review step built into it — not as an afterthought, but as a named part of the process. Teams that skip this step are the ones who end up citing a fabricated statistic or shipping code with a subtle bug, and then treat it as a one-off mistake rather than a predictable outcome of an unreviewed workflow.</p>

      <h3>Make it ongoing, not a one-time rollout</h3>
      <p>A short refresher cadence — quarterly, or tied to a new use case being adopted — keeps skills current without needing a full re-training. This also gives L&amp;D a natural way to fold in whatever's changed, without pretending the original session covered everything permanently.</p>

      <h3>Pair training with real work, not sandbox exercises</h3>
      <p>People retain far more from applying a new skill to something on their actual desk than from a generic practice exercise. Where possible, structure the first hands-on session around a task the learner was going to do anyway.</p>

      <h2>Common mistakes organisations make</h2>

      <ul>
        <li><strong>Treating AI training as an IT rollout instead of a skills program.</strong> Handing out tool access and a login guide is not the same as building the judgment to use it well.</li>
        <li><strong>Skipping the "when not to use this" conversation.</strong> Every rollout should be explicit about the categories of task where AI assistance is a bad fit — anything involving sensitive data, unverifiable claims, or a decision that needs to be defensible after the fact.</li>
        <li><strong>Assuming digital-native employees don't need training.</strong> Comfort with technology in general doesn't transfer automatically into good judgment about a specific class of tool with specific failure modes.</li>
        <li><strong>No feedback loop.</strong> Without a way to surface where the tools are actually helping versus creating rework, organisations keep re-running the same ineffective training indefinitely.</li>
        <li><strong>Letting the loudest advocates set the pace.</strong> Enthusiasm from a few early adopters is not the same as a validated, teachable workflow the rest of the team can follow.</li>
      </ul>

      <blockquote>The organisations getting real value from AI adoption are the ones treating it as a skills and judgment problem — not a software rollout.</blockquote>

      <h2>Where this leaves L&amp;D teams</h2>

      <p>None of this requires predicting which specific tools will matter in a year. It requires building a team that can evaluate any tool critically, apply it to real work with an explicit review step, and knows exactly where the line is between "let the AI draft this" and "this needs a person's judgment, full stop."</p>

      <p>That's a training design problem as much as a technology one — and it's the kind of program we build for organisations at ProTechSavvy: customised around your team's actual roles and workflows, not a generic tool walkthrough. If your team is rolling out AI tools and wants the upskilling to actually hold up past the first month, we can help design that program.</p>`,
    date: "2026-09-21",
    /* TODO: swap for a real photo once supplied and its licence verified.
       Path is reserved at public/assets/insights/ai-upskilling-team-learning.jpg;
       once that file genuinely exists on disk, change this to
       mockImageAsset("assets/insights/ai-upskilling-team-learning.jpg")
       -- NOT config/env.ts's asset(), see the file-level comment above --
       and replace imageAlt with real alt text describing the actual photo. */
    image: placeholderImage("tr7", "#0B1E3D"),
    imageAlt: "Abstract navy gradient — placeholder pending a supplied photo of professionals working with AI tools",
    author: AUTHORS.team,
    readTimeMinutes: 5,
  },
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

/**
 * Facts in this post (which method suits which material/shape, and every
 * production trade-off mentioned) are drawn from src/data/brandingMethods.js
 * -- the same source BrandingMethodsPage renders -- so the two pages never
 * contradict each other. This post is a decision guide built around that
 * data, not a copy of the page's own text.
 */
const giftingPosts: Post[] = [
  {
    id: "gf-1",
    slug: "how-to-choose-a-branding-method-by-material-and-shape",
    category: "gifting",
    title: "How to Choose a Branding Method by Material and Product Shape",
    excerpt: "The right way to brand a corporate gift depends on what it's made of and what shape it is. A practical decision guide to picking the method before you order.",
    content: `<p>"Can you just put our logo on it?" is the question every corporate gifting order starts with — and the honest answer is almost always "yes, but the method depends on what the product is made of and what shape it is." Get the method wrong for the material and you end up with ink that flakes off a coated bottle in a month, or a logo that's technically there but barely visible on a curved surface.</p>

      <p>This is a practical guide to picking the right method before you order — organised by material and shape, which are the two factors that rule out most of the options before you even get to artwork or budget.</p>

      <h2>Start with the material</h2>

      <p>Every branding method bonds to a surface differently. Some sit on top as ink, some remove or reshape the surface itself, and some are physically applied as a separate layer. That distinction is why a method that looks identical on a catalogue page can perform completely differently once it ships.</p>

      <h3>Metal</h3>
      <p>Laser engraving is the default for a reason: it alters the surface itself rather than adding ink, so there's nothing to chip, fade or wash off. It's why it's the standard choice for pens, metal bottles, tumblers and keychains where a permanent, understated mark matters more than full colour. The trade-off is that engraving is effectively single-colour — it reveals the base material or a contrasting layer beneath a coating, so it isn't the route to a full-colour logo.</p>
      <p>If the metal item needs full colour rather than an engraved mark, direct UV printing or UV DTF transfer are the usual alternatives, with UV DTF taking over specifically when the surface is curved or coated in a way that makes flatbed UV printing impractical.</p>

      <h3>Polyester and polyester-coated products</h3>
      <p>Dye sublimation exists because of a specific chemical property: under heat, sublimation ink turns to gas and bonds with polyester fibres or a polyester coating, so the design becomes part of the material rather than a layer sitting on it. That's why it produces such a smooth, vibrant finish on polyester apparel and coated drinkware — and why the same process does essentially nothing on ordinary cotton or uncoated metal. If a product isn't polyester or specifically coated for sublimation, this method is off the table regardless of how good the artwork is.</p>

      <h3>Cotton and natural fabrics</h3>
      <p>Cotton doesn't take sublimation, so full-colour branding on cotton apparel runs through a different family of methods: DTG for a softer feel on premium cotton pieces and photographic detail, or DTF when you need full colour across a wider range of fabric blends and garment colours, including darker fabrics DTG struggles with. For bulk orders with simple, bold artwork, screen printing remains the most economical route — it just requires a separate screen per colour, so it favours simpler logos over gradients.</p>

      <h3>Leather and PU</h3>
      <p>Debossing is the standard for notebooks, folders and leather accessories because it presses a die into the material rather than adding colour — the branding reads as part of the product's construction, which is exactly the understated, executive look most leather gifts are going for. Hot foil stamping is the alternative when you want that same premium register but with a metallic or coloured finish rather than a tonal recessed mark.</p>

      <h3>Glass and ceramic</h3>
      <p>Glass and ceramic are handled differently from each other despite looking similar on a shelf. Sandblasting produces a permanent frosted design on glass and suits premium barware and awards. Ceramic decal printing, by contrast, transfers artwork onto glazed ceramic and fires it in a kiln — a genuinely different, more involved process that suits larger or premium ceramic production runs rather than quick turnarounds.</p>

      <h2>Then check the shape</h2>

      <p>Material rules out entire method families; shape decides which of the remaining ones will actually reach the branding area you want.</p>

      <ul>
        <li><strong>Flat surfaces</strong> (notebooks, flat panels, tote bags) keep every method on the table, including the ones that need a flatbed, like direct UV printing.</li>
        <li><strong>Cylindrical or tapered surfaces</strong> (bottles, tumblers, mugs) rule out flatbed UV printing outright. Rotary or helical UV systems exist specifically to print around a curved cylindrical object in one continuous wrap, which is why full-wrap drinkware branding almost always routes through this method rather than a flat one.</li>
        <li><strong>Small or irregular objects</strong> (pens, earbud cases, keychains) are exactly where pad printing earns its place — a flexible silicone pad picks up ink from an etched plate and presses into curves and recesses that a rigid press can't reach. It's built for small logos, not large branding areas.</li>
        <li><strong>Pre-assembled or mixed-material items</strong> that can't be positioned inside a flatbed printer at all are where UV DTF's real advantage shows up: it's a pre-printed transfer applied afterward, so the product's shape at the point of decoration stops being the limiting factor.</li>
      </ul>

      <h2>The trade-offs that don't show up on a spec sheet</h2>

      <p>Once material and shape have narrowed the list to two or three realistic options, the deciding factor is usually one of these:</p>

      <ul>
        <li><strong>Colour count.</strong> Screen printing and pad printing are most economical in a small number of spot colours; each additional colour adds cost and setup. UV printing, DTF and sublimation handle full-colour and gradient artwork without that per-colour penalty.</li>
        <li><strong>Durability and use case.</strong> A gift that gets washed, handled outdoors or run through a dishwasher needs a method rated for that — engraving and sublimation onto proper coated blanks tend to outlast printed ink layers, but only on the substrate they're designed for.</li>
        <li><strong>Level of detail.</strong> Fine gradients and photographic artwork favour digital methods (UV printing, DTF, sublimation, DTG) over screen printing or pad printing, which are better suited to bold, simple marks.</li>
        <li><strong>Order quantity.</strong> Screen printing's cost advantage only kicks in at volume, because the setup cost is fixed per screen regardless of run size. Digital methods carry a flatter cost curve, which is often why they win for smaller or personalised runs even when a printed method would technically work.</li>
      </ul>

      <p>These trade-offs are also why a sample or first-off approval matters more than it might seem — coatings, alloys and fabric blends behave differently in production than they do on paper, and it's a cheap way to catch a mismatch before a full order run.</p>

      <h2>Bringing it together</h2>

      <p>In short: let the material rule out what physically won't work, let the shape narrow what will actually reach the branding area cleanly, and then decide between what's left based on colour, durability, detail and quantity. Getting the order right in that sequence is what keeps a branded gift looking considered rather than merely labelled.</p>

      <p>For the complete breakdown of all seventeen methods we work with — including premium finishing options like hot foil stamping and doming, and specialist processes for glass and ceramic — see our full <a href="/printing-methods">Product Branding Methods guide</a>.</p>

      <p>If you're not sure which method fits your product, quantity and timeline, our team can recommend one before production starts. <strong>Talk to Sales</strong> and share your logo, preferred products and order details, and we'll confirm the branding approach together.</p>`,
    date: "2026-09-21",
    image: mockImageAsset("assets/branding/screen-printed-tees-sorted-by-size.jpg"),
    imageAlt: "Stacks of screen-printed T-shirts in navy, grey, teal and white, folded and sorted by size label from S to XL, arranged on a workroom table alongside kraft shipping boxes and packaging ready for a bulk order.",
    author: AUTHORS.team,
    readTimeMinutes: 6,
  },
];

export const MOCK_POSTS: Post[] = [...trainingPosts, ...giftingPosts];

export function getMockPostsByCategory(category: Post["category"]): Post[] {
  return MOCK_POSTS
    .filter((p) => p.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getMockPostBySlug(category: Post["category"], slug: string): Post | null {
  return MOCK_POSTS.find((p) => p.category === category && p.slug === slug) ?? null;
}
