// Human Authorship, Plain Naming, and Domain-Specific Copywriting Engine

const FILLER_ADJECTIVES = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'of', 'with', 'to', 'in', 'on',
  'artisanal', 'artisan', 'specialty', 'modern', 'interactive', 'smart', 'digital',
  'online', 'independent', 'sensory', 'automated', 'intelligent', 'personal',
  'custom', 'new', 'next', 'local', 'neighborhood', 'global', 'platform',
  'website', 'portal', 'app', 'application', 'system', 'experience', 'product',
  'small', 'batch', 'weekly', 'daily', 'monthly', 'fresh', 'quick', 'simple',
  'laser', 'measured', 'verified', 'true', 'cost', 'comparison', 'evening',
]);

function toTitleWord(w) {
  if (!w) return '';
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

export function deriveHumanBrandName(brief = '', fallback = 'Northside Workshop') {
  const words = String(brief || '')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const meaningful = words.filter((w) => w.length > 2 && !FILLER_ADJECTIVES.has(w.toLowerCase()));
  if (meaningful.length >= 2) {
    return `${toTitleWord(meaningful[0])} ${toTitleWord(meaningful[1])}`;
  }
  if (meaningful.length === 1) {
    return `${toTitleWord(meaningful[0])} House`;
  }
  return fallback;
}

function normalizeSentenceHeadline(brief = '') {
  const clean = String(brief || '').trim();
  if (!clean) return 'Built with care for everyday work';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function normalizeVoiceTone(rawTone = '') {
  if (rawTone === 'bold-poetic' || rawTone === 'story-editorial') return 'story-editorial';
  if (rawTone === 'technical-exact' || rawTone === 'technical-crisp') return 'technical-crisp';
  if (rawTone === 'warm-human' || rawTone === 'clear-mentor') return 'warm-human';
  return 'plain-direct';
}

export function synthesizeDomainCopy(brief = '', projectType = 'general') {
  const cleanBrief = String(brief || 'Everyday product workspace').trim();
  const headline = normalizeSentenceHeadline(cleanBrief);
  const briefLower = cleanBrief.toLowerCase();
  const isGenericDefault =
    !cleanBrief || /^interactive product experience$|^modern interactive product experience$|^everyday product workspace$/i.test(cleanBrief);
  const matchTarget = isGenericDefault ? `${briefLower} ${String(projectType || '').toLowerCase()}` : briefLower;

  const isBookstoreFirst = /\b(book|books|bookstore|bookshop|reading room|library|magazine|publishing)\b/.test(matchTarget);

  // 1. Coffee, Bakery, Food, Roastery, Drink, Craft Goods (unless explicitly a bookstore/library with a tea room)
  if (!isBookstoreFirst && /\b(coffee|roast|roastery|bean|espresso|cafe|bakery|sourdough|pastry|tea|chocolate|brewery|wine|kitchen)\b/.test(matchTarget)) {
    const isBakery = /\b(bakery|sourdough|pastry|bread)\b/.test(matchTarget);
    const brandMark = deriveHumanBrandName(cleanBrief, isBakery ? 'Hearth & Crumb' : 'Copper Drum Roasters');
    return {
      domain: 'consumer_web',
      topicNoun: isBakery ? 'loaves' : 'beans',
      brandMark,
      headerNote: isBakery ? ' Tue-Sun, 7 am till sold out' : 'Free shipping on 2+ bags',
      navItems: isBakery
        ? ['Today\'s Bake', 'Bread Box', 'Our Mills', 'Order']
        : ['Roasts', 'Farm Lots', 'Producers', 'Subscribe'],
      kicker: isBakery ? 'Baked before dawn, sold warm from the rack' : 'Roasted every Tuesday, shipped within 48 hours',
      headline,
      subcopy: isBakery
        ? 'Long-fermented country loaves and morning pastries made with stone-milled regional grain. Pre-order for counter pickup or Friday porch delivery.'
        : 'We cup small harvest lots in house and roast to order so your bag arrives four days off the drum, never after months on a warehouse shelf.',
      warmSubcopy: isBakery
        ? 'Come by for a warm loaf after seven, or set up a Friday bread box for your kitchen table and skip any week you are away.'
        : 'Pick two roasts you want to try and we will roast them Tuesday morning, stamp the date on the bag, and get them to your door by Friday.',
      editorialSubcopy: isBakery
        ? 'Every loaf starts with whole grain milled forty miles north and a thirty-six-hour cold proof in linen baskets before hitting the hearth.'
        : 'Each lot comes from a single washing station or family plot we visit every harvest, roasted light enough to taste the fruit and altitude.',
      statColumnLabel: 'Price',
      ctaPrimary: isBakery ? 'Order for Friday morning' : 'Pick your first bag',
      ctaSecondary: isBakery ? 'See today\'s bake list' : 'See this week\'s roasts',
      simLabel: isBakery ? 'Weekly bread box estimator' : 'Two-week bag estimator',
      simUnitLabel: isBakery ? 'loaves per week' : 'bags every 2 weeks',
      simPricePerUnit: isBakery ? 9 : 19,
      filterChips: isBakery ? ['Naturally leavened', 'Morning pickup'] : ['Washed process', 'Light to medium'],
      listHeading: isBakery ? 'On the bench this week' : 'Roasting this Tuesday',
      detailHeading: isBakery ? 'Baker\'s notes' : 'Tasting & harvest notes',
      metrics: isBakery
        ? [
            { label: 'Fermentation time', value: '36 hours', delta: 'Cold proofed' },
            { label: 'Flour source', value: '2 local mills', delta: 'Stone ground' },
            { label: 'Morning pickup', value: 'From 7:00 am', delta: 'Tue to Sun' },
          ]
        : [
            { label: 'Roast-to-door time', value: 'Under 4 days', delta: 'Roasted Tue' },
            { label: 'Farm gate price', value: '3.1x commodity', delta: 'Published lots' },
            { label: 'Freshness window', value: '48 hrs off roast', delta: 'Whole bean' },
          ],
      rows: isBakery
        ? [
            { name: 'Country Sourdough Boule', tag: '850g loaf', stat: '$10', detail: 'Organic red fife and bread flour, crisp blistered crust, open chewy crumb.' },
            { name: 'Brown Butter Cardamom Bun', tag: 'Morning pastry', stat: '$5.50', detail: 'Freshly cracked green cardamom pods folded into overnight brioche dough.' },
            { name: 'Seeded Rye Tin Loaf', tag: '900g loaf', stat: '$11', detail: 'Toasted flax, sunflower, and pumpkin seeds with whole dark rye.' },
          ]
        : [
            { name: 'Worka Sakaro, Ethiopia', tag: 'Light roast · 250g', stat: '$21', detail: 'Washed at 2,050m in Gedeb. Tasting notes: Meyer lemon, jasmine, and sweet black tea.' },
            { name: 'El Diviso Pink Bourbon', tag: 'Medium-light · 250g', stat: '$23', detail: 'Grown by Nestor Lasso in Huila. Ripe red plum, raw cane sugar, and toasted almond.' },
            { name: 'Huila Sugarcane Decaf', tag: 'Medium · 250g', stat: '$19', detail: 'Naturally decaffeinated with ethyl acetate from fermented sugarcane. Milk chocolate and orange peel.' },
          ],
      quote: isBakery
        ? '"You can smell the toasted grain before you open the paper bag. It stays soft on the counter through Thursday."'
        : '"Knowing the exact Tuesday my beans came out of the roaster ruined supermarket coffee for our whole kitchen."',
      quoteAuthor: isBakery ? 'Meera K., Friday bread subscriber since March' : 'Rohan S., two-bag subscriber',
      formHeading: isBakery ? 'Reserve your morning pickup' : 'Start a flexible bean box',
      formFieldLabel: isBakery ? 'Preferred loaf or box' : 'Starting roast',
      formReceiptNote: 'Skip a week, swap roasts, or cancel in two clicks from your account page.',
      siteMap: [
        { route: '/', title: isBakery ? 'This Week\'s Bake' : 'This Week\'s Roasts', role: 'Current menu and freshness promise', compositionNote: 'Warm hero intro with roast/bake calculator and tasting notes' },
        { route: '/explore', title: isBakery ? 'Full Menu' : 'All Single-Origin Lots', role: 'Filterable catalog by roast or grain', compositionNote: 'Clean filter bar with side-by-side tasting cards and brew ratios' },
        { route: '/story/:slug', title: isBakery ? 'Our Mills & Starters' : 'Producer Stories', role: 'Origin transparency and harvest dates', compositionNote: 'Comfortable single reading column with farm photos and lot prices paid' },
        { route: '/configure', title: 'Build Your Box', role: 'Grind, cadence, and delivery setup', compositionNote: 'Two-column bag picker with live per-shipment total' },
      ],
    };
  }

  // 2. Trading, Markets, Payments, Accounting, Finance
  if (/\b(trade|trading|stock|fintech|payment|ledger|portfolio|finance|crypto|treasury|invoice|payroll)\b/.test(matchTarget)) {
    const brandMark = deriveHumanBrandName(cleanBrief, 'Clearbook Markets');
    return {
      domain: 'fintech',
      topicNoun: 'positions',
      brandMark,
      headerNote: 'Paper mode active · No live orders routed',
      navItems: ['Overview', 'Backtests', 'Compare', 'Journal'],
      statColumnLabel: '90d Return',
      kicker: 'Paper-tested against live order-book spreads',
      headline,
      subcopy: 'Test strategy rules on real tick history with hard daily loss limits before committing live capital. Every order logs the exact entry signal and slippage.',
      warmSubcopy: 'Try out new trading ideas safely on live market spreads first, with automatic daily stop-losses watching your back while you refine your rules.',
      editorialSubcopy: 'Most strategies fail in the gap between clean backtest charts and real order-book spreads. Here every simulated fill records the live book depth at that millisecond.',
      ctaPrimary: 'Run paper backtest',
      ctaSecondary: 'Review risk limits',
      simLabel: 'Position size & max-loss calculator',
      simUnitLabel: 'capital per trade ($100s)',
      simPricePerUnit: 100,
      filterChips: ['Within risk cap', 'Active session'],
      listHeading: 'Strategies on watch',
      detailHeading: 'Execution & risk log',
      metrics: [
        { label: '90-day Sharpe', value: '2.14', delta: 'Net of fees' },
        { label: 'Daily loss cutoff', value: '-1.50%', delta: 'Hard stop' },
        { label: 'Median fill lag', value: '38 ms', delta: 'Live feed' },
      ],
      rows: [
        { name: 'Opening Range Breakout', tag: 'Paper active', stat: '+4.8%', detail: '14 paper fills this month, 4.2 bps average slippage, zero daily stop triggers.' },
        { name: 'Index Mean Reversion', tag: 'Paused on spread', stat: '+1.9%', detail: 'Waiting for bid-ask spread to settle below 6 bps after morning macro print.' },
        { name: 'Overnight Gap Filter', tag: 'Capped at 15%', stat: '-0.2%', detail: 'Automatically halved position size ahead of central bank rate announcement.' },
      ],
      quote: '"Seeing realistic slippage and hard drawdown stops upfront kept me from deploying three fragile backtests."',
      quoteAuthor: 'Vikram D., systematic equities trader',
      formHeading: 'Set daily risk guardrails',
      formFieldLabel: 'Strategy book',
      formReceiptNote: 'Paper mode never routes live orders. Export any run log as CSV.',
      siteMap: [
        { route: '/', title: 'Overview', role: 'Daily risk pulse and active strategies', compositionNote: 'Clear P&L summary paired with position-risk calculator' },
        { route: '/workbench', title: 'Backtest Replay', role: 'Bar-by-bar fill inspection', compositionNote: 'Wide chart workspace with left sidebar and trade-by-trade log' },
        { route: '/compare', title: 'Compare Runs', role: 'Side-by-side parameter diff', compositionNote: 'Two-run comparison table highlighting fee and drawdown differences' },
        { route: '/journal', title: 'Trade Journal', role: 'Plain-language audit notes', compositionNote: 'Single reading column of dated session notes and post-mortems' },
      ],
    };
  }

  // 3. Homes, Real Estate, Property
  if (/\b(home|homes|property|real estate|apartment|villa|listing|rent|arbor|floorplan)\b/.test(matchTarget)) {
    const brandMark = deriveHumanBrandName(cleanBrief, 'Veranda Homes');
    return {
      domain: 'real_estate',
      topicNoun: 'homes',
      brandMark,
      headerNote: 'Zero broker spam · Direct walkthroughs',
      navItems: ['Homes', 'Map', 'Floorplans', 'Compare'],
      statColumnLabel: 'All-in Price',
      kicker: 'Laser-measured usable carpet area on every floorplan',
      headline,
      subcopy: 'Compare actual wall-to-wall living space, morning sunlight, and full registration costs upfront without inflated super-built-up numbers or broker spam.',
      warmSubcopy: 'Bring a tape measure if you like, though we already laser-measured every room. Browse real floorplans at your own pace and book a quiet visit whenever you are ready.',
      editorialSubcopy: 'A home feels right in the details brochures leave out: where the morning sun hits the kitchen table, how quiet the bedroom stays at dusk, and the true usable floor area.',
      ctaPrimary: 'Browse verified homes',
      ctaSecondary: 'Compare two floorplans',
      simLabel: 'Monthly payment & closing cost estimator',
      simUnitLabel: 'sq.ft usable carpet area (x10)',
      simPricePerUnit: 240,
      filterChips: ['Verified floorplan', 'Ready within 6 mos'],
      listHeading: 'Recently measured homes',
      detailHeading: 'Room dimensions & cost breakdown',
      metrics: [
        { label: 'Carpet-to-quoted ratio', value: '78.4%', delta: 'Laser checked' },
        { label: 'Closing cost breakdown', value: 'All fees shown', delta: 'Stamp + GST' },
        { label: 'Unlisted phone policy', value: 'Zero cold calls', delta: 'Direct book' },
      ],
      rows: [
        { name: '4B Courtyard Corner, Indiranagar', tag: '1,640 sq.ft carpet', stat: '$412k all-in', detail: 'East-south cross breeze, 215 sq.ft covered sit-out, two covered parking bays, handover in November.' },
        { name: '12A Parkline Duplex', tag: '1,490 sq.ft carpet', stat: '$389k all-in', detail: 'Double-height living room facing quiet tree-lined lane, acoustic double glazing.' },
        { name: '2C Garden Ground Residence', tag: '1,820 sq.ft carpet', stat: '$455k all-in', detail: '310 sq.ft private planted yard, step-free entry, dedicated EV charger installed.' },
      ],
      quote: '"Every other portal quoted 2,200 sq.ft for apartments that barely fit our dining table. Seeing true carpet measurements saved us six wasted weekends."',
      quoteAuthor: 'Ananya & Dev, bought in October',
      formHeading: 'Book a quiet self-guided walkthrough',
      formFieldLabel: 'Home you want to visit',
      formReceiptNote: 'We confirm your time slot by text and never share your number with outside brokers.',
      siteMap: [
        { route: '/', title: 'Verified Homes', role: 'True-area search and all-in cost calculator', compositionNote: 'Two-column intro leading straight into measured listings' },
        { route: '/explore', title: 'Neighborhood Map', role: 'Map view with sunlight and metro walk times', compositionNote: 'Wide map canvas with bottom filter bar and quick preview cards' },
        { route: '/homes/:slug', title: 'Floorplan & Costs', role: 'Room-by-room dimensions and fee sheet', compositionNote: 'Focused reading column with carpet-vs-quoted toggle and visit booking' },
        { route: '/compare', title: 'Compare Two Homes', role: 'Side-by-side usable space comparison', compositionNote: 'Clean two-column table showing only what differs between two homes' },
      ],
    };
  }

  // 4. Local Workshop, Repair, Books, Studio, Clinic, Classes, or Custom Human Topic
  const subjectWords = cleanBrief
    .replace(/[^A-Za-z0-9\s-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !FILLER_ADJECTIVES.has(w.toLowerCase()));
  const primarySubject = subjectWords.slice(0, 2).join(' ').toLowerCase() || 'studio work';
  const primaryNoun = subjectWords[0]?.toLowerCase() || 'project';
  const brandMark = deriveHumanBrandName(cleanBrief, 'Common Thread Studio');

  const isBookOrEditorial = /\b(book|bookstore|reading|library|magazine|journal|essay|publishing|photo|gallery)\b/.test(matchTarget);
  const isSoftware = /\b(ai|agent|ide|api|pipeline|analytics|dashboard|code|cloud|postgres|database|backup|monitor|saas|workflow)\b/.test(matchTarget);

  if (isBookOrEditorial) {
    return {
      domain: 'creative_web',
      topicNoun: 'titles',
      brandMark,
      headerNote: 'Reading room open till 10 pm',
      navItems: ['Front Table', 'Shelves', 'Readings', 'Book Box'],
      statColumnLabel: 'Price',
      kicker: 'Open Tuesday through Sunday until 10 pm',
      headline,
      subcopy: 'Hand-picked fiction, translated essays, and small-press art books on oak tables, with quiet reading lamps and a pot of black tea always warm in the back room.',
      warmSubcopy: 'Pull up a chair by the back window, flip through anything on the tables, and ask us for a recommendation if you want something off the beaten path.',
      editorialSubcopy: 'Every shelf is arranged by the editors and translators we admire most, pairing newly arrived small-press editions with forgotten classics worth a slow evening.',
      ctaPrimary: 'Browse current shelves',
      ctaSecondary: 'See this month\'s readings',
      simLabel: 'Monthly reading club box',
      simUnitLabel: 'books per month',
      simPricePerUnit: 22,
      filterChips: ['Staff notes included', 'In stock today'],
      listHeading: 'On the front table this week',
      detailHeading: 'Bookseller\'s note',
      metrics: [
        { label: 'Small-press titles', value: '1,400+ in stock', delta: 'Updated Thu' },
        { label: 'Evening reading room', value: 'Open till 10 pm', delta: '40 quiet seats' },
        { label: 'Local bike delivery', value: 'Same afternoon', delta: 'Within 6 km' },
      ],
      rows: [
        { name: 'The Woodcutters\' Almanac', tag: 'Translated essays · 240 pp', stat: '$22', detail: ' sewn paperback on cream uncoated stock. Funny, sharp notes on winter craft and patience.' },
        { name: 'Letters from the Coast Road', tag: 'Short fiction · 192 pp', stat: '$19', detail: 'Nine linked stories set in coastal train stations during monsoon season.' },
        { name: 'Field Notes on Quiet Rooms', tag: 'Architecture · Hardcover', stat: '$34', detail: 'Measured drawings and photographs of 28 small neighborhood libraries.' },
      ],
      quote: '"I came in for one paperback on a rainy Tuesday and ended up staying two hours in the reading room."',
      quoteAuthor: 'Tara M., neighborhood member',
      formHeading: 'Hold a book at the counter',
      formFieldLabel: 'Title to set aside',
      formReceiptNote: 'Pay when you pick it up. We hold books for five days at no charge.',
      siteMap: [
        { route: '/', title: 'Front Table', role: 'New arrivals and evening hours', compositionNote: 'Magazine-style opening with handwritten bookseller picks' },
        { route: '/explore', title: 'Browse Shelves', role: 'Searchable catalog by shelf and translator', compositionNote: 'Bento grid of staff picks with instant counter-hold button' },
        { route: '/story/:slug', title: 'Events & Readings', role: 'Author talks and reading group dates', compositionNote: 'Single reading column with RSVP form' },
        { route: '/configure', title: 'Monthly Book Box', role: 'Tailored paperback subscription', compositionNote: 'Two-column reader taste form with sample picks' },
      ],
    };
  }

  if (isSoftware) {
    return {
      domain: 'ai_workspace',
      topicNoun: 'runs',
      brandMark,
      headerNote: 'Local-first · Plain Markdown & CSS output',
      navItems: ['Workspace', 'Examples', 'Docs', 'Pricing'],
      statColumnLabel: 'Scope',
      kicker: 'Runs locally in under a second, exports plain files',
      headline,
      subcopy: `Connect ${primarySubject} in two minutes without migrating your repo. Inspect every diff line by line before anything writes to production.`,
      warmSubcopy: `Point it at your folder, preview what changes locally, and keep only the parts you like. Everything stays in plain text files you already control.`,
      editorialSubcopy: `Good developer tools stay out of your way: fast local runs, readable plain-text diffs in Git, and zero background magic changing files behind your back.`,
      ctaPrimary: 'Try with a sample repo',
      ctaSecondary: 'Read the quickstart',
      simLabel: 'Monthly team usage estimator',
      simUnitLabel: 'active contributors',
      simPricePerUnit: 14,
      filterChips: ['Passing checks', 'Updated today'],
      listHeading: 'Recent workspace activity',
      detailHeading: 'Run output & diff summary',
      metrics: [
        { label: 'Setup time', value: '2 minutes', delta: 'Single CLI command' },
        { label: 'Median check speed', value: '340 ms', delta: 'Local cache' },
        { label: 'Lock-in', value: 'Plain Markdown & CSS', delta: 'Git tracked' },
      ],
      rows: [
        { name: 'Checkout form cleanup', tag: 'Ready to merge', stat: '4 files', detail: 'Replaced hardcoded colors with shared tokens and added inline field hints.' },
        { name: 'Nightly backup check', tag: 'Verified 6m ago', stat: '0 errors', detail: 'Restored snapshot into scratch container and matched all 42 table row counts.' },
        { name: 'Onboarding flow trim', tag: 'In review', stat: '-38% steps', detail: 'Cut three redundant confirmation modals down to one clear summary screen.' },
      ],
      quote: '"We dropped it into an existing repo after lunch and shipped our first cleaned-up screen before five."',
      quoteAuthor: 'Karthik N., staff product engineer',
      formHeading: 'Generate your starter config',
      formFieldLabel: 'Project name',
      formReceiptNote: 'Writes two readable files to your project folder. Nothing leaves your machine.',
      siteMap: [
        { route: '/', title: 'Workspace', role: 'Live sandbox and quickstart command', compositionNote: 'Clean split header with interactive config preview' },
        { route: '/explore', title: 'Examples', role: 'Real before-and-after project diffs', compositionNote: 'Filterable card grid with inspectable code and visual diffs' },
        { route: '/story/:slug', title: 'Documentation', role: 'Plain-language guides and CLI flags', compositionNote: 'Left sidebar navigation paired with calm 65ch docs column' },
        { route: '/configure', title: 'Pricing', role: 'Simple per-seat calculator with zero hidden tiers', compositionNote: 'Side-by-side plan table and team slider' },
      ],
    };
  }

  // Grounded custom brief builder (workshops, studios, services, clubs, etc.)
  return {
    domain: projectType || 'creative_web',
    topicNoun: primaryNoun,
    brandMark,
    headerNote: 'Upfront rates · Same-week slots',
    navItems: ['Services', 'Recent Work', 'About', 'Book'],
    statColumnLabel: 'Rate',
    kicker: `Straightforward ${primarySubject}, priced upfront`,
    headline,
    subcopy: `Honest hands-on help with ${primarySubject}. See exact turnaround times, clear pricing before we start, and real work from our shop bench.`,
    warmSubcopy: `Stop by with your ${primaryNoun} or grab a time online. We will walk you through what needs attention, give you a straight price upfront, and never upsell parts.`,
    editorialSubcopy: `Good ${primarySubject} comes down to patience, proper tools, and taking the time to measure twice before turning a wrench.`,
    ctaPrimary: 'Book a time slot',
    ctaSecondary: 'See services & rates',
    simLabel: 'Quick service & cost estimator',
    simUnitLabel: `${primaryNoun} sessions`,
    simPricePerUnit: 45,
    filterChips: ['Open this week', 'Fixed upfront price'],
    listHeading: 'Popular services & rates',
    detailHeading: 'What is included',
    metrics: [
      { label: 'Typical turnaround', value: '24 to 48 hrs', delta: 'Same-week slots' },
      { label: 'Upfront estimate', value: '100% itemized', delta: 'No surprise fees' },
      { label: 'Follow-up support', value: '30-day checkup', delta: 'Included free' },
    ],
    rows: [
      { name: `Complete ${toTitleWord(primaryNoun)} Tune-Up`, tag: 'Most booked · 60 min', stat: '$75', detail: `Full hands-on inspection, adjustment, and practical walkthrough tailored to your ${primarySubject}.` },
      { name: 'One-on-One Fitting & Setup', tag: '90 min session', stat: '$135', detail: 'Side-by-side measurements, comfort adjustments, and a written spec sheet to keep.' },
      { name: 'Quick Diagnostic & Fix', tag: 'Walk-in · 25 min', stat: '$35', detail: 'Bring it by the counter for an honest look and same-day adjustment while you wait.' },
    ],
    quote: `"They looked over my ${primaryNoun} in five minutes, explained what actually needed fixing in plain English, and talked me out of an expensive part I didn't need."`,
    quoteAuthor: 'kabir R., regular neighbor since last winter'.replace(/^k/, 'K'),
    formHeading: 'Grab a convenient slot this week',
    formFieldLabel: 'What you are bringing in',
    formReceiptNote: 'No deposit needed to hold a time. Reschedule anytime from your confirmation text.',
    siteMap: [
      { route: '/', title: 'Services & Hours', role: 'Clear rates, turnaround times, and quick booking', compositionNote: 'Welcoming two-column intro with upfront service list' },
      { route: '/explore', title: 'Recent Work', role: 'Real examples and honest breakdowns from the bench', compositionNote: 'Bento grid of completed jobs with parts and cost notes' },
      { route: '/story/:slug', title: 'About the Shop', role: 'Who we are, tools we trust, and common questions', compositionNote: 'Single reading column with workshop photos and map' },
      { route: '/configure', title: 'Book a Slot', role: 'Pick a day and tell us what you need', compositionNote: 'Simple two-step form with immediate time confirmation' },
    ],
  };
}

export function resolveHumanVoice(p = {}, brandStory = {}) {
  const tone = normalizeVoiceTone(brandStory.voiceTone);
  const baseSubcopy = p.subcopy || 'Clear pricing, honest craft, and straightforward answers.';

  if (tone === 'story-editorial') {
    return {
      kicker: p.kicker || 'From our bench this week',
      subcopy: p.editorialSubcopy || baseSubcopy,
      ctaPrimary: p.ctaPrimary || 'Explore this week\'s work',
      ctaSecondary: p.ctaSecondary || 'Read how we work',
      quote: p.quote || '"You can feel when something was put together by people who care about the small details."',
      quoteAuthor: p.quoteAuthor || 'Verified customer note',
    };
  }

  if (tone === 'warm-human') {
    return {
      kicker: p.kicker || 'Glad you found us',
      subcopy: p.warmSubcopy || baseSubcopy,
      ctaPrimary: p.ctaPrimary || 'Get started with us',
      ctaSecondary: p.ctaSecondary || 'Ask a quick question',
      quote: p.quote || '"Talking to them felt like getting advice from a knowledgeable friend down the street."',
      quoteAuthor: p.quoteAuthor || 'Regular customer',
    };
  }

  if (tone === 'technical-crisp') {
    const m0 = p.metrics?.[0];
    const m1 = p.metrics?.[1];
    const specLine =
      m0 && m1
        ? `${m0.label}: ${m0.value} (${m0.delta}). ${m1.label}: ${m1.value} (${m1.delta}).`
        : baseSubcopy;
    return {
      kicker: p.kicker || 'Verified specifications & turnaround',
      subcopy: `${specLine} Full itemized breakdown shown before you commit.`,
      ctaPrimary: p.ctaPrimary || 'Check exact specs',
      ctaSecondary: p.ctaSecondary || 'Compare numbers',
      quote: p.quote || '"Every measurement and cost matched the estimate down to the last line item."',
      quoteAuthor: p.quoteAuthor || 'Verified buyer',
    };
  }

  return {
    kicker: p.kicker || 'Clear facts upfront',
    subcopy: baseSubcopy,
    ctaPrimary: p.ctaPrimary || 'Get started',
    ctaSecondary: p.ctaSecondary || 'See pricing',
    quote: p.quote || '"Simple, upfront, and exactly as promised."',
    quoteAuthor: p.quoteAuthor || 'Customer review',
  };
}
