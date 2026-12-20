/*
 * Unique SEO copy for each live tool landing page.
 *
 * Google treats thin, near-duplicate landing pages as doorway pages, so every
 * tool gets its own intro, feature list, steps and FAQ instead of a template
 * with the name swapped in. Keep the claims factual: they must match what the
 * tool actually does.
 */
export const TOOL_CONTENT = {
  "private-period-cycle-tracker": {
    tagline: "Track your period, cycle phases, ovulation window, and daily symptoms 100% privately in your browser—with zero cloud sync.",
    intro: "Your cycle data is deeply personal, yet most period-tracking apps require an account, store your health history on remote servers, and charge $40–$120/year for basic predictions. I built this tracker so you can check your current cycle day, see your next period and fertile window, and log daily symptoms without ever sending a single byte of data off your device.\n\nEnter the start date of your last period, your average cycle length (e.g., 28 days), and your typical period duration. The tool immediately calculates your current phase (Menstrual, Follicular, Ovulation, or Luteal), estimates your next period, and lets you export your symptom logs as a clean CSV for doctor visits.",
    features: [
      "Instant predictions for your next period, estimated ovulation day, and fertile window.",
      "Live Cycle Day & Phase indicator (Menstrual, Follicular, Ovulation Window, or Luteal Phase).",
      "Daily logger for flow intensity, mood/energy, cramps, and personal notes.",
      "100% private local storage—no account, no cloud sync, no ads, and no tracking.",
      "One-click CSV export for OB-GYN or healthcare appointments."
    ],
    steps: [
      "Enter your last period start date, average cycle length (20–45 days), and period duration.",
      "View your current cycle day, phase, next period date, and estimated fertile window.",
      "Log daily flow, mood/symptoms, and optional notes, then click '+ Save Log'.",
      "Click 'Export CSV' anytime to download your symptom history for your doctor."
    ],
    faqs: [
      {
        q: "Is my period and symptom data really 100% private?",
        a: "Yes. Everything is stored only in your browser’s localStorage on your own device. Nothing is ever uploaded to any server."
      },
      {
        q: "Can this tracker be used as birth control?",
        a: "No. Cycle predictions are mathematical estimates based on average cycle length and should not be used as a contraceptive method."
      },
      {
        q: "What if my cycle is irregular?",
        a: "You can update your last period start date and cycle length anytime, and use the daily symptom logger to spot patterns you can share with your doctor via CSV."
      },
      {
        q: "Do I need to create an account or pay?",
        a: "No. It's 100% free with no sign-up required."
      }
    ]
  },
  "childcare-preschool-cost-planner": {
    tagline: "Calculate monthly and annual daycare, preschool, sibling discounts, and tax savings—and compare childcare costs against take-home pay.",
    intro: "Daycare and preschool bills can quietly rival a mortgage, especially when you add after-school care, swim lessons, and supplies. Most online calculators only ask for one flat tuition number and ignore sibling discounts or tax credits. I built this planner so parents can see the real net monthly and annual cost in their own currency before committing to a program.\n\nEnter the number of children, your sibling discount percentage, tuition, activities, and any annual Dependent Care FSA or tax credit. You'll immediately see what percentage of a second parent's net income goes toward childcare—and whether working or staying home makes more sense financially right now.",
    features: [
      "Full breakdown across daycare/preschool tuition, after-school care, extracurriculars, and monthly supplies.",
      "Automatic sibling discount calculation for families with two or more children.",
      "Dependent Care FSA / tax credit deduction to show true net monthly and annual costs.",
      "Global currency support (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, BRL).",
      "100% client-side and private—download your cost plan as CSV with zero sign-up."
    ],
    steps: [
      "Select your currency and enter the number of children plus any sibling discount percentage.",
      "Fill in monthly daycare/preschool tuition, after-school care, activities, and supplies per child.",
      "Add your estimated annual Dependent Care tax credit or FSA savings.",
      "Enter the second parent's monthly net income to see the net financial gain after childcare.",
      "Click 'Download Cost Plan CSV' or 'Copy Summary' to save your budget."
    ],
    faqs: [
      {
        q: "How does the sibling discount work in this calculator?",
        a: "The first child pays full tuition, and each additional child receives the sibling discount percentage you enter (typically 5% to 15% at most daycares)."
      },
      {
        q: "Does this include Dependent Care FSA or tax credits?",
        a: "Yes. Enter your estimated annual tax or FSA savings, and the calculator divides it by 12 to show your true net monthly childcare cost."
      },
      {
        q: "Can I use this outside the US?",
        a: "Yes. Switch the currency dropdown to EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, or any of the 13 supported global currencies."
      },
      {
        q: "Is my family income data stored anywhere?",
        a: "No. Everything runs 100% in your browser. Nothing is uploaded or saved on any server."
      }
    ]
  },
  "baby-feeding-sleep-tracker": {
    tagline: "Log baby feeds (ml/oz), diapers, and naps privately in your browser—with age-based wake windows and pediatrician CSV export.",
    intro: "At 3 a.m., nobody wants to create an account, dismiss an upsell popup, or wonder which side they fed on last. Most baby tracking apps lock multi-day summaries or export features behind $10/month subscriptions. I built this tracker so tired parents can log a bottle, breastfeed, diaper change, or nap in two taps—100% free and completely private.\n\nSelect your baby's age group (0–12 months) to see typical feeding intervals and wake windows right at the top. Your daily feeding goal updates live as you log, everything saves automatically in your browser’s local storage, and you can export a clean CSV before your next pediatrician visit.",
    features: [
      "Two-tap logging for Bottle Feeds, Breast Feeds, Wet/Dirty Diapers, and Sleep/Naps.",
      "Instant ml and fl oz switching plus age-based feeding & wake-window reference (0–12 months).",
      "Live 0% to 100% daily feeding goal progress bar and total sleep/diaper summary.",
      "100% private local storage—your baby's schedule never leaves your phone or browser.",
      "One-click CSV export for sharing logs with your pediatrician or partner."
    ],
    steps: [
      "Select your baby's age range (0–1m, 1–3m, 3–6m, 6–9m, or 9–12m) and preferred volume unit (ml or oz).",
      "Choose an activity type (Feed, Diaper, or Sleep), enter the amount or minutes, and add an optional note.",
      "Click '+ Log Entry' to record it with the current timestamp.",
      "Check the Daily Feeding Goal bar and summary cards to monitor intake, diapers, and total sleep.",
      "Click 'Export CSV' anytime to download your log for your pediatrician."
    ],
    faqs: [
      {
        q: "Is my baby's data stored on any server?",
        a: "No. Everything is saved locally in your browser’s localStorage. Nothing is uploaded, shared, or tracked."
      },
      {
        q: "Can I switch between milliliters (ml) and ounces (oz)?",
        a: "Yes. Use the Volume Unit dropdown at the top to switch between ml and fl oz at any time."
      },
      {
        q: "Are the wake windows and daily feeding targets medical advice?",
        a: "No—they are general age-based reference ranges. Always follow your pediatrician's specific guidance for your baby."
      },
      {
        q: "Does this tracker work offline?",
        a: "Yes. Once loaded, it works 100% client-side with no internet connection required."
      }
    ]
  },
  "meditation-binaural-timer": {
    tagline: "Meditate with real-time binaural beats (Theta, Alpha, Delta, 432Hz, 528Hz), interval bells, and a clean session timer—100% free.",
    intro: "You shouldn't have to pay $70 a year just to sit quietly for ten minutes with a gentle bell and calming background frequencies. Most meditation apps lock basic timers, interval chimes, and binaural beats behind monthly paywalls. I built this timer so you can open a browser tab, put on your headphones, and start a focused session in seconds.\n\nEverything is synthesized live in your browser using the Web Audio API—no heavy MP3 downloads, no buffering, and no tracking. Choose Theta (6 Hz) for deep meditation, Alpha (10 Hz) for calm focus, Delta (2 Hz) for sleep, or 432 Hz / 528 Hz tones, set your interval bell, and track your completed minutes locally.",
    features: [
      "Real-time Web Audio API binaural beats: Theta (6 Hz), Alpha (10 Hz), Delta (2 Hz), 432 Hz, 528 Hz, or Silent Bell-Only mode.",
      "Synthesized singing-bowl chime for session start, custom interval reminders, and completion.",
      "Live 0% to 100% session progress bar with pause, resume, and reset controls.",
      "Local session and total-minutes counter stored privately in your browser.",
      "100% client-side—works offline with zero ads, zero accounts, and zero subscriptions."
    ],
    steps: [
      "Select your preferred soundscape (Theta, Alpha, Delta, 432 Hz, 528 Hz, or Silent).",
      "Set your session duration in minutes and optional interval bell (or 0 to disable).",
      "Adjust the volume slider to a comfortable level (headphones recommended for binaural beats).",
      "Click 'Start Session' to hear the opening bell and begin your countdown.",
      "When the timer reaches 100%, the closing bell sounds and your session is logged locally."
    ],
    faqs: [
      {
        q: "Do I need headphones for binaural beats?",
        a: "Yes, for Theta (6 Hz), Alpha (10 Hz), and Delta (2 Hz) modes, stereo headphones are recommended because each ear receives a slightly different frequency to create the binaural beat."
      },
      {
        q: "Does this work offline without downloading audio files?",
        a: "Yes. All tones and bells are generated mathematically in real time by your browser’s Web Audio API, so there are no large audio files to stream."
      },
      {
        q: "Is my meditation history private?",
        a: "Yes. Your completed sessions and total minutes are saved only in your browser’s localStorage and never sent anywhere."
      },
      {
        q: "Can I use it as a silent meditation timer?",
        a: "Yes. Select 'Silent Timer (Bell Only)' from the dropdown to hear only the start, interval, and end bells."
      }
    ]
  },
  "body-recomposition-tdee-calculator": {
    tagline: "Calculate your BMR, TDEE, and exact Cut, Recomposition, or Lean Bulk macros using Mifflin-St Jeor or Katch-McArdle—100% free.",
    intro: "Trying to lose fat while keeping hard-earned muscle—or lean bulking without adding unwanted fluff—starts with getting your maintenance calories right. Most coaching apps charge $12/month just to run basic BMR and TDEE math. I built this calculator so you can get science-backed calorie and macro targets in seconds without any subscription or account.\n\nIf you know your body fat percentage, enter it and the tool automatically switches from Mifflin-St Jeor to the Katch-McArdle Lean Body Mass formula for tighter accuracy. Toggle between Metric (kg/cm) and Imperial (lb/in), pick your goal (Fat Loss, Body Recomposition, or Lean Bulk), and copy your daily protein, carb, and fat targets with one click.",
    features: [
      "Smart formula switching: uses Mifflin-St Jeor by default, or Katch-McArdle (Lean Body Mass) when you enter Body Fat %.",
      "Three goal modes: Fat Loss (-20% deficit), Body Recomposition (maintenance), and Lean Bulk (+10% surplus).",
      "Customizable protein target (g per kg of body weight) with automatic fat (25% kcal) and carb allocation.",
      "Instant Metric (kg/cm) and Imperial (lb/in) unit switching.",
      "100% client-side and private—your body stats never leave your browser."
    ],
    steps: [
      "Choose Metric (kg/cm) or Imperial (lb/in) at the top right.",
      "Enter your sex, age, weight, height, and optional Body Fat %.",
      "Select your weekly activity level and your goal (Fat Loss, Body Recomposition, or Lean Bulk).",
      "Adjust your protein-per-kg ratio (default 2.0 g/kg for lifting/recomp).",
      "Click 'Copy Macro Plan' to save your daily calories, protein, carbs, and fat."
    ],
    faqs: [
      {
        q: "When should I enter my Body Fat %?",
        a: "If you have a reliable estimate (from DEXA, calipers, or U.S. Navy tape measurements), entering it switches the calculator to Katch-McArdle, which bases your BMR on lean mass rather than total weight."
      },
      {
        q: "What is Body Recomposition?",
        a: "Body recomposition means eating around your maintenance TDEE with high protein (around 2.0 g/kg) while strength training, allowing you to gradually lose fat and build muscle at the same time."
      },
      {
        q: "How much protein should I set?",
        a: "For fat loss or recomposition, 1.8 to 2.2 g/kg of body weight is the sweet spot for preserving muscle. For general fitness, 1.4 to 1.6 g/kg works well."
      },
      {
        q: "Is this tool free with no sign-up?",
        a: "Yes. Everything runs 100% in your browser with zero paywalls, ads, or accounts."
      }
    ]
  },
  "meal-prep-macro-budget-planner": {
    tagline: "Plan your 7-day meal prep, hit daily macro targets, auto-generate a grocery list, and stay under your weekly budget.",
    intro: "Meal prepping saves hours during the workweek, but most macro-planning apps lock weekly meal plans and grocery lists behind $60–$75/year subscriptions. I built this planner so you can map out all 7 days, check your daily protein, carbs, and calories against your targets, and see your exact weekly grocery bill before you ever step into a store.\n\nPick from balanced high-protein templates or add your own custom meals with exact macros and costs. As you build your week, the tool automatically consolidates your ingredients into a clean shopping list and exports your full 7-day schedule to CSV—100% locally in your browser.",
    features: [
      "7-day interactive meal prep calendar (Mon–Sun) with one-click 'Copy Day to All 7 Days' for batch cooking.",
      "Live daily macro comparison against your custom Calorie, Protein, Carb, Fat, and Weekly Budget targets.",
      "Auto-generated consolidated grocery shopping list with item counts and one-click clipboard copy.",
      "Global currency support (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, BRL).",
      "100% client-side and private—download your weekly plan as CSV with no sign-up or paywall."
    ],
    steps: [
      "Set your daily Calorie, Protein, Carb, Fat, and Weekly Budget targets at the top, and choose your currency.",
      "Click a day tab (Mon–Sun) and add meals from the template list or create a '+ Custom Meal...' with your own macros and cost.",
      "Use 'Copy Day to All 7 Days' if you eat the same batch-cooked meals on weekdays.",
      "Check the Weekly Budget badge to see if your plan is under or over budget.",
      "Click 'Copy Grocery List' before shopping or 'Download Weekly Plan CSV' to save your schedule."
    ],
    faqs: [
      {
        q: "Is this meal prep and macro planner completely free?",
        a: "Yes. Unlike subscription meal planners that charge monthly for weekly schedules or grocery lists, every feature here is 100% free with no account required."
      },
      {
        q: "Can I add my own custom recipes and prices?",
        a: "Yes. Select '+ Custom Meal...' in the dropdown to enter any meal name, calories, protein, carbs, fat, and cost in your local currency."
      },
      {
        q: "How does the grocery list work?",
        a: "As you add meals across Monday through Sunday, the planner automatically groups matching ingredients and counts how many portions you need for the week."
      },
      {
        q: "Can I export my 7-day meal plan?",
        a: "Yes. Click 'Download Weekly Plan CSV' to export a spreadsheet-ready file with every day, meal, macro count, and cost."
      },
      {
        q: "Is my diet or budget data stored on any server?",
        a: "No. Everything runs locally in your browser. Nothing is uploaded or tracked."
      }
    ]
  },
  "recipe-nutrition-label-calculator": {
    tagline: "Calculate exact recipe calories, macros, and cost per serving—and download a clean FDA-style Nutrition Facts label in seconds.",
    intro: "You just nailed a homemade protein pancake or sourdough batch, and now you want to know the real numbers per serving—without hitting a 5-recipe-a-day paywall or creating another account. Most recipe analyzers lock FDA-style nutrition labels behind monthly subscriptions. I built this calculator so home cooks, meal preppers, food bloggers, and cottage-food bakers can get accurate macros, cost per serving, and a crisp downloadable PNG label right in the browser.\n\nPick ingredients from the built-in USDA-style database (or type in your own custom nutrition values), choose grams, ounces, cups, or tablespoons, and scale your batch from 0.5x to 2x with one tap. Every calculation happens locally on your device—your secret family recipes and ingredient costs never touch a server.",
    features: [
      "Built-in USDA-style ingredient database covering flours, proteins, oils, dairy, grains, produce, and sweeteners—plus custom ingredient entry.",
      "Live FDA-style Nutrition Facts label rendered on canvas with % Daily Value (%DV) and one-click PNG download.",
      "Instant batch scaling (0.5x, 2x, or custom servings) and unit conversion across g, kg, oz, lb, cup, tbsp, tsp, and piece.",
      "Global currency cost-per-serving tracker supporting USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, and BRL.",
      "100% private and client-side—no sign-up, no daily recipe limits, and no ads."
    ],
    steps: [
      "Enter your recipe name, number of servings, and preferred currency at the top.",
      "Select an ingredient from the USDA-style dropdown (or choose '+ Custom Ingredient...' to enter your own per-100g values).",
      "Enter the quantity, unit (grams, cups, ounces, etc.), and total ingredient cost, then click '+ Add'.",
      "Watch the per-serving calories, protein, carbs, fat, and FDA-style Nutrition Facts label update automatically.",
      "Click 'Download Label PNG' to save the nutrition label for your blog or packaging, or 'Copy Summary' to paste macros into your notes."
    ],
    faqs: [
      {
        q: "Is this recipe nutrition calculator really free with no daily limits?",
        a: "Yes. Unlike freemium recipe analyzers that cap you at 5 recipes a day or charge for label exports, you can calculate unlimited recipes and download as many PNG labels as you want."
      },
      {
        q: "How accurate are the nutrition numbers?",
        a: "The built-in database uses standard USDA-style per-100g values for raw/dry ingredients. For packaged sauces, protein powders, or regional brands, use the '+ Custom Ingredient' option and copy the exact numbers from your package."
      },
      {
        q: "Can I use this for cottage food or small bakery packaging?",
        a: "It's great for blog posts, meal prep, and draft packaging. If you are selling regulated commercial food products, always verify your final label against local FDA or food-authority rounding and lab-testing rules."
      },
      {
        q: "Does it convert cups and tablespoons to grams automatically?",
        a: "Yes. You can enter amounts in g, kg, oz, lb, cup, tbsp, tsp, or piece. For baking precision, weighing ingredients in grams gives the most accurate calorie and macro counts."
      },
      {
        q: "Is my recipe data uploaded anywhere?",
        a: "No. Everything runs 100% in your browser using JavaScript and HTML5 Canvas. Nothing is sent to any server."
      }
    ]
  },
  "schema-markup-generator": {
    tagline: "Create valid JSON-LD Schema.org structured data and preview your Google Rich Snippet before publishing.",
    intro: "Search engines don't guess what your page is about as well as you think. Without structured data, Google has to infer whether your page is a product listing, a local business, or a how-to guide—and you miss out on star ratings, FAQ dropdowns, and price badges in search results. Our JSON-LD Schema Markup Generator lets you build clean, Google-recommended structured data in seconds without paying for bloated SEO suites.\n\nEverything runs right in your browser. Pick a schema type like Article, FAQPage, Product, LocalBusiness, Event, SoftwareApplication, or BreadcrumbList, fill in your details, and watch both the live Google Rich Snippet preview and the Schema Completeness meter update in real time. When you're ready, copy the `<script type=\"application/ld+json\">` tag or download the `.json` file with one click.",
    features: [
      "Supports 8+ high-impact Schema.org types: Article, FAQPage, Product, LocalBusiness, Organization, Event, SoftwareApplication, and BreadcrumbList.",
      "Live Google SERP Rich Snippet preview so you can see how your title, stars, price, and breadcrumbs look before deploying.",
      "Real-time Schema Completeness meter (0% to 100%) that highlights missing recommended fields.",
      "Global currency and country support (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, BRL, and more).",
      "100% client-side and private—your business details, pricing, and URLs never leave your device."
    ],
    steps: [
      "Select the Schema Type that matches your page (for example, Product for an e-commerce item or FAQPage for a help section).",
      "Fill in the form fields on the left—you can add or remove FAQ questions and breadcrumb items dynamically.",
      "Check the Schema Completeness meter to make sure you hit 100% of recommended properties.",
      "Inspect the live Google Rich Snippet preview to verify how your listing will appear in search.",
      "Click 'Copy <script> Tag' and paste it into the `<head>` or `<body>` of your HTML page, or download the `.json` file."
    ],
    faqs: [
      { q: "Why does Google prefer JSON-LD over Microdata?", a: "Google officially recommends JSON-LD because it sits cleanly inside a single script tag without mixing into your HTML layout, making it far easier to maintain and debug." },
      { q: "Does adding Schema markup guarantee Rich Snippets in Google?", a: "No. Valid structured data makes your page eligible for rich results, but Google's algorithms decide whether to show them based on search intent, page quality, and relevance." },
      { q: "Where should I paste the generated JSON-LD script tag?", a: "You can paste the `<script type=\"application/ld+json\">` block inside your page's `<head>` section or anywhere in the `<body>`—Googlebot parses both." },
      { q: "Can I use multiple Schema types on the same page?", a: "Yes. For example, a product page often includes both Product schema and BreadcrumbList schema. Just generate each one and include both script tags." },
      { q: "Is this Schema Markup Generator free and private?", a: "Yes, 100%. Unlike paid SEO platforms that gate schema builders behind monthly subscriptions, Tools Maya runs everything locally in your browser with zero sign-up." }
    ]
  },
  'baby-milestones-growth-percentile-calculator': {
    tagline: 'Track WHO child growth percentiles, weight, length, head circumference and monthly developmental milestones.',
    intro: 'Monitoring your infant or toddler growth is vital for ensuring proper nutrition and development. The Baby Milestones & Growth Percentile Calculator uses World Health Organization (WHO) child growth standards to calculate weight-for-age, length-for-age, and head circumference percentiles for boys and girls from birth to 60 months.\n\nAlong with growth percentiles, this free tool features an interactive month-by-month developmental milestones checklist covering motor skills, communication, and social interaction, helping parents track every crucial milestone with confidence.',
    features: [
      'WHO Growth Standards for boys and girls (0-60 months)',
      'Weight-for-age, length-for-age, and head circumference percentiles',
      'Interactive month-by-month developmental milestone checklist',
      'Instant percentile status indicators (Healthy Range, Above/Below Average)',
      '100% Client-side privacy with no data uploaded or stored'
    ],
    steps: [
      'Enter your baby name, gender, and age in months.',
      'Enter current anthropometric measurements (weight in kg, length/height in cm, and head circumference in cm).',
      'Click Calculate Growth & Check Milestones to instantly compute WHO percentiles.',
      'Review your child percentile status and check off achieved developmental milestones.'
    ],
    faqs: [
      { q: 'Are these percentiles based on WHO standards?', a: 'Yes, calculations follow official World Health Organization child growth standards for infants and children up to 5 years of age.' },
      { q: 'Is my baby data kept private?', a: 'Completely private. All calculations run locally in your web browser. No personal health data is ever saved or transmitted to any server.' },
      { q: 'What does the percentile number mean?', a: 'A 50th percentile means your baby is right at the median for their age and gender among healthy children in WHO reference studies.' },
      { q: 'Is this tool free to use?', a: 'Yes, 100% free with no hidden paywalls, subscriptions, or ads.' },
      { q: 'How often should I track growth?', a: 'Monthly tracking during the first year and quarterly during the second year helps you spot steady developmental trends for pediatrician discussions.' }
    ]
  },

  'capsule-wardrobe-outfit-combiner': {
    tagline: 'Plan a minimalist capsule wardrobe, mix and match outfits, and see your real cost per look instantly.',
    intro: 'A capsule wardrobe is a small, intentional set of interchangeable clothing pieces built around a neutral color palette. Instead of owning a closet full of outfits that never match, you keep a handful of tops, bottoms, layers and shoes that work together in dozens of combinations. This Capsule Wardrobe Outfit Combiner helps you design that smaller wardrobe, track what you spend, and discover mix-and-match looks in seconds.\n\nAdd items with their category, color palette and cost, choose your local currency, and the tool calculates your total spend, the number of possible outfits, and your true cost per outfit. A live efficiency score shows how close you are to the classic 20-30 item capsule, while the outfit generator pairs your tops, bottoms, layers and footwear into ready-to-wear combinations. Everything runs 100% in your browser, so your wardrobe and budget stay completely private.',
    features: [
      'Add wardrobe items by category, color palette, cost and global currency',
      'Live capsule efficiency score against the classic 20-30 item target',
      'Instant calculation of total spend, possible outfits and cost per outfit',
      'One-click outfit generator that mixes tops, bottoms, layers and footwear',
      'Starter capsule preset to see a balanced wardrobe in seconds',
      '100% client-side and private with no sign-up, ads or uploads'
    ],
    steps: [
      'Use the starter capsule preset or add your own clothing items with category, color and cost.',
      'Select your currency so total spend and cost per outfit display correctly.',
      'Watch the efficiency score, total spend and possible outfit count update live as you add items.',
      'Click Generate Outfits to see ready-to-wear mix-and-match combinations.',
      'Remove any item instantly with the delete button and rebalance your capsule.'
    ],
    faqs: [
      { q: 'Is this capsule wardrobe planner free?', a: 'Yes, 100% free with no subscriptions, ads, sign-up or hidden paywalls.' },
      { q: 'Does my wardrobe data get uploaded anywhere?', a: 'No. Every calculation and combination runs locally in your browser. Nothing is uploaded, stored on a server or shared.' },
      { q: 'Which currencies are supported?', a: 'USD, EUR, GBP, INR, CAD, AUD, JPY and SGD are included, covering shoppers in the US, Europe, India, Canada, Australia, Japan and Southeast Asia.' },
      { q: 'What is a good capsule efficiency score?', a: 'A score near 100% means you are close to the classic 20-30 item capsule size. Smaller wardrobes are still valid; the score is a guide, not a rule.' },
      { q: 'Does the tool work on mobile?', a: 'Yes. The layout and tables are responsive, so you can plan your wardrobe on any phone or tablet.' },
      { q: 'How is cost per outfit calculated?', a: 'Total wardrobe spend is divided by the number of unique combinations your tops, bottoms, layers and shoes can create.' }
    ]
  },

  'beard-growth-timeline-planner': {
    tagline: 'Estimate beard growth milestones, goal date, trimming schedule and grooming costs in your local currency.',
    intro: 'Growing a beard takes patience, and most online guides give generic timelines without accounting for where you are starting from. This Beard Growth Timeline and Trimming Planner takes your current length, a realistic growth rate and your target length, then projects how many weeks or months you need and roughly when you will get there. It also lays out one-week, one-month, two-month, three-month, six-month and twelve-month checkpoints so you know what care each stage needs.\n\nBeyond the timeline, the planner suggests a trimming rhythm for your chosen goal style — stubble, short boxed, medium full or long full — and estimates your total product spend in your local currency. It supports currencies across the US, Europe, India, the Gulf, Asia and Latin America, runs entirely in your browser, and never sends your details to a server.',
    features: [
      'Projected time-to-goal and goal date from current beard length',
      'Six growth checkpoints with expected length, stage and care action',
      'Trimming cycle recommendation for stubble, short, medium or long styles',
      'Monthly product budget and total cost in 17 world currencies',
      'Live 0-100% progress indicator while your plan is generated',
      '100% client-side, free and private with no sign-up'
    ],
    steps: [
      'Enter your current beard length and the target length in millimetres.',
      'Choose a growth rate, start date, goal style and your local currency.',
      'Add an estimated monthly spend on beard oil, balm or other products.',
      'Click Generate My Growth Plan and watch the live progress reach 100%.',
      'Read your time to goal, goal date, trimming cycle and full milestone table.'
    ],
    faqs: [
      { q: 'Is the beard growth estimate accurate?', a: 'It is a practical projection based on an average growth rate of about 12 mm per month. Genetics, age, health, diet and grooming habits all affect real results.' },
      { q: 'Is my data uploaded anywhere?', a: 'No. Every calculation happens in your browser. Nothing is stored on a server or shared with third parties.' },
      { q: 'Which currencies are supported?', a: 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SAR, SGD, CHF, CNY, BRL, RUB, IDR, TRY and VND are supported.' },
      { q: 'How often should I trim while growing a beard?', a: 'Stubble needs a trim every 2-3 days, short styles every 1-2 weeks, medium beards every 3-4 weeks and long beards every 4-6 weeks.' },
      { q: 'Can I use this on a phone?', a: 'Yes. The layout and milestone table are responsive and scroll horizontally on small screens.' },
      { q: 'Does this tool cost anything?', a: 'No, it is completely free with no ads, account or hidden paywall.' }
    ]
  },

  'face-shape-style-advisor': {
    tagline: 'Measure your forehead, cheekbones, jawline and face length to find your face shape — then get matching hairstyles, beard styles, glasses frames and hats.',
    intro: 'Most men pick a haircut or beard style by guessing, then end up with a cut that does not suit them. I built this Face Shape and Style Advisor so you can measure four points on your face, see your actual face shape, and get styles that genuinely match — without creating an account or paying for a styling app.\n\nEnter your forehead width, cheekbone width, jawline width and face length in centimetres. The tool compares your proportions against standard face-shape ratios and classifies your face as Oval, Round, Square, Rectangle, Heart, Diamond or Triangle. You instantly see hairstyles, beard styles, glasses frames and hats that work for your shape, plus grooming tips and mistakes to avoid. Everything runs in your browser — your measurements never leave your device.',
    features: [
      'Face shape classification from four face measurements (forehead, cheekbones, jawline, face length)',
      'Matching hairstyles, beard styles, glasses frames and hats for each shape',
      'Grooming tips and common mistakes to avoid for your face shape',
      'Measurements summary table with length-to-width ratio',
      'Live 0-100% progress indicator while the analysis runs',
      '17 global currencies for optional grooming budget estimates',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Measure your forehead width, cheekbone width, jawline width and face length in centimetres.',
      'Enter each measurement in the input fields (values between 1 and 35 cm).',
      'Optionally pick your currency and a one-time grooming budget.',
      'Click Find My Face Shape and watch the live progress reach 100%.',
      'Read your face shape, confidence score, style matches and grooming tips.'
    ],
    faqs: [
      {
        q: 'How do I measure my face correctly?',
        a: 'Use a flexible tape measure or ruler. Forehead width is the widest part of your forehead; cheekbone width is across the highest point of both cheekbones; jawline width is the widest part of your jaw below the ears; face length is from the center of your hairline to the bottom of your chin.'
      },
      {
        q: 'Is my measurement data uploaded anywhere?',
        a: 'No. Every calculation happens in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Which face shapes does the tool detect?',
        a: 'Oval, Round, Square, Rectangle (Oblong), Heart, Diamond and Triangle (Pear). The classifier uses standard face-shape ratios and gives a confidence percentage.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and the results table scrolls horizontally on small screens.'
      },
      {
        q: 'Which currencies are supported?',
        a: 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SAR, SGD, CHF, CNY, BRL, RUB, IDR, TRY and VND are supported for the optional budget estimate.'
      },
      {
        q: 'Is the face shape result 100% accurate?',
        a: 'It is a practical guide based on standard ratios. Personal style, hair texture and comfort matter just as much — treat the result as a starting point, not a rule.'
      },
      {
        q: 'Does the tool cost anything?',
        a: 'No, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },

  'personal-color-analysis-palette-generator': {
    tagline: 'Find your seasonal color type (Spring, Summer, Autumn, Winter) from skin undertone, hair, eyes, veins and jewelry — then get a matching clothing, makeup and hair palette.',
    intro: 'Most people pick clothing and makeup colors by guessing, then end up with shades that wash them out. I built this Personal Color Analysis and Seasonal Palette Generator so you can discover your true seasonal color type — Spring, Summer, Autumn or Winter — and get a curated palette that genuinely flatters your natural coloring, without paying $50 to $200 for a professional color analysis.\n\nAnswer five quick questions about your skin undertone, hair color, eye color, vein color and jewelry preference. The tool compares your answers against seasonal color analysis rules and assigns you one of four types. You instantly see clothing, makeup and hair colors that work for your season, complete with hex color codes and swatch previews. Everything runs in your browser — your answers never leave your device.',
    features: [
      'Seasonal color type classification (Spring, Summer, Autumn, Winter)',
      'Matching clothing, makeup and hair color palettes for each season',
      'Skin undertone, vein color and jewelry preference analysis',
      'Hex color codes with swatch previews for every palette',
      'Live 0-100% progress indicator while the analysis runs',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Select your skin undertone, hair color, eye color, vein color and jewelry preference.',
      'Click Find My Season and watch the live progress reach 100%.',
      'Read your seasonal type, confidence score and styling tips.',
      'Copy the hex codes for clothes, makeup and hair colors that suit you.'
    ],
    faqs: [
      {
        q: 'What is personal color analysis?',
        a: 'Personal color analysis is a method that identifies which colors harmonize with your natural features — skin undertone, hair, eyes and veins — to group you into one of four seasonal types: Spring, Summer, Autumn or Winter.'
      },
      {
        q: 'Is my data uploaded anywhere?',
        a: 'No. Every calculation happens in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Which seasonal types does the tool detect?',
        a: 'Spring (warm and bright), Summer (cool and soft), Autumn (warm and muted) and Winter (cool and vivid). Each type comes with a curated palette and styling tips.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and the swatch grids work on any phone or tablet.'
      },
      {
        q: 'Are the hex codes accurate?',
        a: 'The hex codes are representative swatches for each seasonal palette. Screen colors vary by device, so treat them as a starting point and try shades in person before buying.'
      },
      {
        q: 'Is the seasonal result 100% accurate?',
        a: 'It is a practical guide based on common color analysis rules. Personal preference and confidence matter just as much — wear what makes you feel good.'
      },
      {
        q: 'Does the tool cost anything?',
        a: 'No, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },

  'international-clothing-size-converter': {
    tagline: 'Convert clothing sizes across US, UK, EU, Italy, Japan, Korea, India, Brazil and Russia, with a measurement-based fit finder.',
    intro: 'Buying clothes from another country often means guessing whether a US 8 is a UK 12, an EU 36 or a Japanese 9. This International Clothing Size Converter removes the guesswork by mapping your size across nine major size systems for women, men and kids. Choose your department, source country and current size, then see the equivalent label for every other region in one clear table.\n\nIf you do not know your size yet, enter bust, waist and hip measurements in centimetres and the tool suggests a balanced women\'s dress size, then converts it worldwide. A live progress indicator shows the conversion in real time, and everything runs locally in your browser with no account, upload or tracking.',
    features: [
      'Nine size systems: US, UK, EU, Italy, Japan, Korea, India, Brazil and Russia',
      'Separate charts for women, men and kids',
      'Measurement-based best-fit suggestion from bust, waist and hips',
      'Live 0-100% progress indicator during conversion',
      'Mobile-friendly results table that scrolls horizontally',
      '100% client-side, free and private'
    ],
    steps: [
      'Choose Women, Men or Kids as the department.',
      'Select the size system and size label you already wear.',
      'Click Convert Size and watch the live progress reach 100%.',
      'Read the equivalent size for each country in the results table.',
      'Optionally enter bust, waist and hip measurements to get a recommended size.'
    ],
    faqs: [
      { q: 'How accurate are international clothing size conversions?', a: 'They follow common standard size charts, but labels vary by brand, fit and garment type. Always check the retailer\'s own chart before ordering.' },
      { q: 'Which countries are covered?', a: 'US, UK, EU, Italy, Japan, South Korea, India, Brazil and Russia are covered for women, men and kids.' },
      { q: 'Can I find my size from body measurements?', a: 'Yes. Enter bust, waist and hip measurements in centimetres and the tool suggests a women\'s size based on the average of bust and hips, adjusted for waist.' },
      { q: 'Is my data uploaded anywhere?', a: 'No. All charts and calculations run in your browser. No measurements or selections leave your device.' },
      { q: 'Does it work on mobile?', a: 'Yes. The controls stack on small screens and the results table scrolls horizontally instead of squashing.' },
      { q: 'Is the tool free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'skincare-routine-expiry-tracker': {
    tagline: 'Build a personalized AM/PM skincare routine and track opened product expiry dates from the PAO symbol.',
    intro: 'A good skincare routine does not need a shelf full of products — it needs the right steps in the right order. This builder creates a simple morning and evening plan based on your skin type and main concerns, from gentle cleansing to treatment, moisturizer and daily SPF. You can see exactly how many steps belong in each routine and why they are there.\n\nThe built-in expiry tracker solves another common problem: knowing when an opened serum or moisturizer has passed its PAO (Period After Opening) date. Add a product, its opening date and the PAO months printed on the pack, and the tool calculates the expiry date and shows Fresh, Use soon or Expired status. Everything runs in your browser, so your skin details and product list stay completely private.',
    features: [
      'Morning and evening routine steps tailored to five skin types',
      'Concern-based additions for acne, aging, dark spots, dryness, redness and texture',
      'Product expiry tracker using 3M, 6M, 12M and 24M PAO periods',
      'Fresh, Use soon and Expired status labels with days remaining',
      'Live 0-100% progress indicator while generating a routine',
      '100% client-side, free and private'
    ],
    steps: [
      'Select your skin type and tick your main skin concerns.',
      'Click Build My Routine and watch the live progress reach 100%.',
      'Follow the numbered morning and evening step lists in order.',
      'Add an opened product with its name, opening date and PAO months.',
      'Check the expiry tracker regularly and replace products marked Use soon or Expired.'
    ],
    faqs: [
      { q: 'Is this skincare advice medical?', a: 'No. It is a general educational guide based on common skincare routines. Consult a dermatologist for persistent or serious skin conditions.' },
      { q: 'What does PAO mean?', a: 'PAO stands for Period After Opening. The 6M symbol, for example, means the product should be used within six months after you first open it.' },
      { q: 'Does the tool store my product list?', a: 'No. Everything is calculated in your browser during the session and nothing is uploaded or shared.' },
      { q: 'Can I use it on a phone?', a: 'Yes. The layout stacks on small screens and the product table scrolls horizontally.' },
      { q: 'How often should I change my routine?', a: 'Give a new routine at least four weeks unless irritation occurs, then adjust based on how your skin responds.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, account or paywall.' }
    ]
  },

  'ring-size-converter-measurement-guide': {
    tagline: 'Convert ring sizes across US, UK, EU, Japan, China and India, or find your size from a millimetre measurement.',
    intro: 'Ring sizes are labelled differently in every country, which makes buying an engagement ring or a gift from abroad surprisingly confusing. This Ring Size Converter maps any US, UK, EU, Japanese, Chinese or Indian size to its equivalents across all six systems in one clean table. It also shows the exact inner diameter and circumference in millimetres so you can verify a size against a physical ring you already own.\n\nIf you do not know your size, measure the inside diameter of a ring with a ruler, wrap a thin string around your finger and measure the overlap, or measure the inner circumference directly. Enter the number in millimetres and the tool finds the closest standard size. A live progress indicator shows the conversion in real time, everything works on mobile, and no measurements ever leave your browser.',
    features: [
      'Six systems: US, UK, EU, Japan, China and India',
      'Convert from a known size in any system',
      'Find a size from diameter, circumference or string length in mm',
      'Exact inner diameter and circumference shown for every size',
      'Live 0-100% progress indicator during conversion',
      '100% client-side, free and private'
    ],
    steps: [
      'Choose your existing size system and the size you currently wear.',
      'Click Convert Size and watch the live progress reach 100%.',
      'Read the equivalent labels for the other five countries in the results table.',
      'Or select a measurement type, enter the length in millimetres and click Find My Ring Size.',
      'Note the diameter and circumference, then confirm with a ring sizer before ordering.'
    ],
    faqs: [
      { q: 'How accurate are ring size conversions?', a: 'They follow common standard size charts, but labels differ slightly between brands and countries. Use the millimetre values to cross-check and confirm with a physical ring sizer when possible.' },
      { q: 'Which countries are covered?', a: 'US, UK, EU, Japan, China and India ring sizes are covered in a single aligned chart.' },
      { q: 'How do I measure my ring size with a string?', a: 'Wrap a thin string snugly around the base of your finger, mark where it overlaps, lay it flat and measure that length in millimetres. Enter it as string length to get the closest size.' },
      { q: 'Should I measure diameter or circumference?', a: 'Either works. Inner diameter is the distance across the inside of the ring, while circumference is the distance around it. Enter whichever you can measure more reliably.' },
      { q: 'Is my measurement uploaded anywhere?', a: 'No. Every conversion happens locally in your browser. Nothing is stored on a server or shared.' },
      { q: 'Is the tool free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'dog-age-human-years-calculator': {
    tagline: 'Convert dog years to human years with size and breed presets, life stage and a year-by-year table.',
    intro: 'The old "one dog year equals seven human years" rule is far too simple. Puppies mature quickly in their first two years, and small dogs generally live longer than large breeds. This calculator uses a size-aware formula: the first year counts as 15 human years, the second as 9, then each following year adds 4 to 7 human years depending on your dog\'s size. Pick a breed preset or set the size manually and get a realistic human-age equivalent in seconds.\n\nAlongside the number, the tool shows your dog\'s life stage, when it is likely to become a senior, an approximate lifespan and a life-journey progress bar. A full year-by-year conversion table makes it easy to see how ageing changes over time. It is a friendly educational guide, runs entirely in your browser and never sends your dog\'s details anywhere.',
    features: [
      'Size-aware formula: first year 15, second year 9, then size-based increments',
      '20 common breed presets that set the size automatically',
      'Years and months input for precise age entry',
      'Puppy, adolescent, adult and senior life-stage labels',
      'Life-journey progress bar, expected lifespan and senior threshold',
      '100% client-side, free and private'
    ],
    steps: [
      'Choose a breed preset, or choose Mixed breed and set the size category manually.',
      'Enter your dog\'s age in years and months.',
      'Click Calculate Human Age and watch the live progress reach 100%.',
      'Read the human-age equivalent, life stage, senior threshold and journey progress.',
      'Scroll to the year-by-year table to see how the conversion changes with age.'
    ],
    faqs: [
      { q: 'Is one dog year really seven human years?', a: 'No. That rule is a rough approximation. Dogs mature fastest in their first two years, and size affects ageing — small breeds tend to live longer than giant breeds.' },
      { q: 'What formula does this calculator use?', a: 'The first dog year equals 15 human years, the second adds 9, then each later year adds 4 for small, 5 for medium, 6 for large or 7 for giant dogs.' },
      { q: 'When does my dog become a senior?', a: 'It varies by size: roughly 9 years for small, 7 for medium, 6 for large and 5 for giant breeds. The tool shows the threshold for your selection.' },
      { q: 'Is this veterinary advice?', a: 'No. It is a general educational guide. Ageing depends on breed, diet, exercise and healthcare, so ask your vet about your dog specifically.' },
      { q: 'Is my dog\'s data uploaded?', a: 'No. Every calculation happens locally in your browser and nothing is stored or shared.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'jet-lag-recovery-planner': {
    tagline: 'Calculate your time shift and get a day-by-day sleep and light-exposure jet lag plan, entirely in your browser.',
    intro: 'Crossing several time zones leaves your body clock out of sync with the local clock. This planner reads the timezone data already built into your browser, works out the exact hour difference between your departure and arrival cities, and tells you whether you are flying east or west. From there it builds a practical adjustment plan with suggested bedtimes, wake times and light-exposure windows for the days before and after your flight.\n\nThe guidance follows a simple principle: eastward travel calls for earlier sleep and morning daylight, while westward travel calls for later sleep and evening daylight. The plan is a general wellness guide, not medical advice, and it never sends your route or dates to a server. Pick your timezones, choose a travel date and build your plan in seconds.',
    features: [
      '17 common IANA timezone presets across the Americas, Europe, Africa, Asia and Oceania',
      'Automatic east or west time-shift detection with daylight-saving awareness',
      'Day-by-day bedtime and wake-time schedule before and after travel',
      'Morning versus evening light-exposure recommendations',
      'Live 0-100% progress indicator and quick travel tips',
      '100% client-side with no API, account or upload'
    ],
    steps: [
      'Choose the timezone you are departing from and the one you are travelling to.',
      'Select your travel date so daylight-saving differences are handled correctly.',
      'Click Build My Jet Lag Plan and watch the live progress reach 100%.',
      'Read the time shift, adjustment days and personalized quick advice.',
      'Follow the day-by-day bedtime, wake and light schedule in the table.'
    ],
    faqs: [
      { q: 'How is the time shift calculated?', a: 'The tool reads the UTC offset of both selected timezones on your travel date using your browser\'s built-in timezone database, then finds the shortest difference between them.' },
      { q: 'Do I need an API key or internet connection?', a: 'No. Timezone data comes from the browser itself, so the whole planner works offline once the page is loaded.' },
      { q: 'How many days does it take to recover from jet lag?', a: 'A common rule is about one day per hour of time shift. This planner uses a slightly gentler estimate and spreads the adjustment across the days before and after travel.' },
      { q: 'Should I seek morning or evening light?', a: 'Generally seek morning light after flying east and evening light after flying west. The plan shows the right window for each day.' },
      { q: 'Is this medical advice?', a: 'No. It is a general wellness guide. For sleep disorders or medication questions, speak to a doctor before travelling.' },
      { q: 'Is my travel data uploaded?', a: 'No. Your route and dates stay in your browser and nothing is stored or shared.' }
    ]
  },

  'passport-validity-visa-expiry-checker': {
    tagline: 'Check passport validity against destination rules and travel dates, plus visa expiry overlap, right in your browser.',
    intro: 'Many countries require your passport to stay valid for six months — sometimes three — after your planned return date. Getting this wrong can mean being denied boarding, even if your passport is valid on the day you fly. This checker compares your passport expiry date with your trip dates and the common validity rule for 15 destinations, then tells you clearly whether your documents look good or need attention.\n\nYou can also add a visa or residence permit expiry date to confirm it covers the whole trip. The tool shows how many days remain on your passport, the exact date you need to be valid until, and individual pass or warning messages for every check. All dates stay in your browser — nothing is uploaded. Requirements change, so always confirm with the destination\'s embassy or your airline before booking.',
    features: [
      '15 destination presets including the Schengen 3-month and general 6-month rules',
      'Passport days remaining and expiry-date summary',
      'Trip-date overlap checks for passport and visa',
      'Clear pass or attention-needed messages for every rule',
      'Live 0-100% progress indicator while checking',
      '100% client-side, free and private'
    ],
    steps: [
      'Select your destination from the preset list.',
      'Enter your trip start and return dates.',
      'Add your passport issue and expiry dates, and an optional visa expiry date.',
      'Click Check My Documents and watch the live progress reach 100%.',
      'Read the overall status and the detailed pass or warning messages.'
    ],
    faqs: [
      { q: 'What is the six-month passport rule?', a: 'Many countries require your passport to remain valid for at least six months beyond your planned return date. Some, like the Schengen Area, commonly use three months.' },
      { q: 'What does this checker verify?', a: 'It checks that your passport is currently valid, covers the whole trip, meets the selected destination\'s extra-months rule, and that an optional visa covers the trip dates.' },
      { q: 'Is this legal or travel advice?', a: 'No. It is a planning aid based on common rules. Always verify current requirements with the destination\'s embassy or your airline.' },
      { q: 'Does it store my passport details?', a: 'No. All dates are processed in your browser and never uploaded or saved.' },
      { q: 'Does it work on mobile?', a: 'Yes. The layout stacks on small screens and every result stays readable.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'vacation-rental-host-earnings-calculator': {
    tagline: 'Estimate vacation rental host earnings after platform fees, taxes, cleaning income and fixed monthly costs.',
    intro: 'A nightly rate on a booking site is not what a host actually takes home. Platform fees, occupancy tax, cleaning costs and fixed expenses all eat into the result. This calculator turns your nightly rate, occupancy and average stay into a realistic monthly net estimate, including cleaning-fee income and deductions for the platform fee and local tax. It also projects annual earnings and your true net per booked night.\n\nChoose your currency from ten global options and see a clear line-by-line breakdown of revenue and deductions. Whether you are considering listing a spare room or comparing a second property, the tool gives you a quick, private answer — all calculations happen in your browser and nothing is uploaded.',
    features: [
      'Occupancy and average-stay based monthly revenue',
      'Cleaning fee income calculated per booking',
      'Platform fee and occupancy tax deductions',
      'Fixed monthly cost input for mortgage, utilities and management',
      'Monthly net, annual net and net per booked night in ten currencies',
      '100% client-side, free and private'
    ],
    steps: [
      'Enter your nightly rate, expected occupancy percentage and average stay length.',
      'Add your cleaning fee, platform fee percentage, occupancy tax and fixed monthly costs.',
      'Choose your local currency.',
      'Click Calculate My Earnings and watch the live progress reach 100%.',
      'Review monthly net, annual projection and the full line-by-line breakdown.'
    ],
    faqs: [
      { q: 'How is occupancy handled?', a: 'Booked nights per month are estimated as 30 days multiplied by your occupancy percentage. Dividing by average stay gives the number of bookings.' },
      { q: 'Are cleaning fees included?', a: 'Yes. Cleaning fee per booking is multiplied by the estimated number of bookings and added to gross revenue.' },
      { q: 'Can I use this for Airbnb and VRBO?', a: 'Yes. Enter the platform fee percentage that matches your listing and any local occupancy tax you collect or pay.' },
      { q: 'How accurate is the estimate?', a: 'It is a planning figure based on your inputs. Seasonality, ratings, local rules and real expenses will change the outcome.' },
      { q: 'Is my listing data uploaded?', a: 'No. Everything is calculated in your browser and nothing is stored or shared.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'hotel-revenue-calculator': {
    tagline: 'Estimate hotel room revenue, RevPAR and net earnings after OTA commissions. Compare direct booking vs OTA payout per room night.',
    intro: 'A room night sold through an OTA is not the same as a room night sold direct. Booking.com, Expedia and Airbnb commissions eat into every reservation, so the advertised ADR rarely equals what actually lands in the property owner\'s pocket. This calculator turns your average daily rate, number of rooms, occupancy rate and OTA commission into a clear monthly revenue picture, with RevPAR per available room, gross room revenue, OTA commission, direct-booking fee and a line-by-line breakdown.\n\nUse it to decide whether to push direct bookings or accept OTA volume, model tax on room revenue, and compare net payout per room night side by side in your local currency. Everything runs in your browser — no signup, nothing uploaded, no server involved.',
    features: [
      'RevPAR = ADR × occupancy rate, per night and per month',
      'Total room revenue and average daily rate by stay length',
      'OTA commission deduction for Booking.com, Expedia and Airbnb',
      'Direct booking vs OTA net revenue side-by-side comparison',
      'Tax and platform fee estimates with editable commission %',
      '100% client-side, no sign-up, nothing uploaded'
    ],
    steps: [
      'Enter your average daily rate (ADR) per room and the number of rooms.',
      'Set the occupancy rate, days per month and your currency.',
      'Enter the OTA commission percentage (typically 12–20%) and any direct booking fee.',
      'Optionally add tax on room revenue.',
      'Review RevPAR, room nights, gross revenue, OTA commission and net payout per channel.',
      'Compare net via OTA against net via direct booking to see which channel keeps more per room night.'
    ],
    faqs: [
      { q: 'What is RevPAR?', a: 'RevPAR (Revenue Per Available Room) equals average daily rate multiplied by occupancy rate. It measures how much revenue each available room generates on average, whether sold or not.' },
      { q: 'Which OTA commissions does it support?', a: 'Any commission percentage you enter — typical OTA rates range from about 12% to 20% depending on the platform and market. You can edit the rate to match your contract.' },
      { q: 'Can I compare direct vs OTA?', a: 'Yes. The tool shows net payout via OTA and net via direct booking side by side, so you can see which channel keeps more per room night after fees and tax.' },
      { q: 'Does it support multiple currencies?', a: 'Yes — USD, EUR, GBP, INR, CAD and AUD are supported, with amounts formatted for each locale.' },
      { q: 'Is my hotel data uploaded?', a: 'No. All calculations happen in your browser and nothing is stored or shared.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'grocery-unit-price-comparison-calculator': {
    tagline: 'Compare grocery pack sizes by true price per kilogram, litre or item and find the best value instantly.',
    intro: 'A bigger pack is not always cheaper. Supermarket shelves make comparison hard by mixing grams, kilograms, ounces, millilitres and litres. This calculator normalizes every item to a single base — cost per kilogram, per litre or per item — so you can see which pack actually gives you more for your money. Add as many products as you like, in any supported unit, and the best value in each measurement type is highlighted automatically.\n\nPrices and quantities stay in your browser, and you can switch between ten currencies to plan a shop at home or abroad. A live progress indicator confirms each comparison, and the results table shows pack size, price and unit price side by side. It is completely free, private and works on any phone or desktop.',
    features: [
      'Compare unlimited grocery items side by side',
      'Supports g, kg, oz, lb, ml, L, fl oz and single items',
      'Best-value badge for each measurement type',
      'Ten global currencies with automatic price formatting',
      'Live 0-100% progress indicator during comparison',
      '100% client-side with no sign-up or upload'
    ],
    steps: [
      'Add a product name, its shelf price, the pack quantity and the unit.',
      'Repeat for every pack size or brand you want to compare.',
      'Choose your currency from the settings panel.',
      'Click Compare Prices and watch the live progress reach 100%.',
      'Read the unit price for each item and pick the one marked Best value.'
    ],
    faqs: [
      { q: 'What is a unit price?', a: 'It is the cost of one standard unit — one kilogram, one litre or one item — calculated from the pack price and size. It makes different pack sizes directly comparable.' },
      { q: 'Which units are supported?', a: 'Grams, kilograms, ounces and pounds for mass; millilitres, litres and fluid ounces for volume; and "each" for counted items.' },
      { q: 'Can I compare mass and volume items together?', a: 'The table shows all items, but the best-value badge is awarded within each measurement type so you never compare unlike things.' },
      { q: 'Is my shopping list uploaded?', a: 'No. All calculations happen in your browser and nothing is stored or shared.' },
      { q: 'Does it work offline?', a: 'Yes, once the page is loaded no network connection is needed.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall.' }
    ]
  },

  'free-ai-resume-builder-with-ats-score-checker': {
    tagline: 'Free resume builder with a live ATS score, keyword gap analysis and optional AI rewriting on your own API key.',
    intro: [
      'Most resume builders hand you a polished template and then ask for a subscription the moment you try to download the file. This one is different: you type your details, the page renders a clean A4 resume instantly, and the PDF comes from your own browser print dialog with no watermark, no account and no page limit. Everything stays on your device, including the job description you paste for matching.',
      'The checker scores the resume from 0 to 100 the way an applicant tracking system reads it: contact details, a summary with a measurable result, dated roles, six or more short achievement bullets, numbers, strong action verbs, a real skills section, clean writing and sensible length. Paste a job post and the tool extracts its keywords, then shows exactly which ones are matched and which are missing. If you want help with wording, add your own free AI key and ask it to write, polish or tailor the summary.'
    ],
    features: [
      ['Live ATS-safe preview', 'A real A4 page updates while you type, using single-column layouts with no tables and no graphics that break parsers.'],
      ['0-100 ATS score', 'Ten weighted checks with the exact points lost and a one-line fix for every weak area, recalculated as you edit.'],
      ['Keyword gap analysis', 'Paste the job description and see matched and missing keywords side by side, with a one-tap copy button for the missing list.'],
      ['Structured experience blocks', 'Add roles, dates, locations and one-achievement-per-line bullets; long bullets and missing dates are flagged automatically.'],
      ['Optional AI on your own key', 'Write, polish or tailor the summary with your own API key. Requests go straight from the browser to the provider.'],
      ['Print, PDF and plain text', 'Print to PDF without a watermark, export a JSON backup, or copy a plain-text version that pastes cleanly into job portals.'],
      ['Autosave and import', 'The draft saves in this browser after every keystroke, and a JSON backup can be imported on another device.']
    ],
    steps: [
      'Fill in your name, target title, email, phone, location and LinkedIn or portfolio link.',
      'Add each role with company and dates, then write three to five achievement bullets that start with a verb and include a number.',
      'Paste the job description you are targeting and press Check ATS score.',
      'Work through the red checks and the missing keyword list until the score turns green.',
      'Choose a template and accent colour, then press Print / Save as PDF for a clean one or two page file.',
      'Optionally add your own AI key to rewrite the summary before you export.'
    ],
    faqs: [
      ['Is this resume builder really free?', 'Yes. Building, scoring, keyword matching, printing and exporting are free with no account, no watermark and no page limit. Only the optional AI rewriting needs an API key, and free tiers from Google AI Studio or Groq are enough for personal use.'],
      ['Is my resume uploaded anywhere?', 'No. The resume, the job description and the scoring all run in your browser. Your draft is saved in local storage on your own device, and only the AI buttons send anything, directly to the provider that owns your key.'],
      ['How accurate is the ATS score?', 'The score follows the rules most applicant tracking systems care about: standard section headings, dates, keyword coverage, simple formatting and readable bullets. It is a practical readiness check, not a copy of the private algorithm of any one company.'],
      ['What should I do with the missing keywords?', 'Add the ones that are genuinely true for you to your skills line, summary or an achievement bullet. Do not stuff every keyword: recruiters read the document after the software does.'],
      ['Does it work on a phone?', 'Yes. The builder stacks the form above the preview on small screens, and the print dialog can save a PDF straight to your phone storage.'],
      ['Can I edit the resume later?', 'Every keystroke is saved in this browser, so you can close the tab and come back. Export the JSON backup if you want to move the draft to another device.'],
      ['Will the printed PDF look like the preview?', 'Yes. The print stylesheet prints only the resume page at A4 size, without the buttons, score panel or footer note.']
    ]
  },
  'strong-password-generator': {
    tagline: 'Cryptographic passwords, passphrases and PINs with live entropy.',
    intro: [
      'Most account takeovers still begin with a password that is short, reused, or built from a predictable pattern such as a name plus a year. This generator creates random passwords, memorable passphrases and device PINs inside your browser, so nothing you generate is ever sent to a server or written to a log.',
      'Randomness comes from the Web Crypto API with rejection sampling, which avoids the modulo bias that affects naive random generators. Each result shows its entropy in bits and an estimated offline crack time at 10 billion guesses per second, so you can see for yourself why length matters more than swapping a letter for a symbol.'
    ],
    features: [
      ['Cryptographic randomness', 'Uses the browser CSPRNG with rejection sampling instead of Math.random().'],
      ['Live entropy and crack time', 'Every password shows its bits of entropy and an estimated offline crack time at 10 billion guesses per second.'],
      ['Memorable passphrases', 'Build word-based passphrases from a built-in EFF-style wordlist with your own separator, capitalisation and number placement.'],
      ['PIN generator with pattern rules', 'Numeric PINs that can refuse sequential runs, repeated digits and repeated pairs.'],
      ['Inclusion rules', 'Require a minimum number of symbols or digits, add extra characters, or forbid starting with a digit.'],
      ['Hash display', 'See MD5, SHA-1, SHA-256 and SHA-512 digests of the generated value for testing and verification.'],
      ['Clipboard auto-clear and batch export', 'Clear the clipboard on a timer, copy one password, or download a .txt batch for your password manager.']
    ],
    steps: [
      'Choose Password, Passphrase or PIN at the top of the tool.',
      'Set the length, word count or digit count you need.',
      'Toggle uppercase, digits, symbols and ambiguous characters, and add any inclusion rules.',
      'Read the entropy and crack-time estimate before you commit to the result.',
      'Copy one password with the auto-clear timer, or download the whole batch as a text file.'
    ],
    faqs: [
      ['Is the password generated on my device?', 'Yes. The characters come from crypto.getRandomValues() in your own browser. There is no network request, so the password never crosses the internet.'],
      ['Are generated passwords stored anywhere?', 'No. Nothing is saved in a database, and nothing survives a page refresh. Copy or download the password before you close the tab.'],
      ['How long should a password be?', 'Sixteen or more random characters is roughly 100 bits of entropy and is a solid default. A five or six word passphrase is easier to type and can be just as strong.'],
      ['How is the passphrase entropy calculated?', 'Entropy is the word count multiplied by log2 of the wordlist size, so a six-word phrase from a 300-word list is about 49 bits — add words rather than symbols to gain the most.'],
      ['What do the PIN pattern rules do?', 'They reject PINs that contain runs like 1234 or 9876, repeated digits like 1111, or repeated pairs like 1212, then regenerate until a clean PIN is produced.'],
      ['Why show crack time if it is only an estimate?', 'The estimate assumes offline guessing against a fast hash at 10 billion guesses per second. It is a comparison tool, not a guarantee, but it makes the gap between 8 and 20 characters obvious.']
    ]
  },

  'fraction-to-decimal': {
    tagline: 'Fractions, decimals, inches and millimetres, converted at once.',
    intro: [
      'Tape measures, drill bits, wrenches and imported hardware mix fractions, decimals and millimetres in the same drawer. This converter accepts a fraction such as 3/8, a mixed number such as 1 1/2, a plain decimal, a unicode fraction such as ½, or a tape-measure reading such as 2 feet 3 1/2 inches.',
      'One entry produces the decimal value, the reduced fraction, the inch and millimetre equivalents, and a place on a full 1/64 inch chart. Floating-point noise is nudged before rounding, so 0.375 inches reads as 9.525 mm instead of 9.524999999. The arithmetic runs locally and the page also works offline once loaded.'
    ],
    features: [
      ['Flexible input', 'Fractions, mixed numbers, decimals, unicode fractions and feet-plus-inch notation.'],
      ['Reverse lookup', 'Type a decimal inch or millimetre value and get the nearest standard fraction plus the exact error.'],
      ['Fraction limit', 'Restrict output to 1/2, 1/4, 1/8, 1/16, 1/32 or 1/64 increments to match how you actually build.'],
      ['Quick copy buttons', 'One tap copies decimal inches, millimetres or the fraction for a CAD note or cut list.'],
      ['Drill cross-reference', 'See the nearest fractional, wire-gauge and letter drill bits, plus tap and clearance sizes for the closest fastener.'],
      ['Tape-measure and thread charts', 'A complete 1/64 inch table and a tap drill chart for #4 through 3/4 inch threads.'],
      ['Honest rounding', 'Float noise is corrected before display, so metric conversions do not drift.']
    ],
    steps: [
      'Type a fraction, decimal or measurement into the top input box.',
      'Pick a precision for the decimal and fraction output if you need a specific tolerance.',
      'Read the decimal, reduced fraction, inch and millimetre results together and copy the one you need.',
      'For a decimal or millimetre value, use the reverse lookup to find the nearest standard fraction.',
      'Check the drill cross-reference for the closest bit, tap drill and clearance hole.',
      'Use the 1/64 chart and tap drill chart below to confirm the standard size.'
    ],
    faqs: [
      ['Does it handle mixed numbers and feet?', 'Yes. Inputs like 1 1/2 and 2\' 3 1/2" are parsed, and the result is also shown as a total in inches and millimetres.'],
      ['What is 3/8 inch in millimetres?', '3/8 inch is 0.375 inches, which is 9.525 millimetres exactly at the standard 25.4 mm per inch.'],
      ['How does the reverse lookup work?', 'Enter a decimal inch or millimetre value, choose a fraction limit, and the tool snaps it to the nearest tick and shows how far off your exact value is in both inches and millimetres.'],
      ['What drill bit should I use?', 'The cross-reference lists the nearest fractional, numbered and letter drills. For threads it also shows the tap drill and the close and free clearance sizes for the nearest standard fastener.'],
      ['Why does 1/3 inch not appear in the 1/64 chart?', 'One third cannot be written exactly with a power-of-two denominator, so it is shown as a decimal and as the nearest 1/64 value.'],
      ['Is the converter accurate for machining?', 'The maths is exact for the values you type, but always confirm the tolerance your drawing or supplier requires before cutting metal.']
    ]
  },

  'us-passport-photo-maker': {
    tagline: 'Passport and visa photos for 30+ countries at exact 300 DPI.',
    intro: [
      'A passport photo is rejected for millimetres, not for looks. This tool turns an ordinary phone photo into the correct pixel size for more than 30 passport, visa and ID presets across the US, India, EU, UK, Canada, China, Australia and more, with a head guide based on each published rule, then writes 300 DPI into the JPEG header so a lab prints it at the right physical size.',
      'You crop with an aspect-locked helper, drag and zoom until the crown, eye line and chin sit on the guide, fix flat indoor lighting, add a formal attire overlay, and download either a single photo, a 4x6 inch print sheet with your signature, or a batch ZIP for several countries at once. A pass/fail report lists every check in plain language. Nothing is uploaded and no account is needed.'
    ],
    features: [
      ['30+ country presets', 'US 2x2 in, India and EU 35x45 mm, UK, Canada, China, Australia and many more.'],
      ['Real 300 DPI files', 'The JPEG header is rewritten, so a 600x600 image prints at 2x2 inches, not 8x8.'],
      ['Smart attire overlay', 'Navy, charcoal or black suit with tie, a formal blouse or a sweater drawn over the shoulders.'],
      ['Shadow and lighting fix', 'A histogram stretch lifts uneven indoor shadows, with an adjustable strength slider.'],
      ['Aspect-locked cropper', 'Crop to 1:1, 3:4, 2:3 or 4:3, or match the document ratio, with an optional rule-of-thirds grid.'],
      ['Digital signature pad', 'Draw a signature with your finger and print it under the photo strip on the sheet.'],
      ['Compliance pass/fail report', 'See every head, eye-line, centring and background check marked pass or fail, and copy the report.'],
      ['Batch multi-country export', 'Pick several countries and download one 300 DPI JPG per country inside a single ZIP.']
    ],
    steps: [
      'Pick the document preset, for example United States 2x2 inch or India 35x45 mm.',
      'Choose a photo taken against a plain light wall, facing the camera.',
      'Use the crop helper if you need a tighter frame, then drag and zoom until the head guide matches the crown, eyes and chin.',
      'Turn on the lighting fix and pick an attire overlay if the original photo was casual or badly lit.',
      'Read the compliance pass/fail report and fix anything marked fail.',
      'Download the single photo, a print sheet with your signature, or a batch ZIP for several countries.'
    ],
    faqs: [
      ['Is the passport photo maker free?', 'Yes. Every preset, the guides, the attire overlay, the 300 DPI export and the batch ZIP are free with no watermark or sign-up.'],
      ['Are my photos uploaded?', 'No. The photo is decoded and drawn by your own browser. Nothing is uploaded, stored or logged, which matters for identity photos.'],
      ['Why does 300 DPI matter?', 'Photo labs read the DPI value in the file header. Without it a 600 pixel photo can be printed too small or too large, so the tool embeds 300 DPI directly.'],
      ['Does the attire overlay fake a suit?', 'It paints a suit, blouse or sweater over the shoulders of your existing photo. Keep the neckline and face from the original and check the result looks natural before submitting.'],
      ['Can I make photos for more than one country at once?', 'Yes. Select the countries in the batch section and the tool builds one 300 DPI JPG per country inside a single ZIP, using the current framing.'],
      ['Can I use it for visas as well as passports?', 'Yes. The presets cover common passport and visa sizes. Always confirm the current rule on the official government or embassy site before submitting.']
    ]
  },

  'local-pdf-redactor': {
    tagline: 'Draw boxes, flatten the PDF, and remove the hidden text for real.',
    intro: [
      'A black rectangle drawn over an SSN is not redaction. The characters are still in the file, selectable and searchable, and that is how bank statements and IDs leak. This tool re-renders each page and exports a flattened PDF with no text layer, so the covered content is gone from the file rather than hidden behind a shape.',
      'Drop in a PDF or an image, draw boxes over account numbers, addresses or signatures, and download the result. PDF rendering uses a same-origin build of pdf.js, so the document is processed entirely on your device and even works offline.'
    ],
    features: [
      ['True flattening', 'Every page becomes an image in the exported PDF, so redacted text cannot be copied or searched.'],
      ['Regex auto-redaction', 'Find SSNs, emails, phone numbers, Luhn-checked credit cards and your own regex patterns without drawing a single box.'],
      ['Search and redact', 'Search a word or phrase, review every match by page, then redact one match or all of them at once.'],
      ['Multi-file batch', 'Load several PDFs, apply the same boxes or rules across pages and files, and export one combined PDF.'],
      ['Undo, redo and labels', 'Step backward or forward through every change, and stamp FOIA-style reason codes or custom labels on each bar.'],
      ['Colours and pixelate', 'Use black, white, any custom hex colour, or a pixelate mode that destroys the pixels instead of covering them.'],
      ['Encrypted PDFs', 'Unlock password-protected PDFs in memory and redact them without sending the password anywhere.'],
      ['Audit log', 'Download a timestamped report of every file, page, box and reason code for compliance records.']
    ],
    steps: [
      'Open one or more PDFs or images from your device.',
      'Draw boxes over sensitive areas, or tick the patterns and click Auto-Redact.',
      'Use Search and Redact when you need every instance of a word or number.',
      'Pick a colour, mode and reason label; use undo/redo to fine-tune the boxes.',
      'Download the redacted PDF (or all files), then reopen it to confirm the text is no longer selectable.',
      'Download the audit log if you need a record of what was redacted.'
    ],
    faqs: [
      ['Does it remove the text or just cover it?', 'It removes it. The export is a flattened image-based PDF with no text layer, so the original characters are not present.'],
      ['Can someone recover the redacted content?', 'Not from the exported file, because the text is not stored. Keep the original file safe and share only the flattened copy.'],
      ['Is my document uploaded to a server?', 'No. pdf.js and the canvas work run in your browser, so the file never leaves the device. Passwords are held in memory only.'],
      ['Does it work with scanned PDFs?', 'Yes. A scan is already an image, so draw boxes as usual. Regex auto-redaction needs a PDF with a real text layer, which scans do not have.'],
      ['What does the audit log contain?', 'A timestamped list of the files, page counts, box counts, reason labels and actions. It is generated locally as a text file and never uploaded.']
    ]
  },

  'mortgage-hoa-simulator': {
    tagline: 'The full monthly cost with tax, insurance, HOA and PMI.',
    intro: [
      'Most mortgage calculators stop at principal and interest, which is only part of what leaves your bank account. This simulator adds property tax, home insurance, HOA dues and private mortgage insurance, then shows the real monthly outflow with a colour-coded breakdown.',
      'From there you can test an extra monthly payment or a yearly lump sum, watch the PMI drop-off month move, compare 15, 20 and 30 year terms at your rate, check the payment against your income, and export the full amortization schedule as a CSV. All arithmetic runs on your device, so salary and home price stay private.'
    ],
    features: [
      ['Complete payment', 'Principal, interest, property tax, insurance, HOA and PMI in one number.'],
      ['PMI timeline', 'See the monthly premium, the month the balance reaches 80% of the price, and the total paid.'],
      ['Extra payment savings', 'Add monthly or yearly extra principal and see the interest saved and the earlier payoff date.'],
      ['Term comparison and CSV', 'Compare 15, 20 and 30 year payments, then export every row of the schedule.']
    ],
    steps: [
      'Enter the home price, down payment, interest rate and term.',
      'Add annual property tax, annual insurance, monthly HOA and the PMI rate if you put down less than 20%.',
      'Optionally add extra monthly or yearly payments and your gross income.',
      'Review the breakdown, PMI drop-off and affordability ratio, then export the CSV.'
    ],
    faqs: [
      ['Does the payment include taxes and insurance?', 'Yes. The monthly total adds principal and interest, property tax, home insurance, HOA dues and PMI when the down payment is under 20%.'],
      ['When does PMI go away?', 'The simulator charges PMI until the balance reaches 80% of the home price and shows that exact month. Rules differ by lender and country, so confirm the cancellation policy.'],
      ['How much can extra payments save?', 'On a 320,000 dollar loan at 6.5%, an extra 200 dollars a month shortens the term from 360 to about 281 payments and saves roughly 105,000 dollars in interest.'],
      ['Is this a loan offer?', 'No. It is an estimate for planning. Lenders round differently, taxes change, and escrow rules vary, so confirm figures with your loan officer.']
    ]
  },

  'bulk-webp-avif-converter': {
    tagline: 'Batch convert and compress images to AVIF, WebP, JPEG or PNG.',
    intro: [
      'Product galleries, blog headers and email attachments all want smaller files, but converting images one at a time is slow. Drop a batch into this converter, pick AVIF, WebP, JPEG or PNG, set a maximum width and a quality level, and every file is re-encoded in one pass.',
      'Each encode uses the browser canvas and toBlob pipeline, so files never leave the device. Browsers do not all support the same encoders, so the tool probes each format first and reports when a conversion silently fell back to PNG instead of pretending it worked.'
    ],
    features: [
      ['True batch processing', 'Select many images, convert them together, and download the results individually or all at once.'],
      ['Four output formats', 'AVIF for the smallest files, WebP for the web, JPEG for compatibility, PNG for lossless graphics.'],
      ['Resize and quality', 'Cap the longest edge and choose a quality value, with lossless mode where the format allows it.'],
      ['Honest format probing', 'A quick test encode confirms the browser really supports AVIF or WebP before you rely on it.']
    ],
    steps: [
      'Select or drop the images you want to convert.',
      'Choose the output format and set a maximum width if you need one.',
      'Adjust the quality slider, or enable lossless for graphics.',
      'Convert the batch, check the size savings, and download the files.'
    ],
    faqs: [
      ['Are my images uploaded?', 'No. Decoding, resizing and encoding happen in your browser with canvas APIs, so the files stay on your device.'],
      ['Which format should I choose?', 'AVIF usually gives the smallest file, WebP is widely supported on the web, JPEG is the safest for older software, and PNG is best for logos and screenshots.'],
      ['Why did an AVIF file come out as PNG?', 'Some browsers cannot encode AVIF. The tool detects that fallback and labels the real output type instead of mislabelling the file.'],
      ['Does resizing reduce quality?', 'Any re-encode loses some detail. Keep the original files and choose a width close to the largest size you will actually display.']
    ]
  },

  'exif-metadata-remover': {
    tagline: 'Strip hidden GPS and camera data from photos before you share them.',
    intro: [
      'Every photo you take carries invisible baggage: where it was shot, what camera took it, when, and sometimes which direction you faced. That EXIF data stays in the file when you upload it to social media or send it in a message, which is how locations leak from photos that look perfectly ordinary.',
      'This tool inspects the hidden fields, then either rewrites the EXIF header while keeping the original JPEG pixels or fully re-encodes the image, so GPS coordinates, camera make and model and dates are gone from the file rather than hidden behind a strip. Batch up to 30 photos, drag in whole folders, export a JSON or CSV report of what was found, resize or compress as you clean, add a watermark, and download everything as a ZIP. Everything runs in your browser; the photo is never uploaded.'
    ],
    features: [
      ['GPS coordinates removed', 'Latitude and longitude embedded by your phone are stripped, so a stripped photo cannot be geolocated from its file.'],
      ['Selective presets', 'Strip everything, GPS only, GPS plus dates, or keep copyright only — pick the rule that fits the job.'],
      ['Metadata report export', 'Download every field and decoded GPS point as a JSON or CSV report for auditing and records.'],
      ['Resize and compress', 'Cap the width and set JPEG quality while stripping, so the cleaned file is smaller too.'],
      ['Folder drag-and-drop', 'Drop a folder and the ZIP keeps the relative folder paths of every cleaned image.'],
      ['Custom watermark', 'Add text in a corner, the centre or tiled across the photo, with adjustable opacity.'],
      ['Works with JPG, PNG and WebP', 'Open any common image format; batch previews show before and after side by side.'],
      ['Nothing uploaded', 'Decoding, stripping and ZIP packing happen entirely on your device. No server sees the photo.']
    ],
    steps: [
      'Select images or drag in a whole folder of photos.',
      'Review the metadata found for each file — GPS, camera, date and the decoded coordinates.',
      'Pick a cleaning preset, or resize, compress and add a watermark if you need to.',
      'Export a JSON or CSV metadata report if you need a record of what was removed.',
      'Download each cleaned image or one ZIP for the whole batch, and open one to confirm no location data remains.'
    ],
    faqs: [
      ['Does this really remove the data, or just hide it?', 'It removes it. You either rewrite the EXIF header without the stripped fields or re-encode the pixels into a fresh file, so the original coordinates are not present in the output.'],
      ['Can someone still recover the location from the stripped image?', 'Not from the stripped file. The GPS bytes are never written to the output. Keep the original safe and share only the cleaned copy.'],
      ['Which preset should I use?', 'Strip everything is safest. Use GPS only or GPS plus dates when you want to keep camera and copyright details, and keep copyright only for portfolio or stock photos.'],
      ['What does resizing do to the metadata?', 'Resizing or watermarking re-encodes the image, which removes every metadata block, so the selective presets then behave like a full strip.'],
      ['What formats does it support?', 'JPG, JPEG, PNG and WebP as input. JPEG files can keep their original pixels in selective mode; other formats are re-encoded.'],
      ['Is my photo uploaded anywhere?', 'No. FileReader, canvas and the ZIP writer work in your browser tab. The file never crosses the internet, and nothing is stored after you close the tab.']
    ]
  },

  'us-freelance-invoice-generator': {
    tagline: 'Print-ready US invoices with state sales tax and instant PDF download.',
    intro: [
      'Freelancers and 1099 contractors send invoices constantly, but most free tools either watermark the output, force a subscription, or upload your client data to a server. This invoice maker builds a clean, print-ready PDF right in your browser with your business details, line items, state sales tax and a unique invoice number — nothing is uploaded.',
      'Pick your US state to apply the correct sales tax rate, choose tax-inclusive or tax-exclusive pricing, add as many line items as you need, and download a professional PDF invoice. The whole form runs locally, so client names, amounts and payment terms stay on your device.'
    ],
    features: [
      ['State sales tax', 'Select any US state and the correct sales tax rate is applied automatically to each line item.'],
      ['Print-ready PDF', 'Download a clean, branded PDF invoice with invoice number, dates, totals and payment terms.'],
      ['Tax-inclusive or exclusive', 'Toggle whether your prices already include tax or need tax added on top.'],
      ['Nothing uploaded', 'The invoice is built and exported in your browser — client details never leave your device.']
    ],
    steps: [
      'Enter your business name, address and the client details.',
      'Add line items with description, quantity and unit price.',
      'Pick your state for sales tax and choose tax-inclusive or exclusive pricing.',
      'Download the finished PDF invoice and send it to your client.'
    ],
    faqs: [
      ['Is this free for 1099 freelancers?', 'Yes. Every feature — state tax, line items, PDF download — is free with no watermark, no account and no usage limit.'],
      ['Which states does it support?', 'All 50 US states plus DC, each with its own sales tax rate. If your state has no sales tax, the rate shows as 0%.'],
      ['Is my client data uploaded?', 'No. The invoice is generated entirely in your browser. Nothing is sent to a server and nothing is stored after you close the tab.'],
      ['Can I edit the invoice after downloading?', 'The PDF is a finished document. Edit the fields in the tool and download a new PDF if you need to make changes.']
    ]
  },

  'roth-ira-401k-visualizer': {
    tagline: 'Project US retirement savings with employer match, inflation and compound growth.',
    intro: [
      'Retirement calculators often show a single big number without explaining how you got there. This visualizer projects your 401(k) and Roth IRA balance year by year, layering in your contributions, employer match, expected returns and inflation so you can see the real purchasing power of your savings at retirement.',
      'Adjust contribution rates, employer match formulas, salary growth and investment returns with sliders, then watch the chart and table update live. Everything calculates locally — your salary and savings figures are never uploaded or stored.'
    ],
    features: [
      ['401(k) and Roth IRA side by side', 'Compare traditional pre-tax savings with Roth after-tax growth in the same view.'],
      ['Employer match modeling', 'Enter your employer match formula (for example 50% up to 6% of salary) and see the free money added each year.'],
      ['Inflation-adjusted projections', 'Toggle inflation on to see your retirement balance in today\'s purchasing power, not just nominal dollars.'],
      ['Year-by-year table', 'Scroll through every year of contributions, growth and balance, then export the full schedule.']
    ],
    steps: [
      'Enter your current age, retirement age, starting balance and annual salary.',
      'Set your contribution rate and your employer match formula.',
      'Adjust expected investment return, salary growth and inflation.',
      'Review the chart and table, then export the year-by-year schedule.'
    ],
    faqs: [
      ['Is this financial advice?', 'No. It is an educational projection tool. Actual returns, tax rules and match formulas vary — confirm with a financial advisor before making decisions.'],
      ['What is the difference between 401(k) and Roth IRA?', 'A 401(k) is typically pre-tax through your employer with possible matching; a Roth IRA is after-tax with tax-free qualified withdrawals in retirement.'],
      ['Are my numbers uploaded?', 'No. All calculations run in your browser. Your salary and savings figures never leave the device.'],
      ['Can I export the projection?', 'Yes. The year-by-year table can be exported as a CSV for your own records or spreadsheet.']
    ]
  },

  'hourly-to-salary-overtime': {
    tagline: 'Convert hourly wage to annual salary with 1.5x overtime and federal brackets.',
    intro: [
      'Converting an hourly wage to an annual salary is more than multiplying by 40 and 52 — overtime at time-and-a-half, unpaid time off and federal tax brackets all change what actually lands in your bank account. This calculator shows gross annual pay, overtime-adjusted earnings and estimated take-home after federal withholding.',
      'Enter your hourly rate, typical weekly hours and overtime frequency, then see the annual, monthly and weekly breakdown. Everything runs locally, so your wage details stay on your device.'
    ],
    features: [
      ['Hourly to annual conversion', 'See your gross annual, monthly and weekly salary at a glance from your hourly rate.'],
      ['1.5x overtime modeling', 'Add overtime hours per week and watch the annual total adjust at time-and-a-half.'],
      ['Federal bracket estimates', 'An approximate federal tax withholding estimate shows likely take-home pay.'],
      ['Nothing uploaded', 'All wage math happens in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your hourly wage and typical hours worked per week.',
      'Add average overtime hours per week if you regularly work beyond 40 hours.',
      'Review the gross annual, monthly and weekly breakdown.',
      'Check the estimated federal withholding and take-home pay.'
    ],
    faqs: [
      ['Is the overtime rate always 1.5x?', 'Under US federal rules, non-exempt employees earn 1.5x for hours over 40 in a workweek. Some states and contracts differ — confirm your specific arrangement.'],
      ['Does this include state tax?', 'No. It estimates federal withholding only. State tax, FICA, health insurance and 401(k) contributions vary by state and employer.'],
      ['Is my wage data uploaded?', 'No. The calculation runs entirely in your browser tab and nothing is sent to a server.'],
      ['Can I use this for salary negotiations?', 'Yes. It gives you a clear annual gross figure to reference, but always confirm the final offer in writing with your employer.']
    ]
  },

  'vat-calculator': {
    tagline: 'Calculate VAT-inclusive and VAT-exclusive prices for UK and EU countries.',
    intro: [
      'Value Added Tax (VAT) is charged at different rates across the UK and EU, and whether your price already includes VAT changes the math entirely. This calculator handles both directions so you always know the exact pre-VAT amount, the VAT portion, and the final total.',
      'Pick a country, choose VAT-inclusive or VAT-exclusive mode, enter an amount, and read the breakdown instantly. Use the currency selector for GBP, EUR, USD, CAD, or AUD, and set a custom VAT rate if you need one. Everything runs locally in your browser — no purchase details are ever uploaded.'
    ],
    features: [
      ['UK and EU rates', 'Standard VAT rates for United Kingdom, Germany, France, Italy, Spain, Netherlands, Belgium, Austria, Sweden, Denmark, and Poland.'],
      ['VAT-inclusive or exclusive', 'Add VAT on top of an amount, or work backward from a total that already includes VAT to reveal the tax portion.'],
      ['Custom rate override', 'Enter any VAT rate instead of the country default for special or reduced-rate goods.'],
      ['Currency selector', 'Format amounts in GBP, EUR, USD, CAD, or AUD with Intl.NumberFormat; your choice is remembered in your browser.'],
      ['Copy, CSV, print', 'Copy the result, export it as CSV, or print a clean one-page breakdown in one click.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the amount and pick your currency.',
      'Select the country (or enter a custom VAT rate).',
      'Choose VAT-inclusive or VAT-exclusive mode.',
      'Read the pre-VAT amount, VAT amount, and gross total.',
      'Copy, export as CSV, or print the result.'
    ],
    faqs: [
      ['Which countries are covered?', 'United Kingdom, Germany, France, Italy, Spain, Netherlands, Belgium, Austria, Sweden, Denmark, and Poland, each with its standard VAT rate, plus a custom-rate option.'],
      ['What is VAT-inclusive vs exclusive?', 'VAT-exclusive means VAT is added to your price. VAT-inclusive means your price already contains VAT and the tool works backward to show the pre-VAT amount and the VAT portion.'],
      ['Can I use a custom VAT rate?', 'Yes. Turn on "Use custom rate" and enter any percentage — useful for reduced-rate goods or rates not shown by default.'],
      ['Are local or reduced rates included?', 'No. This uses standard VAT rates only. Some goods and services carry reduced or zero rates — check your local tax authority for exact rules.'],
      ['Is my amount uploaded?', 'No. The calculation runs entirely in your browser. Nothing is sent to a server.']
    ]
  },

  'us-sales-tax-calculator': {
    tagline: 'Calculate state sales tax for any US state, tax-inclusive or exclusive.',
    intro: [
      'Sales tax varies by state — and whether your price already includes tax or needs it added changes the math entirely. This calculator works for every US state and DC, letting you switch between tax-inclusive and tax-exclusive pricing so you always know the exact total.',
      'Enter an amount, pick your state, and get the tax amount and final total instantly. Everything runs locally in your browser, so no purchase details are ever uploaded.'
    ],
    features: [
      ['All 50 states plus DC', 'Select any US state and the correct sales tax rate is applied.'],
      ['Tax-inclusive or exclusive', 'Choose whether your entered price already includes tax or needs tax added on top.'],
      ['Instant total', 'See the tax amount and the final total side by side as you type.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the purchase amount.',
      'Select the US state where the purchase is made.',
      'Toggle tax-inclusive or tax-exclusive pricing if needed.',
      'Read the tax amount and final total.'
    ],
    faqs: [
      ['Does it cover all US states?', 'Yes — all 50 states and Washington, DC, each with its own sales tax rate. States with no sales tax show a 0% rate.'],
      ['What is tax-inclusive vs exclusive?', 'Tax-exclusive means tax is added to your price. Tax-inclusive means your price already contains the tax and the tool works backward to show the tax portion.'],
      ['Are local city taxes included?', 'No. This uses state-level rates only. Some cities and counties add their own local sales tax on top.'],
      ['Is my purchase amount uploaded?', 'No. The calculation runs entirely in your browser. Nothing is sent to a server.']
    ]
  },

  'credit-card-payoff-calculator': {
    tagline: 'Credit card payoff calculator — months to debt-free, total interest, payoff date.',
    intro: [
      'Credit card interest can keep you in debt for years if you only pay the minimum. This payoff calculator shows exactly how many months it will take to clear your balance, how much interest you will pay, and your estimated debt-free date — all based on your balance, APR and monthly payment.',
      'Enter your current balance, annual interest rate (APR) and monthly payment, then see the payoff timeline, total interest cost and a month-by-month amortization table. Everything calculates locally — your card details never leave your device.'
    ],
    features: [
      ['Payoff timeline', 'See the exact number of months to pay off your balance based on your monthly payment.'],
      ['Total interest cost', 'Know exactly how much interest you will pay before you are debt-free.'],
      ['Month-by-month table', 'Review every month\'s payment, interest, principal and remaining balance.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your current credit card balance.',
      'Enter your annual interest rate (APR).',
      'Enter your monthly payment amount.',
      'Review the payoff timeline, total interest and amortization table.'
    ],
    faqs: [
      ['What is APR?', 'APR is the annual percentage rate — the yearly interest rate charged on your credit card balance. Divide by 12 for the monthly rate.'],
      ['What if my payment only covers interest?', 'The calculator will warn you if your monthly payment is too low to reduce the principal. Increase your payment to start paying down the balance.'],
      ['Is my card data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Can I use this for multiple cards?', 'Run the calculator once per card with each card\'s balance and APR, then add the results together.']
    ]
  },

  'age-calculator': {
    tagline: 'Age calculator — years, months, days from birthdate, or days between two dates.',
    intro: [
      'Knowing your exact age in years, months, and days — or the number of days between two dates — is useful for forms, planning, and curiosity. Most age calculators either show a single number or clutter the page with ads. This tool gives you a clean breakdown with no distractions.',
      'Enter a birthdate to see your age in years, months, and days, plus total days lived. Or switch to Date Difference mode to find the exact span between any two dates in days, weeks, months, and years. Everything calculates locally — no dates are uploaded or stored.'
    ],
    features: [
      ['Age in years, months, days', 'See your precise age broken down into years, months, and remaining days.'],
      ['Total days lived', 'View the total number of days from birthdate to today or a custom date.'],
      ['Date difference mode', 'Calculate the span between any two dates in days, weeks, months, and years.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Choose Age from Birthdate or Date Difference mode.',
      'Enter the relevant date(s) using the date pickers.',
      'Read the age breakdown or date difference results.',
      'Copy or print the result if needed.'
    ],
    faqs: [
      ['How is age calculated?', 'Age is calculated as full years, then remaining months, then remaining days from your birthdate to the selected date.'],
      ['Can I calculate age for a future date?', 'Yes. Use the "As Of Date" field to see how old you will be on a future date.'],
      ['Is my birthdate uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['What is Date Difference mode?', 'It calculates the exact number of days, weeks, months, and years between any two dates you choose.']
    ]
  },

  'tip-calculator': {
    tagline: 'Tip calculator — tip amount, total bill, per-person split with quick tip buttons.',
    intro: [
      'Splitting a restaurant bill and figuring out the tip should be simple, but most tip calculators either force you through ads or hide the split math. This tool shows the tip amount, total bill, and per-person cost instantly as you type — with quick buttons for 15%, 18%, 20%, and 25% tipping.',
      'Enter the bill amount, choose your tip percentage, and specify how many people are splitting. See the tip amount, grand total, and per-person breakdown right away. Everything runs locally — no bill amounts are ever uploaded.'
    ],
    features: [
      ['Tip and total', 'See the tip amount and grand total instantly based on your bill and tip percentage.'],
      ['Bill splitter', 'Divide the total between any number of people, with per-person tip and total shown separately.'],
      ['Quick tip buttons', 'One-tap presets for 15%, 18%, 20%, and 25% tipping.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the bill amount.',
      'Choose a tip percentage (or use a quick button).',
      'Enter the number of people splitting the bill.',
      'Read the tip, total, and per-person amounts.'
    ],
    faqs: [
      ['What is a standard tip?', 'In the US, 15–20% is standard for restaurant service; 18% is a common default. Adjust based on service quality and local custom.'],
      ['Does the split include tax?', 'The calculator applies the tip percentage to the bill amount you enter. If your bill already includes tax, the tip is calculated on that total.'],
      ['Is my bill amount uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Can I split unevenly?', 'This tool splits the total equally. For uneven splits, divide the per-person amount manually.']
    ]
  },

  'us-federal-income-tax-calculator': {
    tagline: 'Estimate 2026 federal income tax, refund or amount owed from IRS brackets.',
    intro: [
      'Federal income tax is calculated in brackets, not as one flat rate on everything you earn. This calculator applies the 2026 tax brackets for Single, Married Filing Jointly, and Head of Household, subtracts the standard deduction (plus the extra amount for age 65+ or blindness), and estimates credits such as the Child Tax Credit — so you see your net federal tax, likely refund, or amount owed.',
      'Enter your annual income, filing status, pre-tax retirement contributions, dependents and any tax already withheld. Everything calculates locally in your browser — your income and personal details are never uploaded or stored. Use it for planning; it is an estimate, not tax advice.'
    ],
    features: [
      ['2026 IRS tax brackets', 'Applies the Single, Married Filing Jointly and Head of Household brackets with the standard deduction for tax year 2026 (filed in 2027).'],
      ['Refund or amount owed', 'Subtracts federal tax already withheld from your net tax, so you know whether to expect a refund or a balance due.'],
      ['Credits and deductions', 'Includes the standard deduction, the 65+/blind addition, Child Tax Credit and credit for other dependents.'],
      ['Bracket breakdown', 'Shows exactly how much income falls into each tax bracket and the tax at each rate.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your gross annual income (or convert from monthly, bi-weekly or weekly).',
      'Choose your filing status: Single, Married Filing Jointly, or Head of Household.',
      'Add pre-tax 401(k)/Traditional IRA contributions and any dependents.',
      'Enter federal tax already withheld, then review your net tax, effective rate, and refund or amount owed.'
    ],
    faqs: [
      ['Is this the same as filing my tax return?', 'No. It is an estimate for planning using 2026 brackets and standard rules. Actual tax depends on your full situation — confirm with a tax professional or IRS forms before filing.'],
      ['Are my income details uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Does it include state tax or FICA?', 'No. It estimates federal income tax only. State tax, Social Security and Medicare are not included.'],
      ['What is the effective tax rate?', 'It is your net federal tax divided by your gross income — the average rate you actually pay, which is usually lower than your top (marginal) bracket.']
    ]
  },

  'qr-code-generator': {
    tagline: 'QR codes for links, Wi-Fi, email, SMS, vCards and social profiles, with UTM tracking.',
    intro: [
      'A QR code is only useful if it still works next year. This generator encodes the final destination directly into the pattern, with no redirect through a third-party domain, so a printed code cannot expire because a subscription lapsed.',
      'Create codes for a URL, a Wi-Fi network, an email draft, an SMS, a vCard contact or a social profile. Add UTM campaign tags and strip click-tracking junk so scans are measurable in analytics without making the pattern dense, switch to a contact CSV to batch out vCard codes, pick a platform template with brand colours and a call-to-action frame, then download a PNG for print or an SVG that stays sharp at any scale. Everything is generated locally, so a Wi-Fi password or a customer list never leaves the device.'
    ],
    features: [
      ['Social templates', 'Instagram, WhatsApp, TikTok, YouTube, Facebook, X, LinkedIn, Telegram and Pinterest links with one-click brand colours and matching CTA frames.'],
      ['UTM campaign builder', 'Add source, medium, campaign, term and content tags so scans appear in your analytics instead of showing up as direct traffic.'],
      ['Compact link cleaner', 'Strip fbclid, gclid and other tracking junk before encoding, keeping the QR pattern short and reliable at small print sizes.'],
      ['Contacts CSV to vCards', 'Paste a spreadsheet of people and download one vCard QR per contact, with a ready-made CSV template.'],
      ['Design controls', 'Five code types, gradient fills, five module shapes, three eye styles, a centre logo, frames and PNG or SVG export.'],
      ['Bulk and saved styles', 'Generate hundreds of codes with live progress, or save a design in your browser and swap the link later.']
    ],
    steps: [
      'Pick the code type: URL, Wi-Fi, email, SMS, vCard or Social.',
      'Fill in the destination, or paste a website address and add UTM campaign tags.',
      'Adjust colours, quiet zone, export size and an optional centre logo or CTA frame.',
      'For events or teams, switch to Bulk and paste links or a contacts CSV.',
      'Download the PNG or SVG and scan it with a phone before you print.'
    ],
    faqs: [
      ['Do the QR codes expire?', 'No. The data is encoded directly in the pattern, so there is no redirect service that can shut down or start charging.'],
      ['Can I track how many scans a code gets?', 'QR scans are counted by your analytics when the link carries UTM tags. Add utm_source and utm_medium here, then read the results in Google Analytics or a similar tool. Per-scan counters need a redirect server, which this no-expiry design avoids on purpose.'],
      ['Can I add a logo in the middle?', 'Yes. Keep the logo small relative to the code and test the scan; too much coverage breaks error correction.'],
      ['Does it work offline?', 'Yes. Code generation runs in your browser, and the page works offline once it has loaded.'],
      ['Is my Wi-Fi password or contact list uploaded?', 'No. Passwords, vCards and CSV rows are encoded locally into images and are never sent to a server.']
    ]
  },

  'ev-charging-cost-calculator': {
    tagline: 'Estimate EV charging cost per charge, per month and per year.',
    intro: [
      'Work out how much it costs to charge an electric vehicle at home or at a public charger, with separate electricity rates, charging efficiency and gas-equivalent savings. Everything is calculated in your browser — no uploads, no account.',
      'Enter your EV battery size, target charge level, electricity rate per kWh and charger efficiency to see the cost per charge. Multiply by your monthly driving distance for a per-month and per-year cost estimate, and compare against petrol running costs.'
    ],
    features: [
      ['Home vs public charging', 'Compare charging at home against public fast-charger rates side by side.'],
      ['Per-charge, monthly and yearly cost', 'See cost for a single charge and projected monthly and yearly spending based on your driving distance.'],
      ['Gas-equivalent savings', 'Compare EV charging cost against petrol cost for the same distance to show real savings.'],
      ['Multiple electricity rates', 'Enter peak, off-peak or flat electricity rates and charger efficiency losses.']
    ],
    steps: [
      'Enter your EV battery capacity in kWh and the charge level you want (for example 20% to 80%).',
      'Enter your electricity rate per kWh and the charger efficiency percentage.',
      'Add your monthly driving distance to get monthly and yearly cost estimates.',
      'See the gas-equivalent cost for the same distance and your estimated savings.'
    ],
    faqs: [
      ['Is the calculation done on my device?', 'Yes. All maths runs in your browser. Nothing is uploaded or stored.'],
      ['Does charger efficiency matter?', 'Yes. Some energy is lost as heat during charging, so efficiency affects the real cost per charge.'],
      ['Can I compare with petrol?', 'Yes. Enter your petrol car\'s mileage and fuel price to see the gas-equivalent cost and savings.']
    ]
  },

  'pregnancy-due-date-calculator': {
    tagline: 'Pregnancy due date calculator — LMP, conception date, IVF transfer, trimester breakdown, weekly milestones, days remaining.',
    intro: [
      'Knowing your estimated due date helps you plan prenatal care, maternity leave, and baby preparations with confidence. Most due date calculators either bury the result in ads or skip the trimester detail you actually need. This tool gives you the estimated due date, weeks and days along, trimester date ranges, week-by-week milestones, and a live days-remaining countdown — all in one place.',
      'Enter the first day of your last period (LMP), your conception date, or your IVF transfer date. The calculator uses standard Naegele\'s rule (280 days from LMP) and adjusts for conception and IVF dates. Everything calculates locally in your browser — no dates, no personal details are ever uploaded or stored.'
    ],
    features: [
      ['LMP, conception, or IVF input', 'Calculate from your last period date, conception date, or IVF embryo transfer date — whichever you know.'],
      ['Estimated due date', 'Get your estimated delivery date with weeks and days along, plus the likely delivery week range.'],
      ['Trimester breakdown', 'See clear first, second, and third trimester date ranges so you know which stage you are in.'],
      ['Weekly milestones', 'A week-by-week guide to fetal development and what to expect at each stage of pregnancy.'],
      ['Days remaining countdown', 'A live countdown shows how many days are left until your estimated due date.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Choose your input method: Last Period Date (LMP), Conception Date, or IVF Transfer Date.',
      'Enter the relevant date using the date picker.',
      'Read your estimated due date, weeks and days along, and trimester stage.',
      'Scroll through the weekly milestones and watch the days-remaining countdown.'
    ],
    faqs: [
      ['How is the due date calculated?', 'From LMP, the standard Naegele\'s rule adds 280 days (40 weeks) to the first day of your last period. From conception, it adds 266 days. IVF transfer dates are adjusted by embryo age.'],
      ['Is the due date guaranteed?', 'No. Only about 4% of babies are born on their exact due date. Most arrive between 37 and 42 weeks. Your doctor will confirm with ultrasound measurements.'],
      ['Can I use this if I had IVF?', 'Yes. Select IVF Transfer Date and enter your transfer date — the calculator adjusts for the embryo age at transfer (day 3 or day 5/6 blastocyst).'],
      ['Is my data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Does this work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app for quick access.']
    ]
  },

  'unit-converter': {
    tagline: 'Unit converter — length, weight, temperature, volume, area, speed, and time with instant results.',
    intro: [
      'Converting units should not require a dozen browser tabs or an app install. This converter handles length, weight, temperature, volume, area, speed, and time in one place, with results that update as you type. Everything is calculated in your browser — no values are uploaded or stored.',
      'Pick the category, enter your value, choose the input and output units, and read the converted result instantly. Common conversions such as kilometres to miles, Celsius to Fahrenheit, kilograms to pounds, and litres to gallons are all covered.'
    ],
    features: [
      ['Seven unit categories', 'Length, weight, temperature, volume, area, speed, and time — all in one converter.'],
      ['Instant conversion', 'Results update immediately as you type or change units.'],
      ['Common conversions', 'Kilometres to miles, Celsius to Fahrenheit, kilograms to pounds, litres to gallons, and more.'],
      ['Nothing uploaded', 'All calculations run in your browser tab — nothing is uploaded or stored.'],
      ['No sign-up', 'Open and use instantly. No account, no email, no watermark.'],
    ],
    steps: [
      'Choose a unit category (length, weight, temperature, volume, area, speed, or time).',
      'Enter the value you want to convert.',
      'Select the input unit and the output unit.',
      'Read the converted result instantly.',
    ],
    faqs: [
      ['Is the unit converter free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it upload my values?', 'No. The conversion runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['Can I use it offline?', 'Yes. Once loaded, the page works offline as a PWA.'],
      ['How many unit categories are supported?', 'Seven: length, weight, temperature, volume, area, speed, and time.']
    ]
  },

  'bmi-calculator': {
    tagline: 'BMI calculator — adult and child BMI, pregnancy weight-gain ranges, waist risk and trend tracking.',
    intro: [
      'Body Mass Index (BMI) is a quick way to see whether your weight is in a healthy range for your height. This calculator works in metric (kg, cm) or imperial (lb, ft/in), shows your BMI number, your weight category, and the healthy weight range for your height — plus the alternative indices (Ponderal Index and Body Adiposity Index) that some clinicians use alongside it.',
      'It also covers the cases a plain BMI box gets wrong: children and teenagers aged 2 to 19 are scored against CDC-style percentile cut-offs, pregnancy shows the recommended total weight-gain range from pre-pregnancy BMI, and an optional waist measurement adds the risk thresholds that BMI alone misses. Saved results build a local trend chart so you can see direction over weeks.'
    ],
    features: [
      ['Metric and imperial', 'Enter weight in kg or lb and height in cm or ft/in.'],
      ['Adult BMI and category', 'BMI value, weight category and the healthy weight range for your height.'],
      ['Child and teen BMI (2–19)', 'Age and sex-specific percentile screening against CDC-style cut-offs, clearly marked as approximate.'],
      ['Pregnancy weight-gain ranges', 'Recommended total gain for a singleton pregnancy based on pre-pregnancy BMI, shown in kg and lb.'],
      ['Waist-based risk context', 'Optional waist measurement with elevated-risk thresholds for men and women, plus condition risk notes by category.'],
      ['Alternative indices', 'Ponderal Index and Body Adiposity Index calculated next to BMI.'],
      ['Trend tracker', 'Saved results are stored on your device and drawn as a small chart of recent readings.']
    ],
    steps: [
      'Choose metric or imperial at the top.',
      'Pick the mode you need: adult, child and teen, or pregnancy.',
      'Enter weight, height, and age or waist where the mode asks for them.',
      'Read the category, the healthy range, and the explanatory notes.',
      'Save the result to add it to your local trend chart.'
    ],
    faqs: [
      ['Is BMI accurate for everyone?', 'BMI is a screening tool, not a diagnosis. Athletes, older adults, pregnant people and children need different assessments — always consult a health professional.'],
      ['How is child BMI different?', 'Children are compared with other children of the same age and sex using percentile cut-offs, so the same BMI can be healthy at one age and high at another. The tool labels these results as approximate screening only.'],
      ['What weight gain is expected in pregnancy?', 'The tool shows the Institute of Medicine ranges for a singleton pregnancy by pre-pregnancy BMI. Your clinician may give different advice for twins or a specific condition.'],
      ['What is the Body Adiposity Index?', 'BAI estimates body fat from hip circumference and height (hip / height^1.5 − 18) and does not need a weight measurement.'],
      ['Is my data uploaded?', 'No. The calculation runs entirely in your browser tab, and history stays in local storage on your device.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },

  'percentage-calculator': {
    tagline: 'Percentage calculator — percent of, change, difference, fraction, tip and margin, in any currency.',
    intro: [
      'Percentage maths turns up everywhere: a discount at the till, a tip on a restaurant bill, a pay rise, a tax rate, exam marks, or the growth between two months of sales. This calculator puts the six versions people actually need in one tab: what X percent of Y is, increase or decrease by a percentage, the percentage difference between two numbers, a fraction converted to a percentage, a tip and bill split, and a mark-up versus margin breakdown.',
      'Everything runs in your browser tab. Nothing you type is uploaded, and a currency selector (USD, INR, EUR, GBP, CAD, AUD) formats money the way your country does. Every calculation you run can be exported as a CSV for your records.'
    ],
    features: [
      ['Find a percentage of a number', 'Answer questions like "15% of 240" with the working shown.'],
      ['Increase or decrease by percent', 'Add or subtract a percentage from a value — useful for discounts, tax, and raises.'],
      ['Percentage difference', 'Compare two numbers symmetrically with |a-b| / ((a+b)/2) × 100, not just a change from one to the other.'],
      ['Fraction to percentage', 'Turn 3/4 into 75% with the decimal value alongside it.'],
      ['Tip and bill split', 'Pick 10, 15, 18 or 20 percent, choose how many people are paying, and see the tip, total and per-person amount.'],
      ['Mark-up and margin', 'Work out gross profit, margin percent and mark-up percent from cost and revenue — and see why the two percentages differ.'],
      ['Currency and CSV export', 'Format results in six major currencies and download your recent calculations as a CSV file.']
    ],
    steps: [
      'Pick the calculation type at the top: percentage of, increase/decrease, difference, fraction, tip, or mark-up.',
      'Enter your numbers — the result updates as you type.',
      'Choose your currency in the tip and margin modes so totals are formatted correctly.',
      'Read the explanation line under the result to check how the number was reached.',
      'Download the history as a CSV if you need a record of several calculations.'
    ],
    faqs: [
      ['Is the percentage calculator free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it upload my numbers?', 'No. Every calculation runs in your browser tab. Nothing is sent to a server.'],
      ['What is the difference between percentage change and percentage difference?', 'Percentage change compares a new value to an original value (one direction matters). Percentage difference compares two values symmetrically, dividing by their average.'],
      ['Is mark-up the same as margin?', 'No. Margin is profit divided by revenue, mark-up is profit divided by cost. A 50 percent mark-up is only a 33 percent margin.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['Can I use it offline?', 'Yes. Once loaded, the page works offline as a PWA.']
    ]
  },

  'pdf-merger': {
    tagline: 'PDF merger — combine PDFs with page ranges, rotation and a table of contents, in your browser.',
    intro: [
      'Merging PDFs should not require uploading your files to a stranger\'s server. This merger combines multiple PDFs into a single document right in your browser tab — no upload, no sign-up, and your files never leave your device.',
      'Beyond a plain join, you can pick exact page ranges per file (like 1-3,5), rotate individual files 90, 180 or 270 degrees, unlock files you know the password for, and optionally add a table-of-contents page that lists every merged file with its page offset. Everything is processed locally, so contracts, invoices and medical records stay private.'
    ],
    features: [
      ['Merge multiple PDFs', 'Combine two or more files into one document in the order you choose.'],
      ['Custom page ranges', 'Select pages per file with ranges such as 1-3,5,8-10 instead of taking whole documents.'],
      ['Page rotation', 'Rotate any source file by 90, 180 or 270 degrees before it is copied into the result.'],
      ['Encrypted PDF handling', 'Enter a password for a protected file and it is unlocked locally — or you get an honest message if the file cannot be opened.'],
      ['Optional table of contents', 'Add a generated contents page listing each merged file and where its pages start.'],
      ['Zero upload', 'All parsing and writing happens in your browser tab — no server storage, no sign-up, no watermark.']
    ],
    steps: [
      'Select the PDF files you want to merge.',
      'Set an optional page range and rotation for each file.',
      'Enter a password for any encrypted file you have permission to open.',
      'Tick "Add table of contents page" if you want a generated contents list.',
      'Merge and download the combined PDF to your device.'
    ],
    faqs: [
      ['Is the PDF merger free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Are my PDFs uploaded?', 'No. Everything is processed in your browser — your files never leave your device.'],
      ['Can I merge only some pages of a file?', 'Yes. Type a range such as 1-3,5 and only those pages are copied.'],
      ['Can it open password-protected PDFs?', 'If you know the password, the tool tries to unlock the file locally. Password recovery is not possible — if the file cannot be opened you will see a clear message.'],
      ['Does it keep my PDF bookmarks?', 'The browser PDF library cannot copy outlines, so the tool offers a generated table-of-contents page instead.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive, though very large PDFs merge faster on a desktop.']
    ]
  },

  'password-strength-checker': {
    tagline: 'Check password strength, offline crack time, breach history and generate passphrases — privately in your browser.',
    intro: [
      'A password that looks clever can still be weak. This checker shows you why: length, character mix, tired patterns like qwerty or 123456, and a rough offline crack-time estimate. Add your own personal words — a name, a company, a city — and it flags those too. When you need something long but memorable, generate a passphrase right here.',
      'There is an optional breach check as well. Turn it on and your browser sends only the first five characters of a SHA-1 hash to Have I Been Pwned, never the password itself. Everything else stays on your device. One honest note: the crack-time figure assumes ten billion guesses a second and is a direction, not a guarantee.'
    ],
    features: [
      ['Live strength score', 'A 0-5 score with a colour-coded meter, entropy in bits, and a checklist of what is working or missing.'],
      ['Time-to-crack estimate', 'See offline crack time from "instantly" to "longer than the universe has existed", based on entropy.'],
      ['Personal word exclusions', 'Add comma-separated words like your name, brand or city. Any password containing them is flagged as guessable.'],
      ['Passphrase generator', 'Create a 4, 5 or 6-word passphrase with a hyphen, space or underscore separator, then copy it or use it instantly.'],
      ['Optional breach check', 'Opt-in k-anonymity lookup against Have I Been Pwned with a live 0-100% progress bar. Only a 5-character hash prefix is sent.'],
      ['Nothing uploaded', 'All scoring happens in your browser. No account, no server, no stored passwords.']
    ],
    steps: [
      'Type or paste a password into the field. The score, entropy and crack time update as you type.',
      'Add any personal words you want to avoid in the exclusions box.',
      'Read the checklist and tips, then fix whatever is marked in red.',
      'If you want, opt in to the breach check and press Check breach database.',
      'For a new password, generate a passphrase and press Use as password to test it.'
    ],
    faqs: [
      ['Is my password uploaded?', 'No. Scoring runs entirely in your browser tab. Nothing is stored or sent to a Tools Maya server.'],
      ['What does the breach check send?', 'Only the first five characters of a SHA-1 hash go to pwnedpasswords.com. Your actual password never leaves your device, and the check is off until you opt in.'],
      ['Is the crack-time estimate exact?', 'No. It assumes an offline attacker making ten billion guesses per second and searching half the keyspace. Real results depend on the hardware and attack method, so use it as a rough guide.'],
      ['What makes a strong password?', 'Length first, then randomness. A long passphrase of unusual words usually beats a short string of symbols, as long as the words are not predictable.'],
      ['Does the breach check need internet?', 'Yes, because it queries the public HIBP range API. The rest of the tool works offline after the page loads. If the request is blocked, you get a clear message.'],
      ['Is it free and does it work on a phone?', 'Yes. No sign-up, no ads, no daily limit, and the layout is mobile-friendly.']
    ]
  },

  'word-counter': {
    tagline: 'Word counter — count words, characters and reading time, with readability scores and keyword density.',
    intro: [
      'Whether you are writing an essay, a social media post, or a meta description, knowing your word and character count matters. This counter shows words, characters (with and without spaces), sentences, paragraphs, and estimated reading and speaking time — as you type.',
      'It also grades the text: Flesch Reading Ease, Flesch-Kincaid grade and Gunning Fog tell you how hard it is to read, while a keyword density table breaks down single words and two-word phrases with a stop-word filter. Quick clean-up actions fix double spaces, stray line breaks, smart quotes and duplicate lines, and a word goal with a progress bar tracks longer pieces.'
    ],
    features: [
      ['Live word and character count', 'Words, characters with and without spaces, sentences, paragraphs, reading time and speaking time.'],
      ['Readability scores', 'Flesch Reading Ease, Flesch-Kincaid grade level and Gunning Fog with a plain-English label.'],
      ['Keyword density table', 'Single words and two-word phrases with counts and percentages, plus a stop-word toggle and filter box.'],
      ['Text clean-up actions', 'Remove extra spaces, strip line breaks, convert smart quotes, and delete duplicate lines in one click.'],
      ['Text-to-speech preview', 'Hear the text read aloud using your browser voice, and stop it at any time.'],
      ['Word goal tracker', 'Set a target word count and watch a progress bar fill — the goal is remembered on your device.'],
      ['Nothing uploaded', 'Your text stays in your browser — never sent to a server.']
    ],
    steps: [
      'Type or paste your text into the field.',
      'Read the live word, character, sentence and paragraph counts.',
      'Check the readability scores to see what grade level the text reads at.',
      'Scan the keyword density table and filter for a specific term.',
      'Use the clean-up buttons to normalise spacing, quotes or duplicate lines, and set a word goal if you are drafting.'
    ],
    faqs: [
      ['Is the word counter free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Is my text uploaded?', 'No. The count runs entirely in your browser tab. Nothing is sent to a server.'],
      ['What do the readability scores mean?', 'Flesch Reading Ease scores higher for simpler text (60 to 70 is plain English). Flesch-Kincaid and Gunning Fog estimate the school grade needed to understand the text.'],
      ['Does it count spaces?', 'Yes — it shows characters both with and without spaces.'],
      ['Can I check keyword density for SEO?', 'Yes. The keyword table counts single words and two-word phrases and ignores common stop words so the result is useful.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },

  'image-compressor': {
    tagline: 'Image compressor — shrink JPG, PNG and WebP images in your browser. Quality slider, live preview, ZIP bulk download.',
    intro: [
      'Big images slow down websites, clog email attachments and fill up phone storage. This image compressor shrinks your photos while you keep full control over quality — everything runs inside your browser, so nothing is uploaded and your pictures stay on your device.',
      'Pick one or more images, drag the quality slider, set an optional max width or height, and see the smaller result before you save. You can even switch the format (JPG, PNG or WebP) or bundle everything into one ZIP file. Great for website images, WhatsApp shares and email attachments without spending time on complicated software.',
    ],
    features: [
      ['Quality control', 'Slide the quality from low to high and watch the file size change in real time.'],
      ['Before / after preview', 'Click any result card to see the original versus the compressed version side by side with a slider.'],
      ['Change file format', 'Convert between JPEG, PNG and WebP directly in your browser.'],
      ['Resize to fit', 'Set a max width or max height so large photos shrink to a usable size without cropping'],
      ['Bulk ZIP download', 'Compress many images at once and download them all in a single ZIP archive.'],
      ['Custom naming', 'Add a prefix, suffix or your own pattern to downloaded filenames so your downloads stay organised.'],
      ['Local and private', 'Every image is processed on your device. No uploads, no sign-up, no watermark.'],
    ],
    steps: [
      'Click “Choose files” and select one or more images (PNG, JPG or WebP).',
      'Optionally set a max width, max height and output format, then adjust the quality slider.',
      'Click “Compress.” The result cards show the new file size and how much space you saved.',
      'Click a card to open the before/after slider and compare quality before saving.',
      'Download a single image, download all as separate files, or bundle everything into one ZIP.',
    ],
    faqs: [
      ['Is the image compressor free?', 'Yes. It is completely free — no account, no watermark, no daily limit and no sign-up.'],
      ['Are my images uploaded to a server?', 'No. Everything is processed inside your browser on your device. Your images never leave your phone or computer.'],
      ['Does it keep EXIF data like location or camera info?', 'No. Processing an image through canvas redraw strips EXIF/metadata, which helps privacy and reduces size further.'],
      ['Which formats does it support?', 'JPEG (JPG), PNG and WebP — both for input and output.'],
      ['Can I shrink images to a specific width or height?', 'Yes. Enter a max width or max height and the image scales down while keeping its aspect ratio.'],
      ['What happens when I convert a transparent PNG to JPG?', 'JPG cannot store transparency, so any see-through areas are filled with a background colour (default white). You can pick a different colour if you want.'],
      ['Does it work on a phone?', 'Yes. The layout is mobile-friendly and Tools Maya can be installed as a web app for offline use.']
    ]
  },

  'mortgage-calculator': {
    tagline: 'Mortgage calculator — monthly payment, amortization schedule, total interest, plus bi-weekly, affordability, rent-vs-buy, DTI and refi break-even.',
    intro: [
      'Buying a home is a big decision, and knowing your monthly payment matters. This mortgage calculator shows your principal and interest payment, total interest over the loan term, and a month-by-month amortization schedule — all in your browser, with no personal data uploaded.',
      'Enter the home price, down payment, interest rate, and loan term. Add property tax, insurance, HOA and PMI, then model extra payments, bi-weekly acceleration, affordability from your income, rent-vs-buy over a chosen horizon, your debt-to-income ratio, and a refinance break-even analysis. Everything recalculates instantly as you type.'
    ],
    features: [
      ['Monthly payment', 'See your principal and interest payment per month, plus tax, insurance, HOA and PMI in one total outflow.'],
      ['Total interest', 'View the total interest paid over the full loan term, and how much extra payments save.'],
      ['Amortization schedule', 'See how each payment splits between principal and interest, monthly or yearly.'],
      ['Extra payments', 'Model the effect of extra principal payments on your loan term and total interest.'],
      ['Bi-weekly payments', 'Pay half the monthly amount every two weeks (13 full payments per year) to shorten the term and reduce interest.'],
      ['Affordability calculator', 'Find the maximum home price you can afford from gross income, assuming a 28% housing ratio and 20% down.'],
      ['Rent vs. Buy comparison', 'Compare total rent paid versus buying cost and equity build-up over your chosen horizon.'],
      ['DTI ratio analyzer', 'Check front-end (housing) and back-end (total) debt-to-income ratios against common lender limits.'],
      ['Refinance break-even analysis', 'Calculate how many months it takes to recover closing costs from a lower payment at a new rate and term.'],
      ['Nothing uploaded', 'All calculations run in your browser tab — nothing is uploaded or stored.']
    ],
    steps: [
      'Enter the home price, down payment, interest rate and loan term.',
      'Add property tax, insurance, HOA, PMI rate and any extra monthly or yearly payment.',
      'Read the monthly payment, total interest, payoff date and amortization schedule.',
      'Use the affordability, rent-vs-buy, DTI and refinance break-even sections for deeper analysis.',
      'Export the schedule to CSV or copy the result link to save your scenario.'
    ],
    faqs: [
      ['Is the mortgage calculator free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Is my financial data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Does it include taxes and insurance?', 'Yes. You can add property tax, home insurance, HOA fees and PMI to see the full monthly outflow.'],
      ['Can I model extra payments?', 'Yes. Enter extra monthly and yearly principal payments to see the shorter term and interest saved.'],
      ['What are bi-weekly payments?', 'You pay half the monthly amount every two weeks, which equals 13 full payments per year instead of 12, shortening the loan and saving interest.'],
      ['How does affordability work?', 'It finds the maximum home price you can afford based on gross income, assuming housing costs stay at or below 28% of monthly income with 20% down.'],
      ['How is DTI calculated?', 'Front-end DTI compares your housing outflow to gross income; back-end DTI adds other monthly debts. Lenders commonly look for 28% front-end and 36% back-end or lower.'],
      ['What is refinance break-even?', 'It divides your closing costs by the monthly payment savings at a new rate and term, telling you how many months until the refinance pays for itself.']
    ]
  },
  'car-insurance-calculator': {
    tagline: 'Car insurance calculator — estimate your annual and monthly premium from state, ZIP, vehicle, mileage, credit tier, coverage, deductible and discounts.',
    intro: [
      'Car insurance quotes take forever and every insurer asks for the same details. This calculator gives you a realistic estimate in seconds from the factors that actually move your premium: your state and ZIP region, the vehicle make and model, its safety rating and age, your age, annual mileage, credit tier, violations, coverage level and deductible.',
      'It also compares your state\'s legal minimum liability limits with recommended full coverage, so you can see exactly what the extra protection costs per year and per month. Everything runs in your browser — no quote form, no email, no data uploaded.'
    ],
    features: [
      ['All 50 states + DC', 'Average premiums and the legal minimum liability limits for every state.'],
      ['ZIP code region factor', 'Local rate differences based on your ZIP code area.'],
      ['Vehicle make and model database', 'Pick from popular makes and models with repair-cost factors.'],
      ['Safety rating and vehicle year', '2 to 5-star ratings and vehicle age adjust the estimate.'],
      ['Credit tier impact', 'Excellent, good, fair or poor credit changes the premium.'],
      ['Mileage and commute', 'Daily commute and annual mileage set your usage band.'],
      ['Deductible selector', '$250, $500, $1,000 or $2,000 with matching premium effect.'],
      ['Discount stacking', 'Bundle, multi-vehicle, safe driver, good student, paid in full and telematics.'],
      ['Minimum vs full coverage', 'Side-by-side comparison of state minimum and recommended full coverage.'],
      ['Factor breakdown', 'See every multiplier and base value behind the final number.'],
      ['100% private', 'No upload, no sign-up, no quote request — all math stays in your browser.']
    ],
    steps: [
      'Choose your state and enter your ZIP code.',
      'Select the vehicle make, model, year and safety rating.',
      'Enter driver age, daily commute, other annual miles, credit tier and violations.',
      'Pick a coverage level, deductible and the number of vehicles on the policy.',
      'Tick the discounts you qualify for and read the annual and monthly estimate.',
      'Compare the state-minimum row with full coverage to see the cost of better protection.'
    ],
    faqs: [
      ['Is the car insurance calculator free?', 'Yes. There is no account, no quote request and no daily limit.'],
      ['Is my data uploaded?', 'No. Every calculation runs locally in your browser tab.'],
      ['Is this a real insurance quote?', 'No. It is an educational estimate built from state averages and common rating factors. Real quotes vary by insurer, address and claims history, so compare at least three insurers.'],
      ['Which states are included?', 'All 50 US states plus the District of Columbia, each with its legal minimum liability limits.'],
      ['Why does my ZIP code matter?', 'Insurers price by territory: urban areas with more traffic and theft usually cost more than rural areas.'],
      ['How do discounts work?', 'Qualifying discounts are added together and capped at 45%, then applied to the subtotal.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },
  'refinance-calculator': {
    tagline: 'Refinance calculator — compare current vs new mortgage, cash-out, closing costs, break-even, interest savings, tax impact and bi-weekly payoffs.',
    intro: [
      'A refinance can lower your payment, shorten your term or free up cash — but it can also reset your clock and add thousands in closing costs. This calculator compares your current mortgage with the refinance offer side by side so the trade-offs are obvious before you call a lender.',
      'Enter your remaining balance, rate and term, then the new rate, term, closing costs and any cash-out amount. You will see the new payment, monthly savings, break-even month, lifetime interest saved, the first-year tax-deduction change at your bracket, LTV and PMI risk, and a year-by-year amortization table for both loans. Everything runs in your browser — nothing is uploaded.'
    ],
    features: [
      ['Side-by-side comparison', 'Current balance, rate and remaining term against the new loan.'],
      ['Cash-out refinance', 'Add the cash you take out to the new loan amount.'],
      ['Closing costs', 'Pay them at signing or roll them into the new loan.'],
      ['Break-even point', 'Months until monthly savings recover the upfront closing costs.'],
      ['Lifetime interest saved', 'Total interest on the old loan versus the new one.'],
      ['Year-by-year amortization', 'Balance and interest for both loans in one comparison table.'],
      ['Tax deduction impact', 'First-year mortgage interest deduction change at your tax bracket.'],
      ['Bi-weekly payments', 'Compare 13 payments a year against the standard monthly schedule.'],
      ['LTV and PMI check', 'Flags when the new loan goes above 80% of the home value.'],
      ['CSV export', 'Download the year-by-year comparison for your records.'],
      ['100% private', 'No upload, no sign-up — all math stays in your browser.']
    ],
    steps: [
      'Enter your remaining balance, current rate, remaining term and home value.',
      'Add your tax bracket for the deduction comparison.',
      'Enter the new rate, new term, closing costs and any cash-out amount.',
      'Choose whether closing costs are paid upfront or rolled into the loan.',
      'Tick bi-weekly payments to compare the accelerated payoff.',
      'Read the savings, break-even, LTV and year-by-year amortization table.'
    ],
    faqs: [
      ['Is the refinance calculator free?', 'Yes. There is no account, no email and no daily limit.'],
      ['Is my mortgage data uploaded?', 'No. Every calculation runs locally in your browser tab.'],
      ['What is a break-even point?', 'It divides the closing costs you pay upfront by the monthly payment savings. If closing costs are $5,000 and you save $300 a month, the refinance pays for itself in about 17 months.'],
      ['Should I choose a 30-year or 15-year refinance?', 'A shorter term usually raises the monthly payment but cuts lifetime interest. A longer term lowers the payment but can increase total interest — this calculator shows both effects.'],
      ['What is cash-out refinancing?', 'You borrow more than your current balance and receive the difference in cash, usually at the new mortgage rate. The new LTV check shows whether PMI may apply.'],
      ['Does it include taxes and insurance?', 'No. The payment shown is principal and interest only. Add property tax, insurance, HOA and PMI separately for a full monthly outflow.'],
      ['How does the tax deduction estimate work?', 'It multiplies the interest paid in the first 12 months by your marginal tax bracket, then compares the old and new loans. It is an estimate, not tax advice.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },
  'stair-railing-calculator': {
    tagline: 'Stair calculator — risers, treads, run, stringer length, IRC code checks, railing take-off and a live side elevation, all in your browser.',
    intro: [
      'Building or inspecting a staircase starts with a few numbers: the floor-to-floor rise, a comfortable riser height, a safe tread depth and a stringer long enough to carry every step. This calculator turns those numbers into a complete stair layout in seconds, including the total run, stringer length, pitch angle and a material take-off for treads, risers and 2x12 stringers.',
      'It also checks the layout against the most commonly cited IRC limits for residential stairs — maximum 7.75-inch risers, minimum 10-inch treads, 36-inch minimum width, 34 to 38-inch handrails, nosing limits and the 4-inch baluster sphere rule — and draws a side elevation you can copy to a contractor. Everything runs locally in your browser; nothing is uploaded.'
    ],
    features: [
      ['Risers and treads', 'Enter the total rise and a target riser height, or fix the number of steps, and get uniform risers.'],
      ['Total run and stringer', 'Run, stringer tip-to-tip length, pitch angle and slope percentage update instantly.'],
      ['IRC code checks', 'Riser height, tread depth, stair width, handrail height, nosing and baluster spacing with pass or fail.'],
      ['Railing take-off', 'Handrail length per side, baluster count at your chosen spacing and newel posts.'],
      ['Material list', 'Treads, riser boards and 2x12 stringer boards with practical board lengths.'],
      ['Live side elevation', 'A scaled drawing with rise, run and angle labels that changes as you type.'],
      ['Inches or centimetres', 'Switch units at any time and every value converts with the labels.'],
      ['Copy summary', 'Send the layout and code results to a contractor or inspector in one tap.'],
      ['100% private', 'No upload, no sign-up, no ads — all math stays in your browser.']
    ],
    steps: [
      'Enter the total rise from finished floor to finished floor.',
      'Choose a target riser height, or switch to a fixed number of steps.',
      'Set the tread depth, stair width, nosing, handrail height and baluster gap.',
      'Read the riser count, run, stringer length and pitch angle.',
      'Review the IRC code checks and fix anything marked with a red cross.',
      'Use the material take-off and side elevation for your build or permit drawing.'
    ],
    faqs: [
      ['Is the stair calculator free?', 'Yes. There is no account, no ads and no daily limit.'],
      ['Is my data uploaded?', 'No. Every calculation runs locally in your browser tab.'],
      ['What is the maximum riser height for stairs?', 'The IRC limit for most residential stairs is 7.75 inches (197 mm) with a minimum 10-inch tread. Local codes can be stricter, so confirm with your building department.'],
      ['How long should my stair stringer be?', 'The stringer length is the diagonal from the bottom of the first riser to the top of the last: the square root of run squared plus total rise squared. This tool shows the exact cut length and adds a practical board allowance.'],
      ['How many balusters do I need?', 'Space them so a 4-inch sphere cannot pass through. This calculator counts balusters from your run and gap, then doubles the count for both sides of the stair.'],
      ['Does it handle L-shaped or curved stairs?', 'It calculates a straight run. For L-shaped or curved stairs, calculate each straight flight separately and add a landing.'],
      ['Can I use centimetres?', 'Yes. Switch the units selector to centimetres and every length converts, while the code checks still use the IRC inch limits internally.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },
  'tire-size-wheel-fitment-calculator': {
    tagline: 'Tire size and wheel fitment calculator — diameter, speedometer error, offset poke and inner clearance, all in your browser.',
    intro: [
      'Changing a tire size is never just a cosmetic choice. A taller or wider tire changes your speedometer, your effective gearing, your ride height and the space between the wheel and the fender. This calculator puts the stock size and the new size side by side and turns them into the numbers that actually matter: overall diameter, sidewall height, circumference, revolutions per mile and the exact percentage your speedometer will be off.',
      'It goes further than a basic tire comparison. Enter the wheel width and offset (ET) for both setups and it works out how far the outer lip pokes toward the fender, how much inner clearance you lose toward the strut, the backspace and the ride height change, then flags the combinations that commonly rub. A scaled side view and an offset top view make the difference obvious. Everything runs locally in your browser, so nothing about your car is uploaded.'
    ],
    features: [
      ['Stock vs new comparison', 'Two complete metric sizes side by side, with diameter, sidewall, width and circumference.'],
      ['Speedometer correction', 'See the actual speed for every indicated speed from 20 to 90 mph, or the km/h equivalents.'],
      ['Revs per mile and km', 'Compare tire revolutions so you can judge gearing and odometer drift.'],
      ['Offset and poke math', 'Wheel width plus ET gives outer poke, inner clearance loss and backspace for both setups.'],
      ['Fitment flags', 'Automatic notes when diameter, tread width, rim jump or clearance goes past common safe limits.'],
      ['Scaled drawings', 'A side-view diameter comparison and a top-view offset diagram that update as you type.'],
      ['Inches or millimetres', 'Switch the length display and the speed unit at any time without re-entering anything.'],
      ['Copy summary', 'Copy the full comparison to send to a tire shop, forum or mechanic.']
    ],
    steps: [
      'Enter your current tire size: width in mm, aspect ratio and rim diameter in inches.',
      'Add the current wheel width and offset (ET) from the wheel spec or the back of the spoke.',
      'Enter the new tire size and the new wheel width and offset.',
      'Read the diameter, sidewall and revs-per-mile comparison cards.',
      'Check the speedometer table to see how far off your indicated speed will be.',
      'Review the fitment notes, then use the drawings or the copy summary before you buy.'
    ],
    faqs: [
      ['Is the tire size calculator free?', 'Yes. There is no account, no ads and no limit on how many sizes you compare.'],
      ['Is my data uploaded?', 'No. Every calculation and drawing runs locally in your browser tab.'],
      ['What does 205/55R16 mean?', '205 is the tire width in millimetres, 55 is the sidewall height as a percentage of the width, and R16 is the wheel diameter in inches.'],
      ['How much can I change tire diameter?', 'Most shops recommend staying within about 3% of the original diameter. Beyond that the speedometer, ABS and gearing can be noticeably affected, and clearance becomes a real risk.'],
      ['What is wheel offset (ET)?', 'Offset is the distance in millimetres from the wheel centreline to the mounting face. A lower ET pushes the wheel outward, which increases poke; a higher ET pulls it inward, which reduces inner clearance.'],
      ['Will a wider tire rub?', 'It can. The tool shows how much the outer lip moves out and how much inner clearance you lose. A change above roughly 20 mm of poke or 15 mm of inner loss deserves a physical test fit.'],
      ['Does it work for inch or flotation sizes?', 'This version compares metric sizes. Convert a flotation size such as 31x10.5R15 to its metric equivalent first, then enter it here.'],
      ['Does it work on a phone?', 'Yes. The layout stacks cleanly on small screens and Tools Maya can be installed as a web app.']
    ]
  },
  'ev-range-charging-time-calculator': {
    tagline: 'EV driving range and charging time calculator — battery kWh, charge %, efficiency and charger power, all in your browser.',
    intro: [
      'Electric vehicles make range anxiety and charging time the two questions every driver asks before a trip. This calculator turns battery size, current and target charge, real-world efficiency and charger power into plain answers: how much energy you need, how long each charger type takes, how much range you gain, and what it costs at home versus a public charger.',
      'Everything runs locally in your browser — no account, no upload and no ad. It works for cars, bikes, scooters and any EV, with miles or kilometres, and it includes charging-efficiency loss so the numbers match the real wall rather than an idealised lab figure.'
    ],
    features: [
      ['Driving range from battery and efficiency', 'Enter battery capacity (kWh) and your vehicle’s real-world efficiency (mi/kWh or km/kWh) to see full-range distance.'],
      ['Charging time by charger type', 'Compare home Level 2 (11 kW), public AC (22 kW) and DC fast 50 / 150 / 350 kW, plus a custom kW input — for any charge-from-to percentage.'],
      ['Energy and efficiency built in', 'See kWh needed for your session and the extra energy drawn from the wall once charging efficiency loss is included.'],
      ['Cost comparison', 'Per-charge cost at your home rate versus the public rate, with a monthly estimate based on charges per month.'],
      ['Metric and imperial', 'Switch between miles/kWh and kilometres/kWh without re-entering anything.'],
      ['100% local and private', 'No signup, no upload, no ads — every calculation stays in your browser.']
    ],
    steps: [
      'Enter your EV battery capacity in kWh and set the current and target charge percentages.',
      'Enter your vehicle efficiency (mi/kWh or km/kWh) and pick miles or kilometres.',
      'Set the charging efficiency loss and your home and public electricity rates.',
      'Press Calculate and read the energy needed, added range, cost and time for each charger.',
      'Review the charging-time table to pick the right charger for your stop.',
      'Change any input and the results update instantly.'
    ],
    faqs: [
      ['Is the EV range and charging calculator free?', 'Yes. There is no account, no ads and no daily limit.'],
      ['Is my data uploaded anywhere?', 'No. Every calculation runs locally in your browser tab; nothing is sent to a server.'],
      ['What efficiency should I use?', 'Most EVs deliver about 3.0–4.5 mi/kWh (5–7 km/kWh). Smaller EVs, bikes and scooters often do more; heavier SUVs do less.'],
      ['Why does charging efficiency matter?', 'Some energy is lost as heat between the wall and the battery, so you draw more kWh from the charger than the battery actually stores.'],
      ['How accurate are the DC fast-charge times?', 'They are estimates at constant power. Real DC sessions slow down as the battery fills, especially past 80%, so treat them as a guide.'],
      ['Does it work on a phone?', 'Yes. The layout stacks cleanly on small screens and Tools Maya can be installed as a web app.'],
      ['Can I add my own charger power?', 'Yes. Enter a custom kW value and it is added as an extra row in the charging-time table.']
    ]
  },
  'motorcycle-loan-emi-calculator': {
    tagline: 'Motorcycle loan EMI calculator — down payment, insurance, road tax, on-road price and amortization, all in your browser.',
    intro: [
      'Buying a motorcycle on loan means more than just the ex-showroom price. Down payment, insurance and road tax push the on-road price higher, and the monthly EMI depends on the full loan amount. This calculator turns bike price, down payment, interest rate, tenure, insurance and road tax into clear numbers: monthly EMI, total interest, total payable and a month-by-month amortization schedule.',
      'Everything runs locally in your browser — no account, no upload and no ad. It supports 15 currencies including Indian Rupee (lakhs/crores), US Dollar, Euro, Pound and Gulf currencies, and it lets you compare two bike loan offers side by side, test prepayment scenarios, and export or share your results.'
    ],
    features: [
      ['EMI from on-road price', 'Enter ex-showroom price, down payment %, interest rate and tenure to get the monthly EMI, total interest and total payable.'],
      ['Down payment, insurance and road tax', 'Insurance and road tax are added to the bike price so the loan amount reflects the true on-road cost, not just the showroom figure.'],
      ['Amortization schedule', 'See every month broken down into EMI, interest, principal and remaining balance, with prepayment rows shown where they apply.'],
      ['Prepayment / extra payment', 'Model a one-time prepayment at any month or recurring extra monthly payments to see interest saved and months shaved off the tenure.'],
      ['Compare two loan offers', 'Run a second scenario side by side with a difference column so you can pick the better bike loan deal.'],
      ['15 currencies', 'INR (lakhs/crores), USD, EUR, GBP, AUD, CAD, SGD, AED, SAR, QAR, KWD, BHD, OMR, JOD, PKR, BDT — auto-formatted per country.'],
      ['Copy, export, share', 'Copy the result text, download the amortization schedule as CSV, copy a shareable result link — no signup, no upload, no ads.']
    ],
    steps: [
      'Enter the motorcycle ex-showroom price and select your currency.',
      'Set the down payment percentage, annual interest rate and loan tenure in years.',
      'Add insurance % and road tax % so the on-road price and loan amount are accurate.',
      'Press Calculate to see the monthly EMI, total interest and total payable immediately.',
      'Review the month-by-month amortization table to understand how each payment splits between interest and principal.',
      'Optionally add a one-time prepayment or extra monthly payment to see interest saved and tenure reduced.',
      'Compare a second bike loan offer side by side, then copy, export CSV or share your result.'
    ],
    faqs: [
      ['Is the motorcycle loan EMI calculator free?', 'Yes. There is no account, no ads and no daily limit.'],
      ['Is my data uploaded anywhere?', 'No. Every calculation runs locally in your browser tab; nothing is sent to a server.'],
      ['What does on-road price mean?', 'On-road price is ex-showroom price plus insurance, road tax and other charges. This calculator includes insurance and road tax in the loan amount.'],
      ['Which currencies are supported?', '15 currencies including INR (with lakhs/crores formatting), USD, EUR, GBP, AUD, CAD, SGD, AED, SAR, QAR, KWD, BHD, OMR, JOD, PKR and BDT.'],
      ['Can I compare two bike loan offers?', 'Yes. Use the compare panel to run a second scenario with different price, rate, tenure, down payment, insurance or road tax and see the difference.'],
      ['Does prepayment reduce the tenure?', 'Yes. A one-time prepayment or recurring extra monthly payment lowers total interest and can shorten the loan tenure.'],
      ['Does it work on a phone?', 'Yes. The layout stacks cleanly on small screens and Tools Maya can be installed as a web app.']
    ]
  },
  'personal-loan-calculator': {
    tagline: "Personal Loan Calculator — compare offers, see payoff date, check DTI, all free and private.",
    intro: [
      "Personal Loan Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "Compare two loan offers side by side, see your exact debt-free date, check your debt-to-income ratio, and view a principal-vs-interest cost chart. No sign-up, no quote forms, and no data uploaded — everything stays on your device."
    ],
    features: [
      'Monthly payment, total interest, and total cost based on loan amount, APR, and term',
      'Credit score factor that adjusts the APR tier and effective rate',
      'Optional extra monthly payment to see interest saved and earlier payoff',
      'Side-by-side loan offer comparison with true APR (including origination fee)',
      'Payoff date projection — exact calendar month and year you will be debt-free',
      'Debt-to-Income (DTI) ratio check with healthy/borderline/high bands',
      'Interactive canvas chart visualizing principal vs interest over the loan term',
      '100% client-side, no sign-up, no ads, no server upload, works offline'
    ],
    steps: [
      'Enter the loan amount, APR, term in months, origination fee, and optional extra monthly payment.',
      'Add your gross monthly income and other monthly debts to see your DTI ratio.',
      'Optionally enter a second loan offer to compare side by side.',
      'Review the results: monthly payment, total interest, true APR, payoff date, and DTI band.',
      'Look at the principal vs interest cost chart to see how your payments are split over time.',
      'Adjust any variable and watch the results update live.'
    ],
    faqs: [
      ['Is this Personal Loan Calculator really free?', 'Yes. It is completely free with no sign-up, no ads, no paywall, and no usage limits.'],
      ['Is my loan information private?', 'Yes. Everything runs 100% locally in your browser. No loan data is uploaded, stored, or sent to any server.'],
      ['Can I compare two loan offers?', 'Yes. Enter details for Offer A (main) and Offer B (optional) to see a side-by-side comparison of monthly payment, true APR, total cost, and payoff date.'],
      ['What is true APR and why does it matter?', 'True APR includes the origination fee, so it shows the real cost of the loan — not just the advertised interest rate.'],
      ['Does the extra payment field help?', 'Yes. Even an extra $50–$100 per month can shave months off your payoff date and save hundreds or thousands in interest.'],
      ['What is DTI and why is it shown?', 'Debt-to-Income ratio compares your monthly debt payments (including the new loan) to your gross monthly income. Many lenders prefer DTI under 36%.'],
      ['Does it work offline?', 'Yes. Once the page loads, the calculator works entirely offline in your browser.']
    ]
  },
  'debt-consolidation-calculator': {
    tagline: "Compare debt consolidation vs avalanche vs snowball and see your real payoff date — free and private.",
    intro: [
      "Rolling several debts into one loan can feel like relief, but the real question is whether it actually saves you money. Fees, a longer term, or a rate that is not much lower can quietly erase the benefit.",
      "Maya built this debt consolidation calculator to show the full picture. Add your current debts, then compare minimums-only, avalanche, snowball, and a consolidation loan side by side. You can include origination/closing fees, roll them into the loan, test extra monthly payments, and view the amortization schedule. Everything runs in your browser — no sign-up, no data uploaded."
    ],
    features: [
      "Add up to 20 debts with balance, APR, and minimum monthly payment",
      "Side-by-side payoff timeline: minimums only vs avalanche vs snowball vs consolidation loan",
      "Weighted APR and total debt summary across all current debts",
      "Origination/transfer/closing fees with option to roll fees into the loan or pay upfront",
      "Extra monthly payment simulator showing interest and time saved",
      "Full amortization schedule plus copyable summary — 100% client-side and private"
    ],
    steps: [
      "Add each current debt with its balance, APR, and minimum monthly payment.",
      "Enter the consolidation loan APR, term, and any fees (roll fees in or pay upfront).",
      "Optionally add an extra monthly payment to see how faster payoff changes the numbers.",
      "Click “Calculate comparison” to see payoff time, interest/fees, and monthly payment for every strategy.",
      "Review the amortization schedule and copy the summary for your records."
    ],
    faqs: [
      { q: 'Is this debt consolidation calculator free?', a: 'Yes. It is completely free with no sign-up, no ads, and no usage limits. All calculations run in your browser.' },
      { q: 'What is the difference between avalanche and snowball?', a: 'Avalanche pays extra toward the highest APR debt first (usually saves the most interest). Snowball pays extra toward the smallest balance first (often gives quicker wins). This tool compares both using the same total monthly budget.' },
      { q: 'Can I include origination or balance transfer fees?', a: 'Yes. Enter a percentage fee and/or a fixed fee. You can choose to roll fees into the new loan amount or pay them upfront, and the calculator shows the impact on total cost.' },
      { q: 'Does consolidating always save money?', a: 'No. A lower rate can save money, but fees or a longer term can increase total interest. The side-by-side comparison shows payoff time and total interest/fees so you can see the real trade-off.' },
      { q: 'How does the extra monthly payment simulator work?', a: 'Enter an extra amount you could pay each month on the consolidation loan. The calculator recalculates payoff time and total interest so you can see how much faster you become debt-free.' },
      { q: 'Is my financial data private?', a: 'Yes. Your debt numbers stay in your browser. Nothing is uploaded, stored on a server, or shared.' },
      { q: 'What if my minimum payment is too low to cover interest?', a: 'The calculator warns you about negative amortization. In that case, increase the payment or adjust the terms, because the balance would not go down under that payment.' }
    ]
  },
  'emi-calculator': {
    tagline: "Loan EMI Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Loan EMI Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Loan EMI Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'jwt-decoder': {
    tagline: "JWT Decoder & Inspector — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "JWT Decoder & Inspector handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open JWT Decoder & Inspector and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'json-formatter': {
    tagline: "JSON Formatter & Validator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "JSON Formatter & Validator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open JSON Formatter & Validator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'unixtimestamp': {
    tagline: "Unix Timestamp Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Unix Timestamp Converter handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Unix Timestamp Converter and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'case-converter': {
    tagline: "Case Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Case Converter handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Case Converter and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'url-encoder': {
    tagline: "URL Encoder & Decoder — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "URL Encoder & Decoder handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open URL Encoder & Decoder and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'base64': {
    tagline: "Base64 Encode & Decode — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Base64 Encode & Decode handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Base64 Encode & Decode and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'color-contrast': {
    tagline: "Color Contrast Checker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Color Contrast Checker handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Color Contrast Checker and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'meta-tags': {
    tagline: "Meta Tag Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Meta Tag Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Meta Tag Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'robots-txt': {
    tagline: "Robots.txt Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Robots.txt Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Robots.txt Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'uuid': {
    tagline: "UUID Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "UUID Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open UUID Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'http-request-tester': {
    tagline: "Test APIs in your browser with auth, GraphQL, environments and history — no account.",
    intro: [
      "HTTP Request Tester is a lightweight, browser-based API client for developers who need to fire a request and inspect the response without installing a desktop app or creating an account. Pick a method (GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS), set the URL, add query params, headers and a body, then send — the response comes back with status, time, size, pretty-printed JSON/XML, a table view, raw headers and a hex preview.",
      "Unlike hosted API tools, everything runs 100% client-side. Your endpoints, tokens and payloads stay in your browser; request history and collections are saved only in localStorage on your device. It also supports environments with {{variables}}, auth helpers (Bearer, Basic, API key, OAuth 2.0 access token), a GraphQL query editor, and one-click cURL export so you can hand a reproducible command to a teammate or CI script. Note: cross-origin calls are subject to the target server's CORS policy, which is a browser security rule, not a tool limitation."
    ],
    features: [
      ["Every HTTP method, real responses", "Send GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS requests with custom headers, query params and a body. See status code, latency, response size and content type at a glance."],
      ["Auth built in (including OAuth 2.0 token)", "Attach Bearer tokens, Basic auth credentials, API keys (header or query) or an OAuth 2.0 access token you already obtained — no manual header typing."],
      ["GraphQL query editor", "Write a GraphQL query and JSON variables, then apply them as a ready-to-send POST body. Great for quick schema pokes and debugging resolvers."],
      ["Environments & {{variables}}", "Define variables like {{baseUrl}} or {{token}} per environment (Default, Staging, Production) and reuse them across URL, headers and body without copy-paste."],
      ["Response visualizer", "Inspect responses as pretty JSON/XML, raw text, a flattened table (perfect for JSON arrays), response headers, or a hex preview for binary-ish payloads."],
      ["History, collections & cURL", "Every request is saved to local history; pin important ones into named collections. Export any request as a ready-to-run cURL command."]
    ],
    steps: [
      "Enter the request URL (you can use {{variables}} like {{baseUrl}}/users) and pick the HTTP method.",
      "Open Params, Headers, Auth or Body to add query params, custom headers, a Bearer/Basic/API key/OAuth token, and a JSON or form body.",
      "For GraphQL, switch to the GraphQL tab, write your query and variables, then click Apply to request body.",
      "Press Send and inspect the response in Pretty, Raw, Table, Headers or Hex view; copy the body or export as cURL.",
      "Save the request to a collection and switch environments to replay it against staging or production with different {{variables}}."
    ],
    faqs: [
      ["Is my API token or data uploaded anywhere?", "No. The request goes directly from your browser to the endpoint you enter. Tokens, headers, history and collections are stored only in your browser localStorage on this device."],
      ["Why do I get a CORS or network error?", "Browsers block cross-origin requests when the target server does not send CORS headers. That is a server-side policy, not a bug in the tool. Public CORS-friendly APIs (like jsonplaceholder.typicode.com) work instantly; for locked-down APIs use a server-side proxy or run the call from your backend."],
      ["Does it support OAuth 2.0?", "Yes for the common case: paste an OAuth 2.0 access token you already have and it is sent as a Bearer token. Full OAuth redirect/token-exchange flows require a server callback, so they are outside a 100% client-side tool."],
      ["Can I test GraphQL endpoints?", "Yes. Use the GraphQL tab to write a query and variables, then apply it — the tool builds the {query, variables} JSON body and sends a POST for you."],
      ["What are environments and variables?", "Environments let you keep sets of values (like baseUrl or token). Reference them as {{name}} anywhere in the URL, headers or body and switch environments to retarget the same request."],
      ["Can I replay or share a request?", "Yes. Every send is logged to local History, and you can save named requests into Collections. Use Copy as cURL to share an exact, runnable command with teammates."]
    ]
  },
  'emergency-fund-calculator': {
    tagline: "Emergency Fund Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Emergency Fund Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Emergency Fund Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'net-worth-calculator': {
    tagline: "Net Worth Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Net Worth Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Net Worth Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'savings-goal-calculator': {
    tagline: "Savings Goal Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Savings Goal Calculator helps you plan a savings target without handing your numbers to a third party. Enter your target amount, current savings, monthly contribution and expected return, and get an instant projection — how many months to reach the goal, the estimated completion date, and the balance in today's purchasing power after inflation. Everything is calculated locally in your browser.",
      "No sign-up, no quote forms, and no data is uploaded. Whether you are saving for an emergency fund, a down payment, or a major purchase, all inputs and results stay on your device. Pick your currency (USD, INR, EUR, GBP, CAD or AUD), switch to reverse mode to find the required monthly contribution for a target date, and export the year-by-year breakdown as CSV."
    ],
    features: [
      ["Target, savings, contribution and return", "Target amount, current savings, monthly contribution, expected annual return and target date — all adjustable with instant recalculation."],
      ["Inflation adjustment", "Enter an inflation rate to see the real purchasing power of your future balance in today's money."],
      ["Year-by-year breakdown", "Contributions, interest earned, balance and inflation-adjusted value for every year."],
      ["Growth chart", "Interactive canvas chart showing contributions, interest earned and total balance over time."],
      ["Reverse calculation mode", "Enter a target date and get the required monthly contribution automatically."],
      ["Currency selector", "USD, INR, EUR, GBP, CAD and AUD with local number formatting, remembered in your browser."]
    ],
    steps: [
      "Open Savings Goal Calculator and choose your currency (USD, INR, EUR, GBP, CAD or AUD).",
      "Enter your target amount, current savings, monthly contribution, expected annual return and target date.",
      "Switch to reverse mode if you know your target date — the tool calculates the required monthly contribution for you.",
      "Read the year-by-year breakdown and growth chart, not just the headline figure.",
      "Copy the result link, export the CSV breakdown, or print the page for your records."
    ],
    faqs: [
      ["Is Savings Goal Calculator really free?", "Yes. There is no account, no watermark and no daily limit."],
      ["Does Savings Goal Calculator upload my data?", "No. The tool runs in your browser and does not send your inputs to a Tools Maya server."],
      ["Does Savings Goal Calculator work on a phone?", "Yes. The layout is responsive and Tools Maya can be installed as a web app."],
      ["What does reverse calculation mode do?", "Enter a target date and the tool calculates the required monthly contribution needed to reach your goal by that date."],
      ["How is the inflation-adjusted value calculated?", "The projected balance is divided by (1 + inflation rate) raised to the number of years, showing purchasing power in today's money."],
      ["Can I export the results?", "Yes. Copy a result link to share your inputs, export the year-by-year breakdown as CSV, or print the page."],
      ["Which currencies are supported?", "US Dollar (USD), Indian Rupee (INR), Euro (EUR), British Pound (GBP), Canadian Dollar (CAD) and Australian Dollar (AUD); your choice is saved in your browser."]
    ]
  },
  'us-capital-gains-tax-calculator': {
    tagline: "US Capital Gains Tax Calculator 2026-27 — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US Capital Gains Tax Calculator 2026-27 helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open US Capital Gains Tax Calculator 2026-27 and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'us-self-employment-tax-calculator': {
    tagline: "Calculate 2026 self-employment tax by state and filing status in one screen.",
    intro: [
      "US Self-Employment Tax Calculator 2026 converts a freelance or 1099 profit into the number that actually matters: the total tax you owe and the quarterly payment that keeps the IRS happy. It runs the full Schedule SE maths — 92.35% of net earnings, 12.4% Social Security up to the 184,500 wage base, 2.9% Medicare and the 0.9% Additional Medicare Tax — and then carries the 50% SE tax deduction into a federal income tax estimate with an optional 20% QBI (Section 199A) deduction.",
      "The 2026 upgrade makes the estimate far more realistic. A filing status switcher covers Single, Married Filing Jointly, Married Filing Separately and Head of Household, each with its own bracket table and Additional Medicare threshold, so the extra 0.9% is not calculated against the wrong income level. A state selector for all 50 states and Washington DC adds state income tax plus the state disability or paid-leave premium where one exists, including California SDI, Washington PFML, Massachusetts PFML, New York PFL, New Jersey TDI/FLI, Colorado FAMLI, Oregon Paid Leave, Maryland FAMLI, Minnesota Paid Leave and Rhode Island TDI. Every rate is editable and only your last selected state is remembered, locally on your device."
    ],
    features: [
      ["State self-employment tax integration", "Pick your state and the tool applies a typical effective state income tax rate plus any employee-side disability or paid-leave premium, such as California SDI at 1.2% or Washington PFML. The premium appears as its own row so you can see exactly what the program costs you."],
      ["All four filing statuses", "Single, Married Filing Jointly, Married Filing Separately and Head of Household each use the correct 2026 bracket table, standard deduction and 0.9% Additional Medicare threshold — 125,000 for MFS, 200,000 for Single and HOH, 250,000 for MFJ."],
      ["Full Schedule SE breakdown", "Net profit, taxable SE earnings at 92.35%, Social Security, Medicare, Additional Medicare and the total SE tax are listed line by line instead of hidden inside one number."],
      ["W-2 wage base offset", "If you already paid Social Security through a day job, enter those wages and the calculator only charges the remaining wage base, avoiding double taxation for side-hustlers."],
      ["Deductions applied in the right order", "The 50% SE tax deduction and the 20% QBI estimate reduce taxable income before federal tax is computed, with a checkbox to switch QBI off if you do not qualify."],
      ["Quarterly payments and copyable summary", "See the Q1-Q4 2026 IRS due dates with the equal payment for each, then copy a plain-text summary for your records, a CPA call or a spouse."]
    ],
    steps: [
      "Enter gross 1099 income, deductible business expenses and any W-2 wages you already earned this year.",
      "Choose your filing status, then pick your state so the state income tax rate and any disability or paid-leave premium fill in automatically.",
      "Override the state rate or premium if your situation differs, and untick the QBI box if the Section 199A deduction does not apply to you.",
      "Read the breakdown: Schedule SE, federal income tax, state income tax, state disability, total tax and effective rate.",
      "Copy the summary or note the quarterly amount and pay it on the April 15, June 15, September 15 and January 15 due dates."
    ],
    faqs: [
      ["How is self-employment tax calculated for 2026?", "Take net self-employment profit, multiply by 92.35%, then apply 12.4% Social Security up to the Social Security wage base and 2.9% Medicare on all of it. Add 0.9% Additional Medicare above your filing-status threshold. The tool does all four steps and shows each line separately."],
      ["Does it include state income tax and state disability?", "Yes. Choose one of the 50 states or DC and the calculator fills in a typical 2026 state income tax rate plus any employee-side disability or paid-leave premium, including California SDI, Washington PFML, Massachusetts PFML, New York PFL, New Jersey TDI/FLI, Colorado FAMLI, Oregon Paid Leave, Maryland FAMLI, Minnesota Paid Leave, Maine Paid Family Leave, Delaware Paid Leave and Rhode Island TDI. You can edit every percentage."],
      ["Why does filing status change my tax?", "Filing status changes the income tax brackets, the standard deduction and the 0.9% Additional Medicare threshold. Married Filing Separately, for example, hits the additional Medicare tax at 125,000 of combined wages instead of 250,000, which can be a real surprise for two-income couples."],
      ["What if I already paid Social Security through a W-2 job?", "Enter those W-2 wages in the optional field. The calculator subtracts them from the 184,500 Social Security wage base first, so you pay the 12.4% only on what is left instead of paying twice."],
      ["Is the 20% QBI deduction exact?", "It is a planning estimate. Real Section 199A limits depend on taxable income, qualified business income, W-2 wages and property, and some service businesses phase out at higher incomes. Use the checkbox to model both scenarios and confirm with a tax professional."],
      ["Does this tool send my income anywhere?", "No. Every calculation runs in your browser, nothing is uploaded and no account is needed. The only thing saved is your last selected state, stored locally on your device."]
    ]
  },
  'us-rent-vs-buy-calculator': {
    tagline: "Compare renting vs buying a US home with real state tax and insurance defaults.",
    intro: [
      "US Rent vs Buy Calculator answers the most expensive question in personal finance: should you rent or buy? It models both paths side by side for up to 30 years, then shows which one leaves you with more net wealth, exactly when buying breaks even, and how the answer changes if you move sooner than planned.",
      "The 2026 upgrade adds location-aware defaults for all 50 states and Washington DC. Pick a state and it fills in the average effective property tax rate, typical homeowners insurance cost and local rent growth, so the numbers reflect where you actually live instead of national averages. A sensitivity grid, alternative investment benchmarks and a downloadable year-by-year amortization schedule let you stress-test the decision the way a financial planner would — all calculated locally in your browser."
    ],
    features: [
      ["State-based defaults", "Select any US state and the tool pre-fills average property tax, home insurance and rent growth. Texas and New Jersey show very different maths from California or Hawaii."],
      ["Buy vs rent net wealth", "Both scenarios run for 1 to 30 years, including mortgage principal and interest, taxes, insurance, HOA, maintenance, 6% selling costs and the investment growth of every dollar a renter saves."],
      ["Selling timeline sensitivity", "A dedicated table shows the outcome if you sell in year 3, 5, 7, 15, 20 or 30, because moving early is where most buy-versus-rent projections fail."],
      ["Appreciation vs return grid", "A colour-coded matrix swings home appreciation and investment returns by 1%, 2% or 3% at once, revealing how fragile or robust the answer is."],
      ["Real investment benchmarks", "Choose S&P 500, total US market, 60/40 balanced, REITs, investment-grade bonds or high-yield savings instead of one generic stock market rate, then adjust it freely."],
      ["Amortization and cash-flow CSV", "Every year lists home value, loan balance, equity, net worth if sold, the renter portfolio and the monthly gap. Download the schedule as CSV or print it for a lender or spouse."]
    ],
    steps: [
      "Pick your state so property tax, insurance and rent growth start from realistic local averages.",
      "Enter the home price, down payment, mortgage rate and loan term you would actually qualify for.",
      "Add monthly rent, HOA and maintenance, then choose the investment benchmark a renter's savings would be invested in.",
      "Set the planning horizon and the year you would sell, then read the verdict, break-even year and selling-timeline table.",
      "Stress-test the result in the sensitivity grid, and download the year-by-year schedule as CSV or print it."
    ],
    faqs: [
      ["How does the tool calculate buy net wealth?", "It keeps the home value, the remaining mortgage balance and a 6% selling cost up to date every year, then subtracts the loan from the sale proceeds. That is the cash you would walk away with if you sold in that year."],
      ["What does the renter invest in this model?", "A renter invests the down payment and closing costs they did not spend, plus the monthly difference whenever buying costs more than rent. Every contribution compounds at the investment return you choose."],
      ["Where do the state tax and insurance defaults come from?", "They are approximate 2025 statewide averages for effective property tax rate, annual homeowners insurance and rent growth. They are starting points only — replace them with your actual county tax bill and insurance quote for a precise answer."],
      ["Why does buying win in one state and renting in another?", "Property tax, insurance and local appreciation drive most of the difference. High-tax, high-insurance states like Texas, New Jersey and Florida can wipe out the equity advantage of owning even over 30 years."],
      ["Should I include maintenance and HOA in the monthly buy cost?", "Yes. A common mistake is comparing only the mortgage payment to rent. Enter realistic HOA dues plus roughly 1% of home value per year for maintenance, or the buying case will look far better than it is."],
      ["What is a realistic home appreciation rate?", "US home prices have grown about 3-4% a year over the long run, slightly above inflation. Try the sensitivity grid with 2% and 6% to see how much the verdict depends on that single assumption."],
      ["Does the calculator upload my income or loan details?", "No. Every calculation runs inside your browser with JavaScript. Nothing is sent to a server, nothing is stored in an account, and the share link only encodes the numbers in the URL itself."]
    ]
  },
  'us-student-loan-payoff-calculator': {
    tagline: "Free US student loan payoff calculator with extra payments, bi-weekly mode, IDR plans, consolidation, and tax deduction estimate.",
    intro: [
      "The US Student Loan Payoff Calculator shows how fast you can become debt-free and how much interest you can save. Enter your balance, APR, and term to see the standard plan, then add extra monthly payments or switch on bi-weekly payments (26 half-payments = one extra payment per year) to watch the payoff date and total interest drop instantly.",
      "It goes beyond a basic payoff chart: compare a refinance rate, estimate federal Income-Driven Repayment (SAVE, PAYE, IBR) monthly payments and potential forgiveness, combine multiple loans with a weighted-average consolidation rate, and estimate the student loan interest tax deduction (up to $2,500 with AGI phaseout). Everything runs 100% client-side in your browser — no sign-up, no data uploads."
    ],
    features: [
      ["Extra payment & bi-weekly payoff", "See months saved and total interest saved with extra monthly payments or a bi-weekly schedule (one extra payment per year)."],
      ["Refinance comparison", "Enter a new rate to compare total interest against your current loan and quantify refinance savings."],
      ["IDR plan estimator (SAVE/PAYE/IBR)", "Estimate monthly payments and potential forgiveness using AGI, family size, and federal poverty guidelines."],
      ["Multi-loan consolidation", "Combine multiple loans to get a weighted-average rate and the federal-style rate rounded up to 1/8%."],
      ["Tax deduction estimator", "Estimate student loan interest deduction up to $2,500/year with Single/HOH and MFJ AGI phaseout."],
      ["Private & shareable", "Copy a summary or shareable result link; all calculations run locally in your browser."]
    ],
    steps: [
      "Enter your total loan balance, interest rate, remaining term, and any extra monthly payment.",
      "Turn on bi-weekly payments to model one extra payment per year and compare the new payoff time.",
      "Add a refinance rate to see potential interest savings versus your current loan.",
      "Enter AGI and family size to estimate SAVE, PAYE, and IBR monthly payments and possible forgiveness.",
      "Review the tax deduction estimate and add multiple loans to calculate a weighted-average consolidation rate, then copy or share the summary."
    ],
    faqs: [
      ["How does the bi-weekly student loan payment option work?", "Bi-weekly mode treats your payment as 26 half-payments per year, which equals 13 full monthly payments. That one extra payment each year reduces principal faster and lowers total interest."],
      ["Does this calculator support SAVE, PAYE, and IBR plans?", "Yes. It provides planning estimates for SAVE, PAYE, and IBR using your AGI, family size, and federal poverty guidelines. Actual servicer calculations can differ based on loan type, certification, and current regulations."],
      ["How is the student loan consolidation rate calculated?", "The tool computes the weighted average of your loan rates by balance, then shows the federal-style rate rounded up to the nearest 1/8 of a percent. This helps you estimate a Direct Consolidation Loan rate."],
      ["Can I estimate the student loan interest tax deduction?", "Yes. The calculator estimates deductible interest up to $2,500 per year and applies an approximate AGI phaseout (Single/HOH $80k–$95k, MFJ $165k–$195k; MFS generally not eligible). Confirm with a tax professional."],
      ["Is my loan data uploaded or stored?", "No. All calculations run locally in your browser. Tools Maya does not upload your balances, income, or results to a server."],
      ["Is the US Student Loan Payoff Calculator free?", "Yes. It is 100% free to use with no sign-up, no ads, and no paywall."]
    ]
  },
  'tdee-calorie-calculator': {
    tagline: "TDEE & Calorie Macro Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "TDEE & Calorie Macro Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [
      "BMR via Mifflin-St Jeor, Harris-Benedict (revised) or Katch-McArdle formula — pick the equation that fits your data.",
      "Body fat percentage input for Katch-McArdle lean mass calculation (more accurate for athletic builds).",
      "Metric (kg/cm) and Imperial (lbs/ft) unit toggle with automatic conversion.",
      "Customizable macro ratios (protein / carbs / fat % and grams) — type your own or use a preset.",
      "Goal presets for fat loss (-500 kcal), maintenance, and lean muscle gain (+300 kcal), plus a custom offset.",
      "Per-meal calorie and macro split for 1–8 meals/day.",
      "Macro preset quick buttons: Balanced, High Protein, Low Carb, Keto.",
      "Shareable result link and embeddable iframe widget — send your numbers to anyone.",
    ],
    steps: [
      "Open TDEE & Calorie Macro Calculator — nothing to install, no sign-up, everything runs in your browser.",
      "Enter your sex, age, weight, height, and choose metric or imperial units.",
      "Pick your activity level and a BMR formula (Mifflin-St Jeor is the default).",
      "Choose a goal preset or set a custom calorie offset, then set your macro split and meals per day.",
      "Read BMR, maintenance TDEE, daily target, macro grams, and the per-meal split — then copy or share the result link.",
    ],
    faqs: [
      ["What is TDEE?", "TDEE (Total Daily Energy Expenditure) is the total number of calories you burn in a day, including your resting metabolism (BMR) and daily activity."],
      ["Which BMR formula should I use?", "Mifflin-St Jeor is the most widely used and accurate for most people. Katch-McArdle is better if you know your body fat percentage; Harris-Benedict is the older revised standard."],
      ["Is my data uploaded anywhere?", "No. All calculations run locally in your browser. Nothing is sent to a server and no account is required."],
      ["Can I share my result?", "Yes. Use 'Copy Result Link' to generate a shareable URL that recreates your exact inputs, or embed it with the iframe code."],
      ["Do macro percentages have to add to 100%?", "Not strictly — if they don't, grams are still calculated from your daily target, and a warning appears."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'compound-interest-calculator': {
    tagline: "Compound Interest Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Compound Interest Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "Recurring contributions: monthly, annual, or one-time deposits alongside your initial principal.",
      "Tax rate on gains with after-tax and inflation-adjusted (real) values.",
      "Milestone timeline ($100k / $250k / $500k / $1M) plus custom targets you define.",
      "Side-by-side scenario comparison of two different rates or contribution amounts.",
      "Withdrawal / decumulation phase projection to see how long your money lasts in retirement.",
      "Currency selector (USD, EUR, GBP, INR, CAD, AUD) saved in your browser.",
      "Year-by-year schedule with CSV export.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open Compound Interest Calculator — no sign-up, everything calculated in your browser.",
      "Enter your initial principal, regular contribution, interest rate, time horizon, and compounding frequency.",
      "Add an estimated inflation rate and tax on gains to see net, real-world results.",
      "Review the future value, taxes, inflation-adjusted value, milestone years, and year-by-year table.",
      "Export CSV, copy the summary, compare two scenarios side by side, or share the result link.",
    ],
    faqs: [
      ["What is compound interest?", "It's interest earned on both your original principal and the interest already accumulated — so your money grows faster over time."],
      ["Does the calculator account for taxes and inflation?", "Yes. You can enter a tax rate on gains and an inflation rate to see after-tax and inflation-adjusted (real) values."],
      ["Can I compare two scenarios?", "Yes. The side-by-side comparison lets you test two different interest rates or contribution amounts at once."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'us-rmd-calculator': {
    tagline: "US Required Minimum Distribution (RMD) Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US Required Minimum Distribution (RMD) Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "Annual RMD from age and prior-year December 31 balance using the IRS Uniform Lifetime Table.",
      "SECURE 2.0 rule: RMDs begin at age 73 (rising to 75 in 2033), no RMD before age 73.",
      "SECURE birth-year boundary checker — exact RMD starting age based on your birth year.",
      "Joint & Last Survivor table when a spouse is the sole beneficiary 10+ years younger.",
      "Multi-account aggregator — combines balances across traditional IRAs and 401(k)s into one RMD.",
      "Inherited IRA 10-year rule guidance and missed-RMD penalty (25%, or 10% if corrected).",
      "Qualified Charitable Distribution (QCD) offset up to $108,000 (2026).",
      "Roth IRA conversion planner — estimated tax due now and year-1 RMD reduction.",
      "Projected 10-year RMD schedule with deadlines.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open US Required Minimum Distribution (RMD) Calculator — nothing to install, no sign-up.",
      "Enter your age, prior-year IRA balance, spouse details (if applicable), QCD amount, and birth year.",
      "Add any additional traditional IRA or 401(k) accounts with the multi-account aggregator.",
      "Optionally enter a Roth conversion amount and your marginal tax rate to see tax impact and RMD reduction.",
      "Read your annual RMD, distribution period, deadline, after-QCD amount, missed-RMD penalty, and the 10-year projected schedule.",
    ],
    faqs: [
      ["When do RMDs start?", "Under the SECURE 2.0 Act, RMDs begin at age 73 (rising to 75 for people born in 1960 or later). No RMD is required before that age."],
      ["What if I have multiple IRAs or 401(k)s?", "You calculate the RMD on the aggregated total of your traditional IRAs and 401(k)s. The tool's multi-account aggregator combines them for you."],
      ["What is the penalty for missing an RMD?", "Generally 25% of the RMD not taken (10% if corrected within two years)."],
      ["Can a QCD cover my RMD?", "Yes — a Qualified Charitable Distribution up to $108,000 (2026) can count toward your RMD and reduce taxable income."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'us-hsa-fsa-calculator': {
    tagline: "US HSA & FSA Savings Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US HSA & FSA Savings Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "2026 IRS HSA limits: $4,300 self-only, $8,550 family, plus $1,000 catch-up at age 55+.",
      "Couples catch-up split: a spouse who is also 55+ adds another $1,000 catch-up.",
      "Employer match included in total contribution and tax-savings math.",
      "Triple-tax advantage: federal income tax, FICA payroll tax (7.65%), and state tax savings.",
      "Multi-year projected balance with expected annual return.",
      "FSA mode: $3,300 limit with carryover, grace-period, or use-it-or-lose-it policy options.",
      "HDHP deductible and out-of-pocket maximum comparison to verify HSA eligibility.",
      "Qualified Medical Expenses (QME) category estimate checklist for eligible spend.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open US HSA & FSA Savings Calculator — nothing to install, no sign-up.",
      "Choose HSA self-only, HSA family, or FSA; enter your age and whether your spouse is 55+.",
      "Enter your annual contribution, employer match, marginal federal and state tax rates.",
      "Set projection years, expected return, HDHP premium/deductible/OOP max, and expected medical spend.",
      "Pick QME categories to estimate eligible annual spend, then read limits, tax savings, projected balance, and HDHP net cost.",
    ],
    faqs: [
      ["What are the 2026 HSA contribution limits?", "$4,300 for self-only coverage and $8,550 for family coverage, plus a $1,000 catch-up contribution if you are 55 or older."],
      ["What is the triple tax advantage of an HSA?", "Contributions are tax-deductible (federal income tax), avoid FICA payroll tax (7.65%) via payroll deduction, and grow tax-free — plus withdrawals for qualified medical expenses are tax-free."],
      ["Can both spouses make catch-up contributions?", "Yes — if both spouses are 55+ and each has their own HSA, each can add the $1,000 catch-up."],
      ["What happens to unused FSA funds?", "It depends on your employer's policy: up to $660 can carry over, there may be a 2.5-month grace period, or funds may be use-it-or-lose-it."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'auto-loan-calculator': {
    tagline: "Auto Loan Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Auto Loan Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Auto Loan Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'ai-text-summarizer': {
    tagline: 'AI text summarizer and rewriter that runs on your own Gemini API key — no account, no upload to us.',
    intro: [
      'Long articles, meeting notes and research papers take time to read, and generic summariser sites want an account before they show you a single line. This tool talks directly to Google Gemini from your browser using an API key you paste in yourself, so there is no middle server, no sign-up with us, and no text stored on our side.',
      'You choose the output you need: an executive summary for a decision-maker, a bullet TL;DR, a single tight paragraph, or questions and answers pulled out of the source. Rewriting has tone presets from formal to pirate, custom instructions, and export to Markdown, plain text or a print-to-PDF page. A live counter shows input and output length plus an estimated token count before you spend a request.'
    ],
    features: [
      ['Four summary formats', 'Executive summary, TL;DR bullets, paragraph summary, or Q&A extraction from the same source text.'],
      ['Tone and style presets', 'Rewrite in a formal, casual, persuasive, academic or pirate voice with one click.'],
      ['Custom instructions', 'Add your own prompt additions for a specific audience, word limit or structure.'],
      ['Export options', 'Download the result as Markdown or TXT, or print it to PDF from a clean print view.'],
      ['Word and token counter', 'Live input and output word counts with an estimated Gemini token count so you can judge cost before sending.'],
      ['Bring your own key', 'Your API key is stored only in this browser and requests go straight to Google — never through a Tools Maya server.']
    ],
    steps: [
      'Paste your Gemini API key once — it is saved locally in your browser.',
      'Paste the text you want to summarise or rewrite.',
      'Pick a summary format or a tone preset.',
      'Add custom instructions if you need a specific audience or length.',
      'Generate, then copy or export the result as Markdown, text, or a printed PDF.'
    ],
    faqs: [
      ['Is this really free?', 'The tool itself is free. Google Gemini API usage is billed to your own key, and the free tier is enough for casual use.'],
      ['Where is my API key stored?', 'In your browser local storage only. It is sent to Google when you make a request, never to Tools Maya.'],
      ['Is my text uploaded to Tools Maya?', 'No. The request goes from your browser straight to Google. There is no Tools Maya server in the middle.'],
      ['Which Gemini models can I use?', 'Any model your key can access — the tool lets you pick from the current Gemini text models.'],
      ['What if my key is rejected?', 'You will see a specific inline error for a missing key, an invalid key, a rate limit or a network failure, so you know what to fix.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and works in mobile browsers.']
    ]
  },
  'random-number-generator': {
    tagline: "Pick fair random numbers in seconds — with the controls real work actually needs.",
    intro: [
      "Need a fair number for a giveaway, a classroom activity, a raffle ticket, a quick simulation, or a password-friendly PIN? You shouldn't have to install an app or hand your data to a random website just to get one. I built this Random Number Generator so you can set your range, hit generate, and get a clean result right in your browser.",
      "It goes beyond a single dice roll. You can generate up to 10,000 numbers at once, force unique picks, limit results to even or odd integers, sort them, format decimals, and export the whole batch as CSV, TXT, or JSON. Add a seed when you want the same sequence again — handy for demos, tests, or classroom exercises. Everything runs on your device, so nothing you type is uploaded or saved anywhere."
    ],
    features: [
      "Custom range, step, and count (1 to 10,000 numbers) so you can model anything from a 1–6 dice roll to a 1,000,000-row sample.",
      "Unique-only mode prevents repeats, with even-only or odd-only filters for integer draws.",
      "Sort results ascending or descending, control decimal places (0–10), and toggle thousands separators for big numbers.",
      "See results as a comma list, a numbered column, or a grid — pick the view that fits how you'll use the numbers.",
      "Instant stats for every batch: count, sum, average, minimum, maximum, and range.",
      "Copy in one tap or export to CSV, TXT, or JSON. Runs 100% locally with no sign-up and no ads."
    ],
    steps: [
      "Set your minimum and maximum. Add a step if you need jumps like 5, 10, or 0.5.",
      "Choose how many numbers you want (up to 10,000) and set decimal places if you need fractional values.",
      "Pick options that fit your case: unique-only, even/odd integers, sorting, and a display layout (list, column, or grid).",
      "Click Generate Numbers and watch the progress bar reach 100%. For repeatable results, type a seed like \"classroom-1\" before generating.",
      "Copy the result or export it as CSV, TXT, or JSON. The stats panel shows sum, average, min, max, and range so you can sanity-check the batch."
    ],
    faqs: [
      { q: "Is this random number generator really free?", a: "Yes. It's completely free on Tools Maya with no sign-up, no paywall, and no usage limit." },
      { q: "Are the numbers truly random?", a: "For everyday use — giveaways, games, sampling, classroom picks — the browser’s random generator is more than fair. If you enter a seed, the result becomes reproducible on purpose, which is useful for testing and demos but not for security or cryptography." },
      { q: "Can I generate numbers without repeats?", a: "Yes. Turn on \"Unique only\". The tool will pick each number once. If you ask for more unique numbers than the range allows (for example 20 unique numbers between 1 and 10), it will warn you so you can adjust the range." },
      { q: "How do I pick only even or odd numbers?", a: "Choose \"Even integers only\" or \"Odd integers only\" in the Number type menu and keep decimal places at 0. The tool filters the pool before it picks, so every result matches." },
      { q: "What does the seed do?", a: "A seed makes the result repeatable. The same range, count, and seed will produce the same numbers every time. Leave it empty when you want a fresh, unpredictable draw." },
      { q: "Can I export the numbers to Excel or Google Sheets?", a: "Yes. Click Export CSV and open the file in Excel, Google Sheets, or Numbers. You can also export as TXT or JSON depending on what your project needs." },
      { q: "Is my data uploaded anywhere?", a: "No. Every number is generated inside your browser. Your inputs, seeds, and results never leave your device." }
    ]
  },
  'color-picker': {
    tagline: "Color Picker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Picking a color shouldn't cost you an account, an upload, or ten minutes of your time. Whether you're matching a brand hex for a landing page or choosing text that reads well on a background, Color Picker gives you every conversion you need — HEX, RGB, HSL, HSV, CMYK — live as you type.",
      "It runs entirely in your browser. Nothing is uploaded, nothing is stored on a Tools Maya server, and there's no sign-up wall. Your colors stay private to your device."
    ],
    features: [
      ['Live HEX picker with swatch preview', 'Pick any color and see conversions to RGB, HSL, HSV and CMYK update instantly.'],
      ['Color harmony palettes', 'Generate complementary, analogous, triad and tetradic palettes from your chosen color.'],
      ['Shades and tints', 'Ten lighter-to-darker variations of the current color, each tap-to-apply.'],
      ['WCAG contrast checker', 'Check foreground vs background text with AA/AAA pass/fail for normal and large text.'],
      ['Image color eyedropper', 'Upload an image and tap any pixel to grab its exact color — processed locally, never uploaded.'],
      ['CSS gradient generator', 'Build linear or radial gradients with an angle slider and copy-ready CSS code.'],
      ['Copy everything', 'One-tap copy for HEX, RGB, or all formats at once.'],
      ['Saved swatches', 'Save up to 24 recent colors and clear them anytime.'],
    ],
    steps: [
      ['Pick a color', 'Type a HEX code, use the native color picker, or click Random to get a new color.'],
      ['Read all formats', 'HEX, RGB, HSL, HSV and CMYK appear live as you change the input.'],
      ['Build a palette', 'Open harmony or shades & tints, then tap any swatch to apply it.'],
      ['Check contrast', 'Enter foreground and background colors to see WCAG AA / AAA results.'],
      ['Pick from an image', 'Upload a photo and tap a pixel to grab its exact color.'],
      ['Generate a gradient', 'Choose two colors, set type and angle, then copy the CSS.'],
      ['Copy or save', 'Copy HEX/RGB/all, or save the color to your recent swatches.'],
    ],
    faqs: [
      ['Is Color Picker really free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does Color Picker upload my data?', 'No. The tool runs in your browser and does not send your inputs to a Tools Maya server.'],
      ['Does Color Picker work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['How do I open Color Picker?', 'Use the Open tool button on this page, or find it in the Developer & Security section of the Tools Maya directory.'],
      ['Can I pick colors from an image?', 'Yes. Use the image eyedropper section — upload a photo and tap any pixel to grab its color.'],
      ['Does it work offline?', 'Yes. Once the page loads, everything runs locally in your browser without an internet connection.'],
      ['What contrast levels does it check?', 'It reports WCAG AA (4.5:1 normal / 3:1 large) and AAA (7:1 normal / 4.5:1 large) pass or fail.'],
    ],
  },
  'image-resizer': {
    tagline: "Resize photos to exact pixels, social media sizes, or percentages — free, private, right in your browser.",
    intro: [
      "Need a photo to fit an Instagram post, a YouTube thumbnail, or a form that insists on 1080×1080? Drop it here, pick a size, and download the result in seconds. The whole job runs on your device with the browser canvas — your images never leave your phone or laptop.",
      "You can resize one picture or a whole batch, keep the aspect ratio, rotate or flip before export, and even add a clean color or blurred background when a preset needs padding. When you're done, grab one file or download everything as a ZIP."
    ],
    features: [
      ['Social media presets', 'One-click sizes for Instagram Square/Portrait/Story, Facebook Cover/Post, YouTube Thumbnail/Banner, X post, LinkedIn banner, and WhatsApp DP.'],
      ['Exact pixels or percentage', 'Type a custom width and height, or scale by percentage (like 50%) when you just need a smaller file.'],
      ['Fit, fill, or stretch', 'Choose how the image sits inside a preset: fit with padding, fill and crop, or stretch to the exact size.'],
      ['Background fill options', 'Pad with a solid color, a soft blurred image fill, or transparent background (PNG/WEBP) — handy for product photos and profile pictures.'],
      ['Rotate and flip', 'Turn 90° left/right or flip horizontally/vertically before resizing, so you don’t need another editor.'],
      ['Bulk resize + ZIP download', 'Load multiple images, resize them with the same settings, and download them all at once as a ZIP.'],
      ['Live progress indicator', 'A clear 0% → 100% progress bar shows loading, resizing, and ZIP packing so you’re never guessing.'],
      ['100% private', 'Processing happens locally in your browser. No uploads, no account, no watermark.'],
    ],
    steps: [
      ['Add your images', 'Tap “Choose files” or drag and drop one or more PNG, JPG, or WEBP images.'],
      ['Pick a size', 'Select a social preset or enter custom width/height. Use percentage if you only want to scale down.'],
      ['Adjust the look', 'Choose fit mode, background fill, rotation/flip, output format (PNG/JPG/WEBP), and quality.'],
      ['Resize', 'Hit “Resize Images” and watch the live progress bar move from 0% to 100%.'],
      ['Download', 'Download the selected image, or save the whole batch as a ZIP in one tap.'],
    ],
    faqs: [
      ['Is this image resizer free?', 'Yes. It’s free to use with no sign-up, no watermark, and no daily limit.'],
      ['Are my photos uploaded to a server?', 'No. Your images stay on your device. The resizing happens locally in your browser using canvas.'],
      ['Which preset sizes are included?', 'You get popular sizes like Instagram Square (1080×1080), Story (1080×1920), Facebook Cover (820×312), YouTube Thumbnail (1280×720), YouTube Banner (2560×1440), LinkedIn banner, and more.'],
      ['Can I resize many images at once?', 'Yes. Add multiple images, apply the same settings, and download them all as a single ZIP file.'],
      ['How do I avoid stretching my photo?', 'Use “Fit inside (keep ratio, add padding)” or “Fill & crop”. You can also turn on “Keep aspect ratio” for custom sizes.'],
      ['Can I add a background when the size doesn’t match?', 'Yes. Pick a solid color, a blurred image fill, or transparent padding (for PNG/WEBP).'],
      ['Will this reduce image quality?', 'Resizing to a smaller size usually looks sharp. For JPG/WEBP you can control quality; for best detail, keep quality around 90% or export as PNG.'],
    ],
  },
  'screenshot-beautifier': {
    tagline: "Turn plain screenshots into clean, share-ready mockups — free, private, in your browser.",
    intro: [
      "A raw screenshot works, but it rarely looks ready to share. Drop it into Screenshot Beautifier, pick a browser or phone frame, add a soft gradient background, and download a polished mockup in seconds. Everything runs on your device — your screenshot never gets uploaded anywhere.",
      "It’s made for the moments when you need something that looks professional without opening a heavy design app: a product update for X, a landing page shot for LinkedIn, a portfolio image, or a quick tutorial slide. You control padding, corners, shadow, scale, and even a small caption."
    ],
    features: [
      ['Browser, phone, and card frames', 'Choose a dark or light browser window, a phone frame, a plain card, or no frame at all.'],
      ['Beautiful backgrounds', 'Use gradient presets (or your own colors), a solid color, or a transparent background for PNG/WEBP exports.'],
      ['Full control', 'Adjust padding, corner radius, shadow strength, and image scale with a live preview.'],
      ['Optional caption', 'Add a short line of text under the mockup — handy for social posts and feature announcements.'],
      ['Export your way', 'Download as PNG, JPG, or WEBP, or copy the finished image to your clipboard.'],
      ['100% private', 'The mockup is rendered locally on canvas. No account, no watermark, no server upload.'],
    ],
    steps: [
      ['Upload a screenshot', 'Choose a PNG/JPG/WEBP screenshot or drag and drop it. You can also try the built-in sample.'],
      ['Pick a frame and background', 'Select browser/phone/card style, then choose a gradient preset or your own colors.'],
      ['Fine-tune the look', 'Set padding, corner radius, shadow, scale, and an optional caption while watching the live preview.'],
      ['Export', 'Download the mockup as PNG, JPG, or WEBP — or copy it straight to your clipboard.'],
    ],
    faqs: [
      ['Is the Screenshot Beautifier free?', 'Yes. It’s free with no sign-up, no watermark, and no limits.'],
      ['Do my screenshots get uploaded?', 'No. Everything is drawn locally in your browser. Your images never leave your device.'],
      ['What frames are available?', 'You can use a dark browser window, a light browser window, a phone frame, a plain card, or no frame.'],
      ['Can I use a transparent background?', 'Yes. Choose “Transparent” and export as PNG or WEBP to keep the background transparent.'],
      ['Can I add text to the mockup?', 'Yes. There’s an optional caption field that places a short line under your mockup.'],
      ['What export formats are supported?', 'You can download as PNG (best quality), JPG (smaller file), or WEBP, and you can also copy the image to the clipboard.'],
      ['Does it work on mobile?', 'Yes. The layout is mobile-friendly, so you can beautify screenshots right from your phone.'],
    ],
  },
  'image-to-pdf': {
    tagline: "Turn photos and scans into a clean PDF in seconds — free, private, and right in your browser.",
    intro: [
      "Need to send a few photos as one PDF? Drop your JPG, PNG, or WebP images in, put them in the right order, and download a single, neat PDF. No account, no watermark, and no waiting for an upload to finish.",
      "Everything happens on your device. That matters when the files are ID scans, receipts, homework pages, or family photos. You can rotate sideways shots, crop the edges, switch on a scan-style grayscale filter, add page numbers, and even aim for a target file size before you save."
    ],
    features: [
      "Add unlimited images and reorder pages by dragging them into place.",
      "Rotate, flip, center-crop, and apply filters (grayscale, contrast, brighten, sepia) before export.",
      "Choose A4, US Letter, Legal, square, or fit-to-image pages with auto/portrait/landscape orientation.",
      "Place 1, 2, or 4 images per page, set margins and background color, and add optional page numbers.",
      "Control file size with JPEG quality, max resolution, or a target size like “under 1 MB”.",
      "100% local processing — your images never leave your browser."
    ],
    steps: [
      "Drop your images in or tap to choose them (JPG, PNG, WebP, BMP, GIF).",
      "Drag pages into the right order, then rotate/flip/crop or pick a filter if you need it.",
      "Pick a page size, layout, margins, background, and optional page numbers.",
      "Set quality or a target file size, then hit “Download PDF” and watch the progress reach 100%.",
      "Open the PDF to double-check the order — then share it."
    ],
    faqs: [
      ["Is the Image to PDF converter free?", "Yes. It’s free with no sign-up, no watermark, and no daily limit."],
      ["Are my images uploaded to a server?", "No. The PDF is built locally in your browser. Your photos never leave your device."],
      ["Can I reorder pages before making the PDF?", "Yes. Drag and drop image rows to rearrange them, or use the up/down buttons."],
      ["Can I make the PDF smaller for email or WhatsApp?", "Yes. Pick a lower quality, a smaller max resolution, or choose a target size like “Under 1 MB”."],
      ["Can I add page numbers?", "Yes. Turn on page numbers to stamp 1, 2, 3 (or 1 / N) at the top or bottom of each page."],
      ["Does it work on my phone?", "Yes. It’s mobile-friendly, so you can turn phone photos into a PDF right from your browser."],
      ["Can I edit the images before converting?", "You can rotate, flip, center-crop to common ratios, and apply filters like grayscale for a clean scan look."]
    ]
  },
  'resignation-letter-generator': {
    tagline: "Write a clear resignation letter and know your last working day — in minutes.",
    intro: [
      "Quitting a job is stressful enough. The letter shouldn’t be. This Resignation Letter Generator helps you put together a polite, professional resignation letter with the right details: your role, notice period, and last working day.",
      "Pick a tone (professional, formal, friendly, or short), add an optional reason, and choose whether to include gratitude or a handover offer. The built-in last working day calculator handles calendar days or working days (Mon–Fri), so you’re not counting dates on your fingers. Everything stays on your device — nothing is uploaded."
    ],
    features: [
      "Ready-to-use resignation letter templates with professional, formal, friendly, and short tones.",
      "Last working day calculator with calendar or working-day (Mon–Fri) notice and manual override.",
      "Country-aware notice defaults for US, UK, India, UAE, Canada, Australia, and more (fully editable).",
      "Optional reason, gratitude, and handover paragraphs so the letter fits your situation.",
      "Copy, download as .txt, or print/save as PDF with a simple progress indicator.",
      "Private by design — runs 100% in your browser with no sign-up and no ads."
    ],
    steps: [
      "Enter your name, job title, company, and manager/HR name (add contact details if you want them in the letter).",
      "Choose your country/notice preset, set the resignation date and notice period, and confirm the calculated last working day.",
      "Pick a tone and decide whether to include a short reason, a thank-you line, and a handover offer.",
      "Click “Update letter preview” to generate your letter.",
      "Copy it, download it as a .txt file, or use Print / Save as PDF to keep a clean copy."
    ],
    faqs: [
      ["Is this resignation letter generator free?", "Yes. It’s free to use with no sign-up, no ads, and no watermark."],
      ["Is my resignation letter private?", "Yes. Your details stay in your browser. Nothing is uploaded or stored on a server."],
      ["How is the last working day calculated?", "You pick a start date and notice period. The tool can count calendar days or working days (Mon–Fri). You can also set the last day manually."],
      ["Can I choose the tone of the letter?", "Yes. You can choose professional, formal, friendly, or a short & simple version."],
      ["Can I download or print the letter?", "Yes. You can copy it, download a .txt file, or use Print / Save as PDF from your browser."],
      ["Does it include country-specific notice periods?", "It offers common notice defaults for countries like the US, UK, India, UAE, Canada, and Australia. You should always confirm your contract and local rules."],
      ["Is this legal advice?", "No. It’s a general template to help you write clearly. For legal or contract questions, check your employer policy or a local professional."]
    ]
  },
  'discount-calculator': {
    tagline: "Figure out the real sale price — discounts, tax, and all — in a few seconds.",
    intro: [
      "A “30% off” tag sounds simple until tax shows up, or the store offers tiered deals like “10% off $50, 20% off $100”. This Discount Calculator tells you what you’ll actually pay, how much you save, and which deal wins.",
      "Use it for quick percent-off math, flat-amount coupons, reverse price checks (what was the original price?), and side-by-side deal comparisons. Pick your currency, type the numbers, and the answer updates instantly. Nothing is sent anywhere — it all runs in your browser."
    ],
    features: [
      "Percent or flat discounts with quantity support and a clear savings breakdown.",
      "Sales tax/VAT option — apply tax before or after the discount to match real receipts.",
      "Tiered discounts: enter spending thresholds and let the calculator pick the best tier automatically.",
      "Reverse calculator: enter the final price and discount to find the original price.",
      "Compare up to 3 deals side by side to see the lowest final price and biggest savings.",
      "Works with global currencies (USD, EUR, GBP, INR, JPY, AED, and more). 100% client-side, no ads."
    ],
    steps: [
      "Pick your currency and choose a mode: Standard, Tiered discount, Find original price, or Compare deals.",
      "Enter the price and the discount (percent or flat amount). Add tax if you need it.",
      "For tiered offers, add the minimum-spend thresholds and discount for each tier.",
      "Read the result — you’ll see the discount, tax, total savings, and the final price you pay.",
      "Copy the result or tweak the numbers to test another deal."
    ],
    faqs: [
      ["Is this discount calculator free?", "Yes. It’s free, with no sign-up and no ads."],
      ["Can I calculate sales tax with the discount?", "Yes. You can apply tax after the discount (most common) or before the discount, or turn tax off."],
      ["How do tiered discounts work?", "Add tiers like 10% off over $50 and 20% off over $100. The calculator checks your subtotal and applies the best matching tier automatically."],
      ["Can I find the original price from a sale price?", "Yes. Use the “Find original price” tab, enter the final price and the discount, and it calculates the original price for you."],
      ["Can I compare two or three deals?", "Yes. The Compare tab lets you enter up to 3 deals and highlights the one with the lowest final price."],
      ["Does it support my currency?", "It supports major currencies like USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, BRL, MXN, ZAR and more."],
      ["Is my data private?", "Yes. All calculations run in your browser. Nothing is uploaded or saved to a server."]
    ]
  },
  'text-to-speech': {
    tagline: 'Listen to any text in a natural browser voice — with word highlighting, SSML pauses and local audio export.',
    intro: [
      "You have a paragraph you want to hear — a speech to rehearse, an article to proofread, or a note for someone who reads better by listening. Paste it here and press Play. The voice speaks in your browser, word by word, and the current word lights up so you can follow along without losing your place.",
      "There is no upload, no account, and no subscription. Everything runs through your browser’s own speech engine, so your text stays on your device. Long passages are split automatically, favourite voice setups can be saved, and Chrome or Edge can record the result to an audio file right on your machine."
    ],
    features: [
      ['Hear it as you write', 'Type or paste text and listen instantly with any voice installed on your device. Hindi and Indian voices are offered first, followed by every other system voice.'],
      ['Follow every word', 'Turn on word highlighting and watch the current word get marked as the voice says it. Handy for proofreading, practising a speech, or helping early readers follow along.'],
      ['SSML-like control', 'Add <break time="500ms"/> for a pause, wrap words in <emphasis> tags, or use <prosody rate="1.2" pitch="1.1"> to change how a section sounds. No coding needed — just plain tags in your text.'],
      ['Long text is handled for you', 'Big passages are split into parts of about 180 characters at sentence boundaries. A progress bar shows exactly where the reading is, so nothing gets cut off by browser limits.'],
      ['Presets that stay local', 'Save a voice, speed, pitch and volume combination with a name like "Slow Hindi" or "Calm news". Load it again in one click. Presets live in this browser only.'],
      ['Download the audio', 'In Chrome or Edge, record this tab and save the speech as a WAV file. The recording happens on your device — the text and audio are never sent to a server.'],
      ['Private by default', 'No sign-up, no ads, no analytics on what you type. Web Speech API processing happens locally, and clearing the text is all it takes to start fresh.']
    ],
    steps: [
      ['Paste your text', 'Type or paste the words you want to hear into the text box. Keep punctuation — it helps the voice sound natural.'],
      ['Pick a voice', 'Choose from the voices installed on your device. Try a few; voice quality varies between browsers and operating systems.'],
      ['Set the pace', 'Move the speed, pitch and volume sliders until the reading feels right. Saved presets bring back a setup you liked.'],
      ['Press Play', 'The current part and word are shown as it speaks. Pause to think, resume to continue, or Stop to reset.'],
      ['Save or export', 'Download the recording as audio in a supported browser, or copy the text for somewhere else. Nothing is uploaded.']
    ],
    faqs: [
      ['Is this text to speech tool free?', 'Yes. It is completely free, with no sign-up, no ads, and no daily character limit.'],
      ['Does my text get uploaded anywhere?', 'No. Speech is generated by the Web Speech API directly in your browser. Your words never leave the device.'],
      ['Can I highlight words while it reads?', 'Yes. Keep "Highlight each word while speaking" on and the active word is marked in the preview as the voice reads it.'],
      ['What do the SSML-like tags do?', 'They let you shape the reading. <break time="500ms"/> adds a half-second pause, <emphasis> puts stress on a phrase, and <prosody rate="1.2" pitch="1.1"> changes the pace and tone of a section.'],
      ['Why is my long text split into parts?', 'Browsers can struggle with very long utterances. Splitting at sentence boundaries keeps the speech stable and lets the progress bar show how much is left.'],
      ['Can I download the speech as an audio file?', 'In Chrome or Edge, use Download speech as audio and choose "This tab" with "Share tab audio" enabled. The tool records locally and saves a WAV file when it can, or a WebM file otherwise.'],
      ['Does it work on phones?', 'Playback works in modern mobile browsers. Audio recording needs a desktop Chrome or Edge tab, since phones do not offer tab-audio sharing.']
    ]
  },
  'meme-generator': {
    tagline: "Make memes in seconds — free, no watermark, no upload.",
    intro: [
      "Got a funny idea? Drop in an image, type your top and bottom text, and download a meme that’s ready to share. No account, no watermark, and no annoying export limits.",
      "Everything runs in your browser. Your image stays on your device, so you can make quick memes for friends, group chats, or social posts without handing your photos to a server."
    ],
    features: [
      ['Your image or a template', 'Upload your own photo or start with a quick built-in template.'],
      ['Classic meme text controls', 'Add top and bottom text, switch fonts, change size, color, outline, and position.'],
      ['Fast edits', 'Use uppercase mode, swap top/bottom text, and tweak the look with a live preview.'],
      ['Export anywhere', 'Download as PNG, JPG, or WEBP, or copy the meme to your clipboard.'],
      ['Private and watermark-free', 'Made locally in your browser — no upload, no watermark, no sign-up.'],
    ],
    steps: [
      ['Pick an image', 'Upload your own image or choose a quick template.'],
      ['Add your text', 'Write top and bottom text, then adjust font, size, color, and outline.'],
      ['Position it', 'Move the text up or down until it looks right in the live preview.'],
      ['Download', 'Save your meme as PNG/JPG/WEBP or copy it to the clipboard.'],
    ],
    faqs: [
      ['Is this meme generator free?', 'Yes. It’s free to use with no sign-up and no watermark.'],
      ['Do you upload my images?', 'No. Your image stays on your device. The meme is created locally in your browser.'],
      ['Can I use my own photo?', 'Yes. Upload any PNG, JPG, or WEBP image from your device.'],
      ['Can I change the font and text style?', 'Yes. You can change font, size, color, outline, alignment, and text position.'],
      ['What formats can I download?', 'You can export as PNG, JPG, or WEBP, and you can also copy the meme image.'],
      ['Does it work on mobile?', 'Yes. The meme maker works on phones and desktops in a modern browser.'],
    ],
  },
  'spin-the-wheel-random-picker': {
    tagline: 'A fair random wheel for names, prizes, and quick decisions - with weights, confetti, and CSV export.',
    intro: [
      "Picking a winner or settling a small group decision should not take a group chat, a spreadsheet, and three ads. This wheel lets you type names or choices, give any option extra weight when the odds should not be equal, and spin. The result lands with a clear winner, a short history, and a confetti pop so everyone can see the call was made.",
      "It runs entirely in your browser. Your list stays on your device, which matters when you are spinning student names, giveaway entries, or family choices. You can shuffle, sort, paste a whole list at once, remove a winner after each spin, and export the entries as a CSV when you need a record."
    ],
    features: [
      ['Fair random spin', 'Each spin uses the browser cryptographic random source to pick a slice, then animates the wheel to that exact result.'],
      ['Weights for uneven odds', 'Give any entry a weight from 1 to 99. A weight of 3 acts like three tickets, handy for raffle entries or priority picks.'],
      ['Quick presets and bulk paste', 'Load ready-made sets like Yes/No, lunch, or classroom names, or paste a whole list in one go.'],
      ['Remove winner and history', 'Drop the winning name after a spin for no-repeat draws, and keep a local list of recent winners.'],
      ['Export and copy', 'Copy the winner to your clipboard or download all entries as a CSV file for your records.'],
      ['Private by default', 'No account, no upload, no tracking of your list. Everything stays on this device.']
    ],
    steps: [
      'Open the tool and type a name or option, then press Add (or press Enter).',
      'Use weight to give an option more chances, or load a preset to start fast.',
      'Press SPIN and watch the wheel pick a winner.',
      'Copy the result, or turn on "Remove winner after each spin" for no-repeat draws.',
      'Export your entries as CSV if you want to save the list.'
    ],
    faqs: [
      ['Is the spin actually random?', 'Yes. The winner is picked with the browser\'s cryptographic random generator, not a predictable pattern. The animation simply lands on that picked slice.'],
      ['Can I give one name a better chance?', 'Yes. Set its weight higher than 1. For example, weight 3 gives that entry three times the chance of a weight 1 entry.'],
      ['Does my list get uploaded anywhere?', 'No. Entries, weights, and winner history stay in your browser on your device. Nothing is sent to a server.'],
      ['Can I use it for a giveaway or classroom?', 'That is a good fit. Paste the full list, spin, and turn on "Remove winner after each spin" so the same person cannot win twice.'],
      ['What happens after I spin a winner?', 'The winner is shown clearly and saved in the recent winners list. You can copy it, keep spinning, or remove it from the wheel.'],
      ['Does it work on my phone?', 'Yes. The wheel, buttons, and list are sized for small screens, and it works offline after the page loads.'],
      ['Can I save my entries?', 'Yes. Use Export CSV to download the list. Your entries also stay saved in this browser until you clear them.']
    ]
  },
  'screen-recorder': {
    tagline: "Record your screen for free — no watermark, no upload, right in your browser.",
    intro: [
      "Need to show a bug, make a quick tutorial, or share a demo without installing heavy software? This free screen recorder lets you capture your screen, a window, or a browser tab in a couple of clicks. You can also add your microphone and a small camera overlay.",
      "Everything happens locally in your browser using built-in recording APIs. Your video is not uploaded to a server, there’s no watermark, and you can download the recording as a WebM file when you’re done."
    ],
    features: [
      ['Screen, window, or tab', 'Choose exactly what to share using your browser’s built-in screen picker.'],
      ['Mic + camera overlay', 'Turn on your microphone for voice, and add an optional camera bubble for face-cam style recordings.'],
      ['Pause and resume', 'Pause when you need a break and resume without starting over.'],
      ['Live timer and size', 'See recording time and file size as you go, with a clear progress indicator.'],
      ['Private local download', 'Preview the result and download it to your device — no upload, no watermark.'],
      ['Works in modern browsers', 'Best in Chrome/Edge and modern Android browsers that support screen capture.'],
    ],
    steps: [
      ['Pick your options', 'Choose screen or camera mode, quality, and whether to include mic/camera overlay.'],
      ['Start recording', 'Click “Start Recording” and select the screen, window, or tab you want to share.'],
      ['Record', 'Do your demo. Use Pause/Resume if needed, and watch the timer and size.'],
      ['Stop and save', 'Click Stop, preview the video, then download the WebM file to your device.'],
    ],
    faqs: [
      ['Is this screen recorder free?', 'Yes. It’s free to use with no sign-up and no watermark.'],
      ['Are my recordings uploaded?', 'No. The recording is created locally in your browser and saved to your device when you download it.'],
      ['Can I record my voice?', 'Yes. Turn on “Include microphone” before starting. Your browser will ask for mic permission.'],
      ['Can I record system or tab audio?', 'In supported browsers (like Chrome/Edge), enable “Try system/tab audio” and check “Share audio” in the share prompt.'],
      ['What format is the download?', 'Most browsers save recordings as WebM, which plays in modern browsers and video players.'],
      ['Why doesn’t screen recording work on my browser?', 'Screen capture depends on browser support. For best results, use the latest Chrome, Edge, or a modern Android browser.'],
      ['Can I add my camera?', 'Yes. Enable “Add camera overlay” to show a small camera bubble on screen recordings.'],
    ],
  },
  'random-wheel-spinner': {
    tagline: 'Random wheel spinner with presets, custom colours, shareable links and a winner history export.',
    intro: [
      'A spinning wheel settles an argument faster than a vote, whether you are picking a restaurant, assigning chores or choosing a name in a classroom. This spinner draws the wheel on a canvas in your browser, animates the spin, and shows the winner — with no ads covering the wheel and no login.',
      'Start from a preset (yes or no, food, numbers, days of the week, team names) or paste your own list. Recolour the slices with one of five themes, switch the sound between tick and soft click, drop a logo in the centre, then copy a share link that rebuilds the exact same wheel for the next person. Every winner is logged locally and can be exported as CSV or JSON.'
    ],
    features: [
      ['Preset wheels', 'Yes or no, food picker, numbers 1–10, days of the week and team names load in one tap.'],
      ['Visual themes', 'Five slice palettes plus text colour and border style, remembered on your device.'],
      ['Sound options', 'Off, tick or soft click, generated with WebAudio so no audio files are downloaded.'],
      ['Shareable link and embed', 'Copy a link that restores the same wheel, or an iframe snippet for a blog or classroom page.'],
      ['Centre logo', 'Add your own image to the middle of the wheel.'],
      ['Winner history export', 'Download every spin with its timestamp as CSV or JSON.']
    ],
    steps: [
      'Load a preset or type your own slices, one per line.',
      'Pick a colour theme and the sound you want.',
      'Optionally add a logo to the centre of the wheel.',
      'Spin and read the winner.',
      'Copy the share link or download the history when you are done.'
    ],
    faqs: [
      ['Is the wheel truly random?', 'The winner is chosen with the browser cryptographic random generator rather than a plain Math.random call, then the wheel animates to that slice.'],
      ['Can I keep the same options for next time?', 'Yes. Make the wheel, copy the share link, and the link restores every slice and option.'],
      ['Does the sound work on phones?', 'Yes, once you have interacted with the page, which happens on the first spin.'],
      ['Can I use it in a classroom on a projector?', 'Yes. The wheel scales to the screen, and the embed snippet lets you place it on a class page.'],
      ['Is my slice list uploaded?', 'No. Everything stays in your browser tab; the only thing that leaves is a link you copy yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, the wheel keeps working as an installed web app.']
    ]
  },
  'typing-speed-test': {
    tagline: 'Typing speed test with WPM graphs, error analysis, custom text and a local score history.',
    intro: [
      'Typing speed only improves when you can measure it and see where you slow down. This test shows live words per minute and accuracy while you type a passage, then breaks the result down: a second-by-second WPM and accuracy chart, the characters you mistype most, and the two-letter combinations that trip you up.',
      'Practice with built-in words, punctuation-heavy quotes or a code snippet, or paste your own text. Three display themes, optional key sounds and a local history that tracks your personal best and average make it a tool you can come back to weekly. Results are stored on your device, not on a leaderboard server.'
    ],
    features: [
      ['Live WPM and accuracy', 'Speed and accuracy update as you type, with a clear pass or finish state.'],
      ['Performance graphs', 'Inline SVG charts of WPM and accuracy per second for the whole test.'],
      ['Error analysis', 'Your most mistyped characters and two-character combinations, ranked.'],
      ['Custom practice text', 'Paste any passage you want to practise and use it for the next test.'],
      ['Multiple text modes', 'Words, punctuation-heavy quotes, and code snippets.'],
      ['Themes and sound', 'Light, dark and solarized typing panels with optional key sounds.'],
      ['Local history and personal best', 'Every finished test is saved on your device with average WPM and a clear-history option.']
    ],
    steps: [
      'Pick a text mode, or paste your own practice passage.',
      'Press start and type the text as accurately as you can.',
      'Watch live WPM and accuracy as you go.',
      'Finish the passage to see your charts and error breakdown.',
      'Repeat with the same text to beat your personal best from the history table.'
    ],
    faqs: [
      ['How is WPM calculated?', 'Standard word-based WPM: correct characters divided by five, normalised to the elapsed minute. Gross and net speed differ because errors are counted.'],
      ['Is my typing data uploaded?', 'No. Keystrokes, results and history stay in your browser tab and local storage.'],
      ['Does it work with a phone keyboard?', 'Yes, though autocorrect can inflate accuracy — turn it off for an honest score.'],
      ['Can I practise my own text?', 'Yes. Paste a passage and it becomes the test text.'],
      ['What does the error analysis show?', 'The characters and two-character pairs you mistyped most often in that run, so you can target them.'],
      ['Does it save my scores?', 'Yes, up to 25 recent tests on your device, with personal best and average shown.']
    ]
  },
  'gpa-grade-calculator': {
    tagline: "GPA & Final Grade Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GPA & Final Grade Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open GPA & Final Grade Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'hash-checksum-generator': {
    tagline: 'Hash and checksum generator — MD5, SHA hashes, HMAC, batch file hashing and integrity checks.',
    intro: [
      'A hash is how you prove a download, a backup or an API payload has not changed. This generator computes MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests of any text or file in your browser, with an instant live update as you type and a copy button that avoids transcription mistakes.',
      'For real verification work it also does HMAC with a secret key, hashes many files at once into a table you can export as CSV, switches the digest between hex and Base64, and compares a file against an expected checksum so you get a clear match or mismatch instead of eyeballing long strings.'
    ],
    features: [
      ['Text and file hashing', 'Paste text or drop a file and get the digest instantly.'],
      ['Five algorithms', 'MD5, SHA-1, SHA-256, SHA-384 and SHA-512, with an honest message for algorithms your browser does not support.'],
      ['HMAC with a secret key', 'Keyed hashing for API signatures, using the Web Crypto HMAC implementation.'],
      ['Batch file hashing', 'Hash multiple files at once and export the file, size and digest table as CSV.'],
      ['Hex or Base64 output', 'Switch the digest encoding without recalculating by hand.'],
      ['Checksum verification', 'Paste the expected hash and see a clear match or mismatch result.']
    ],
    steps: [
      'Pick an algorithm and the output encoding.',
      'Paste your text or choose a file.',
      'Read the digest, or copy it with the copy button.',
      'For HMAC, enter the secret key before hashing.',
      'To verify a download, paste the published checksum and confirm it matches.'
    ],
    faqs: [
      ['Which hash should I use?', 'SHA-256 is the safe default for integrity checks and signatures. MD5 and SHA-1 are included only for compatibility with legacy checksums — both are broken for security purposes.'],
      ['Is my file uploaded?', 'No. Files are read in the browser and hashed locally; nothing is transmitted.'],
      ['What is HMAC used for?', 'HMAC signs a message with a shared secret, which is how many webhooks and APIs prove a request really came from them.'],
      ['Why do I get a not supported message for SHA-3?', 'SHA-3 and BLAKE2 are not exposed by every browser Web Crypto build. The tool reports that honestly rather than showing a fake digest.'],
      ['Can I hash many files at once?', 'Yes. Select multiple files, get a table of results, and export it as CSV for your release notes.'],
      ['Does Base64 output change the hash?', 'No. It is the same bytes in a different encoding, so the value is identical once decoded.']
    ]
  },
  'paycheck-calculator': {
    tagline: "Paycheck & Take-Home Pay Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Paycheck & Take-Home Pay Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Paycheck & Take-Home Pay Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'concrete-calculator': {
    tagline: "Concrete Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Concrete Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Concrete Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'gta-6-release-countdown': {
    tagline: "GTA 6 Release Countdown — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Release Countdown is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Release Countdown; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-map-size-comparison': {
    tagline: "GTA 6 Map Size Comparison — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Map Size Comparison is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Map Size Comparison; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-pc-requirements-checker': {
    tagline: "GTA 6 PC Requirements Checker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 PC Requirements Checker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 PC Requirements Checker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-preorder-price-calculator': {
    tagline: "GTA 6 Pre-Order Price Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Pre-Order Price Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Pre-Order Price Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-download-size-calculator': {
    tagline: "GTA 6 Download Size Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Download Size Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Download Size Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-payout-splitter': {
    tagline: "GTA 6 Heist Payout Splitter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Payout Splitter is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Payout Splitter; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-money-grind-calculator': {
    tagline: "GTA 6 Money Grind Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Money Grind Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Money Grind Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-wanted-level-calculator': {
    tagline: "GTA 6 Wanted Level Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Wanted Level Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Wanted Level Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-name-generator': {
    tagline: "GTA 6 Character Name Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Character Name Generator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Character Name Generator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-license-plate-maker': {
    tagline: "GTA 6 License Plate Maker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 License Plate Maker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 License Plate Maker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-rp-level-calculator': {
    tagline: "GTA 6 RP Level Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 RP Level Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 RP Level Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-stat-build-planner': {
    tagline: "GTA 6 Character Stat Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Character Stat Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Character Stat Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-release-timezone-converter': {
    tagline: "GTA 6 Release Time Zone Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Release Time Zone Converter is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Release Time Zone Converter; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-vehicle-upgrade-cost-calculator': {
    tagline: "GTA 6 Vehicle Upgrade Cost Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Vehicle Upgrade Cost Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Vehicle Upgrade Cost Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-fps-performance-estimator': {
    tagline: "GTA 6 FPS Performance Estimator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 FPS Performance Estimator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 FPS Performance Estimator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-business-profit-calculator': {
    tagline: "GTA 6 Business Profit Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Business Profit Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Business Profit Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-gta5-comparison-tool': {
    tagline: "GTA 6 vs GTA 5 Comparison Tool — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 vs GTA 5 Comparison Tool is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 vs GTA 5 Comparison Tool; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-trivia-quiz': {
    tagline: "GTA 6 Trivia Quiz — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Trivia Quiz is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Trivia Quiz; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-mission-payout-planner': {
    tagline: "GTA 6 Mission Payout Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Mission Payout Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Mission Payout Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-radio-station-picker': {
    tagline: "GTA 6 Radio Station Picker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Radio Station Picker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Radio Station Picker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-mission-replay-planner': {
    tagline: "GTA 6 Mission Replay Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Mission Replay Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Mission Replay Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-property-investment-calculator': {
    tagline: "GTA 6 Property Investment Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Property Investment Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Property Investment Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-weapon-loadout-builder': {
    tagline: "GTA 6 Weapon Loadout Builder — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Weapon Loadout Builder is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Weapon Loadout Builder; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-vehicle-handling-tuner': {
    tagline: "GTA 6 Vehicle Handling Tuner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Vehicle Handling Tuner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Vehicle Handling Tuner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-safe-cracking-timer': {
    tagline: "GTA 6 Safe Cracking Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Safe Cracking Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Safe Cracking Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-police-evade-planner': {
    tagline: "GTA 6 Police Evade Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Police Evade Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Police Evade Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-lab-production-timer': {
    tagline: "GTA 6 Lab Production Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Lab Production Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Lab Production Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-nightclub-tracker': {
    tagline: "GTA 6 Nightclub Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Nightclub Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Nightclub Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-contact-favor-tracker': {
    tagline: "GTA 6 Contact Favor Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Contact Favor Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Contact Favor Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-inventory-organizer': {
    tagline: "GTA 6 Inventory Organizer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Inventory Organizer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Inventory Organizer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-approach-planner': {
    tagline: "GTA 6 Heist Approach Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Approach Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Approach Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-territory-control-planner': {
    tagline: "GTA 6 Territory Control Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Territory Control Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Territory Control Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-drug-deal-tracker': {
    tagline: "GTA 6 Drug Deal Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Drug Deal Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Drug Deal Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-car-export-calculator': {
    tagline: "GTA 6 Car Export Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Car Export Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Car Export Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-weapon-dps-vs-armor': {
    tagline: "GTA 6 Weapon DPS vs Armor — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Weapon DPS vs Armor is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Weapon DPS vs Armor; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-fuel-range-planner': {
    tagline: "GTA 6 Fuel Range Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Fuel Range Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Fuel Range Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-role-assigner': {
    tagline: "GTA 6 Heist Role Assigner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Role Assigner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Role Assigner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-safe-code-cracker': {
    tagline: "GTA 6 Safe Code Cracker Helper — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Safe Code Cracker Helper is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Safe Code Cracker Helper; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-wanted-decay-timer': {
    tagline: "GTA 6 Wanted Decay Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Wanted Decay Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Wanted Decay Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-stash-locator-map': {
    tagline: "GTA 6 Stash Locator Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Stash Locator Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Stash Locator Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'archery-calculator': {
    tagline: "Archery Score Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Archery Score Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Archery Score Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'fraction-unit-converter': {
    tagline: "Fraction & Unit Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Fraction & Unit Converter removes the mental arithmetic from mixed-unit work. Enter a fraction, decimal, or measurement and every equivalent appears together — reduced fraction, decimal, inches, millimetres, and nearest standard size.",
      "Conversions use the international inch of exactly 25.4 millimetres. Everything is calculated in your browser, so your values stay private and no upload is required."
    ],
    features: [

    ],
    steps: [
      "Type a fraction, decimal, or measurement into Fraction & Unit Converter.",
      "Choose the units you are converting between.",
      "Read every equivalent shown together.",
      "Use the reference chart to confirm the nearest standard size.",
      "Copy the value straight into your notes or shopping list."
    ],
    faqs: [

    ]
  },
  'hindu-calendar': {
    tagline: "Hindu Calendar & Panchang — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Hindu Calendar & Panchang is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Hindu Calendar & Panchang; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'world-time-converter': {
    tagline: "World Time Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "World Time Converter removes the mental arithmetic from mixed-unit work. Enter a fraction, decimal, or measurement and every equivalent appears together — reduced fraction, decimal, inches, millimetres, and nearest standard size.",
      "Conversions use the international inch of exactly 25.4 millimetres. Everything is calculated in your browser, so your values stay private and no upload is required."
    ],
    features: [

    ],
    steps: [
      "Type a fraction, decimal, or measurement into World Time Converter.",
      "Choose the units you are converting between.",
      "Read every equivalent shown together.",
      "Use the reference chart to confirm the nearest standard size.",
      "Copy the value straight into your notes or shopping list."
    ],
    faqs: [

    ]
  },
  'credit-card-utilization-calculator': {
    tagline: "Credit Card Utilization Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Credit Card Utilization Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Credit Card Utilization Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'css-box-shadow-generator': {
    tagline: 'Build box-shadow CSS with a live preview.',
    intro: [
      'Adding depth to a flat design is one of the quickest ways to make a UI feel modern, but writing box-shadow values by hand is tedious guesswork. This generator lets you tune horizontal and vertical offsets, blur and spread, pick any color, and toggle inset — while a live preview box shows exactly how the shadow will look on your page.',
      'Every value stays in your browser. There is no server round-trip, no account, and nothing is stored. When the shadow looks right, copy the generated box-shadow rule with one click and paste it straight into your stylesheet.'
    ],
    features: [
      ['Live preview', 'A preview box updates as you drag each control, so you see the shadow before you copy it.'],
      ['Full control', 'Adjust horizontal and vertical offsets, blur radius, spread, color, and inset shadow with pixel precision.'],
      ['One-click copy', 'Copy the finished box-shadow rule to your clipboard and paste it into your CSS.'],
      ['Color picker', 'Choose any shadow color with the built-in color input.'],
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.']
    ],
    steps: [
      'Set the horizontal and vertical offsets to position the shadow.',
      'Increase blur to soften the edges and spread to grow or shrink the shadow.',
      'Pick a color and toggle inset if you want an inner shadow instead.',
      'Watch the live preview box until the shadow looks right.',
      'Copy the generated box-shadow rule and paste it into your stylesheet.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'],
      ['Can I copy the CSS directly?', 'Yes. Click Copy CSS to place the full box-shadow rule on your clipboard.'],
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },
  'color-palette-generator': {
    tagline: 'Generate harmonious color palettes from a base color.',
    intro: [
      'Choosing colors that work together is one of the hardest parts of design. This palette generator takes a single base color and builds harmonious schemes — monochromatic, analogous, complementary, triadic, and tetradic — using proven color theory. Each swatch shows its hex code and can be copied to the clipboard with one click.',
      'Everything runs in your browser. There is no server round-trip, no account, and nothing is stored. You can also simulate color blindness, check WCAG contrast between adjacent colors, and export the palette as CSS variables, SCSS map, JSON, or a PNG image. Share your result with a link that encodes the base color and palette type.'
    ],
    features: [
      ['Five harmony types', 'Generate monochromatic, analogous, complementary, triadic, or tetradic palettes from any base color.'],
      ['Live swatch grid', 'See all five colors at once, copy any hex code with one click, and adjust the base color in real time.'],
      ['Color blindness simulation', 'Preview how your palette looks to users with protanopia, deuteranopia, or tritanopia.'],
      ['WCAG contrast check', 'See the contrast ratio and accessibility level (AAA / AA / Large AA / Fail) between adjacent swatches.'],
      ['Multiple exports', 'Download the palette as CSS variables, SCSS color map, JSON, or a PNG image.'],
      ['Shareable link', 'Copy a result link that encodes your base color and palette type so others can open the exact same palette.'],
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.']
    ],
    steps: [
      'Pick a base color with the color picker (or use the one from a shared link).',
      'Choose a palette type: monochromatic, analogous, complementary, triadic, or tetradic.',
      'Review the five generated swatches and copy any hex code you like.',
      'Optionally enable color blindness simulation and check WCAG contrast.',
      'Export as CSS, SCSS, JSON, or PNG, or copy the shareable link.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'],
      ['Can I export to CSS?', 'Yes. Click Export CSS to get CSS custom properties (variables) for your palette.'],
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['What is color blindness simulation?', 'It shows how your palette appears to users with red-green or blue-yellow color vision deficiencies.']
    ]
  },
  'css-gradient-generator': {
    tagline: 'Generate linear and radial CSS gradients with live preview.',
    intro: [
      'CSS gradients add depth, mood, and polish to any web design. This gradient generator lets you create linear and radial gradients with live preview, adjustable color stops, custom offsets, and angle control — all in one place. Each stop has its own color picker and percentage offset so you can fine-tune the exact look you want.',
      'Everything runs in your browser. No account, no server round-trip, nothing is stored. Export the finished gradient as a ready-to-use CSS background rule or background-image declaration with one click, and copy a shareable result link that encodes every stop and setting so anyone can open the exact same gradient.'
    ],
    features: [
      ['Linear and radial gradients', 'Switch between linear gradients (with a custom angle) and radial gradients with a single click.'] ,
      ['Adjustable color stops', 'Add, remove, and reorder color stops, each with its own color and percentage offset for precise control.'] ,
      ['Angle control', 'Set the direction of linear gradients from 0 to 360 degrees and watch the preview update instantly.'] ,
      ['Live preview', 'See your gradient fill a live preview box as you adjust stops, angles, and offsets in real time.'] ,
      ['One-click CSS export', 'Copy the full CSS rule — background or background-image — ready to paste into your stylesheet.'] ,
      ['Shareable link', 'Copy a result URL that encodes all stops, angles, and settings so others can open the exact same gradient.'] ,
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.'] ,
    ],
    steps: [
      'Choose a gradient type: linear or radial.',
      'Adjust the angle (for linear gradients) and review the live preview.',
      'Add, remove, or reorder color stops and set each stop’s color and percentage offset.',
      'Copy the CSS rule with one click — export as background or background-image.',
      'Copy the shareable result link to save or send the exact gradient to someone else.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'] ,
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'] ,
      ['Can I export CSS?', 'Yes. Click Export CSS to get a ready-to-use CSS background rule for your gradient.'] ,
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'] ,
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'] ,
      ['What gradient types are supported?', 'Linear and radial gradients, with full angle and color-stop control for both.'] ,
    ]
  },
  'tdee-calorie-calculator': {
    tagline: 'BMR, TDEE, daily macros and a per-meal split for any goal.',
    intro: [
      'How many calories you burn in a day decides everything from weight loss to muscle gain, yet most calculators hide the formula behind an app install or an account wall. The TDEE & Calorie Macro Calculator runs entirely in your browser: enter your sex, age, weight, height and activity level, pick a BMR formula, and get your resting metabolic rate, maintenance calories and a daily target in seconds.',
      'It goes a step further than a single number. Choose Mifflin-St Jeor, Harris-Benedict (revised) or Katch-McArdle (with a body fat % input), set a fat-loss, maintenance or muscle-gain goal, adjust the protein-carb-fat split to your own diet, and see a per-meal breakdown across as many meals as you eat. Nothing is uploaded, nothing is stored, and every number recomputes locally the moment you change an input.'
    ],
    features: [
      ['Three BMR formulas', 'Mifflin-St Jeor (default), Harris-Benedict revised, and Katch-McArdle with an optional body fat % input for lean-body-mass based estimates.'],
      ['Metric and imperial units', 'Switch between kg/cm and lbs/ft; the tool converts heights and weights automatically while keeping the same result.'],
      ['Custom macros and goals', 'Fat loss (-500 kcal), maintenance, lean muscle gain (+300 kcal), or a custom daily offset, plus fully editable protein, carbohydrate and fat percentages with gram amounts.'],
      ['Per-meal split', 'Divide your daily target across 1–8 meals so you can plan breakfast, lunch, dinner and snacks with exact calories and macros per meal.'],
      ['Formula transparency', 'Each result shows which formula produced it, so you can double-check the maths behind your number.'],
      ['100% local and private', 'All calculations run in your browser tab. No account, no uploads, no tracking, no server side.'],
    ],
    steps: [
      'Choose your units (metric or imperial) and enter sex, age, weight and height.',
      'Pick your activity level and a BMR formula; add body fat % if you chose Katch-McArdle.',
      'Select a goal preset or enter a custom daily calorie offset, then set your macro percentages.',
      'Read your BMR, maintenance TDEE, daily target and macro grams, then review the per-meal breakdown.',
      'Change any input to see a new result instantly — everything recomputes locally.'
    ],
    faqs: [
      ['What is TDEE?', 'Total Daily Energy Expenditure: the calories your body burns in a day, including resting metabolism and activity.'],
      ['Which BMR formula should I use?', 'Mifflin-St Jeor is the standard default. Use Katch-McArdle if you know your body fat percentage, since it estimates from lean body mass instead of total weight.'],
      ['Are the results stored anywhere?', 'No. Everything is calculated in your browser and disappears when you close the tab — nothing is uploaded to Tools Maya.'],
      ['Does it work offline?', 'Yes. Once loaded, the calculator keeps working without an internet connection.'],
      ['Can I use it on my phone?', 'Yes. The layout is responsive and works on mobile browsers and as an installed web app.']
    ]
  },

  'compound-interest-calculator': {
    tagline: 'Compound growth with contributions, tax, withdrawals, milestones and scenario comparison.',
    intro: [
      'Compound interest turns small regular deposits into large balances over time, but most calculators ignore the friction that actually matters: taxes on gains, inflation, and what happens when you start withdrawing. The Compound Interest Calculator models all of it inside your browser, with no account and no data leaving your device.',
      'Enter your principal, pick a contribution rhythm (monthly, annual or one-time), set compounding frequency, add an estimated tax rate on gains and inflation rate, and see the year-by-year schedule, after-tax value, milestone timeline ($100k to $1M), a side-by-side scenario comparison, and a withdrawal-phase projection. A currency selector lets you view results in USD, EUR, GBP, INR, CAD or AUD, remembered in your browser.'
    ],
    features: [
      ['Flexible contributions', 'Monthly, annual or one-time contributions, spread across your chosen compounding frequency.'],
      ['Tax-aware results', 'Enter a tax rate on gains to see taxes paid, after-tax value and net growth over the full horizon.'],
      ['Milestone timeline', 'See the exact year your balance crosses $100k, $250k, $500k and $1M (currency-adjusted).'],
      ['Scenario comparison', 'Compare two different interest rates or contribution amounts side by side with a clear difference figure.'],
      ['Withdrawal phase', 'Project how long your balance lasts with monthly withdrawals, or what remains after a fixed number of years.'],
      ['Currency selector', 'Choose USD, EUR, GBP, INR, CAD or AUD; your choice is saved in your browser for next time.'],
      ['Export and copy', 'Copy a one-line summary or export the full year-by-year schedule as CSV, all computed locally.'],
    ],
    steps: [
      'Enter your initial principal, regular contribution amount and contribution frequency.',
      'Set the annual interest rate, compounding frequency, time horizon, inflation rate and tax on gains.',
      'Pick your currency, then read the gross future value, taxes paid, after-tax value and inflation-adjusted value.',
      'Review the milestone timeline, compare Scenario A vs Scenario B, and check the withdrawal-phase projection.',
      'Export the year-by-year table as CSV or copy the summary link to save your case.'
    ],
    faqs: [
      ['Is this really free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['How is tax on gains handled?', 'Each compounding period applies the tax rate to the interest earned that period, so the after-tax balance compounds realistically.'],
      ['What does the withdrawal phase show?', 'It projects your balance after monthly withdrawals for a chosen number of years, including how long the money lasts before running out.'],
      ['Can I change the currency?', 'Yes — USD, EUR, GBP, INR, CAD and AUD are supported, and your choice is remembered in your browser.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },



  'sip-calculator': {
    tagline: 'SIP maturity with lump sum, step-up top-up, reverse goal mode and inflation adjustment.',
    intro: [
      'Most mutual fund calculators show a single maturity number and skip what actually matters: annual step-ups as your salary grows, inflation eroding purchasing power, and how much you really need to invest each month to hit a target. The SIP Calculator models all of it inside your browser, with no account and no data leaving your device.',
      'Enter your monthly SIP, optional lump sum, expected annual return and investment horizon. Add an annual step-up percentage to model salary hikes, set an inflation rate to see real value, and view the maturity amount, total invested, wealth gained, a year-by-year schedule, a milestone timeline (₹1 lakh to ₹1 crore), and a reverse goal mode that tells you the exact monthly investment needed for any target. A currency selector lets you view results in INR, USD, EUR or GBP, remembered in your browser.'
    ],
    features: [
      ['SIP plus lump sum', 'Monthly SIP and optional one-time lump sum, both compounding at your expected return across the full horizon.'],
      ['Annual step-up top-up', 'Increase the monthly SIP by a fixed percentage every year to model salary hikes and lifestyle changes.'],
      ['Reverse goal mode', 'Enter a target amount and get the precise monthly SIP needed to reach it, working backwards from your goal.'],
      ['Inflation-adjusted value', 'See the maturity amount in today’s purchasing power after your chosen inflation rate.'],
      ['Milestone timeline', 'Discover the year your balance crosses ₹1 lakh, ₹5 lakh, ₹10 lakh, ₹25 lakh, ₹50 lakh and ₹1 crore.'],
      ['Year-by-year schedule', 'Full invested vs value table for every year, exportable as CSV, all computed locally.'],
      ['Currency selector', 'Choose INR, USD, EUR or GBP; your choice is saved in your browser for next time.'],
    ],
    steps: [
      'Enter your monthly SIP amount, optional lump sum, expected annual return and investment horizon.',
      'Add an annual step-up percentage and an inflation rate if you want real-value projections.',
      'Pick your currency, then read the maturity value, total invested, wealth gained and inflation-adjusted figure.',
      'Review the milestone timeline and the year-by-year table, then use reverse goal mode to size your SIP for a target.',
      'Export the schedule as CSV or copy the one-line summary to save your plan.'
    ],
    faqs: [
      ['Is this really free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['How does step-up work?', 'Each year the monthly SIP increases by the step-up percentage you enter, so a 10% step-up on a ₹5,000 SIP makes year two ₹5,500 per month.'],
      ['What does reverse goal mode show?', 'Enter your target corpus and the calculator finds the monthly SIP (plus optional lump sum) needed to reach it within your chosen horizon.'],
      ['Can I change the currency?', 'Yes — INR, USD, EUR and GBP are supported, and your choice is remembered in your browser.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },
  'gst-calculator': {
    tagline: 'India GST calculator with inclusive/exclusive/reverse modes and CGST+SGST or IGST breakdown.',
    intro: [
      'India\u2019s GST slabs (0%, 5%, 12%, 18%, 28%) and the split between CGST, SGST and IGST can be confusing, especially when a price already includes tax or you need to work out the pre-GST base from a total paid. The GST Calculator handles every common scenario inside your browser, with no account and no data leaving your device.',
      'Pick a calculation mode, enter the amount and GST rate, choose intra-state (CGST+SGST) or inter-state (IGST) supply, and get the base amount, total GST and payable total instantly. A slab guide shows common goods and services for each rate, results can be copied or exported as CSV, and everything is computed locally in INR with Indian number formatting.'
    ],
    features: [
      ['Exclusive GST', 'Add CGST+SGST (intra-state) or IGST (inter-state) to a base amount to get the final payable total.'],
      ['Inclusive GST', 'Enter a total that already includes tax and recover the base amount plus the GST split.'],
      ['Reverse GST', 'Recover the pre-GST base amount and tax from a total already paid.'],
      ['Standard slabs + custom rate', 'Choose 0%, 5%, 12%, 18% or 28%, or enter any custom GST percentage.'],
      ['Supply-type toggle', 'Switch between intra-state (CGST+SGST) and inter-state (IGST) with one selection.'],
      ['Slab guide table', 'See which goods and services fall under each GST rate slab.'],
      ['Copy and CSV export', 'Copy a one-line summary or export calculation history as CSV, all handled in the browser.'],
    ],
    steps: [
      'Select a calculation mode: Exclusive GST, Inclusive GST, or Reverse GST.',
      'Enter the amount and choose a GST slab (or a custom rate).',
      'Pick intra-state (CGST+SGST) or inter-state (IGST) supply.',
      'Read the base amount, CGST/SGST or IGST, and total payable.',
      'Copy the summary or export the calculation history as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['What is the difference between CGST, SGST and IGST?', 'CGST and SGST apply to intra-state (same-state) supply and split the tax equally between centre and state; IGST applies to inter-state supply and goes to the centre.'],
      ['Can I use a custom GST rate?', 'Yes — select Custom… and enter any rate from 0% to 100%.'],
      ['Which slab applies to what?', 'The built-in slab guide lists common goods and services for 0%, 5%, 12%, 18% and 28% GST.'],
      ['Does it work offline?', 'Yes. Once the page loads it keeps working without a connection, and CSV export is handled entirely in the browser.']
    ]
  },

  'income-tax-calculator-india': {
    tagline: 'India income tax calculator — old vs new tax regime comparison with slab-wise breakdown, deductions, surcharge and 4% cess.',
    intro: [
      'Indian income tax has two regimes — old and new — with different slabs, deductions and exemptions. Choosing the right one can save thousands of rupees, but most calculators show only one regime or bury the comparison behind ads and sign-ups. The Income Tax Calculator (India) models both regimes side by side inside your browser, with no account and no data leaving your device.',
      'Enter your annual income, age category, financial year and eligible deductions (Section 80C, 80D, standard deduction, HRA exemption). The calculator computes taxable income, income tax, surcharge and 4% health & education cess under both regimes, then shows which regime is better and how much you save. A slab guide shows the old vs new regime rates for common income brackets.'
    ],
    features: [
      ['Old vs New regime comparison', 'Side-by-side tax liability under both regimes with a clear recommendation on which saves more.'],
      ['India tax slabs (FY 2025-26)', 'Current and previous financial year slabs with progressive slab-wise breakdown.'],
      ['Age-based exemption', 'Below 60, senior citizen (60–80) and super senior citizen (80+) basic exemption limits handled automatically.'],
      ['Deductions supported', 'Section 80C, Section 80D, standard deduction (₹50,000) and HRA exemption reduce taxable income under the old regime.'],
      ['Surcharge and cess', 'Surcharge on high incomes and 4% health & education cess computed automatically on top of base tax.'],
      ['Slab guide table', 'Compare old and new regime rates across common income slabs at a glance.'],
      ['Copy and CSV export', 'Copy a one-line summary or export regime comparison history as CSV, all handled in the browser.'],
    ],
    steps: [
      'Select the financial year and your age category.',
      'Enter your annual income and eligible deductions (80C, 80D, HRA exemption).',
      'Read the tax payable under both old and new regimes side by side.',
      'Review which regime is better and how much you save.',
      'Copy the summary or export the comparison as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['Which regime should I choose?', 'The calculator shows both regimes and recommends the one with lower tax based on your income and deductions. Generally, the new regime suits those with few deductions; the old regime benefits those claiming 80C/80D/HRA.'],
      ['What deductions are allowed in the new regime?', 'The new regime allows limited deductions (mainly standard deduction of ₹50,000); most 80C/80D/HRA exemptions are not available. The calculator applies this automatically.'],
      ['Does surcharge apply to me?', 'Surcharge applies on higher income brackets (above ₹50 lakh). The calculator adds it automatically based on your total income.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },  'ppf-calculator-india': {
    tagline: 'PPF maturity calculator with yearly contributions, 7.1% interest, 15-year lock-in, loan / partial withdrawal eligibility and tax benefits.',
    intro: [
      'Public Provident Fund (PPF) is one of India\u2019s most popular small-savings schemes, but working out the maturity value, interest accrual and lock-in rules by hand is tedious. The PPF Calculator models the full 15-year journey inside your browser, with no account and no data leaving your device.',
      'Enter your yearly contribution, interest rate, contribution years and current age. The calculator shows total contributed, interest earned, maturity value, Section 80C tax deduction and EEE tax-free status, plus loan-against-PPF and partial-withdrawal eligibility. A year-by-year schedule breaks down opening balance, contribution, interest and closing balance for every year, exportable as CSV.'
    ],
    features: [
      ['PPF maturity calculation', 'Yearly contributions growing at 7.1% annual compound interest over the 15-year lock-in period.'],
      ['Loan against PPF', 'Eligibility from the 3rd to 6th year, up to 25% of the balance at the end of the 2nd preceding year.'],
      ['Partial withdrawal', 'Eligible from the 7th year, up to 50% of the balance at the end of the 4th preceding year or the preceding year, whichever is lower.'],
      ['Tax benefit (Section 80C)', 'Contributions up to ₹1.5 lakh per year qualify for deduction; PPF enjoys EEE status — investment, interest and maturity are all tax-free.'],
      ['Contribution limits', 'Validates minimum ₹500 and maximum ₹1.5 lakh per year, as per PPF rules.'],
      ['Year-by-year schedule', 'Full table of opening balance, contribution, interest and closing balance for every year.'],
      ['Copy and CSV export', 'Copy a one-line summary or export the complete schedule as CSV, all handled in the browser.'],
    ],
    steps: [
      'Enter your yearly PPF contribution (₹500–₹1.5 lakh).',
      'Set the interest rate (default 7.1%), contribution years and your current age.',
      'Read the total contributed, interest earned, maturity value and tax benefit.',
      'Review loan and partial-withdrawal eligibility and the year-by-year schedule.',
      'Copy the summary or export the schedule as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['What is the PPF interest rate?', 'The default is 7.1% per annum (compounded annually). The government reviews the rate quarterly; you can enter any rate in the calculator.'],
      ['When can I take a loan against PPF?', 'From the 3rd financial year up to the 6th, you can borrow up to 25% of the balance at the end of the 2nd preceding year.'],
      ['When can I make a partial withdrawal?', 'From the 7th financial year, up to 50% of the balance at the end of the 4th preceding year or the preceding year, whichever is lower.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },

  'dti-ratio-calculator': {
    tagline: 'Calculate your front-end and back-end Debt-to-Income (DTI) ratio with Conventional, FHA, and VA lender benchmarks.',
    intro: [
      'Your Debt-to-Income (DTI) ratio is one of the primary numbers mortgage lenders, landlords, and auto-loan underwriters check before approving an application. It compares your recurring monthly debt obligations against your gross pre-tax monthly income, showing how much of your paycheck is already committed to existing payments.',
      'This free, 100% client-side DTI calculator separates your front-end ratio (housing costs alone) from your back-end ratio (housing plus auto loans, student loans, credit card minimums, and other debts). It also checks your numbers against Conventional (36% ideal, 43% max), VA (41%), and FHA (50%) benchmarks, and supports multiple currencies so anyone can plan a budget privately.'
    ],
    features: [
      'Front-End vs. Back-End DTI: Separately tracks housing-only DTI and total debt DTI so you know where you stand.',
      'Lender Qualification Benchmarks: Instant eligibility checks for Conventional, FHA, and VA loan guidelines.',
      '28% Max Housing Budget: Automatically calculates the recommended maximum monthly rent or mortgage payment for your income.',
      'Multi-Currency Support: Switch between USD, INR, EUR, GBP, CAD, and AUD with localized number formatting.',
      'Monthly or Annual Income Toggle: Enter either your monthly paycheck or annual salary without manual division.',
      '100% Private & Shareable: All calculations run locally in your browser with optional shareable result links.'
    ],
    steps: [
      'Select your preferred currency and choose whether to enter Monthly or Annual Gross Income.',
      'Enter your pre-tax gross income before taxes, health insurance, or retirement deductions.',
      'Add your monthly housing payment (rent or mortgage principal, interest, taxes, and insurance).',
      'Enter your other recurring monthly debt minimums (auto loans, student loans, credit cards, personal loans).',
      'Review your Front-End and Back-End DTI percentages, lender eligibility badges, and remaining cash flow.'
    ],
    faqs: [
      ['What is a good Debt-to-Income (DTI) ratio?', 'Most lenders consider a back-end DTI of 36% or lower to be healthy, with no more than 28% going toward housing (the 28/36 rule).'],
      ['What is the difference between front-end and back-end DTI?', 'Front-end DTI only counts your monthly housing cost (rent or mortgage PITI) divided by gross income. Back-end DTI includes housing plus all other recurring monthly debt payments.'],
      ['What DTI ratio do I need for a mortgage?', 'Conventional loans typically prefer 36% or less (up to 43%–45% with strong credit), VA loans use a 41% guideline, and FHA loans can allow up to 50% with compensating factors.'],
      ['Should I use gross or net income for DTI?', 'Lenders always calculate DTI using your gross (pre-tax) income, not your take-home pay.'],
      ['Are my financial numbers uploaded to a server?', 'No. Everything runs 100% locally in your browser. Nothing is stored or transmitted to any server.']
    ]
  },

  'house-affordability-calculator': {
    tagline: 'Estimate the maximum home price you can afford using your income, debts, down payment, and lender DTI rules.',
    intro: [
      'Before shopping for a home, knowing your realistic price ceiling saves months of wasted tours and prevents mortgage rejection. Lenders determine your borrowing power by balancing your gross income against existing monthly debt obligations, down payment size, interest rates, property taxes, and homeowners insurance.',
      'This free, 100% client-side House Affordability Calculator applies standard 28/36 Conventional, 31/43 FHA, and 36/45 Aggressive lender guidelines to compute your maximum home price and monthly PITI (Principal, Interest, Taxes, and Insurance) budget. Switch currencies anytime and share your scenario without creating an account.'
    ],
    features: [
      'Maximum Home Price & Loan Amount: Instantly computes your target purchase price and required mortgage.',
      'Lender DTI Rule Selector: Toggle between 28/36 Conservative, 31/43 FHA, and 36/45 Aggressive guidelines.',
      'Complete PITI Breakdown: Separates Principal & Interest, Property Tax, Home Insurance, and HOA fees.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD with localized formatting.',
      '100% Private & Shareable: All math runs in your browser with optional shareable result links.'
    ],
    steps: [
      'Choose your currency and preferred lender DTI rule (28/36 is the standard benchmark).',
      'Enter your annual pre-tax household income and total monthly debt payments.',
      'Input your available down payment, expected mortgage interest rate, and loan term.',
      'Adjust the annual property tax rate, monthly home insurance, and HOA fees.',
      'Review your maximum affordable home price, loan amount, and monthly PITI breakdown.'
    ],
    faqs: [
      ['How much house can I afford on my salary?', 'A common rule of thumb is the 28/36 rule: spend no more than 28% of your gross monthly income on housing (PITI) and no more than 36% on total monthly debt.'],
      ['Does this calculator include property taxes and insurance?', 'Yes. It factors in your annual property tax rate, monthly homeowners insurance, and HOA fees so your PITI budget is realistic.'],
      ['What is the 28/36 rule?', 'The 28/36 rule is a conventional lending guideline stating your housing costs should not exceed 28% of gross income, and total debt payments should not exceed 36%.'],
      ['How does a larger down payment affect affordability?', 'A larger down payment lowers your required loan amount and monthly principal-and-interest payment, allowing you to afford a higher-priced home.'],
      ['Is my financial data kept private?', 'Yes. All calculations happen locally in your browser with zero server uploads.']
    ]
  },

  'budget-calculator': {
    tagline: 'Split your after-tax income into 50% Needs, 30% Wants, and 20% Savings & Debt with live overspending alerts.',
    intro: [
      'The 50/30/20 budget rule is one of the simplest, most effective frameworks for managing personal finances without tracking every single receipt. Popularized by Senator Elizabeth Warren, it divides your monthly take-home pay into three clear buckets: 50% for essential Needs, 30% for lifestyle Wants, and 20% for Savings and extra Debt payoff.',
      'This free, 100% client-side 50/30/20 Budget Calculator computes your exact monthly dollar targets and compares them against your actual spending in real time. You can toggle between monthly and annual after-tax income, switch currencies, and spot overspending immediately without creating an account.'
    ],
    features: [
      'Instant 50/30/20 Breakdown: Automatically calculates your Needs, Wants, and Savings targets.',
      'Actual vs. Target Tracking: Visual progress bars highlight where you are under or over budget.',
      'Monthly or Annual Income Mode: Enter your paycheck or annual take-home pay.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: All calculations run locally in your browser.'
    ],
    steps: [
      'Select your currency and choose Monthly or Annual After-Tax Income.',
      'Enter your total take-home pay (after taxes and payroll deductions).',
      'Input your actual monthly spending for Needs (rent, groceries, utilities, minimum debt).',
      'Enter your actual monthly spending for Wants (dining out, entertainment, subscriptions).',
      'Enter your monthly Savings & extra Debt contributions and review your budget balance.'
    ],
    faqs: [
      ['What is the 50/30/20 budget rule?', 'It is a budgeting method that allocates 50% of your after-tax income to Needs, 30% to Wants, and 20% to Savings and debt repayment.'],
      ['Should I use gross or net income?', 'Always use net (after-tax) take-home income for the 50/30/20 rule.'],
      ['What counts as a Need vs. a Want?', 'Needs are essentials you cannot skip (housing, groceries, utilities, healthcare, minimum debt payments). Wants are discretionary upgrades (dining out, travel, streaming, hobbies).'],
      ['What if my Needs exceed 50%?', 'In high-cost-of-living cities, Needs may reach 55%–60%. You can temporarily trim Wants to 20%–25% while keeping Savings as close to 20% as possible.'],
      ['Is my budget data saved on a server?', 'No. Everything runs 100% locally in your browser with zero server uploads.']
    ]
  },

  'inflation-calculator': {
    tagline: 'Calculate how inflation erodes purchasing power and increases future costs over any timeframe.',
    intro: [
      'Inflation quietly reduces what a dollar can buy every year. Even a modest 3% annual inflation rate cuts your money\'s purchasing power by roughly 26% over 10 years, meaning you need significantly more income or investment growth just to maintain the same standard of living.',
      'This free, 100% client-side Inflation & Purchasing Power Calculator shows both sides of inflation: how much a purchase will cost in the future, and what today\'s cash will be worth after inflation. Choose from historical US or Fed target presets, enter any custom rate, and switch currencies anytime.'
    ],
    features: [
      'Future Cost & Purchasing Power: See both future equivalent prices and eroded cash value.',
      'Inflation Rate Presets: Quick-select US Historical (3.2%), Fed Target (2.0%), or High Inflation (5.5%).',
      'Cumulative Impact Metrics: Displays total cumulative inflation % and purchasing power lost.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with zero server uploads.'
    ],
    steps: [
      'Select your currency and optionally pick a preset inflation rate.',
      'Enter your starting amount or the current cost of an item.',
      'Set the annual inflation rate (%) and the number of years.',
      'Review the future equivalent cost, future purchasing power, and cumulative inflation %.'
    ],
    faqs: [
      ['How is future purchasing power calculated?', 'Future purchasing power equals your starting amount divided by (1 + r)^n, where r is the annual inflation rate and n is the number of years.'],
      ['What is the average US inflation rate?', 'Historically, US Consumer Price Index (CPI) inflation has averaged around 3.2% per year, while the Federal Reserve targets 2.0%.'],
      ['Why does inflation matter for retirement?', 'If your retirement savings earn less than the inflation rate, your real purchasing power shrinks every year.'],
      ['Is my data sent to any server?', 'No. All calculations run 100% locally in your browser.']
    ]
  },

  'roi-calculator': {
    tagline: 'Calculate Total ROI %, Net Profit, Annualized ROI (CAGR), and investment multiple in seconds.',
    intro: [
      'Return on Investment (ROI) is the universal yardstick for comparing stocks, real estate, marketing campaigns, and business projects. While total ROI shows your overall percentage gain, it ignores time — a 50% return in 1 year is very different from a 50% return over 10 years.',
      'This free, 100% client-side ROI & Annualized Return Calculator computes both your Total ROI and your Compound Annual Growth Rate (CAGR), along with net profit and investment multiple, across multiple currencies with zero server uploads.'
    ],
    features: [
      'Total ROI & Net Profit: Instantly see your percentage return and dollar gain or loss.',
      'Annualized ROI (CAGR): Normalizes returns across any holding period in years.',
      'Investment Multiple: Shows how many times your initial capital grew (e.g., 1.55x).',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the initial Amount Invested (cost basis).',
      'Enter the Amount Returned (final value).',
      'Set the Holding Period in years and review Total ROI, CAGR, and Net Profit.'
    ],
    faqs: [
      ['What is the formula for ROI?', 'ROI = ((Final Value - Initial Investment) / Initial Investment) x 100.'],
      ['What is Annualized ROI (CAGR)?', 'CAGR is the smoothed annual rate of return over the holding period: ((Final / Initial) ^ (1 / Years) - 1) x 100.'],
      ['Is my investment data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'profit-margin-calculator': {
    tagline: 'Calculate Gross Profit Margin %, Markup %, and Gross Profit from your cost and selling price.',
    intro: [
      'Confusing profit margin with markup is one of the most common pricing mistakes in retail, e-commerce, and freelancing. Margin measures profit as a percentage of your selling price (revenue), while markup measures profit as a percentage of your cost.',
      'This free, 100% client-side Profit Margin & Markup Calculator computes both metrics side-by-side along with your gross profit and cost ratio, across multiple currencies with zero server uploads.'
    ],
    features: [
      'Margin & Markup Side-by-Side: Instantly see both Gross Margin % and Markup %.',
      'Gross Profit & Cost Ratio: Displays exact dollar profit and cost percentage of revenue.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Cost of Goods (COGS).',
      'Enter your Selling Price / Revenue.',
      'Review Gross Profit Margin %, Markup %, and Gross Profit.'
    ],
    faqs: [
      ['What is the difference between margin and markup?', 'Margin = (Revenue - Cost) / Revenue. Markup = (Revenue - Cost) / Cost. A 50% markup equals a 33.33% profit margin.'],
      ['How do I calculate profit margin?', 'Subtract cost from revenue, divide by revenue, and multiply by 100.'],
      ['Is my pricing data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'break-even-calculator': {
    tagline: 'Calculate your Break-Even Units, Break-Even Revenue, and Contribution Margin in seconds.',
    intro: [
      'Knowing your break-even point tells you the exact number of units you must sell before your business covers all fixed and variable costs and starts generating a profit. It is essential for pricing products, evaluating new launches, and setting realistic sales targets.',
      'This free, 100% client-side Break-Even Point Calculator computes your break-even units, break-even revenue, contribution margin per unit, and the exact sales volume needed to hit a target profit — across multiple currencies with zero server uploads.'
    ],
    features: [
      'Break-Even Units & Revenue: Instantly see how many units and dollars you need to cover costs.',
      'Contribution Margin Analysis: Displays both dollar margin per unit and margin ratio %.',
      'Target Profit Planner: Enter a desired profit goal to see required unit sales.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Total Fixed Costs (rent, salaries, software, overhead).',
      'Enter your Variable Cost per Unit and Selling Price per Unit.',
      'Optionally enter a Target Profit to see required sales volume.'
    ],
    faqs: [
      ['What is the break-even point formula?', 'Break-Even Units = Fixed Costs / (Selling Price per Unit - Variable Cost per Unit).'],
      ['What is contribution margin?', 'Contribution margin is the selling price per unit minus the variable cost per unit — the amount each sale contributes toward covering fixed costs.'],
      ['Is my business data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'cd-calculator': {
    tagline: 'Calculate your Certificate of Deposit (CD) maturity balance, total interest earned, and effective APY.',
    intro: [
      'A Certificate of Deposit (CD) locks in a guaranteed interest rate for a fixed term, making it a popular low-risk savings vehicle. Because banks compound CD interest on different schedules — daily, monthly, quarterly, or annually — comparing two offers requires looking at the effective Annual Percentage Yield (APY).',
      'This free, 100% client-side CD Calculator computes your exact ending balance at maturity, total interest earned, and effective APY across any term in months and multiple currencies.'
    ],
    features: [
      'Maturity Balance & Interest: See your exact payout and total interest earned.',
      'Compounding Frequency Selector: Compare Daily, Monthly, Quarterly, and Annual compounding.',
      'Effective APY Calculation: Automatically converts APR and compounding frequency into APY.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your currency and compounding frequency.',
      'Enter your Initial Deposit amount.',
      'Enter the annual Interest Rate (APR %) and CD Term in months.',
      'Review your Ending Balance at Maturity, Total Interest Earned, and Effective APY.'
    ],
    faqs: [
      ['What is the difference between APR and APY on a CD?', 'APR is the stated annual interest rate, while APY includes the effect of compounding over the year.'],
      ['Does daily compounding earn more than monthly?', 'Yes, slightly more because interest is calculated and added to your balance every day.'],
      ['Is my savings data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'dividend-calculator': {
    tagline: 'Calculate your Annual, Quarterly, and Monthly Dividend Income and Dividend Yield % in seconds.',
    intro: [
      'Dividend investing lets you build a steady stream of passive cash flow from stocks and ETFs. Knowing your exact dividend yield and monthly payout helps you plan retirement income, compare income stocks, and track portfolio milestones.',
      'This free, 100% client-side Dividend Yield & Income Calculator computes your annual, quarterly, and monthly dividend payouts alongside your dividend yield percentage and total portfolio value across multiple currencies.'
    ],
    features: [
      'Annual, Quarterly & Monthly Income: Instantly see your passive cash flow breakdown.',
      'Dividend Yield %: Automatically computes yield from annual dividend per share and share price.',
      'Portfolio Value: Tracks total position value based on shares held.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the Current Share Price and Number of Shares Held.',
      'Enter the Annual Dividend per Share.',
      'Review your Annual, Quarterly, and Monthly Dividend Income plus Dividend Yield %.'
    ],
    faqs: [
      ['How is dividend yield calculated?', 'Dividend Yield = (Annual Dividend per Share / Current Share Price) x 100.'],
      ['Is dividend income paid monthly or quarterly?', 'Most US stocks pay quarterly, while some REITs and ETFs pay monthly. This calculator shows both.'],
      ['Is my portfolio data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'simple-interest-calculator': {
    tagline: 'Calculate Simple Interest, Total Maturity Amount, and Monthly Interest in seconds.',
    intro: [
      'Simple interest is calculated only on the original principal amount, making it easy to understand for short-term loans, car financing, promissory notes, and basic savings. Unlike compound interest, simple interest does not charge or earn interest on previously accrued interest.',
      'This free, 100% client-side Simple Interest Calculator computes your total interest, ending maturity amount, and average monthly interest across years or months in multiple currencies.'
    ],
    features: [
      'Instant Simple Interest & Total: Computes I = P x R x T and total maturity balance.',
      'Years or Months Toggle: Enter your time period in either years or months.',
      'Monthly Interest Breakdown: Shows the average monthly interest earned or owed.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your currency and time unit (Years or Months).',
      'Enter your Principal Amount.',
      'Enter the Annual Interest Rate (%) and Time Period.',
      'Review Total Simple Interest, Total Maturity Amount, and Monthly Interest.'
    ],
    faqs: [
      ['What is the formula for simple interest?', 'Simple Interest = Principal x Rate x Time (in years).'],
      ['How is simple interest different from compound interest?', 'Simple interest is calculated only on the principal, whereas compound interest is calculated on principal plus accumulated interest.'],
      ['Is my financial data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'mortgage-payoff-calculator': {
    tagline: 'See how many years and thousands in interest you save by adding extra mortgage principal payments.',
    intro: [
      'Even a small extra monthly payment toward your mortgage principal can shave years off your loan term and save tens of thousands of dollars in interest. Because mortgage interest is front-loaded, every extra dollar paid toward principal reduces all future interest charges.',
      'This free, 100% client-side Mortgage Payoff & Extra Payment Calculator compares your original payoff schedule against an accelerated schedule with extra monthly or annual payments, across multiple currencies.'
    ],
    features: [
      'Interest & Time Saved: Instantly see total interest saved and years/months shaved off.',
      'Extra Monthly & Annual Payments: Combine recurring monthly and yearly lump-sum payments.',
      'Original vs. Accelerated Comparison: View base P&I, original interest, and new payoff timeline.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Remaining Loan Balance, Interest Rate (APR %), and Remaining Term (Years).',
      'Add your planned Extra Monthly Principal Payment and/or Extra Annual Payment.',
      'Review Total Interest Saved, Time Saved, and your New Payoff Time.'
    ],
    faqs: [
      ['How much interest does an extra $200/month save on a mortgage?', 'On a typical $300,000 30-year mortgage at 6.5%, an extra $200/month can save over $75,000 in interest and cut nearly 6 years off the loan.'],
      ['Should extra payments go toward principal?', 'Yes. Always specify to your lender that extra payments should be applied directly to principal.'],
      ['Is my loan data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'rule-of-72-calculator': {
    tagline: 'Calculate how many years it takes to double your money using the Rule of 72 and exact compound math.',
    intro: [
      'The Rule of 72 is a classic mental-math shortcut for estimating how long an investment takes to double: simply divide 72 by your annual rate of return. While it is remarkably accurate for returns between 6% and 10%, exact logarithmic compounding gives the precise answer for any rate.',
      'This free, 100% client-side Rule of 72 & Doubling Time Calculator compares the Rule of 72 estimate against exact compound doubling time, shows your tripling time (3x), and formats your doubled value in multiple currencies.'
    ],
    features: [
      'Rule of 72 vs. Exact Math: Side-by-side comparison of 72/r and ln(2)/ln(1+r).',
      '2x & 3x Milestones: Shows your doubled value and exact tripling time.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your expected Annual Return or Interest Rate (%).',
      'Enter your Starting Investment Amount.',
      'Review Rule of 72 Doubling Time, Exact Doubling Time, and Tripling Time.'
    ],
    faqs: [
      ['What is the Rule of 72?', 'The Rule of 72 states that dividing 72 by your annual interest rate gives the approximate number of years needed to double your money.'],
      ['How accurate is the Rule of 72?', 'It is very accurate for rates between 6% and 10%. For very high or very low rates, exact logarithmic compounding is more precise.'],
      ['Is my financial data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'cap-rate-calculator': {
    tagline: 'Calculate Cap Rate %, Net Operating Income (NOI), and Gross Rent Multiplier (GRM) for rental properties.',
    intro: [
      'Capitalization Rate (Cap Rate) is the go-to metric real estate investors use to compare rental properties on an apples-to-apples basis, independent of financing. By dividing Net Operating Income (NOI) by the property purchase price, Cap Rate reveals the unlevered annual yield of an investment.',
      'This free, 100% client-side Cap Rate & Rental Property Calculator factors in vacancy rate and annual operating expenses to compute Effective Gross Income, NOI, Cap Rate %, and Gross Rent Multiplier (GRM) across multiple currencies.'
    ],
    features: [
      'Cap Rate & NOI: Instantly calculates annual Net Operating Income and Capitalization Rate %.',
      'Vacancy Rate Adjustment: Accounts for realistic vacancy loss before expenses.',
      'Gross Rent Multiplier (GRM): Quick-check ratio of property price to gross annual rent.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the Property Purchase Price and Gross Monthly Rent.',
      'Set your expected Vacancy Rate (%) and Annual Operating Expenses.',
      'Review Cap Rate %, Net Operating Income (NOI), and GRM.'
    ],
    faqs: [
      ['What is a good Cap Rate for a rental property?', 'Many investors target 5% to 8% in stable markets, while higher-risk or value-add properties may target 8% to 10%+.'],
      ['Does Cap Rate include mortgage payments?', 'No. Cap Rate measures unlevered return using Net Operating Income (NOI), which excludes debt service (mortgage principal and interest).'],
      ['Is my property data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'debt-snowball-calculator': {
    tagline: 'Compare Debt Snowball vs. Debt Avalanche payoff timelines and total interest saved.',
    intro: [
      'When paying off multiple credit cards or loans, two proven strategies stand out: the Debt Snowball (paying off the smallest balance first for quick psychological wins) and the Debt Avalanche (paying off the highest APR first to minimize total interest).',
      'This free, 100% client-side Debt Snowball vs. Avalanche Calculator lets you enter all your debts and extra monthly payment to compare both strategies side-by-side in real time across multiple currencies.'
    ],
    features: [
      'Snowball vs. Avalanche Side-by-Side: Compare exact payoff months and total interest paid.',
      'Unlimited Debts: Add or remove credit cards, auto loans, and personal loans.',
      'Extra Monthly Payment: See how adding even $100–$250/month accelerates your debt-free date.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with zero server uploads.'
    ],
    steps: [
      'Select your currency and enter your Extra Monthly Payment.',
      'Enter each debt name, current balance, APR %, and minimum monthly payment.',
      'Compare the Debt Snowball and Debt Avalanche payoff times and total interest.'
    ],
    faqs: [
      ['Which is better: Debt Snowball or Debt Avalanche?', 'Debt Avalanche saves the most money on interest, while Debt Snowball gives faster early wins by eliminating small balances first.'],
      ['Is my debt information private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },
  'debt-payoff-strategy-calculator': {
    tagline: 'Compare snowball vs avalanche to pay off debt faster — free and private.',
    intro: [
      'You have a few debts — a credit card here, a personal loan there — and every month you wonder which one to attack first. Pay the smallest balance for a quick win, or go after the highest interest rate to save the most money? This calculator lets you enter all your debts with their balances, APRs and minimum payments, then shows exactly how snowball and avalanche strategies play out: months to debt-free, total interest paid, and your debt-free date.',
      'Nothing leaves your browser. No sign-up, no ads, no paywall, and no server uploads. It works offline once loaded, and you can copy a shareable link or download a .txt summary to talk through the plan with your partner or a financial counselor.'
    ],
    features: [
      'Add multiple debts: credit cards, personal loans, medical bills, buy-now-pay-later and more',
      'Snowball method: pay off the smallest balance first for fast early wins',
      'Avalanche method: pay off the highest APR first to save the most interest',
      'Optional extra monthly payment to see how even $50–$200 accelerates your debt-free date',
      'Payoff date projection and debt-free date for each strategy',
      'Total interest paid and interest-saved comparison between the two methods',
      'Multiple currencies: USD, INR, EUR, GBP, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR',
      'Copy shareable result link, works offline, download .txt summary',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Pick your currency and, if you can, an extra monthly payment toward debt.',
      'Enter each debt: name, current balance, APR percentage and minimum monthly payment.',
      'Review the side-by-side snowball vs avalanche comparison — months, interest and payoff date.',
      'See which strategy saves more interest and which gets you debt-free sooner.',
      'Copy the link or download the .txt summary to keep a record of your plan.'
    ],
    faqs: [
      ['Is this debt payoff calculator really free?', 'Yes. It is free with no ads, no sign-up, no paywall and no usage limits.'],
      ['Which is better — snowball or avalanche?', 'Avalanche usually saves the most money on interest because it targets the highest APR first. Snowball often feels more motivating because you knock out small balances quickly. The calculator shows both so you can pick what fits your personality.'],
      ['Is my debt information private?', 'Yes. Everything runs 100% locally in your browser. No debt data is uploaded, stored or sent to any server.'],
      ['Can I add more than three debts?', 'Yes. Add as many debts as you need — credit cards, personal loans, medical bills, BNPL and more — and remove or reorder them anytime.'],
      ['Does the extra payment field matter?', 'Yes. Even an extra $50–$100 a month can shave months off your debt-free date and save hundreds or thousands in interest. Try it and see.'],
      ['Can I download or share the results?', 'Yes — copy a shareable link to your clipboard or download the full summary as a plain-text .txt file.'],
      ['Does it work offline?', 'Yes. Once the page loads, the tool works offline in your browser.']
    ]
  },
  'favicon-generator': {
    tagline: 'Create favicon.ico, Apple Touch Icons, Android Chrome PNGs, and site.webmanifest 100% locally in your browser.',
    intro: [
      'A crisp favicon makes your website instantly recognizable in crowded browser tabs, bookmarks, and mobile home screens. Our free Favicon Generator lets you design or convert favicons from text initials, emojis, or any uploaded PNG, JPG, SVG, or WebP image without uploading anything to a remote server.',
      'Unlike ad-heavy converters that force server uploads or limit sizes, everything renders on an HTML5 Canvas right inside your browser. Export a real multi-resolution favicon.ico (16x16 and 32x32), individual PNGs up to 512x512, a ready-to-use site.webmanifest, and copy-paste HTML head tags in seconds.'
    ],
    features: [
      'Three creation modes: Text/Initials, Emoji picker, or Image upload (PNG, JPG, SVG, WebP)',
      'Real binary favicon.ico export containing both 16x16 and 32x32 icons',
      'All standard sizes: 16x16, 32x32, 48x48, 180x180 Apple Touch Icon, 192x192, and 512x512',
      'Customizable corner radius, padding, background color, transparent background, and text color',
      'Live browser tab preview plus one-click site.webmanifest and HTML <head> tag generator',
      '100% client-side processing — your brand logo never leaves your device'
    ],
    steps: [
      'Choose Text / Initials, Emoji, or Upload Image as your favicon source.',
      'Customize background color (or enable transparent background), text color, corner radius, and padding.',
      'Check the live browser tab preview and individual size previews (16x16 through 512x512).',
      'Click Download favicon.ico, download any individual PNG size, and grab site.webmanifest.',
      'Click Copy HTML and paste the <link> tags into your website <head> section.'
    ],
    faqs: [
      ['Is this Favicon Generator completely free?', 'Yes, it is 100% free with no watermarks, no daily limits, and no sign-up required.'],
      ['Are my logos or images uploaded to a server?', 'No. All image resizing, canvas rendering, and ICO packaging happen locally in your browser.'],
      ['What sizes are included in favicon.ico?', 'The generated favicon.ico bundles both 16x16 and 32x32 PNG-compressed icon frames for crisp display across all browsers.'],
      ['Does it generate Apple Touch Icon and Android Chrome icons?', 'Yes, you can download 180x180 for Apple Touch Icon and 192x192 / 512x512 for Android Chrome and PWA manifests.'],
      ['Can I make a transparent favicon?', 'Yes, simply check the Transparent background option and export your ICO or PNGs.']
    ]
  },
  'svg-wave-generator': {
    tagline: 'Design smooth, sharp, and layered SVG waves with gradients and instant SVG/PNG export.',
    intro: [
      'SVG waves are one of the cleanest ways to break up website sections, hero banners, and footers without adding heavy image files. Our free SVG Wave Generator lets you craft custom single or multi-layered waves right in your browser.',
      'Adjust wave complexity, height, opacity, and vertical orientation in real time, apply dual-color linear gradients, and export clean, lightweight SVG markup or a high-resolution PNG with zero watermarks.'
    ],
    features: [
      'Smooth Bezier and sharp polygon wave modes',
      'Support for 1 to 4 overlapping translucent wave layers',
      'Custom dual-color linear gradient or solid color fill',
      'Vertical flip toggle for top or bottom section dividers',
      'One-click Copy SVG, Download .svg, and Download .png (1440x320)',
      '100% client-side — fast, private, and ad-free'
    ],
    steps: [
      'Select Smooth Wave or Sharp Wave style.',
      'Adjust Layers, Peaks, Wave Height, and Opacity sliders.',
      'Pick your Primary and Gradient End colors (or toggle Gradient Fill off).',
      'Click Randomize Wave until you find a shape you like.',
      'Copy the SVG code or download the .svg / .png file.'
    ],
    faqs: [
      ['Is the SVG Wave Generator free for commercial projects?', 'Yes, all generated SVG and PNG files are 100% free for personal and commercial websites.'],
      ['Why use SVG waves instead of PNG backgrounds?', 'SVG waves are resolution-independent, crisp on Retina displays, and typically under 1 KB in size.'],
      ['Can I flip the wave upside down?', 'Yes, toggle Flip Vertical to invert the wave for top-of-section dividers.'],
      ['Does it support layered waves?', 'Yes, you can stack up to 4 wave layers with automatic opacity stepping.'],
      ['Can I export as PNG too?', 'Yes, click Download PNG to export a 1440x320 transparent PNG image.']
    ]
  },
  'qr-code-scanner': {
    tagline: 'Scan QR codes and barcodes from images or your live camera 100% privately in your browser.',
    intro: [
      'Need to read a QR code from a screenshot, receipt, or printed flyer without installing a bloated mobile app? Our free QR Code Scanner decodes QR codes and common barcodes right inside your browser using the native BarcodeDetector API.',
      'Whether you upload an image file or point your device camera at a code, everything is processed locally on your device. Detected URLs are highlighted with an instant Open Link button, and recent scans stay in your session history for quick copying.'
    ],
    features: [
      'Two scan modes: Upload an image file or use your live device camera',
      'Decodes QR codes plus EAN-13, EAN-8, Code 128, UPC-A, and UPC-E barcodes',
      'Automatic URL detection with one-click Open Link button',
      'One-click Copy Result and session-only Recent Scans history',
      '100% client-side — zero server uploads, zero tracking, zero ads'
    ],
    steps: [
      'Choose an image file to scan, or click Start Camera and allow camera access.',
      'Point your camera at the QR code or wait a moment for the image to decode.',
      'View the decoded text or URL in the Decoded Result box.',
      'Click Copy Result to copy to your clipboard, or Open Link if it is a website URL.',
      'Click any item in Recent Scans to revisit it during your session.'
    ],
    faqs: [
      ['Is this QR Code Scanner free and safe?', 'Yes, it is 100% free and runs locally in your browser with no server uploads.'],
      ['Can I scan a QR code from a screenshot?', 'Yes, simply select the screenshot using the Scan from Image file picker.'],
      ['Does it work on mobile phones?', 'Yes, it works on Android Chrome and modern mobile browsers with rear camera support.'],
      ['What barcode formats are supported?', 'It supports QR codes as well as EAN-13, EAN-8, Code 128, UPC-A, and UPC-E barcodes.'],
      ['Is my camera video recorded or sent anywhere?', 'No. All video frames are analyzed locally in memory and never leave your device.']
    ]
  },
  'markdown-to-html-converter': {
    tagline: 'Convert Markdown to clean, semantic HTML with live preview and instant .html export.',
    intro: [
      'Writing documentation, blog posts, or README files in Markdown is fast, but publishing them often requires clean HTML. Our free Markdown to HTML Converter transforms your Markdown into semantic HTML instantly inside your browser.',
      'Edit in a responsive split-pane workspace, toggle between Live Preview and Raw HTML, check live word and character counts, and copy or download your finished .html or .md file with zero server uploads.'
    ],
    features: [
      'Real-time split-pane Markdown editor and live preview',
      'Supports headings, bold, italic, inline code, fenced code blocks, lists, blockquotes, and links',
      'Safe DOM-based preview with zero XSS risk',
      'One-click Copy HTML, Download .html, and Download .md',
      'Live word and character counter',
      '100% client-side — your drafts never leave your device'
    ],
    steps: [
      'Type or paste your Markdown into the Markdown Input editor (or click Load Sample).',
      'Watch the Live Preview update in real time as you type.',
      'Click Raw HTML to inspect the generated HTML markup.',
      'Click Copy HTML to copy the markup to your clipboard.',
      'Or click Download .html / Download .md to save the file locally.'
    ],
    faqs: [
      ['Is this Markdown to HTML Converter free?', 'Yes, it is 100% free with no limits, no sign-up, and no ads.'],
      ['Is my Markdown text uploaded to a server?', 'No. All parsing and HTML generation happen locally in your browser.'],
      ['Can I download a complete HTML file?', 'Yes, clicking Download .html exports a complete HTML5 document ready to open in any browser.'],
      ['Does it support code blocks and lists?', 'Yes, it supports fenced code blocks, inline code, ordered/unordered lists, blockquotes, links, and headings.'],
      ['Does it work offline?', 'Yes, once loaded, Tools Maya works offline as a PWA.']
    ]
  },

  'signature-maker': {
    tagline: 'Signature maker — draw, type or clean up a signature and export a transparent PNG or SVG.',
    intro: [
      'A signature is still required on contracts, tax forms, lease agreements and job offers, but scanning a paper signature means printing, signing and photographing a page. This maker lets you create a clean signature in the browser instead: draw it with a mouse or finger, type your name in a script font and adjust the slant, or upload a photo of an existing signature and knock out the paper background with a threshold slider.',
      'The drawing engine smooths pointer input into quadratic curves, so strokes from a phone screen do not look jagged. Export a transparent PNG at 600, 1200 or 2400 pixels wide for forms and documents, or a true vector SVG that stays sharp at any size. There is no sign-up, no watermark, and the signature never leaves your device — which matters more for a signature than almost anything else you type online.'
    ],
    features: [
      ['Draw with finger or mouse', 'Smoothed stroke rendering with adjustable pen width and ink colour.'],
      ['Type in a script font', 'Five cursive font stacks with a slant slider and live preview.'],
      ['Clean up an uploaded photo', 'Load a picture of your signature and remove a white background with a threshold control.'],
      ['Transparent PNG export', 'Download at 600, 1200 or 2400 pixels wide with a real transparent background.'],
      ['Vector SVG export', 'Export a scalable SVG from draw and type modes that never blurs.'],
      ['Nothing uploaded', 'The canvas stays in your browser tab — no account, no watermark, no server copy of your signature.']
    ],
    steps: [
      'Choose Draw, Type or Upload at the top of the tool.',
      'Draw inside the box, type your name and pick a script font, or upload a photo of your signature.',
      'Adjust the ink colour, pen width or background threshold until the preview looks right.',
      'Pick the export size you need for the document.',
      'Download the transparent PNG or SVG, or copy the image straight to the clipboard.'
    ],
    faqs: [
      ['Is the signature maker free?', 'Yes. There is no account, no watermark, no daily limit and no ads covering the canvas.'],
      ['Is my signature uploaded anywhere?', 'No. Drawing, typing and background removal all happen in your browser tab. Nothing is sent to a server.'],
      ['Does the PNG have a transparent background?', 'Yes. The exported PNG keeps only the ink, so it sits cleanly on top of a PDF or form.'],
      ['Can I use it on a phone?', 'Yes. The canvas accepts touch input and the strokes are smoothed, so a finger signature still looks natural.'],
      ['Can I fix a signature I already scanned?', 'Upload the photo and raise the background threshold until the paper disappears, then export a transparent PNG.'],
      ['Is a signature made this way legally valid?', 'Electronic signatures are widely accepted for many contracts, but rules differ by country and document type. Check the requirements for anything legally binding.']
    ]
  },

  'time-card-calculator': {
    tagline: 'Weekly time card calculator — clock-in and clock-out to hours, overtime split and gross pay.',
    intro: [
      'Adding up a week of shifts by hand is where payroll mistakes start: an unpaid lunch forgotten, a shift that ran past midnight counted as negative, overtime split at the wrong hour. This calculator takes the raw numbers from a time card — clock-in, clock-out and break minutes for each day — and returns the weekly total, the regular and overtime split, and an estimated gross pay if you enter an hourly rate.',
      'Overnight shifts are handled properly: if the clock-out time is earlier than the clock-in time, the tool treats it as the next day. Breaks are deducted per day, totals can be optionally rounded to the nearest 5, 10 or 15 minutes to match a payroll policy, and the finished week exports as a CSV or prints as a clean one-page time card. Everything runs in your browser, so nobody else sees your hours.'
    ],
    features: [
      ['Seven-day timesheet', 'Clock-in and clock-out inputs for each day of the week with automatic hour totals.'],
      ['Overnight shift support', 'A clock-out earlier than clock-in is correctly counted as the next day instead of a negative shift.'],
      ['Break deduction and rounding', 'Deduct unpaid break minutes per day and optionally round totals to 5, 10 or 15 minutes.'],
      ['Regular and overtime split', 'Set the weekly overtime threshold and multiplier to separate regular hours from overtime.'],
      ['Optional gross pay estimate', 'Enter an hourly rate to see estimated pay including the overtime premium.'],
      ['CSV export and printable time card', 'Download the week as CSV or print a clean one-page time card — 100% local, no sign-up.']
    ],
    steps: [
      'Enter the clock-in and clock-out time for each day you worked.',
      'Add any unpaid break minutes for that day.',
      'Set the weekly overtime threshold (40 is the US FLSA default) and the overtime multiplier.',
      'Optionally enter an hourly rate to estimate gross pay for the week.',
      'Download the CSV for payroll, or print the one-page time card.'
    ],
    faqs: [
      ['Is this time card calculator free?', 'Yes. There is no account, no limit on how many weeks you calculate, and no ads inside the timesheet.'],
      ['Does it handle overnight shifts?', 'Yes. If the clock-out time is earlier than the clock-in time, the tool treats the shift as ending the next day and counts the full hours.'],
      ['How does the overtime split work?', 'Hours above the weekly threshold are counted as overtime and paid at the multiplier you set — 1.5x by default, the US FLSA standard.'],
      ['Can I deduct lunch breaks?', 'Yes. Enter the unpaid break minutes for each day and they are subtracted from that day’s hours before totals are calculated.'],
      ['Is my timesheet uploaded?', 'No. Every calculation happens in your browser tab and nothing is sent to a server.'],
      ['Can I use it for bi-weekly payroll?', 'Yes. Add two weeks of days using the same form twice, or download each week as CSV and combine them in your payroll sheet.']
    ]
  },
  'sql-formatter': {
    tagline: 'Format, beautify, and minify SQL queries 100% client-side with zero server uploads.',
    intro: [
      'Unformatted SQL queries crammed onto a single line are hard to debug, review, and maintain. Whether you are inspecting a complex multi-join report, cleaning up ORM-generated queries, or preparing a migration script for code review, clean indentation and consistent keyword casing make every clause immediately readable.',
      'Tools Maya SQL Formatter & Beautifier runs 100% locally in your browser. Unlike ad-heavy online formatters that send your proprietary table names, column schemas, and business logic to remote servers, nothing ever leaves your device. Switch between Standard SQL, PostgreSQL, MySQL, and SQLite, customize indentation (2 spaces, 4 spaces, or tabs), toggle UPPERCASE/lowercase keywords, minify queries for production logs, or download the result as a .sql file.'
    ],
    features: [
      'Instant SQL beautification with clean line breaks before SELECT, FROM, WHERE, JOIN, GROUP BY, and ORDER BY',
      'Dialect selector supporting Standard SQL, PostgreSQL, MySQL, and SQLite',
      'Custom indentation (2 spaces, 4 spaces, or Tab) and keyword casing (UPPERCASE, lowercase, Preserve)',
      'One-click SQL minifier to compress queries into compact single-line strings',
      'Live line, character, and statement counter plus one-click Copy and .sql file download',
      '100% client-side execution — your database schemas and queries never leave your browser'
    ],
    steps: [
      'Paste your raw or minified SQL query into the Input SQL editor (or click Load Sample to test).',
      'Choose your preferred SQL dialect, indentation style (2 spaces, 4 spaces, or Tab), and keyword casing.',
      'Click Format SQL to beautify the query with clean clause alignment, or click Minify to compress it.',
      'Review the formatted output and live line/character/statement stats.',
      'Click Copy to copy the formatted SQL to your clipboard or Download .sql to save it locally.'
    ],
    faqs: [
      ['Is my SQL query sent to a server?', 'No. All tokenization and formatting happen 100% locally in your browser. Your table names, queries, and schemas never leave your device.'],
      ['Which SQL dialects are supported?', 'You can format Standard SQL, PostgreSQL, MySQL, and SQLite queries including JOINs, CTEs (WITH), subqueries, and comments.'],
      ['Can I minify SQL queries as well?', 'Yes. Click the Minify button to strip comments and extra whitespace into a compact single-line query.'],
      ['Can I change keyword casing to lowercase?', 'Yes. Use the Keywords dropdown to switch between UPPERCASE, lowercase, or Preserve original casing.'],
      ['Does it work offline?', 'Yes. Once loaded, the tool works completely offline in your browser with no sign-up or ads.']
    ]
  },
  'cron-expression-generator': {
    tagline: 'Build, validate, and explain 5-field cron expressions with next 5 scheduled run times.',
    intro: [
      'Cron expressions are the standard way to schedule recurring jobs in Linux crontab, GitHub Actions, Kubernetes CronJobs, and cloud schedulers. Yet a single misplaced asterisk or comma can run a backup script every minute instead of once a day.',
      'Tools Maya Cron Expression Generator & Explainer makes scheduling effortless. Edit any of the 5 cron fields (Minute, Hour, Day, Month, Weekday) or pick a 1-click preset to see a plain-English explanation, instant syntax validation, and the exact next 5 run times in your local timezone—100% client-side with zero ads.'
    ],
    features: [
      'Interactive 5-field cron editor for Minute, Hour, Day of Month, Month, and Weekday',
      'Instant plain-English translation of any cron expression',
      'Live preview of the next 5 scheduled execution times in your local timezone',
      '1-click presets for common schedules (Every 5 min, Hourly, Daily, Weekdays, Monthly)',
      'Real-time syntax validation with helpful range hints',
      '100% client-side — works offline with zero ads or sign-up'
    ],
    steps: [
      'Type or paste a 5-field cron expression into the top input, or click a Preset button.',
      'Fine-tune individual fields (Minute, Hour, Day, Month, Weekday) using the 5-field grid.',
      'Read the plain-English summary to confirm the schedule matches your intent.',
      'Check the Next 5 Scheduled Runs list to verify exact execution timestamps.',
      'Click Copy Expression to copy the validated cron string to your clipboard.'
    ],
    faqs: [
      ['What are the 5 fields in a cron expression?', 'The 5 fields represent Minute (0-59), Hour (0-23), Day of Month (1-31), Month (1-12), and Day of Week (0-6, where 0 is Sunday).'],
      ['Does this work for GitHub Actions and Kubernetes?', 'Yes. Both GitHub Actions schedule triggers and Kubernetes CronJobs use standard 5-field POSIX cron syntax.'],
      ['What does */5 mean in cron?', '*/5 in the minute field means every 5 minutes (at minute 0, 5, 10, 15, and so on).'],
      ['Can I see when my cron job will run next?', 'Yes. The tool automatically calculates and displays the next 5 scheduled run times in your local timezone.'],
      ['Is any data sent to a server?', 'No. All parsing and next-run calculations happen 100% locally in your browser.']
    ]
  },
  'og-image-preview': {
    tagline: 'Preview Open Graph and Twitter/X social link cards and generate ready-to-paste meta tags.',
    intro: [
      'When someone shares your website link on X/Twitter, Facebook, LinkedIn, or Discord, the platform renders a rich preview card using your Open Graph (og:*) and Twitter Card meta tags. A cropped image, truncated title, or missing description can hurt click-through rates immediately.',
      'Tools Maya Open Graph & Social Card Previewer lets you test your title, description, URL, and 1200×630 image—including local image files before you even deploy—and generates clean, valid HTML meta tags you can copy in one click. Everything runs 100% locally in your browser with zero ads.'
    ],
    features: [
      'Interactive social card preview for X/Twitter, Facebook, LinkedIn, and Discord',
      'Upload a local image file to preview 100% offline before publishing, or paste an image URL',
      'Live character count tracking for OG title (60 chars) and description (155 chars)',
      'Auto-generated Open Graph and Twitter Card (summary_large_image) HTML tags',
      'One-click Copy HTML button for instant integration',
      '100% client-side — your unpublished assets and URLs stay private'
    ],
    steps: [
      'Enter your page OG Title, OG Description, Canonical URL, and Site Name.',
      'Paste your 1200×630 OG Image URL or upload a local image file to preview offline.',
      'Switch between X / Twitter, Facebook, LinkedIn, and Discord tabs to inspect each card layout.',
      'Adjust title and description lengths using the live character counter.',
      'Click Copy HTML to copy the generated Open Graph and Twitter Card meta tags into your <head>.'
    ],
    faqs: [
      ['What is the recommended Open Graph image size?', '1200 × 630 pixels (1.91:1 aspect ratio) is the universal standard for Facebook, LinkedIn, X/Twitter summary_large_image, and Discord.'],
      ['Can I preview a local image before uploading it to my server?', 'Yes. Use the local image file picker to preview how your PNG, JPG, or WebP banner looks inside social cards 100% offline.'],
      ['Does this tool send my unpublished URLs or images anywhere?', 'No. Everything runs locally in your browser tab; nothing is uploaded or logged.'],
      ['What is the difference between og:title and twitter:title?', 'Twitter/X falls back to og:title if twitter:title is omitted, but including both ensures maximum compatibility across all crawlers.'],
      ['Is this tool free?', 'Yes, 100% free with no sign-up, no watermarks, and no ads.']
    ]
  },
  'code-screenshot-generator': {
    tagline: "Turn code snippets into beautiful shareable images — free, private, in your browser.",
    intro: [
      "Plain code screenshots can look messy in docs, tweets, or tutorials. Paste your snippet here, pick a theme and background, and export a clean image that’s ready to share. No design app, no account, no watermark.",
      "Everything renders locally on your device using canvas. Your code never leaves your browser, which makes it safe for quick snippets, examples, and teaching material."
    ],
    features: [
      ['Themes and window frames', 'Choose from dark/light themes and macOS-style, minimal, or no frame.'],
      ['Custom backgrounds', 'Use gradient presets, your own colors, a solid background, or transparent PNG.'],
      ['Readable code styling', 'Control font size, padding, corners, shadow, and optional line numbers.'],
      ['Simple syntax colors', 'Lightweight highlighting for common keywords, strings, numbers, and comments.'],
      ['Export or copy', 'Download as PNG, JPG, or WEBP, or copy the image to your clipboard.'],
      ['100% private', 'Runs fully in your browser. No uploads, no watermark, no sign-up.'],
    ],
    steps: [
      ['Paste your code', 'Drop your snippet into the editor or load the sample.'],
      ['Style the image', 'Pick a theme, frame, background, font size, padding, and line numbers.'],
      ['Preview', 'Check the live preview and adjust until it looks right.'],
      ['Export', 'Download the image or copy it to your clipboard.'],
    ],
    faqs: [
      ['Is the Code Screenshot Generator free?', 'Yes. It’s free with no sign-up and no watermark.'],
      ['Is my code uploaded anywhere?', 'No. The image is rendered locally in your browser. Your code stays on your device.'],
      ['Can I use a transparent background?', 'Yes. Choose Transparent and export as PNG or WEBP.'],
      ['Does it support syntax highlighting?', 'It includes simple highlighting for common keywords, strings, numbers, and comments. It’s designed to stay fast and private in the browser.'],
      ['What formats can I export?', 'You can download PNG, JPG, or WEBP, and you can also copy the image to the clipboard.'],
      ['Can I hide line numbers or the window frame?', 'Yes. You can toggle line numbers and choose macOS, minimal, or no frame.'],
    ],
  },
  'regex-tester': {
    tagline: 'Test JavaScript regular expressions with live match highlighting, capture groups, and replace mode.',
    intro: [
      'Writing and debugging regular expressions by trial and error in application code wastes time. A single unescaped dot or greedy quantifier can silently match the wrong string or break validation in production.',
      'Tools Maya Regex Tester & Debugger gives you instant visual feedback as you type. Highlight every match in real time, inspect numbered capture groups and character indices, toggle flags (g, i, m, s, u), test common presets (Email, URL, IPv4, Date, Hex Color), and preview regex replacements—all 100% client-side with zero ads.'
    ],
    features: [
      'Real-time match highlighting as you type your pattern or test string',
      'Detailed match list showing match index and numbered capture groups ($1, $2, ...)',
      'Full support for JavaScript regex flags: g, i, m, s, u, y',
      '1-click presets for Email, URL, IPv4, Date (YYYY-MM-DD), and Hex Color',
      'Live Replace mode with backreference support',
      '100% client-side execution — your logs, tokens, and test data stay private'
    ],
    steps: [
      'Enter your regular expression pattern (without surrounding slashes) in the pattern input, or click a Preset.',
      'Set your desired flags (e.g. g for global, i for case-insensitive, m for multiline).',
      'Paste or type your sample text into the Test String box.',
      'Inspect the highlighted matches and capture groups listed below.',
      'Optionally enter a Replacement string to preview the transformed output.'
    ],
    faqs: [
      ['Which regex engine does this tool use?', 'It uses your browser’s native JavaScript (ECMAScript) RegExp engine, supporting lookaheads, lookbehinds, and named or numbered capture groups.'],
      ['Is my test text sent to any server?', 'No. All matching and replacement run 100% locally in your browser.'],
      ['How do I use capture groups in Replace mode?', 'Wrap part of your pattern in parentheses like (\\d{4})-(\\d{2}) and reference them in the replacement field as $1, $2.'],
      ['What do the g and i flags mean?', 'g (global) finds all matches instead of stopping after the first; i (ignoreCase) makes matching case-insensitive.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'ai-image-prompt-generator': {
    tagline: 'Ready-to-copy image prompts for Midjourney, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.',
    intro: [
      'Good AI images start with a good prompt. This generator helps you write complete, ready-to-copy prompts for Midjourney v6, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux. You pick a subject, style, lighting, camera and aspect ratio, and the tool assembles a polished prompt you can paste into your generator of choice.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded to a server. The prompt you build stays on your device until you copy or download it yourself.'
    ],
    features: [
      ['Six AI generator presets', 'Midjourney, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.1 — each formats the prompt for its target.'],
      ['Style, lighting and camera controls', 'Choose from Photorealistic, Cinematic, Anime, Cyberpunk and more, plus lighting and lens options.'],
      ['Aspect ratio selector', 'Square, widescreen, vertical, standard, photo and cinema ratios appended automatically.'],
      ['Extra details and negative prompt', 'Add fine-tuning terms and tell the generator what to avoid.'],
      ['Copy, download and share', 'Copy the prompt to clipboard, download it as a .txt file, or share the exact setup through a link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all prompt building happens in your own browser.']
    ],
    steps: [
      'Pick your target AI generator from the dropdown.',
      'Enter the subject or scene you want to create.',
      'Choose a style, lighting and camera look, then set the aspect ratio.',
      'Add extra details or a negative prompt if needed, then tap Generate.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the AI Image Prompt Generator free?', 'Yes. Every generator preset, style, lighting, camera option, the copy button, the download button and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. This tool builds the prompt text locally in your browser. You copy the result and paste it into your own AI image generator — no key, no account, no upload.'],
      ['Which AI generators are supported?', 'Midjourney v6, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.1. Pick your target generator and the prompt is formatted for it.'],
      ['Are my prompts uploaded?', 'No. Everything runs in your own browser. The prompt is built client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'youtube-thumbnail-downloader': {
    tagline: 'Paste any YouTube video URL and download its thumbnail in every available quality.',
    intro: [
      'YouTube stores every video thumbnail in several qualities, but there is no built-in button to download them. This tool takes any YouTube video URL, extracts the video ID, and shows you every available thumbnail quality — max resolution, high quality, medium, standard definition and default — so you can preview and download the one you need.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. The thumbnail loads directly from YouTube\'s own image servers.'
    ],
    features: [
      ['Auto video ID extraction', 'Paste a youtube.com/watch, youtu.be, youtube.com/embed or youtube.com/v link and the 11-character video ID is pulled out automatically.'],
      ['All thumbnail qualities', 'Max resolution, high quality, medium, standard definition and default — pick the one that fits your project.'],
      ['Preview before download', 'See the thumbnail full-size in the browser before you save it.'],
      ['Copy direct link', 'Copy the direct thumbnail image URL to your clipboard in one tap.'],
      ['One-click download', 'Download the selected thumbnail as a JPG file with a descriptive filename.'],
      ['100% client-side', 'No API key, no sign-up, no upload — everything happens in your own browser.']
    ],
    steps: [
      'Paste a YouTube video URL into the input box.',
      'Tap Fetch thumbnails to load every available quality.',
      'Pick a quality (max resolution, high, medium, standard or default).',
      'Preview the thumbnail, then copy the link or download the image.'
    ],
    faqs: [
      ['Is the YouTube Thumbnail Downloader free?', 'Yes. Every quality option, the preview, the copy button and the download button are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. This tool reads the video ID from your input and loads thumbnails directly from YouTube\'s image servers — no key, no account, no upload.'],
      ['Which YouTube links are supported?', 'youtube.com/watch, youtu.be, youtube.com/embed and youtube.com/v links are all supported. The tool extracts the 11-character video ID automatically.'],
      ['Are my links uploaded?', 'No. Everything runs in your own browser. The video ID is read from your input and thumbnails load directly from YouTube — nothing is uploaded or stored on a server.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'youtube-chapter-timestamp-generator': {
    tagline: 'Generate YouTube video chapters and timestamps (MM:SS Chapter Title) for long-form videos.',
    intro: [
      'Long YouTube videos need chapters so viewers can jump to the part they want. This tool lets you add chapter start times and titles, then exports them in YouTube description format (MM:SS Chapter Title) ready to paste into your video description.',
      'Everything runs in your browser. No API key, no account, and nothing is uploaded. Your chapter list stays on your device until you copy or download it yourself.'
    ],
    features: [
      ['Unlimited chapters', 'Add as many chapter rows as your video needs, each with a start time and title.'],
      ['Auto time validation', 'Only MM:SS format is accepted (seconds 00–59), so you never export an invalid timestamp.'],
      ['Live preview', 'See the formatted chapter list update as you add or edit rows.'],
      ['YouTube export format', 'Every chapter is output as MM:SS Chapter Title, one per line, ready to paste into your video description.'],
      ['Copy or download', 'Copy the full chapter list to clipboard or download it as a .txt file.'],
      ['100% client-side', 'No sign-up, no API key, no upload — all chapter building happens in your own browser.']
    ],
    steps: [
      'Enter a start time in MM:SS format and a chapter title, then tap Add chapter.',
      'Add more rows for each section of your video (YouTube needs at least 3 chapters, starting at 00:00).',
      'Edit or remove any row using the inputs and the remove button beside each row.',
      'Preview the formatted export below the table.',
      'Tap Copy export or Download .txt to save the chapter list for your YouTube video description.'
    ],
    faqs: [
      ['Is the YouTube Chapter Generator free?', 'Yes. Adding chapters, previewing, copying and downloading are all free with no sign-up or watermark.'],
      ['Do I need an API key?', 'No. This tool is 100% client-side — no API key, no account, no upload.'],
      ['Which time format should I use?', 'Use MM:SS (for example, 01:30 for one minute thirty seconds). Seconds must be between 00 and 59.'],
      ['How many chapters does YouTube require?', 'YouTube requires at least 3 chapters, and the first chapter must start at 00:00. Each chapter must be at least 10 seconds long.'],
      ['Is my chapter data uploaded?', 'No. Everything runs in your own browser. The chapter list stays on your device until you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'text-case-converter': {
    tagline: 'Convert text between UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.',
    intro: [
      'Inconsistent casing slows down coding, writing and file naming. This converter lets you paste any text and instantly see it in ten common cases — useful for variable names (camelCase, PascalCase), database columns (snake_case), CSS classes and URLs (kebab-case), constants (CONSTANT_CASE), headlines (Title Case) and normal sentences.',
      'Everything runs in your browser. There is no account to create, no API key to buy, and nothing is uploaded. The converted text stays on your device until you copy or download it yourself.'
    ],
    features: [
      ['Ten case formats', 'UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.'],
      ['Live preview', 'The converted result updates as you type — no button clicks needed to see the output.'],
      ['Character, word and line stats', 'See counts for your input text at a glance.'],
      ['Copy, download and share', 'Copy the result to clipboard, download it as a .txt file, or share the exact setup through a link.'],
      ['100% client-side', 'No sign-up, no API key, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Paste or type your text into the input box.',
      'Pick a case format from the dropdown (conversion is live as you type).',
      'Check the character, word and line count stats below the input.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the Text Case Converter free?', 'Yes. All 10 case formats, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an account?', 'No. Just open the page, paste or type your text and convert it instantly — no account, no API key, no upload.'],
      ['Which text cases are supported?', 'UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.'],
      ['Is my text uploaded?', 'No. Everything runs in your own browser. The text is converted client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'base64-encoder-decoder': {
    tagline: 'Encode text to Base64 or decode Base64 back to plain text with full UTF-8 support.',
    intro: [
      'Base64 turns binary data or text into an ASCII-safe string of letters, numbers, plus, slash and equals signs. It is used to embed images in HTML/CSS, encode email attachments, store credentials in config files and transport binary data through text-only channels. This tool encodes any text to Base64 and decodes any valid Base64 string back to readable text — including emoji and international characters, thanks to full UTF-8 support.',
      'Everything runs in your browser using built-in browser functions. There is no API key to buy, no account to create, and nothing is uploaded. Your data stays on your device until you copy or download it.'
    ],
    features: [
      ['Encode to Base64', 'Convert plain text into a Base64 string instantly.'],
      ['Decode from Base64', 'Turn a Base64 string back into readable plain text.'],
      ['UTF-8 support', 'Emoji and international characters encode and decode correctly.'],
      ['Live preview', 'The result updates as you type — no extra clicks needed.'],
      ['Copy, download and share', 'Copy the result to clipboard, download it as a .txt file, or share the setup via link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Pick Encode to Base64 or Decode from Base64 from the mode dropdown.',
      'Paste or type your text or Base64 string into the input box.',
      'Read the live result below, and check the input/output character counts.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the Base64 Encoder/Decoder free?', 'Yes. Encoding, decoding, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. Base64 encoding and decoding are done with your browser\'s built-in functions — no key, no account, no upload.'],
      ['Does it support UTF-8 and emoji?', 'Yes. The converter uses TextEncoder/TextDecoder, so emoji and international characters encode and decode correctly.'],
      ['Is my data uploaded?', 'No. Everything runs in your own browser. The conversion is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'gitignore-generator': {
    tagline: 'Generate a .gitignore file by combining templates — Node, Python, Java, Android, Unity, Docker and more.',
    intro: [
      'A .gitignore file tells Git which files and folders to ignore — dependencies, build outputs, logs, environment files, IDE settings and OS clutter. Writing one from scratch is tedious and easy to get wrong. This generator lets you pick templates for your stack (language, OS, IDE, package manager, tools) and combines them into a ready-to-use .gitignore file with section headers, all in your browser.',
      'Everything runs locally. There is no account to create, no API key to buy, and nothing is uploaded. The generated file stays on your device until you copy or download it.'
    ],
    features: [
      ['50+ templates', 'Languages (Node, Python, Java, Go, Rust, C#, C++, PHP, Ruby, Swift, Kotlin, Dart, TypeScript…), OS (Windows, macOS, Linux), IDEs (VS Code, IntelliJ, Eclipse, Xcode, Vim, Emacs…), mobile (Android, iOS, Flutter, React Native) and tools (Docker, Kubernetes, Terraform, Unity, Unreal, Godot…).'],
      ['Multi-template selection', 'Combine as many templates as your stack needs into one file with section headers.'],
      ['Live preview', 'The combined .gitignore content updates as you select templates.'],
      ['Copy and download', 'Copy the result to clipboard or download it as a .gitignore file.'],
      ['Shareable link', 'Share your exact template selection through a link.'],
      ['100% client-side', 'No sign-up, no API key, no upload — all generation happens in your own browser.']
    ],
    steps: [
      'Pick templates for your stack (you can select several).',
      'Review the combined .gitignore content in the live preview.',
      'Copy the result or download it as a .gitignore file.',
      'Save it in your repository root and share the setup link if needed.'
    ],
    faqs: [
      ['Is the Gitignore Generator free?', 'Yes. All templates, multi-template selection, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an account?', 'No. Just pick your templates, preview the .gitignore content and download it — no account, no API key, no upload.'],
      ['Can I combine multiple templates?', 'Yes. Select as many templates as you need (for example Node, React, Docker and macOS together) and they are combined into one .gitignore file with section headers.'],
      ['Are my selections uploaded?', 'No. Everything runs in your own browser. Templates are bundled in the page and combined locally — nothing is uploaded or stored on a server.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'html-encoder-decoder': {
    tagline: 'Encode plain text into HTML entities (&amp; &lt; &gt; &quot;) and decode HTML entities back to plain text.',
    intro: [
      'HTML reserves certain characters for markup — &amp; starts an entity, &lt; and &gt; create tags, and quotes delimit attributes. To show these characters as visible text instead of HTML, they must be encoded into entities: &amp;amp;, &amp;lt;, &amp;gt;, &amp;quot; and &#39;. This tool encodes any plain text into HTML entities and decodes any valid HTML entity string back to readable text — live as you type.',
      'Everything runs in your browser using built-in browser functions. There is no API key to buy, no account to create, and nothing is uploaded. Your data stays on your device until you copy or download it.'
    ],
    features: [
      ['Encode to HTML entities', 'Convert plain text into &amp;amp;, &amp;lt;, &amp;gt;, &amp;quot; and &#39; so it renders as visible text.'],
      ['Decode HTML entities', 'Turn HTML entity strings back into readable plain text.'],
      ['Live preview', 'The result updates as you type — no extra clicks needed.'],
      ['Copy and download', 'Copy the result to clipboard or download it as a .txt file.'],
      ['Shareable link', 'Share your exact input and mode through a link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Pick Encode to HTML entities or Decode HTML entities from the mode dropdown.',
      'Paste or type your text or HTML entity string into the input box.',
      'Read the live result below, and check the input/output character counts.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the HTML Encoder/Decoder free?', 'Yes. Encoding, decoding, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. HTML encoding and decoding are done with your browser\'s built-in functions — no key, no account, no upload.'],
      ['Which characters are encoded?', '&amp; becomes &amp;amp;, &lt; becomes &amp;lt;, &gt; becomes &amp;gt;, &quot; becomes &amp;quot;, and &#39; becomes &#39;.'],
      ['Is my data uploaded?', 'No. Everything runs in your own browser. The conversion is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'css-minifier': {
    tagline: 'Minify CSS by removing comments and whitespace to shrink file size.',
    intro: [
      'CSS files often contain comments, indentation, line breaks and extra spaces that help humans read them but are ignored by browsers. Minification strips all of that out, producing a smaller file that downloads and parses faster — with zero change to how the styles render. This tool removes comments, collapses whitespace, tightens punctuation and drops redundant semicolons, all live as you type.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. Your CSS stays on your device until you copy or download it.'
    ],
    features: [
      ['Strip comments', 'Removes all /* ... */ block comments from your CSS.'],
      ['Collapse whitespace', 'Removes indentation, line breaks and extra spaces.'],
      ['Tighten punctuation', 'Removes spaces around { } : ; , and other CSS punctuation.'],
      ['Byte savings', 'Shows original vs. minified size and percentage saved.'],
      ['Copy and download', 'Copy the minified CSS or download it as styles.min.css.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all minification happens in your own browser.']
    ],
    steps: [
      'Paste your CSS into the input box.',
      'Read the minified result and the byte savings shown below.',
      'Copy the minified CSS or download it as styles.min.css.',
      'Use the minified file in your project and share the setup link if needed.'
    ],
    faqs: [
      ['Is the CSS Minifier free?', 'Yes. Minification, live preview, byte savings, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. CSS minification is done in your browser — no key, no account, no upload.'],
      ['Will minified CSS render the same?', 'Yes. Minification only removes comments, whitespace and redundant semicolons — the browser renders minified CSS identically to the original.'],
      ['Is my CSS uploaded?', 'No. Everything runs in your own browser. The minification is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'placeholder-image-generator': {
    tagline: 'Generate custom placeholder images with your own size, text and colors. Download as PNG.',
    intro: [
      'Placeholder images stand in for real images while you design layouts, build prototypes or develop websites. Instead of hunting for a suitable stock photo, you can generate a placeholder with exactly the dimensions, text and colors you need. This tool draws the image on an HTML canvas in your browser — pick width and height, add custom text, choose background and text colors, preview live, and download as PNG.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. Your image stays on your device until you download it.'
    ],
    features: [
      ['Custom size', 'Set any width and height in pixels (up to 2000 × 2000).'],
      ['Custom text', 'Add your own placeholder text, or let it default to the dimensions.'],
      ['Custom colors', 'Pick any background and text color with color pickers.'],
      ['Live preview', 'The canvas updates instantly as you change options.'],
      ['Download as PNG', 'Save the generated image as a .png file.'],
      ['100% client-side', 'No API key, no sign-up, no upload — everything is drawn in your own browser.']
    ],
    steps: [
      'Set the width and height in pixels.',
      'Add custom placeholder text (optional).',
      'Pick background and text colors.',
      'Preview the result and download it as PNG.'
    ],
    faqs: [
      ['Is the Placeholder Image Generator free?', 'Yes. Custom sizing, colors, live preview and PNG download are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. Images are drawn on a canvas in your browser — no key, no account, no upload.'],
      ['What image format is the download?', 'PNG. The generated image downloads as a .png file with your chosen dimensions.'],
      ['Is my configuration uploaded?', 'No. Everything runs in your own browser. The image is drawn client-side and only leaves the page when you download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },
  'nutri-maya': {
    tagline: 'AI smart kitchen, 5+5 recipe generator, and women\'s healthy food companion.',
    intro: [
      'Nutri Maya is a free, privacy-first AI smart kitchen and healthy food assistant designed for everyday home cooking and women\'s nutrition education. Enter whatever ingredients you already have in your kitchen—along with servings, dietary preference, cooking time, and allergies—and Nutri Maya generates 5 tailored recipes with approximate calorie and protein estimates, plus 5 more on demand.',
      'Beyond ingredient-based cooking, Nutri Maya includes an interactive AI Chat & Voice assistant (with speech-to-text mic input and text-to-speech recipe reading), 14 curated healthy recipe modes (from High Protein and Quick 15-Minute meals to Indian, Gujarati, South Indian, and Vegan dishes), and a dedicated Women\'s Health stage advisor covering iron-rich foods, calcium, menstrual comfort, pregnancy, breastfeeding, and menopause nutrition.'
    ],
    features: [
      ['Smart Kitchen 5+5 Generator', 'Turn leftover or available kitchen ingredients into 5 custom recipes instantly, with a one-click option to generate 5 more.'],
      ['AI Chat & Voice Companion', 'Ask cooking or nutrition questions by typing or speaking with the built-in microphone, and listen to answers read aloud.'],
      ['14 Curated Recipe Modes', 'Explore Healthy Breakfast, High Protein, Weight Management, Quick 15-Minute, Budget-Friendly, Vegan, and regional Indian meals.'],
      ['Women\'s Life-Stage Nutrition', 'Educational food guides for everyday balance, iron absorption, bone health, menstrual comfort, pregnancy, and menopause.'],
      ['100% Client-Side Privacy', 'Runs directly in your browser using your own AI provider key—your kitchen queries and preferences are never stored on our servers.']
    ],
    steps: [
      'Open Nutri Maya and choose between AI Chat & Voice, Smart Kitchen (5+5), Recipe Modes, or Women\'s Health.',
      'In Smart Kitchen, type the ingredients you have on hand (e.g. spinach, paneer, tomatoes, rice).',
      'Select your servings, dietary preference (Vegetarian, Vegan, Eggetarian, Non-Vegetarian), and max cooking time.',
      'Click "Generate 5 Recipes" to view step-by-step instructions, approximate calories, and protein, or click "Show Me 5 More Recipes".',
      'Use the mic button for hands-free voice questions or click "Read" on any recipe card to hear the steps aloud.'
    ],
    faqs: [
      ['Is Nutri Maya free to use?', 'Yes, Nutri Maya is completely free on Tools Maya with no sign-up or subscription required.'],
      ['Are my ingredients or health questions uploaded to a server?', 'No. Nutri Maya runs 100% client-side in your browser using your configured AI key.'],
      ['Are the calorie and protein numbers exact?', 'No, all nutrition values are approximate AI estimates for educational and meal-planning purposes, not lab-verified medical advice.'],
      ['Can I use Nutri Maya in Hindi or Gujarati?', 'Yes! Nutri Maya automatically replies in the language you use, including English, Hindi, Hinglish, and Gujarati.'],
      ['Does Nutri Maya work on mobile phones?', 'Yes, the interface, recipe cards, and voice controls are fully responsive on mobile and desktop browsers.']
    ]
  },
  'ai-math-solver-step-by-step-equation-explainer': {
    tagline: 'Solve equations and math word problems with clear step-by-step explanations, 100% free and private.',
    intro: [
      'The AI Math Solver & Step-by-Step Equation Explainer gives students, parents, and teachers instant solutions without paywalls or mandatory sign-ups. Arithmetic expressions and linear equations are solved deterministically right in your browser with zero server calls.',
      'For complex word problems, calculus, or multi-step algebra, you can optionally paste your own free Google Gemini API key (BYOK). Your key stays in your browser localStorage, and every explanation is generated directly between your device and Gemini.'
    ],
    features: [
      'Deterministic local solver for arithmetic, exponents, and linear equations',
      'Clear step-by-step breakdown instead of just a final number',
      'Optional BYOK Gemini AI mode for word problems and advanced math',
      'One-click sample presets and instant Copy Result button',
      'Zero ads, zero paywalls, and 100% mobile-friendly layout'
    ],
    steps: [
      'Type or paste your math expression, linear equation (e.g., 3x + 7 = 22), or word problem.',
      'Click Solve Step-by-Step for instant local calculation and breakdown.',
      'For word problems or calculus, paste your free Google Gemini API key once (saved locally).',
      'Click Explain with Gemini AI (BYOK) to get a detailed step-by-step walkthrough.',
      'Use Copy Result to save the solution to your clipboard.'
    ],
    faqs: [
      ['Is the AI Math Solver free?', 'Yes, it is 100% free with no daily limits, subscriptions, or sign-up required.'],
      ['Does it work without an API key?', 'Yes! Arithmetic and linear equations are solved 100% locally in your browser without any API key.'],
      ['Is my Gemini API key safe?', 'Your API key is stored only in your browser localStorage and never sent to Tools Maya servers.'],
      ['Can I use it on my phone?', 'Yes, the solver is fully responsive and works smoothly on mobile and desktop browsers.'],
      ['Does it use dynamic code execution?', 'No, the local math parser uses a safe recursive-descent parser.']
    ]
  },
  'free-pdf-to-jpg-png-image-converter': {
    tagline: 'Convert PDF pages to high-quality JPG or PNG images in your browser — free, private, and no upload.',
    intro: [
      'The Free PDF to JPG PNG Image Converter turns every page of a PDF into a crisp image you can share, edit, or post anywhere. It runs 100% locally in your browser using a bundled PDF engine, so your document never leaves your device.',
      'Choose JPG for smaller files or PNG for lossless text clarity, pick a resolution from 1x to 3x, select specific page ranges, and download images one by one or as a single ZIP. There is no sign-up, no watermark, and no file-size limit imposed by a server.'
    ],
    features: [
      'Convert PDF pages to JPG or PNG with selectable quality and resolution (1x–3x)',
      'Export all pages or a custom range like 1-3,5,8-10',
      'Download individual images or bundle everything as a ZIP',
      'Fast local rendering with vendored pdf.js — works after page load',
      '100% private: files never uploaded, no account, no watermark'
    ],
    steps: [
      'Click "Choose a PDF" or drag and drop your PDF file into the tool.',
      'Pick output format (JPG or PNG), quality, resolution scale, and optional page range.',
      'Click "Convert to Images" to render the selected pages locally.',
      'Preview the converted pages and download any single image you need.',
      'Click "Download All as ZIP" to save every converted page in one file.'
    ],
    faqs: [
      ['Is this PDF to JPG/PNG converter free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no daily limits.'],
      ['Are my PDF files uploaded to a server?', 'No. Conversion happens 100% in your browser. Your PDF never leaves your device.'],
      ['Can I convert only selected pages?', 'Yes. Enter a page range like 1-3,5 to convert only those pages, or leave it blank for all pages.'],
      ['Should I choose JPG or PNG?', 'Choose JPG for smaller file sizes (photos/scans). Choose PNG for lossless quality and sharp text or diagrams.'],
      ['Does it work on mobile phones?', 'Yes. The converter is mobile-friendly and works on modern Android, iPhone, and desktop browsers.'],
      ['Can I download all pages at once?', 'Yes. After conversion, use the "Download All as ZIP" button to save every page in one ZIP file.']
    ]
  },
  'free-image-cropper-resizer-rotate-aspect-ratio-tool': {
    tagline: 'Crop, resize, rotate, and export images in your browser — free, private, and no watermark.',
    intro: [
      'The Free Image Cropper Resizer & Aspect Ratio Tool helps you quickly prepare images for social posts, websites, documents, and profile photos. Everything runs locally in your browser, so your photos never get uploaded to a server.',
      'Drag to select the exact crop area, lock to popular aspect ratios like 1:1, 16:9, 4:5, or 9:16, rotate/flip, resize the output, and export as JPG, PNG, or WebP. It is fast, mobile-friendly, and free with no sign-up or watermark.'
    ],
    features: [
      'Drag-to-crop with freeform and preset aspect ratios (1:1, 4:5, 16:9, 9:16, 4:3, 3:2, custom)',
      'Resize final output by width/height with automatic proportions',
      'Rotate left/right and flip horizontally or vertically',
      'Export as JPG, PNG, or WebP with adjustable quality',
      'Optional circle crop export (PNG transparent corners) and 100% local processing'
    ],
    steps: [
      'Upload an image by clicking the chooser or dragging and dropping a file.',
      'Select an aspect ratio preset or choose Free/Custom, then drag on the image to set the crop area.',
      'Adjust output width/height, rotation, flip, format, and quality as needed.',
      'Click "Apply Crop / Resize" to generate the preview.',
      'Click "Download Image" to save the final image locally.'
    ],
    faqs: [
      ['Is this image cropper and resizer free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are my images uploaded anywhere?', 'No. All cropping and resizing happens 100% in your browser. Your image never leaves your device.'],
      ['Can I crop to Instagram or YouTube sizes?', 'Yes. Use presets like 1:1, 4:5, 9:16, and 16:9, or enter a custom ratio.'],
      ['Can I resize without cropping?', 'Yes. You can keep the full image crop and set a target width or height for the exported file.'],
      ['Does it support PNG and WebP?', 'Yes. You can export as JPG, PNG, or WebP and control quality for JPG/WebP.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on modern mobile and desktop browsers.']
    ]
  },
  'free-online-signature-generator-draw-download-png': {
    tagline: 'Draw or type a signature and download it as a transparent PNG — free, private, and local.',
    intro: [
      'The Free Online Signature Generator lets you create a digital signature by drawing on a canvas or typing your name in a handwritten style. Everything happens in your browser, so your signature image never leaves your device.',
      'Export as transparent PNG (or white background) at high resolution. Use it for documents, emails, invoices, PDFs, and digital forms. There is no sign-up, no watermark, no file upload, and no daily limit.'
    ],
    features: [
      'Draw signature with mouse, stylus, or finger on canvas',
      'Type signature in handwritten fonts with custom color',
      'Download as transparent PNG or white-background PNG',
      'Undo last stroke and clear canvas controls',
      'High-resolution export; 100% local, no uploads, no sign-up, no watermark'
    ],
    steps: [
      'Choose “Draw Signature” or “Type Signature” mode.',
      'Draw your signature on the canvas, or type your name and pick a color.',
      '(Draw mode) Use Undo to remove the last stroke or Clear to start over.',
      'Choose transparent or white background for export.',
      'Click “Download Signature PNG” to save the image locally.'
    ],
    faqs: [
      ['Is this signature generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Is my signature uploaded to a server?', 'No. The signature is created and exported 100% locally in your browser. Nothing is uploaded.'],
      ['Can I download a transparent PNG?', 'Yes. Choose “Transparent PNG” as the export background for a signature with no background.'],
      ['Can I type instead of drawing?', 'Yes. Use Type mode to generate a handwritten-style signature from text.'],
      ['Does it work on mobile phones?', 'Yes. The canvas works with touch, and the layout is responsive on mobile and desktop.']
    ]
  },
  'minecraft-circle-generator': {
    tagline: 'Generate perfect circles and ovals for your Minecraft builds — block coordinates, PNG export, 100% local.',
    intro: [
      'The Minecraft Circle Generator helps you create perfect circles and ovals for Minecraft builds. Whether you are building a tower, dome, pixel art, or a circular base, this tool gives you the exact block layout to follow in-game.',
      'Enter the width and height in blocks, choose outline or filled mode, adjust thickness, and click Generate. The green cells show which blocks to place. Click any block to see its coordinates. Export the grid as a PNG reference image. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate circles and ovals by width and height in blocks',
      'Adjustable outline thickness from 1 to 10 blocks',
      'Outline only or filled circle mode',
      'Click any block to see its X, Y, Z coordinates for in-game placement',
      'Export the circle grid as a PNG image; 100% client-side, no server'
    ],
    steps: [
      'Enter the circle width and height in blocks (for a perfect circle, keep them equal).',
      'Choose outline or filled mode and set the thickness.',
      'Click “Generate Circle” to see the block grid.',
      'Place blocks in Minecraft matching the green cells.',
      'Click any block for its coordinates, or download the grid as PNG.'
    ],
    faqs: [
      ['Is this Minecraft circle generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Do I need to upload my Minecraft world?', 'No. Nothing is uploaded. The circle grid is generated locally in your browser.'],
      ['Can I make ovals too?', 'Yes. Enter different width and height values to create an oval.'],
      ['Can I download the circle as an image?', 'Yes. Click “Download PNG” to save the circle grid as a reference image.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-sphere-generator': {
    tagline: 'Generate Minecraft sphere and dome layer-by-layer block layouts — exact coordinates, PNG export, 100% local.',
    intro: [
      'The Minecraft Sphere Generator helps you build perfect spheres and domes in Minecraft. Instead of guessing block placement, this tool calculates every horizontal layer (Y level) and shows you exactly which blocks to place.',
      'Choose full sphere or dome, set the radius in blocks, and click Generate. Each layer appears as a 2D grid — green cells are the blocks to place at that Y level. Click any block for its relative X, Y, Z coordinates. Export the full sphere as a PNG reference image. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate full spheres or half domes layer by layer',
      'Adjustable radius from 1 to 64 blocks',
      'Each Y layer shown as a 2D block grid',
      'Click any block for relative X, Y, Z coordinates',
      'Export all layers as a PNG reference image; 100% client-side'
    ],
    steps: [
      'Enter the sphere radius in blocks (larger = bigger sphere).',
      'Choose Full Sphere or Dome (half sphere) type.',
      'Click “Generate Sphere” to see all Y layers.',
      'Build each layer in Minecraft using the green blocks at the shown Y level.',
      'Click any block for coordinates, or download the full sphere as PNG.'
    ],
    faqs: [
      ['Is this Minecraft sphere generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can I make domes instead of full spheres?', 'Yes. Choose “Dome (half)” to generate only the top half of a sphere.'],
      ['Do I need to upload my Minecraft world?', 'No. Nothing is uploaded. All sphere layers are calculated locally in your browser.'],
      ['Can I download the sphere layout as an image?', 'Yes. Click “Download PNG” to save all layers as a reference image.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'among-us-kill-cooldown-calculator': {
    tagline: 'Plan Among Us imposter kills with cooldown timing, win math, and kills-per-window estimates.',
    intro: [
      'The Among Us Kill Cooldown Calculator helps imposters and lobby hosts understand kill cooldown timing. Enter the lobby cooldown, players left, impostors alive, and a time window to see how many kills are possible and how many kills are needed for imposter parity.',
      'It also estimates ideal minimum time for solo or team impostor kills. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device. Real matches still depend on meetings, sabotages, and positioning.'
    ],
    features: [
      'Calculate kills possible in a time window by cooldown',
      'See time for 2nd/3rd kill based on cooldown',
      'Kills needed for imposter parity/win',
      'Solo and team ideal minimum time estimate',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the lobby kill cooldown in seconds.',
      'Enter players left and impostors alive.',
      'Set a time window (for example 60 seconds).',
      'Click “Calculate”.',
      'Review kills possible, kills needed, and ideal timing.'
    ],
    faqs: [
      ['Is this Among Us kill cooldown calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is kill cooldown in Among Us?', 'Kill cooldown is the waiting time an imposter must wait after a kill before killing again. Lobby hosts can usually set it between 10 and 60 seconds.'],
      ['How many kills do impostors need to win?', 'Impostors win when the number of impostors is equal to the number of crewmates. This tool shows the kills needed for that parity.'],
      ['Does this guarantee a win strategy?', 'No. It is a timing/math helper. Real Among Us outcomes depend on vision, tasks, meetings, sabotages, and player decisions.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'pokemon-go-cp-calculator': {
    tagline: 'Calculate Pokemon GO CP and HP from base stats, IVs, and level using the official formula.',
    intro: [
      'The Pokemon GO CP Calculator calculates Combat Power (CP) and HP using Pokemon GO’s official formula. Enter base stats, individual values (IVs), and the Pokemon level to see the exact CP and HP instantly.',
      'This is useful for checking power-up results, comparing IVs, and planning evolutions. Everything runs locally in your browser — no login, no uploads, and no data leaves your device.'
    ],
    features: [
      'Calculate Pokemon GO CP and HP with the official formula',
      'Supports Pokemon levels 1 to 51 (including half levels)',
      'Attack/Defense/Stamina IV inputs (0-15)',
      'Shows IV total, IV %, and final stats',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the Pokemon base Attack, Defense, and Stamina.',
      'Enter IVs (0-15) and the Pokemon level (1-51).',
      'Click “Calculate CP”.',
      'Read CP, HP, IV %, and stat breakdown.',
      'Change level/IVs to compare power-ups or perfect IVs.'
    ],
    faqs: [
      ['Is this Pokemon GO CP calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Does this use the official Pokemon GO CP formula?', 'Yes. It uses the standard CP formula with the level CPM multiplier: CP = floor((Atk)×sqrt(Def)×sqrt(Sta)×CPM²/10), minimum 10.'],
      ['What IV range does Pokemon GO use?', 'Pokemon GO IVs range from 0 to 15 for Attack, Defense, and Stamina (total 45).'],
      ['Can I use this for power-up planning?', 'Yes. Change the level to see how CP and HP increase as you power up.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'ea-fc-squad-rating-calculator': {
    tagline: 'Calculate EA FC / FIFA Ultimate Team squad rating from 11 players and plan upgrades to hit your target.',
    intro: [
      'The EA FC / FIFA Ultimate Team Squad Rating Calculator helps you calculate your base squad rating from 11 player ratings. It shows the exact average, total rating points, and how many points you need to reach a target squad rating for SBCs or squad building.',
      'Enter each player rating, set your target rating, and get instant results. Everything runs locally in your browser — no login, no uploads, and no data leaves your device. Use it as a fast planning estimate before buying players in Ultimate Team.'
    ],
    features: [
      'Calculate base squad rating from 11 player ratings',
      'See exact average and total rating points',
      'Target squad rating planner with points needed',
      'Highest/lowest player rating summary',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the overall rating for all 11 players.',
      'Set your target squad rating (for example 85).',
      'Click “Calculate Squad Rating”.',
      'Check base rating, exact average, and total points.',
      'Use the points-needed result to plan cheap upgrades.'
    ],
    faqs: [
      ['Is this EA FC squad rating calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How is EA FC/FIFA squad rating calculated?', 'The base squad rating is the average of the 11 player overall ratings (commonly rounded down). In-game rating can also depend on rating distribution, so use this as a fast estimate.'],
      ['Can I use this for SBC squad rating requirements?', 'Yes. It is useful for planning SBC squads by estimating the total rating points needed to reach a target squad rating.'],
      ['Does this work for EA FC 24/25 and FIFA Ultimate Team?', 'Yes. The 11-player average method is useful across EA FC and FIFA Ultimate Team squad planning.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'call-of-duty-kd-ratio-calculator': {
    tagline: 'Calculate your Call of Duty K/D, KDA, and the kills needed to reach your target KD.',
    intro: [
      'The Call of Duty KD Ratio Calculator helps you track your performance by calculating your K/D ratio, KDA, and how many more kills you need to reach a target KD. It works for Warzone, Modern Warfare, and any Call of Duty mode where you know your kills, deaths, and assists.',
      'Enter your stats and target KD to get instant results. The tool also shows whether you are above or below your goal. Everything runs locally in your browser — no account login, no uploads, and no data leaves your device.'
    ],
    features: [
      'Calculate K/D ratio instantly from kills and deaths',
      'Calculate KDA using kills + assists over deaths',
      'See kills needed to reach a target K/D',
      'Works for Warzone, Modern Warfare, and other COD modes',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter your total kills and deaths.',
      'Optionally enter assists and a target K/D.',
      'Click “Calculate KD”.',
      'Check your K/D, KDA, and total eliminations.',
      'See how many kills you need (with no deaths) to hit your target KD.'
    ],
    faqs: [
      ['Is this Call of Duty KD calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How is K/D calculated in COD?', 'K/D is kills divided by deaths (K/D = Kills ÷ Deaths). If deaths are zero, your ratio is shown as your kill count.'],
      ['What is the difference between KD and KDA?', 'KD uses only kills and deaths. KDA usually includes assists: (Kills + Assists) ÷ Deaths.'],
      ['Does this work for Warzone and Modern Warfare?', 'Yes. Enter your stats manually and it works for Warzone, Modern Warfare, and other Call of Duty modes.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'league-of-legends-ability-haste-calculator': {
    tagline: 'Convert LoL ability haste to CDR% and calculate your real ability cooldown in seconds.',
    intro: [
      'The League of Legends Ability Haste Calculator converts ability haste into cooldown reduction percentage and shows your final cooldown for any base ability cooldown. Since Riot switched from old CDR to ability haste, this tool makes the math instant and clear.',
      'Enter your ability haste and base cooldown to see CDR%, final cooldown, seconds saved, and casts per 60 seconds. A quick reference table is included. Everything runs locally in your browser — no uploads, no sign-up, no data leaves your device.'
    ],
    features: [
      'Convert ability haste to cooldown reduction (CDR %)',
      'Calculate final cooldown from any base cooldown',
      'See seconds saved per cast and casts per 60 seconds',
      'Quick reference table for common haste values',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter your total ability haste.',
      'Enter the ability base cooldown in seconds.',
      'Click “Calculate Cooldown”.',
      'Read CDR%, final cooldown, and seconds saved.',
      'Use the reference table to compare common haste breakpoints.'
    ],
    faqs: [
      ['Is this LoL ability haste calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How do you convert ability haste to CDR?', 'Use the formula: CDR% = Ability Haste / (100 + Ability Haste) × 100. For example, 50 haste gives 33.33% CDR.'],
      ['Is ability haste the same as old CDR?', 'No. Old CDR was capped and linear. Ability haste has no hard cap and gives diminishing returns, which is why the formula uses 100 + haste.'],
      ['Does this work for ultimates and basic abilities?', 'Yes. Enter any base cooldown in seconds and the tool calculates the final cooldown from your ability haste.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'fortnite-storm-damage-calculator': {
    tagline: 'Estimate Fortnite storm damage per second by circle phase and see total HP lost over time.',
    intro: [
      'The Fortnite Storm Damage Calculator shows how much damage the storm deals per second in each circle phase and estimates your total HP loss based on how long you stay in it. It is a quick planning tool for rotations, heal management, and clutch endgames.',
      'Select the storm phase and enter seconds in storm to see damage per second and total damage. The tool also includes a quick phase table for reference. Everything runs locally in your browser — no uploads, no sign-up. Values are estimates and can vary by Fortnite mode or updates.'
    ],
    features: [
      'Storm damage per second by Fortnite circle phase',
      'Total storm damage estimate for seconds spent in storm',
      'Quick reference table from Circle 1 to final circle',
      'Mobile-friendly, fast calculator',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Choose the current storm circle phase.',
      'Enter how many seconds you expect to stay in the storm.',
      'Click Calculate to see DPS and total damage.',
      'Use the phase table to compare early vs late storm damage.',
      'Plan heals/rotations in-game (values are estimates; verify in-game).'
    ],
    faqs: [
      ['Is this Fortnite storm damage calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Is Fortnite storm damage the same in every mode?', 'Not always. Storm damage can vary by mode (Battle Royale, Zero Build, Ranked) and can change with updates. Use this as an estimate and verify in-game.'],
      ['Which storm circle does the most damage?', 'Later circles deal much more damage per second than early circles. The final circles can quickly eliminate you if you stay in the storm.'],
      ['Does this tool connect to my Fortnite account?', 'No. It is a simple browser calculator. No login, no uploads, and no game connection.'],
      ['Is my data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'valorant-edpi-calculator': {
    tagline: 'Calculate your Valorant eDPI, cm/360, and in/360 instantly — see how your sensitivity compares to pro ranges.',
    intro: [
      'The Valorant eDPI Calculator helps you find your true Valorant sensitivity by multiplying your mouse DPI by your in-game sensitivity. It also converts that into cm/360 and inches/360 so you know exactly how far you need to move your mouse for a full turn.',
      'Enter your DPI and Valorant sens to get instant results, plus a suggested sensitivity for a target eDPI and a simple pro-range indicator. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device.'
    ],
    features: [
      'Calculate Valorant eDPI (DPI × in-game sensitivity)',
      'See cm/360 and inches/360 for a full 360° turn',
      'Suggested sensitivity for a target eDPI',
      'Visual indicator vs common Valorant pro eDPI range',
      '100% client-side calculation; no signup, no uploads'
    ],
    steps: [
      'Enter your mouse DPI (for example 800).',
      'Enter your Valorant in-game sensitivity (for example 0.35).',
      'Optionally enter a target eDPI to get a suggested sensitivity.',
      'Click “Calculate eDPI” to see your eDPI, cm/360, and inches/360.',
      'Use the pro-range indicator and fine-tune in Valorant’s Range/Deathmatch.'
    ],
    faqs: [
      ['Is this Valorant eDPI calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is eDPI in Valorant?', 'eDPI means effective DPI. In Valorant it is calculated as mouse DPI multiplied by your in-game sensitivity (eDPI = DPI × sens).'],
      ['What eDPI do Valorant pros use?', 'Many Valorant pros fall around roughly 200–350 eDPI, but the best setting is the one you can aim with consistently. Use this as a reference, not a rule.'],
      ['How is cm/360 calculated for Valorant?', 'The calculator uses Valorant’s yaw value (0.07) to estimate how many centimeters you move for a 360° turn: cm/360 = 13062.86 / eDPI.'],
      ['Is my data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'minecraft-stack-calculator': {
    tagline: 'Convert Minecraft items to stacks (and back) instantly — with chest and shulker storage estimates.',
    intro: [
      'The Minecraft Stack Calculator converts any item count into full stacks plus leftover items, or turns stacks back into a total item count. It supports the common Minecraft stack sizes: 64 for most blocks/items, 16 for items like ender pearls and eggs, and 1 for unstackable tools and armor.',
      'It also estimates how many inventory slots, single chests, double chests, or shulker boxes you need to store the items. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device.'
    ],
    features: [
      'Convert total items into stacks + leftover items instantly',
      'Convert stacks + leftover back into total items',
      'Supports stack sizes 64, 16, and 1 (unstackable)',
      'Storage estimate for inventory, chests, double chests, shulkers',
      '100% client-side calculation; no signup, no uploads'
    ],
    steps: [
      'Choose Items → Stacks or Stacks → Items mode.',
      'Select the stack size (64, 16, or 1).',
      'Enter your item count (or stacks + leftover).',
      'Click Calculate to see stacks, leftover, and total items.',
      'Check the storage estimate to plan chests or shulkers.'
    ],
    faqs: [
      ['Is this Minecraft stack calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many items are in a Minecraft stack?', 'Most blocks and items stack to 64. Some items like ender pearls, eggs, snowballs, and signs stack to 16. Tools, armor, and potions do not stack (1).'],
      ['How many stacks fit in a chest?', 'A single chest has 27 slots and a double chest has 54 slots. With 64-stackable items, a double chest holds 3,456 items.'],
      ['Does this work for Java and Bedrock?', 'Yes. Stack sizes and inventory/chest slot counts are the same for Minecraft Java and Bedrock.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'minecraft-nether-portal-calculator': {
    tagline: 'Convert Overworld and Nether coordinates instantly (8:1) and build perfectly linked Minecraft portals.',
    intro: [
      'The Minecraft Nether Portal Calculator converts your Overworld coordinates to Nether coordinates (and back) using Minecraft’s exact 8:1 ratio. If your portals keep linking to the wrong place, this tool tells you the exact block coordinates where each portal should be built.',
      'Enter your X, Y, Z from either dimension, click calculate, and you get the matching coordinates in the other dimension plus a ready-to-use /tp command. Everything runs locally in your browser — no uploads, no sign-up, no game login, and no data leaves your device.'
    ],
    features: [
      'Convert Overworld → Nether coordinates using the real 8:1 ratio',
      'Convert Nether → Overworld coordinates instantly',
      'Shows exact portal build coordinates for both dimensions',
      'Copy-ready /tp command for Java/Bedrock-style coordinates',
      'One-click swap direction and reset; 100% client-side, no signup'
    ],
    steps: [
      'Choose whether you know your coordinates in the Overworld or the Nether.',
      'Enter your X, Y, and Z coordinates.',
      'Click “Calculate Portal Coordinates”.',
      'Read the matching Overworld and Nether portal locations.',
      'Build the Nether portal at the calculated X, Y, Z to link it cleanly (stay within 128 Nether blocks of the target).'
    ],
    faqs: [
      ['Is this Minecraft Nether portal calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the Nether portal coordinate formula?', 'Minecraft converts coordinates at an 8:1 ratio on X and Z: divide Overworld X/Z by 8 to get Nether coordinates, or multiply Nether X/Z by 8 to get Overworld coordinates. Y (height) stays the same.'],
      ['Why do my Minecraft portals link to the wrong place?', 'Mislinks happen when portals are too close in the destination dimension. Minecraft searches within 128 blocks in the Nether (1024 in the Overworld) for an existing portal. Build the portal at the exact calculated coordinates to force the correct link.'],
      ['Does this work for Java and Bedrock?', 'Yes. The 8:1 Overworld-to-Nether coordinate ratio is the same in Minecraft Java and Bedrock editions.'],
      ['Is any game data uploaded?', 'No. You just type coordinates. All calculations happen 100% locally in your browser and nothing is uploaded.']
    ]
  },
  'minecraft-xp-level-calculator': {
    tagline: 'Convert Minecraft XP to levels and back — exact XP needed, next-level progress, 100% local.',
    intro: [
      'The Minecraft XP / Level Calculator helps you quickly convert between experience points and player levels. Whether you are planning an enchantment setup or tracking your progress, this tool gives you exact numbers.',
      'Enter your current XP to see your level, or enter a target level to see the total XP required. The tool also shows how much XP you need for the next level and a progress bar. Everything is calculated locally in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert XP to Minecraft level instantly',
      'Convert level to total XP required',
      'See XP needed for the next level',
      'Visual progress bar to next level',
      '100% client-side calculation; no server, no sign-up'
    ],
    steps: [
      'Choose “XP → Level” or “Level → XP” mode.',
      'Enter your XP value or target level.',
      'Click “Calculate” to see the result.',
      'Read the level, total XP, XP for next level, and progress percentage.',
      'Use the progress bar to see how close you are to the next level.'
    ],
    faqs: [
      ['Is this Minecraft XP calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Does it work for all Minecraft versions?', 'Yes. It uses the standard Minecraft XP formula used across most versions.'],
      ['Can I calculate XP for level 100?', 'Yes. The calculator supports high levels using the standard XP formula.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-name-generator': {
    tagline: 'Generate cool, unique Minecraft usernames and gamertags — pick style, set length, copy to clipboard.',
    intro: [
      'The Minecraft Name Generator helps you create cool, unique usernames for your Minecraft account. Whether you want something OG, cute, fantasy, or pro-style, this tool generates names you can use right away.',
      'Pick a style, set the length (3-16 characters), and click Generate. Twelve names appear at once — click any name to copy it to your clipboard. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate 12 unique Minecraft usernames at once',
      'Choose style: Mixed, Cool, Cute, OG, Fantasy, Pro',
      'Set custom username length (3-16 characters)',
      'Click to copy any name to clipboard',
      '100% client-side generation; no server'
    ],
    steps: [
      'Choose a username style from the dropdown.',
      'Set the desired name length (3 to 16 characters).',
      'Click Generate to see 12 name suggestions.',
      'Click any name to copy it to your clipboard.',
      'Use the copied name when creating your Minecraft account.'
    ],
    faqs: [
      ['Is this Minecraft name generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are the names checked for availability?', 'No. The generator creates suggestions; you still need to check availability on Minecraft.'],
      ['Can I generate OG (short) names?', 'Yes. Choose the OG style and set a short length like 3-4 characters.'],
      ['Is my data sent to a server?', 'No. All names are generated 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-sensitivity-converter': {
    tagline: 'Convert mouse sensitivity between Minecraft and other games — CS:GO, Valorant, Fortnite, Apex, Overwatch.',
    intro: [
      'The Minecraft Sensitivity Converter helps you match your mouse sensitivity across games. Whether you are moving from CS:GO, Valorant, Fortnite, Apex Legends, or Overwatch 2 to Minecraft (or vice versa), this tool gives you the converted sensitivity instantly.',
      'Pick the source game, enter your sensitivity, pick the target game, and click Convert. The result shows your equivalent sensitivity so your aim feels the same everywhere. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert sensitivity from any game to Minecraft',
      'Convert Minecraft sensitivity to other games',
      'Supports CS:GO/CS2, Valorant, Fortnite, Apex, Overwatch 2',
      'Custom multiplier option for any game',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Select the source game from the “From” dropdown.',
      'Select the target game from the “To” dropdown.',
      'Enter your sensitivity value.',
      'Click Convert to see the converted sensitivity.',
      'Use the result in your target game settings.'
    ],
    faqs: [
      ['Is this Minecraft sensitivity converter free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are the multipliers accurate?', 'They are approximate standard multipliers. Fine-tune in-game to match your muscle memory.'],
      ['Can I convert from Minecraft to CS:GO?', 'Yes. Select Minecraft as “From” and CS:GO/CS2 as “To.”'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-breeding-calculator': {
    tagline: 'Calculate food needed to breed Minecraft animals and grow babies — plan your farm exactly.',
    intro: [
      'The Minecraft Breeding Calculator helps you plan your animal farm. Choose the animal, enter how many babies you want, and get the exact food items and parent pairs needed.',
      'Supports cow, sheep, pig, chicken, wolf, cat, horse, rabbit, axolotl, and turtle. Each breed needs 2 food items (one per parent) and produces 1 baby. Babies take about 20 minutes to grow into adults. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate food needed for target number of babies',
      'Supports cow, sheep, pig, chicken, wolf, cat, horse, rabbit, axolotl, turtle',
      'Shows parent pairs and food items needed',
      'Shows baby growth time and breed cooldown',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Select the animal from the dropdown.',
      'Enter the number of babies you want.',
      'Click Calculate to see food needed, pairs, growth time, and cooldown.',
      'Gather the food items and breed the animals in-game.',
      'Wait for babies to grow (about 20 minutes).'
    ],
    faqs: [
      ['Is this Minecraft breeding calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many food items per breed?', 'Each breed needs 2 food items (1 per parent) and produces 1 baby.'],
      ['How long do babies take to grow?', 'About 20 minutes (1 in-game day) to grow into adults.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-seed-analyzer': {
    tagline: 'Analyze Minecraft world seeds, convert block↔chunk coordinates, and get structure hints.',
    intro: [
      'The Minecraft Seed Analyzer helps you understand your world seed and convert block coordinates to chunk coordinates. Enter a number or text seed to see its type and structure hints.',
      'Supports both numeric seeds and text seeds (hashed to a number). The block→chunk converter divides block coords by 16 and floors to get chunk coords. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Analyze any Minecraft world seed (number or text)',
      'Convert block coordinates to chunk coordinates',
      'Get structure hints based on seed',
      'Shows seed type (positive/negative)',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter your Minecraft world seed (number or text).',
      'Click Analyze Seed to see seed type and structure hints.',
      'Use the Block → Chunk converter to find chunk coordinates.',
      'Divide block X/Z by 16 and floor to get chunk X/Z.',
      'Explore in-game to confirm structure locations.'
    ],
    faqs: [
      ['Is this Minecraft seed analyzer free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can I analyze text seeds?', 'Yes. Text seeds are hashed to a number for analysis.'],
      ['How do I convert blocks to chunks?', 'Chunks are 16×16 blocks. Divide block coords by 16 and floor the result.'],
      ['Is my data sent to a server?', 'No. All analysis happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-enchantment-calculator': {
    tagline: 'Calculate Minecraft enchantment XP cost, lapis lazuli cost, and bookshelves needed.',
    intro: [
      'The Minecraft Enchantment Calculator helps you prepare for the enchantment table. Enter an enchantment level (1-30) to see the XP levels needed, lapis lazuli cost, and bookshelves required.',
      'Also convert the number of bookshelves you have into the maximum enchantment level you can reach. Level 30 needs 15 bookshelves. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate XP levels needed for enchantment level 1-30',
      'Show lapis lazuli cost (1-3)',
      'Show bookshelves needed for the level',
      'Convert bookshelves to max enchantment level',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter the enchantment level you want (1 to 30).',
      'Click Calculate to see XP cost, lapis cost, and bookshelves needed.',
      'Enter your available bookshelves to see the max enchantment level.',
      'Gather XP, lapis, and bookshelves, then enchant in-game.',
      'Remember: enchantment results are random.'
    ],
    faqs: [
      ['Is this Minecraft enchantment calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many bookshelves for level 30?', 'You need 15 bookshelves around the enchantment table for level 30 enchantments.'],
      ['Is the lapis cost exact?', 'Lapis cost is 1-3 and scales with the enchantment level shown in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-coordinate-distance': {
    tagline: 'Calculate the distance between two block coordinates in Minecraft.',
    intro: [
      'The Minecraft Coordinate Distance calculator helps you find the distance between two sets of block coordinates. Enter two points to get the 3D distance, horizontal distance, and vertical difference.',
      'Also includes nether conversion: nether X/Z = overworld ÷ 8, and overworld X/Z = nether × 8. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate 3D distance between two block coordinates',
      'Show horizontal (XZ) distance and vertical difference',
      'Show ΔX / ΔY / ΔZ deltas',
      'Nether conversion (÷8 overworld → nether)',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter the X, Y, Z coordinates of point 1.',
      'Enter the X, Y, Z coordinates of point 2.',
      'Click Calculate to see 3D distance, horizontal distance, and vertical difference.',
      'Enter an overworld X/Z to convert it to nether coordinates.',
      'Use the results to plan travel and nether portals in-game.'
    ],
    faqs: [
      ['Is this Minecraft coordinate distance calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the formula for 3D distance?', 'Distance = √(ΔX² + ΔY² + ΔZ²). Horizontal distance uses only X and Z.'],
      ['How does nether conversion work?', 'Nether = Overworld ÷ 8 for X and Z. Overworld = Nether × 8. Y is unchanged.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-server-status': {
    tagline: 'Save and format Minecraft server addresses with direct connect links.',
    intro: [
      'The Minecraft Server Status tool helps you save your favorite Minecraft server addresses and format them for direct connect. Browsers cannot ping game ports directly, so live status is not checked — you record and store servers yourself.',
      'Add a server address and port to get a direct connect string. Saved servers stay in your browser localStorage only — nothing is uploaded. Everything runs in your browser — no sign-up, no watermark.'
    ],
    features: [
      'Save Minecraft server addresses and ports locally',
      'Format direct connect strings (address:port)',
      'Remove saved servers anytime',
      'Stored in browser localStorage only',
      '100% client-side; no server contact'
    ],
    steps: [
      'Enter the server address (e.g. play.example.com).',
      'Enter the port (default 25565).',
      'Click Add server to save and see the direct connect string.',
      'Use the direct connect string in a compatible launcher.',
      'Remove servers you no longer need from the saved list.'
    ],
    faqs: [
      ['Is this Minecraft server status tool free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can it check live server status?', 'No. Browsers cannot ping game ports directly, so status is recorded by you, not fetched live.'],
      ['Where are saved servers stored?', 'In your browser localStorage only. Clearing site data removes them.'],
      ['Is my data sent to a server?', 'No. Nothing is uploaded or contacted.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-robux-calculator': {
    tagline: 'Convert Robux to USD and USD to Robux with Premium payout estimates.',
    intro: [
      'The Roblox Robux Calculator helps you convert Robux to US dollars and back. Whether you want to know how much your Robux balance is worth in USD, or how many Robux you get for a dollar amount, this tool gives you the answer instantly.',
      'It uses the standard rate of 80 Robux = $1 USD and also shows an estimated Roblox Premium payout (about 30% more). Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert Robux to USD (80 Robux = $1)',
      'Convert USD to Robux',
      'Shows Roblox Premium payout estimate (~30% more)',
      'Works both directions instantly',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Choose Robux → USD or USD → Robux using the tabs.',
      'Enter the amount you want to convert.',
      'Click Calculate to see the converted value.',
      'Check the Premium payout estimate if you have Roblox Premium.',
      'Use the result to plan your Robux purchases or sales.'
    ],
    faqs: [
      ['Is this Roblox robux calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the conversion rate?', 'The standard rate used is 80 Robux = $1 USD. Actual purchase rates may vary by region and method.'],
      ['Does it include Roblox Premium?', 'Yes. It shows an estimated Premium payout of about 30% more than the standard rate.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-username-generator': {
    tagline: 'Generate cool, unique Roblox usernames with style filters.',
    intro: [
      'Need a Roblox username that stands out? The Roblox Username Generator helps you create cool, unique, and available-sounding usernames in seconds. Choose from styles like Mixed, Cool, Cute, OG, Aesthetic, and Pro, set your preferred length, and get instant suggestions.',
      'All generation happens 100% in your browser — no uploads, no sign-up, no watermark. Click Copy to save any name you like.'
    ],
    features: [
      'Multiple username styles: Mixed, Cool, Cute, OG, Aesthetic, Pro',
      'Adjustable length (3–20 characters)',
      'Copy any generated name to clipboard',
      '12 instant suggestions per click',
      '100% local; no uploads, no sign-up'
    ],
    steps: [
      'Pick a username style from the dropdown.',
      'Set the desired length (3–20 characters).',
      'Click Generate to see 12 suggestions.',
      'Click Copy on any name you like to save it to clipboard.',
      'Generate again for more options.'
    ],
    faqs: [
      ['Is the Roblox username generator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Can I copy the generated names?', 'Yes. Each suggestion has a Copy button to save it to your clipboard.'],
      ['What is the Roblox username length limit?', 'Roblox usernames must be 3–20 characters. The generator respects this range.'],
      ['Is my data sent to a server?', 'No. All generation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-game-pass-profit-calculator': {
    tagline: 'Calculate Robux profit after Roblox 30% marketplace fee.',
    intro: [
      'Selling game passes on Roblox? Roblox takes a 30% marketplace fee on every sale. The Roblox Game Pass Profit Calculator helps you figure out exactly how much Robux you keep after the fee, so you can price your passes and predict your earnings accurately.',
      'Enter your game pass price and expected number of sales, and get instant results: gross revenue, Roblox fee, and your net profit. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate gross revenue from game pass sales',
      'Shows Roblox 30% marketplace fee',
      'Shows your net profit (70% you keep)',
      'Profit per sale breakdown',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your game pass price in Robux.',
      'Enter the expected number of sales.',
      'Click Calculate to see the results.',
      'Review gross revenue, Roblox fee, and net profit.',
      'Check profit per sale to set your pricing.'
    ],
    faqs: [
      ['Is this Roblox game pass profit calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What fee does Roblox charge?', 'Roblox takes a 30% marketplace fee on game pass and clothing sales. You keep 70%.'],
      ['Does it include Roblox Premium payout?', 'No. This calculates the standard 70/30 split. Premium payouts may differ.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-fps-estimator': {
    tagline: 'Estimate Roblox FPS from GPU, CPU, RAM, and graphics settings.',
    intro: [
      'Wondering what FPS you will get in Roblox? The Roblox FPS Performance Estimator gives you a quick estimate based on your GPU tier, CPU tier, RAM, and graphics quality settings. Since Roblox is mostly single-threaded and CPU-bound, the estimator weighs CPU heavily while still factoring in GPU and RAM.',
      'Pick your hardware tier and graphics setting, then click Estimate to see your approximate FPS and a smooth / good / playable / low verdict. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Estimate FPS from GPU, CPU, RAM, and graphics tier',
      'Shows smooth / good / playable / low verdict',
      'Accounts for Roblox being CPU-bound',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Select your GPU tier (Low, Mid, High, Ultra).',
      'Select your CPU tier (Low, Mid, High).',
      'Select your RAM amount (4, 8, 16, 32 GB).',
      'Select graphics quality (Low, Medium, High).',
      'Click Estimate to see your FPS and verdict.'
    ],
    faqs: [
      ['Is this Roblox FPS estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is the FPS estimate accurate?', 'It is an approximation based on typical hardware performance. Actual FPS varies by game, server, resolution, and background apps.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'roblox-devex-calculator': {
    tagline: 'Estimate USD payout from Robux via Roblox DevEx.',
    intro: [
      'Roblox Developer Exchange (DevEx) lets creators cash out earned Robux for real money. The Roblox DevEx Calculator estimates how much USD you will receive based on the current DevEx rate of about $0.0035 per Robux (~$3.50 per 1,000 Robux).',
      'Enter your Robux amount to see the estimated USD payout. It also reminds you of the 100,000 Robux minimum payout requirement. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert Robux to USD at DevEx rate (~$0.0035 per Robux)',
      'Shows payout per 1,000 Robux',
      'Highlights 100,000 Robux minimum payout rule',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the amount of Robux you want to cash out.',
      'Click Calculate to see the estimated USD payout.',
      'Check the rate used (per 1,000 Robux).',
      'Review the 100,000 Robux minimum requirement note.',
      'Adjust the amount and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox DevEx calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is the DevEx rate?', 'About $0.0035 per Robux (~$3.50 per 1,000 Robux). The actual rate may change over time.'],
      ['How is DevEx different from buying Robux?', 'Buying uses ~80 Robux = $1. DevEx pays out at ~$0.0035 per Robux (~285 Robux = $1) and is only for developers cashing out earned Robux.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-ping-estimator': {
    tagline: 'Estimate Roblox ping by server region and connection type.',
    intro: [
      'Lag can ruin a Roblox game. The Roblox Ping / Latency Estimator helps you estimate how much latency to expect when connecting to Roblox servers in different regions, based on your internet connection type.',
      'Pick your server region and connection type, then click Estimate to see your approximate ping in milliseconds and an experience verdict. Everything runs in your browser — no uploads, no sign-up, no watermark. Note: browsers cannot ping game ports directly, so this is an estimate, not a live measurement.'
    ],
    features: [
      'Estimate ping to Roblox server regions',
      'Adjusts for connection type (fiber, cable, DSL, mobile, Wi-Fi)',
      'Shows excellent / good / fair / poor / very poor verdict',
      'Instant estimate with one click',
      '100% local; no server, no live ping'
    ],
    steps: [
      'Select your Roblox server region from the dropdown.',
      'Select your internet connection type.',
      'Click Estimate to see the estimated ping.',
      'Review the ping in ms and experience verdict.',
      'Switch region or connection to compare results.'
    ],
    faqs: [
      ['Is this Roblox ping estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is this a live ping test?', 'No. Browsers cannot ping game ports directly, so this is an estimate based on typical latency. For real-time ping, press Shift+F3 in Roblox.'],
      ['Which Roblox regions are supported?', 'US East, US West, Europe (London/Frankfurt), Asia Pacific (Singapore/Tokyo), and South America (São Paulo).'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-limited-item-value-calculator': {
    tagline: 'Estimate Roblox limited item value from RAP and demand.',
    intro: [
      'Trading Roblox limited items? The Roblox Limited Item Value Calculator helps you estimate an item’s value from its RAP (Recent Average Price) and current demand level. Whether you are buying, selling, or trading, you get a quick sense of what a limited item is worth.',
      'Enter the RAP and pick a demand level to see the estimated value and a low–high range. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Estimate limited item value from RAP',
      'Adjusts for demand (Low, Medium, High, Extreme)',
      'Shows estimated value and range',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the item’s RAP (Recent Average Price) in Robux.',
      'Pick the demand level (Low, Medium, High, Extreme).',
      'Click Estimate to see the result.',
      'Review the estimated value and value range.',
      'Use the range as a rough guide for trading.'
    ],
    faqs: [
      ['Is this Roblox limited item value calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is RAP?', 'RAP stands for Recent Average Price — Roblox’s average price for a limited item over time.'],
      ['Is the estimated value accurate?', 'No. Actual trading value depends on buyer demand, stock, and recent sales. Use this as a rough guide only.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-group-funds-splitter': {
    tagline: 'Split Roblox group Robux funds evenly among members.',
    intro: [
      'Managing Roblox group funds? The Roblox Group Funds Splitter helps you divide group Robux evenly among members. Enter the total funds and number of members, and see exactly how much each member gets, plus any remainder that cannot be distributed.',
      'Robux are whole numbers, so the tool handles the remainder correctly. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Split group Robux funds evenly among members',
      'Shows each member’s share and remainder',
      'Handles whole-number Robux correctly',
      'Instant calculation with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the total group funds in Robux.',
      'Enter the number of members to split among.',
      'Click Split Evenly to see the result.',
      'Review each member’s share and any remainder.',
      'Adjust the numbers and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox group funds splitter free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it handle remainders?', 'Yes. Since Robux are whole numbers, any leftover Robux that cannot be divided evenly is shown as a remainder.'],
      ['Does it send group funds anywhere?', 'No. This tool only does the math locally. Actual group payouts are handled by Roblox.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-trade-calculator': {
    tagline: 'Check if a Roblox trade is fair by comparing item values.',
    intro: [
      'Trading Roblox limited items? The Roblox Trade Calculator helps you check if a trade is fair. Enter the value of items you give and the value of items you receive, and see the difference plus a fairness verdict.',
      'A fair trade has roughly equal value on both sides. If you receive more value than you give, it is good for you. If you give more, it is bad for you. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Compare value you give vs. value you get',
      'Shows difference in Robux',
      'Verdict: fair / good for you / bad for you',
      'Instant check with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the total value of items you are giving (Robux).',
      'Enter the total value of items you are receiving (Robux).',
      'Click Check Trade to see the result.',
      'Review the difference and fairness verdict.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox trade calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What counts as a fair trade?', 'A trade is fair when the value given and received are within about 10% of each other.'],
      ['Does it execute trades?', 'No. This tool only calculates fairness. You still need to complete the trade in Roblox yourself.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-outfit-cost-calculator': {
    tagline: 'Calculate total Robux cost of a Roblox avatar outfit.',
    intro: [
      'Building a Roblox avatar outfit? The Roblox Avatar Outfit Cost Calculator helps you add up the cost of shirt, pants, t-shirt, and accessories in Robux. See the total cost at a glance before you buy.',
      'Enter the price of each item (or 0 if you already own it) and get the total instantly. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Add shirt, pants, t-shirt, and accessories prices',
      'Shows total outfit cost in Robux',
      'Per-item cost breakdown',
      'Instant total with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the shirt price in Robux (or 0).',
      'Enter the pants price in Robux (or 0).',
      'Enter the t-shirt price in Robux (or 0).',
      'Enter the accessories price in Robux (or 0).',
      'Click Total Cost to see the outfit total.'
    ],
    faqs: [
      ['Is this Roblox outfit cost calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it include Roblox Premium discount?', 'No. It shows the raw sum of entered prices. Premium discounts may apply in the catalog.'],
      ['Can I calculate for multiple outfits?', 'Yes. Just change the values and recalculate for a new outfit.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-vbucks-calculator': {
    tagline: 'Convert V-Bucks to USD and USD to V-Bucks with pack estimates.',
    intro: [
      'Wondering how much your Fortnite V-Bucks are worth in dollars? The Fortnite V-Bucks Calculator converts V-Bucks to USD and back, using the standard rate of 1,000 V-Bucks ≈ $7.99. It also shows which V-Bucks packs you can afford with your amount.',
      'Pick a direction, enter your amount, and click Calculate to see the converted value and pack estimates. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert V-Bucks to USD (1,000 V-Bucks ≈ $7.99)',
      'Convert USD to V-Bucks',
      'Shows affordable pack estimates',
      'Works both directions instantly',
      '100% local calculation; no server'
    ],
    steps: [
      'Choose V-Bucks → USD or USD → V-Bucks using the tabs.',
      'Enter the amount you want to convert.',
      'Click Calculate to see the converted value.',
      'Check the pack estimates to see what you can afford.',
      'Use the result to plan your V-Bucks purchase.'
    ],
    faqs: [
      ['Is this Fortnite V-Bucks calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is the conversion rate?', 'The standard rate used is 1,000 V-Bucks ≈ $7.99 USD. Actual pack prices vary by region and platform.'],
      ['Does it show pack prices?', 'Yes. It shows standard pack prices and whether each pack is affordable with your amount.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-name-generator': {
    tagline: 'Generate random Fortnite-style gamertags and usernames.',
    intro: [
      'Need a fresh Fortnite display name? The Fortnite Name Generator creates random Fortnite-style gamertags and usernames in several styles — classic, compound, short, mythic, and stylized.',
      'Pick how many names you want, click Generate, and copy your favorite with one click. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Generate random Fortnite-style gamertags',
      'Multiple styles: classic, compound, short, mythic, stylized',
      'Choose how many names to generate',
      'One-click copy to clipboard',
      '100% local; no server'
    ],
    steps: [
      'Choose how many names to generate (5, 10, 20, or 50).',
      'Click Generate to see the names.',
      'Browse the generated Fortnite-style gamertags.',
      'Click Copy next to any name you like.',
      'Check availability in Fortnite before claiming.'
    ],
    faqs: [
      ['Is this Fortnite name generator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Are the names available in Fortnite?', 'Availability is not guaranteed. Check the name in Fortnite before trying to claim it.'],
      ['How long can a Fortnite name be?', 'Fortnite display names can be up to 16 characters. Some longer generated names may need to be shortened.'],
      ['Is my data sent to a server?', 'No. All generation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-sensitivity-converter': {
    tagline: 'Convert Fortnite sensitivity to eDPI, cm/360, and other-game equivalents.',
    intro: [
      'Want to know your Fortnite eDPI or cm/360? The Fortnite Sensitivity Converter turns your sensitivity X/Y and DPI into eDPI, cm per 360°, inches per 360°, and a speed rating. It also shows approximate equivalents in CS2, Valorant, Apex Legends, Overwatch 2, and Rainbow Six Siege.',
      'Enter your sens and DPI, click Convert, and see your mouse speed at a glance. Cross-game numbers are estimates — always verify in-game. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Convert Fortnite sens X/Y to eDPI',
      'Shows cm/360° and inches/360°',
      'Speed category (very fast to very slow)',
      'Approximate cross-game equivalents',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your Fortnite sensitivity X and Y.',
      'Enter your mouse DPI.',
      'Click Convert to see eDPI, cm/360°, and speed.',
      'Review approximate equivalents in other games.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite sensitivity converter free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is eDPI?', 'eDPI = in-game sensitivity × mouse DPI. It is a single number that represents your effective sensitivity.'],
      ['What is cm/360°?', 'cm/360° is how many centimeters you move your mouse to turn 360 degrees in-game. Lower means faster turning.'],
      ['Are cross-game conversions accurate?', 'No. They are approximate because each game handles mouse input differently. Always verify in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-storm-timer': {
    tagline: 'Countdown timer for Fortnite storm circle phases.',
    intro: [
      'Losing track of the storm? The Fortnite Storm Circle Timer lets you set a countdown for any storm circle phase, with a reference table of typical phase durations and storm damage per second.',
      'Pick a phase preset or enter your own minutes and seconds, start the countdown, and get notified when time is up. Timings vary by match, so this is a reference tool — always check in-game. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Countdown timer for any storm phase',
      'Preset storm circle 1-7 timings',
      'Shows storm damage per phase',
      'Start, stop, reset controls',
      '100% local; no server, no live game data'
    ],
    steps: [
      'Choose a storm circle preset or enter your own minutes and seconds.',
      'Click Start to begin the countdown.',
      'Watch the timer count down to zero.',
      'Click Stop or Reset as needed.',
      'Use the reference table to compare phase durations.'
    ],
    faqs: [
      ['Is this Fortnite storm timer free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it read live storm data from Fortnite?', 'No. Fortnite storm timings are not exposed publicly, and they vary by match and mode. Set your own countdown manually.'],
      ['Are the preset timings accurate?', 'They are typical reference values. Actual storm timing differs between Battle Royale, Zero Build, Ranked, and updates. Verify in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-xp-calculator': {
    tagline: 'Convert Fortnite total XP to level and target level to XP needed.',
    intro: [
      'Trying to hit level 100 in Fortnite? The Fortnite XP / Level Calculator converts your total XP into your current level, shows how much XP you have into the current level, how much is needed for the next level, and draws a progress bar.',
      'You can also enter a target level to see the total XP needed and how much XP remains. Using 80,000 XP per level as the baseline. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Convert total XP to Fortnite level',
      'Shows XP into current level and XP for next level',
      'Progress bar to next level',
      'Target level: total XP needed and XP remaining',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your total Fortnite XP earned.',
      'Click Calculate to see your current level and progress.',
      'Review XP into current level and XP needed for next level.',
      'Enter a target level to see total XP needed and XP remaining.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite XP calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['How much XP is one Fortnite level?', 'The baseline used is 80,000 XP per level. Exact XP per level can vary by season, chapter, and mode.'],
      ['Does it read my real Fortnite XP?', 'No. Enter your XP manually — this tool does not connect to your Epic account or read live data.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-materials-calculator': {
    tagline: 'Calculate wood, brick, and metal needed for Fortnite builds.',
    intro: [
      'Running low on materials mid-build? The Fortnite Build Materials Calculator helps you plan ahead. Enter how many walls, ramps, floors, and roofs you want to build, and see the total wood, brick, and metal needed.',
      'Each structure piece costs 10 of its material. Get a per-piece breakdown and a grand total so you know exactly what to farm. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Calculate wood, brick, and metal for builds',
      'Inputs for walls, ramps, floors, roofs',
      'Per-piece cost breakdown',
      'Total pieces and total materials',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the number of walls you plan to build.',
      'Enter the number of ramps, floors, and roofs.',
      'Click Calculate to see the totals.',
      'Review the per-piece breakdown and grand total.',
      'Adjust the counts and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite materials calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['How much material is one build piece?', 'Each structure piece (wall, ramp, floor, roof) costs 10 wood, 10 brick, or 10 metal depending on the material you choose.'],
      ['Does it track my real materials?', 'No. Enter the piece counts manually — this tool does not connect to your Fortnite account or read live data.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-ping-estimator': {
    tagline: 'Estimate Fortnite ping by server region and connection type.',
    intro: [
      'Lag can cost you a build fight. The Fortnite Ping / Latency Estimator helps you estimate how much latency to expect when connecting to Fortnite servers in different regions, based on your internet connection type.',
      'Pick your server region and connection type, click Estimate, and see your approximate ping in milliseconds plus a quality verdict. Everything runs in your browser — no uploads, no sign-up, no watermark. Note: browsers cannot ping game ports directly, so this is an estimate, not a live measurement.',
    ],
    features: [
      'Estimate ping to Fortnite server regions',
      'Adjusts for connection type (fiber, cable, DSL, mobile, Wi-Fi)',
      'Shows excellent / good / fair / poor / very poor verdict',
      'Instant estimate with one click',
      '100% local estimate; no server, no live ping'
    ],
    steps: [
      'Select your Fortnite server region from the dropdown.',
      'Select your internet connection type.',
      'Click Estimate to see the estimated ping.',
      'Review the ping in ms and quality verdict.',
      'Switch region or connection to compare results.'
    ],
    faqs: [
      ['Is this Fortnite ping estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is this a live ping test?', 'No. Browsers cannot ping game ports directly, so this is an estimate based on typical latency. For real-time ping, enable net debug stats in Fortnite settings.'],
      ['Which Fortnite regions are supported?', 'North America East, North America West, Europe, Brazil, Asia, Oceania, Middle East, and South America.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-island-code-validator': {
    tagline: 'Validate and format Fortnite Creative island codes.',
    intro: [
      'Found a Fortnite Creative island code and want to check if it is formatted correctly? The Fortnite Island Code Validator validates and formats island codes into the standard XXXX-XXXX-XXXX pattern.',
      'Paste your code, click Validate, and get an instant valid / invalid verdict plus a copy-ready formatted code. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Validate Fortnite island code format',
      'Auto-format 12 digits into XXXX-XXXX-XXXX',
      'Shows valid / invalid verdict',
      'One-click copy to clipboard',
      '100% local; no server'
    ],
    steps: [
      'Paste or type the island code into the input box.',
      'Click Validate to check the format.',
      'Review the valid / invalid verdict.',
      'Copy the formatted code with one click.',
      'Use the code in Fortnite Creative to join the island.'
    ],
    faqs: [
      ['Is this Fortnite island code validator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is a Fortnite island code?', 'An island code is a 12-digit code (XXXX-XXXX-XXXX) used in Fortnite Creative to join a published player-made island.'],
      ['Does it check if the island exists?', 'No. It only validates the code format. It does not verify whether the island is published or exists in Fortnite.'],
      ['Is my data sent to a server?', 'No. All validation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },

  'flipkart-shipping-label-crop-tool': {
    tagline: 'Crop Flipkart label PDFs down to clean shipping labels without clipping a barcode.',
    intro: [
      'A Flipkart label PDF is built for a printer, not for a 4x6 thermal roll. Each page usually carries the shipping label plus a tax-invoice block, wide white margins, and sometimes a second label on the same sheet. Printing that page as-is wastes label paper, and cutting it by eye with scissors is how barcodes and pin codes get sliced in half.',
      'This tool reads the PDF in your browser, finds the "Shipping/Customer Address" anchor on every page, and snaps each crop to a real empty band of white space instead of a guessed pixel height. The tax-invoice section is detected from its own heading and left out of your label file, while the barcode, AWB number, address and order details stay complete. Nothing is uploaded: the file is read by JavaScript on your device, so it works even with mobile data switched off.'
    ],
    features: [
      ['Anchors plus white-space detection', 'The label count comes from Flipkart\'s own address heading, and every crop edge lands on an empty band of the page, so text and barcodes are never cut.'],
      ['Automatic invoice separation', 'When a page also holds a tax invoice, the tool cuts the label just above the invoice heading and only then trims the margins.'],
      ['Adjustable crop boxes', 'Every preview opens a drag-and-resize editor with a reset button, so a new Flipkart template can still be cropped exactly by hand.'],
      ['Sharp, vector PDF output', 'The export sets a real crop box on the original PDF page instead of taking a screenshot, so small text and barcodes stay crisp at any print size.'],
      ['A4 sheets or PNG images', 'Print 2, 4, 6 or 8 labels per A4 sheet, or download every label as a high-resolution PNG inside one ZIP.'],
      ['No upload, no login, no limit', 'The PDF never leaves your device. There is no account, no watermark, no daily cap and no login popup after the download.']
    ],
    steps: [
      'Download the label PDF from Flipkart Seller Hub and drop it into the tool, or tap the file picker on your phone.',
      'Wait for the page previews: each detected label is listed with its page number and, when printed, the AWB or SKU it contains.',
      'Open Adjust crop on any preview that looks wrong and drag the box; the shaded area shows exactly what will be exported.',
      'Choose what to keep (labels only, or labels plus invoices) and sort by page order, SKU or AWB if your packing table needs it.',
      'Pick an output — cropped PDF, A4 sheet PDF or PNG ZIP — and tap Build my file. The download starts on your device.'
    ],
    faqs: [
      ['Is this Flipkart label crop tool free?', 'Yes. Every feature is free, with no sign-up, no watermark and no limit on the number of PDFs you process.'],
      ['Do you upload my Flipkart label PDF?', 'No. The PDF is opened with a bundled copy of pdf.js inside this browser tab. There is no API call and no server copy, so customer names, phone numbers and addresses stay on your device.'],
      ['Will the crop cut the barcode or address?', 'The automatic crop keeps all printed content of the label and only removes white space outside it, plus the invoice block below it. If a new template confuses the detection, the Adjust crop editor lets you place the box yourself.'],
      ['Does it only work with 4x6 thermal labels?', 'No. The tool crops to the actual label content, so the same file prints on a 4x6 thermal printer, an A4 sheet at 2, 4, 6 or 8 labels per page, or as PNG images for any label app.'],
      ['Does it work on an Android phone?', 'Yes. The layout is mobile-first, file picking works from the browser, and the finished file is offered as a normal download link if your in-app browser blocks the automatic download.'],
      ['Can I keep the invoices as well?', 'Yes. Choose Labels + invoices to append the invoice blocks to the same PDF, or use the separate invoice button to download only the invoice pages.'],
      ['Why does one page show a warning?', 'That page did not contain the expected Flipkart address heading, for example a scanned copy or a different template. Open Adjust crop to confirm the box before exporting.']
    ],
    caseStudy: {
      title: 'A seller printing 60 Flipkart labels a day',
      scenario: 'A seller downloads one 60-page Flipkart label PDF every morning. Printing full A4 pages on a thermal label printer wastes half a roll, and cutting each page with scissors takes about 25 seconds per order.',
      result: 'The tool detects all 60 labels in a few seconds, strips the invoice blocks and blank margins, and exports a 60-page PDF with one label per page. The whole packing run is cut on screen once, so no barcode is damaged and the label roll lasts roughly twice as long.'
    }
  },
  'meesho-shipping-label-crop-tool': {
    tagline: 'Separate the Meesho shipping label from the tax invoice — cleanly, in your browser.',
    intro: [
      'Meesho order PDFs normally put two things on one page: the shipping label with the customer address and courier barcode, and the GST tax invoice below it. A thermal label printer cannot use that page, and a pair of scissors cannot reliably find the line between the two blocks. Cut too high and the address or barcode is damaged; cut too low and you print the invoice on expensive label stock.',
      'This tool reads the PDF locally, finds the "Customer Address" heading that starts each label, and uses the "TAX INVOICE" heading as the end of the label block. The cut itself is placed in the empty white band above that heading, never on a guessed height, so every line of the label survives. It also reads the courier name and SKU so you can sort the stack to match your packing list, and it never uploads the file.'
    ],
    features: [
      ['Label and invoice split correctly', 'The "Customer Address" heading marks the label and the "TAX INVOICE" heading marks the invoice; the cut is placed in the white gap between them.'],
      ['Courier and SKU detection', 'Delhivery, Shadowfax, Valmo, Xpressbees, Ekart, DTDC, Ecom Express and Blue Dart labels are recognised, along with the SKU printed in the order table.'],
      ['Sort before you print', 'Reorder the labels by SKU, by delivery partner or by the original PDF order so the printout matches the way you pack.'],
      ['Drag-to-fix crop editor', 'If Meesho changes the template, open a preview and move or resize the box by hand; reset returns to the automatic crop.'],
      ['Three output formats', 'Export a cropped PDF (one label per page), an A4 sheet with 2, 4, 6 or 8 labels per page, or PNG images inside a ZIP.'],
      ['Private and unlimited', 'No upload, no account, no watermark and no page limit. Once the page has loaded it works offline as an installed web app.']
    ],
    steps: [
      'Download the Meesho label PDF from the panel and drop it into the tool — or pick it from your phone storage.',
      'Check the detected label previews. Each card shows the page, the SKU and the courier the tool recognised.',
      'Use Adjust crop on anything that looks off, then decide whether to keep labels only or labels plus invoices.',
      'Sort by SKU or courier if you want the printout in packing order.',
      'Choose the output format and tap Build my file; the download is created on your device, not on a server.'
    ],
    faqs: [
      ['Is this Meesho label crop tool free?', 'Yes, completely free. No account, no watermark, no limit and no upsell popup after the download.'],
      ['Is my Meesho PDF uploaded anywhere?', 'No. The file is parsed and rendered inside this browser tab. Customer names, phone numbers and addresses never reach a server.'],
      ['Does it remove the tax invoice?', 'It removes the invoice block from the label file by cutting in the white space above the "TAX INVOICE" heading. The invoice content is not lost: you can download it separately or append it to the same PDF.'],
      ['What if my Meesho template has no TAX INVOICE heading?', 'The tool falls back to the label anchor and the page ink bounds, marks the page as needing a check, and you can fine-tune the box with Adjust crop.'],
      ['Can I print the labels on an A4 sheet instead of thermal?', 'Yes. Choose the A4 sheet output and select 2, 4, 6 or 8 labels per page. Each label is scaled to fit without stretching.'],
      ['Does it work with Shadowfax, Valmo or Xpressbees labels?', 'Yes. Courier names are read from the page text for sorting; the crop itself depends on the Meesho label layout, not on the courier.'],
      ['Does it work on a phone?', 'Yes. The interface is mobile-first and the finished file is also offered as a visible download link for browsers that block automatic downloads.']
    ],
    caseStudy: {
      title: 'A Meesho reseller with 120 orders in one PDF',
      scenario: 'A reseller downloads a 120-page Meesho PDF where every page is half label and half tax invoice. Printing the full pages on a 4x6 thermal printer uses three rolls a week, and manually folding each page to guess the cut line damages a few barcodes every batch.',
      result: 'The tool finds all 120 labels, cuts each one above the invoice heading, and sorts them by SKU so the printout matches the packing table. Two rolls a week are saved, no barcode is clipped, and the invoices can be exported as a separate PDF for the accountant.'
    }
  },
  'wedding-budget-calculator': {
    tagline: 'Wedding budget planner — category breakdown, planned vs actual, deposits, per-head guest cost and CSV export.',
    intro: [
      'A wedding budget can spiral quickly when costs are spread across a dozen vendors and no one is tracking the total. This wedding budget calculator lets you set a total budget and guest count, then split the money across venue, catering, attire, photography, flowers, music, invitations, rings, transportation, cake, favors and miscellaneous. Every category shows planned versus actual spend, the remaining amount, and its share of the total budget as a percentage.',
      'Enter your total budget and expected guest count to see the per-head cost right away. As you fill in planned and actual amounts for each category, the totals, balance due and deposit tracking recalculate instantly. Export the full breakdown as CSV, or copy a shareable result link to save your scenario. Everything runs in your browser — no account, no uploads, no sign-up.'
    ],
    features: [
      ['Total budget and guest count', 'Set your overall wedding budget and guest list size to see the per-head cost immediately.'],
      ['Twelve budget categories', 'Venue, catering, attire, photography, flowers, music, invitations, rings, transportation, cake, favors and miscellaneous — each with its own planned, actual and deposit fields.'],
      ['Planned vs actual tracking', 'Compare what you planned to spend against what you actually spent, with a remaining balance per category and color-coded over-budget warnings.'],
      ['Deposit and balance tracking', 'Record deposits paid per vendor and see the total balance still due across the whole wedding.'],
      ['Percentage of budget', 'Each category shows its share of the total budget so you can spot where spending is concentrated.'],
      ['CSV export', 'Download the complete category breakdown as a CSV file for your records or to share with a planner.'],
      ['Shareable result link', 'Copy a link that encodes your entire budget scenario so you can reopen it later or send it to a partner.'],
      ['Currency selector', 'Choose USD, INR, EUR, GBP, CAD or AUD — all amounts format with the right symbol and locale.'],
      ['100% local and private', 'Every calculation happens in your browser tab. Nothing is uploaded, stored or sent to a server.']
    ],
    steps: [
      'Enter your total wedding budget and the expected number of guests.',
      'Review the per-head cost that appears at the top of the page.',
      'Fill in the planned amount for each category — venue, catering, attire and so on.',
      'Update the actual amount as you receive vendor quotes and make bookings.',
      'Record any deposits paid so you can see the total balance still due.',
      'Export the breakdown to CSV or copy the result link to save your scenario.'
    ],
    faqs: [
      ['Is the wedding budget calculator free?', 'Yes. There is no account, no watermark and no limit on how many budgets you can plan.'],
      ['Is my wedding data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored beyond your own device.'],
      ['How is per-head cost calculated?', 'It divides your total actual spend by your guest count, so you can see the cost per invited guest at a glance.'],
      ['Can I track deposits?', 'Yes. Each category has a deposit field, and the page shows the total balance still due after deposits.'],
      ['Can I export my budget?', 'Yes. Press Export CSV to download the full category breakdown as a spreadsheet-friendly file.'],
      ['Can I share my budget with my partner?', 'Yes. Copy the result link — it encodes your entire budget scenario so it can be reopened later.'],
      ['Does it work on a phone?', 'Yes. The layout stacks categories vertically on small screens and every input is touch-friendly.']
    ]
  },
  'classroom-seating-chart-maker': {
    tagline: 'Build a printable classroom seating chart in minutes, with drag-and-drop seats, fair randomizing, and simple keep-apart rules.',
    intro: 'A seating chart sounds simple until you are the one making it five minutes before class. You need the quiet kids apart, the talkative pair separated, the group project tables balanced, and a layout that actually matches your room. This Classroom Seating Chart Maker gives teachers a fast, private way to plan seats without a spreadsheet or a paid app.\n\nPaste your class list, pick a layout (rows, group tables, or a U-shape), and place students by dragging names into seats. You can block desks you do not use, randomize the whole room, and add simple keep-apart or sit-together rules for the pairs that matter. When it looks right, print the chart or export it as a PNG. Everything runs in your browser, so student names never leave your device.',
    features: [
      'Rows & columns, group tables, and U-shape room layouts that match real classrooms',
      'Drag-and-drop seat swaps, plus click-to-block for broken or unused desks',
      'Fair randomize with keep-apart and sit-together pair rules',
      'Print-ready seating chart and one-click PNG export for your lesson plan',
      'Works for any class size up to 120 students, on desktop or phone',
      '100% client-side and private: no login, no uploads, no ads'
    ],
    steps: [
      'Type your class or period name, then paste student names (one per line or comma-separated).',
      'Choose a layout and set rows, columns, or seats per group to match your room.',
      'Click Apply layout / names to build the chart, then drag students to swap seats or click an empty seat to block it.',
      'Use Randomize seats when you want a fresh mix, and add keep-apart or sit-together pairs for the students who need it.',
      'Print the chart or export a PNG and you are ready for class.'
    ],
    faqs: [
      { q: 'Is this classroom seating chart maker free?', a: 'Yes. It is completely free to use with no account, no trial, and no paywall.' },
      { q: 'Do student names get uploaded anywhere?', a: 'No. The chart is built locally in your browser. Names and layouts stay on your device and are never sent to a server.' },
      { q: 'Can I randomize seats but keep certain students apart?', a: 'Yes. Add a pair on a new line in the Keep apart box (for example, “Ava, Liam”) and the randomizer will try to avoid placing them next to each other.' },
      { q: 'Can I make group tables or a U-shape?', a: 'Yes. Pick Group tables to arrange seats into table clusters, or U-shape to leave the middle open with an entrance at the front.' },
      { q: 'How do I print or save the seating chart?', a: 'Use Print for a clean paper copy, or Export PNG to download an image you can drop into slides, a sub plan, or Google Classroom.' },
      { q: 'Will it work on my phone?', a: 'Yes. The layout is mobile-friendly, and the chart area scrolls sideways on small screens so you can still edit and export.' },
      { q: 'What if I have more students than seats?', a: 'The tool seats as many students as you have open desks and lists the remaining names as unseated, so you can add rows or columns until everyone fits.' }
    ]
  },

  'citation-generator': {
    tagline: "Generate APA, MLA, Chicago, and Harvard citations fast — free, private, in your browser.",
    intro: [
      "Citations are easy to get wrong and annoying to format by hand. This Citation Generator helps you build clean reference list entries and matching in-text citations for websites, books, and journal articles in APA 7, MLA 9, Chicago (author-date), and Harvard style.",
      "Fill in the source details, pick your style, and copy the result in one click. You can also build a small citation list for your assignment. Everything runs 100% in your browser — no sign-up, no uploads, and no tracking."
    ],
    features: [
      ['Four citation styles', 'Switch between APA 7th, MLA 9th, Chicago (author-date), and Harvard formats.'],
      ['Website, book, and journal support', 'The form shows the right fields for the source you are citing.'],
      ['Reference + in-text output', 'Get both the full reference entry and the matching in-text citation.'],
      ['Citation list builder', 'Add multiple citations to a list and copy them all at once.'],
      ['Copy in one click', 'Copy the reference or in-text citation without reformatting.'],
      ['Private by default', 'Your sources stay on your device. Nothing is uploaded to a server.']
    ],
    steps: [
      ['Choose style and source', 'Select APA, MLA, Chicago, or Harvard and pick website, book, or journal.'],
      ['Enter source details', 'Add author(s), title, date, URL/DOI, and other fields shown for that source.'],
      ['Generate the citation', 'Review the reference entry and in-text citation instantly.'],
      ['Copy or save to list', 'Copy the citation or add it to your list to build a quick bibliography.']
    ],
    faqs: [
      ['Is this citation generator free?', 'Yes. It is free to use with no sign-up and no limits.'],
      ['Which citation styles are supported?', 'APA 7th edition, MLA 9th edition, Chicago (author-date), and Harvard.'],
      ['Can I cite websites, books, and journals?', 'Yes. Choose the source type and the form will show the relevant fields.'],
      ['Is my data uploaded?', 'No. Everything runs in your browser. Your source details are not sent to a server.'],
      ['Can I copy the in-text citation too?', 'Yes. The tool shows both the reference list entry and the in-text citation with separate copy buttons.'],
      ['Are the citations always perfect?', 'The tool follows common formatting rules, but always double-check against your instructor or publisher guidelines.']
    ]
  },
  'pomodoro-study-timer': {
    tagline: "A calm Pomodoro study timer with tasks and stats — free, private, in your browser.",
    intro: [
      "When studying feels messy, a simple timer can make it lighter. Set a 25-minute focus session, take a short break, and repeat. This Pomodoro Study Timer keeps the whole rhythm in one clean screen so you can start without overthinking.",
      "You can customize focus and break lengths, add the task you’re working on, and see your daily progress. Everything runs locally in your browser and saves on your device — no account, no noise."
    ],
    features: [
      ['Focus, short break, long break', 'Switch modes instantly and set custom minutes that match your energy.'],
      ['Live progress you can feel', 'A countdown, progress ring, and 0–100% progress bar show exactly where you are in the session.'],
      ['Tasks with pomodoro counts', 'Add tasks, pick what you’re focusing on, and track completed pomodoros.'],
      ['Daily stats', 'See today’s pomodoros, focus minutes, and finished tasks — saved locally on your device.'],
      ['Gentle alerts', 'Optional sound and browser notifications tell you when it’s time to focus or rest.'],
      ['Private by default', 'No sign-up, no uploads. Your timer and tasks stay in your browser.'],
    ],
    steps: [
      ['Add a task', 'Type what you want to study or work on and add it to the list.'],
      ['Choose your timing', 'Use the default 25/5/15 minutes or set your own focus and break lengths.'],
      ['Press Start', 'Focus until the timer ends. The progress ring and percentage keep you on track.'],
      ['Take breaks and repeat', 'When the session ends, take a short or long break, then start the next focus round.'],
    ],
    faqs: [
      ['Is this Pomodoro timer free?', 'Yes. It’s free to use with no sign-up and no limits.'],
      ['Does it save my tasks and stats?', 'Yes. Your settings, tasks, and today’s stats are saved locally in your browser on this device.'],
      ['Can I change the Pomodoro length?', 'Yes. You can customize focus, short break, long break, and how often a long break happens.'],
      ['Will it make a sound when the timer ends?', 'Yes, if sound alerts are on. You can also enable browser notifications.'],
      ['Does it work offline?', 'After the page loads, the timer works locally in your browser.'],
      ['Can I use it on my phone?', 'Yes. The layout is mobile-friendly and works in modern mobile browsers.'],
    ],
  },
  'weekly-study-timetable-generator': {
    tagline: 'Build a weekly study timetable that fits your real available hours.',
    intro: [
      "A good study plan is not the one with the most hours on paper — it is the one you can actually follow. The Weekly Study Timetable Generator turns your subjects, weekly hour targets, and available study days into a clear day-by-day plan in seconds. Instead of guessing how to split time between Math, Science, English, or any other subject, you get a practical schedule that shows exactly what to study on each day.",
      "Everything runs 100% in your browser. You can add unlimited subjects, choose the days you can study, set how many hours you have per day, and instantly see whether your plan is realistic. If your subjects need more time than you have available, the tool flags the overload so you can adjust before the week starts. No account, no uploads, and no distractions."
    ],
    features: [
      'Add unlimited subjects with custom weekly hour targets so every course gets the time it needs.',
      'Choose study days from Monday to Sunday and set daily study hours to match your real routine.',
      'Auto-distributes subject hours across selected days and shows a subject-wise split for each day.',
      'Overload warning compares needed hours vs available hours so you can fix unrealistic plans early.',
      'Works on mobile and desktop with instant recalculation as you edit subjects, days, or hours.',
      '100% client-side and private — your timetable stays in your browser with no signup or uploads.'
    ],
    steps: [
      'Add each subject and enter how many hours per week you want to spend on it.',
      'Select the days you can study (for example Monday to Friday or the full week).',
      'Enter how many hours you can study per day.',
      'Review the generated day-by-day timetable and the total needed vs available hours.',
      'Adjust subject hours or study days until the plan fits, then copy the result link to reopen it later.'
    ],
    faqs: [
      ['Is the Weekly Study Timetable Generator free?', 'Yes. It is completely free to use with no account, no watermark, and no daily limit.'],
      ['Does this study planner upload my subjects or schedule?', 'No. The timetable is generated in your browser. Your subjects and hours are not sent to a Tools Maya server.'],
      ['Can I use it on my phone?', 'Yes. The tool is mobile-friendly and works in modern browsers on phones, tablets, and desktops.'],
      ['What happens if I need more hours than I have available?', 'The tool shows an overload warning with your needed hours versus available hours so you can add study days, increase daily hours, or reduce subject targets.'],
      ['How many subjects can I add?', 'You can add as many subjects as you need. Use the Add subject button to create more rows and the remove button to delete one.'],
      ['Can I create a weekend-only or weekday-only plan?', 'Yes. You can select any combination of days from Monday to Sunday, including weekend-only or weekday-only schedules.'],
      ['Does it work offline?', 'After the page loads, the planner runs in your browser. Installed PWA usage can also work offline depending on your device cache.']
    ]
  },
  'cumulative-gpa-calculator': {
    tagline: 'Cumulative GPA across courses and semesters on any scale — free, private, and instant.',
    intro: [
      'Cumulative GPA Calculator removes the guesswork from tracking academic progress. You add each course, its credit hours and the letter grade you earned, choose a grading scale, and the page instantly shows your total quality points, total credits and cumulative GPA — total quality points divided by total credits. There is no student portal to log into, no app to install and nothing to upload.',
      'It supports the 4.0 scale, 4.33 scale (with A+), 5.0 weighted scale (AP/IB), 10.0 point scale (India CBCS) and percentage mode, so it works for high school, college and university students alike. An optional Target GPA planner shows how many more quality points or top-grade credits you would need to reach a goal GPA. Everything is calculated in your browser, so your grades stay private.'
    ],
    features: [
      ['Unlimited courses', 'Add as many courses as you need, each with a name, credit hours and a grade, then add or remove courses at any time.'],
      ['Multiple grading scales', 'Pick 4.0, 4.33 (A+), 5.0 weighted (AP/IB), 10.0 point (India CBCS) or percentage mode — each converts letter grades to grade points correctly.'],
      ['Cumulative GPA formula', 'Every grade becomes quality points (credits × grade points); cumulative GPA is total quality points ÷ total credits, shown live as you type.'],
      ['Target GPA planner', 'Enter a goal GPA and see the extra quality points and approximate top-grade credits you would need to reach it.'],
      ['Live recalculation', 'Results update immediately when you change a credit, grade or scale, so you can test "what if" scenarios for your next semester.'],
      ['100% client-side', 'No account, no sign-up, no uploads and no ads — your grades never leave your device and the page works offline once loaded.'],
    ],
    steps: [
      'Open Cumulative GPA Calculator and choose your grading scale at the top (4.0, 4.33, 5.0, 10.0 or percentage).',
      'Add each course with its name, credit hours and the letter grade you earned.',
      'Add more courses with + Add course, or remove any course with ✕.',
      'Read the live result: total credits, total quality points and cumulative GPA.',
      'Use the Target GPA planner to see what it takes to reach a goal GPA.',
      'Copy the result link to share the same setup with a friend or counselor.'
    ],
    faqs: [
      ['Is Cumulative GPA Calculator really free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does Cumulative GPA Calculator upload my data?', 'No. The tool runs in your browser and does not send your grades or credits to a Tools Maya server.'],
      ['Does Cumulative GPA Calculator work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['How do I open Cumulative GPA Calculator?', 'Use the Open tool button on the Tools Maya page, or find it in the Students & Education section of the directory.'],
      ['Which grading scale should I pick?', 'Match your school: 4.0 for most US schools, 4.33 if your school awards A+, 5.0 for weighted AP/IB classes, 10.0 for India CBCS, or percentage if your grades are percentages.'],
      ['Is this my official GPA?', 'It is an estimation and planning tool. Your school\'s official grading policy, rounding and repeated-course rules may differ — always check your transcript for the official GPA.'],
      ['Does it work offline?', 'Yes. Once the page has loaded, all calculations happen in your browser with no internet needed.']
    ]
  },
  'free-printable-flashcard-maker-with-spaced-repetition-study': {
    tagline: 'Make flashcards, study with spaced repetition, and print double-sided cards — free and private.',
    intro: [
      'Flashcards work because they force active recall, but most flashcard sites hide that behind an account, a subscription, or an app install. This Flashcard Maker gives you the whole loop in one page: write cards or paste a list, study them with a Leitner spaced-repetition scheduler, and print physical cards for the classroom, the desk, or the commute. There is no sign-up, no upload and no daily limit.',
      'Each card lives in a review box from 1 to 5. A correct answer moves the card forward, a miss sends it back, and the tool sets the next review date at 0, 1, 3, 7 or 14 days so you revise the cards you are about to forget instead of re-reading everything. Your deck is saved in your browser, can be exported as CSV or shared as a link, and prints on A4, US Letter or index cards with cut guides and mirrored backs for duplex printing.'
    ],
    features: [
      ['Create and edit cards', 'Add unlimited cards with a front question and a back answer, edit any card in place, and remove cards you no longer need.'],
      ['Bulk import', 'Paste a whole list in one go — front | back, comma, semicolon or tab separated — or import a CSV/TSV export from another flashcard app.'],
      ['Leitner spaced repetition', 'Five review boxes with 0, 1, 3, 7 and 14-day intervals; Again, Hard, Good and Easy grading moves each card automatically.'],
      ['Due-today study queue', 'The study tab only shows cards that are due today, with a cram mode when you want to revise the whole deck before an exam.'],
      ['Printable double-sided cards', 'Print fronts and mirrored backs on A4, US Letter or index cards in 4, 8, 10 or 12 per page layouts with dashed cut guides.'],
      ['CSV export and share link', 'Download the deck as CSV for backup or spreadsheets, and copy a deck link that opens the same cards on another device.'],
      ['Private and offline', 'The deck is stored in your browser localStorage; nothing is uploaded and the tool keeps working offline once loaded.']
    ],
    steps: [
      'Open the tool — a sample six-card deck loads so you can try the workflow immediately.',
      'Edit the sample cards or press + Add card to write your own front and back text.',
      'Paste your word list or CSV into Bulk import (front | back per line) and press Import cards.',
      'Open the Study tab, press Show answer, then grade yourself with Again, Hard, Good or Easy to schedule the next review.',
      'Switch to Print, choose A4, US Letter or index cards and the cards-per-page layout, then print or save as PDF.',
      'Download the CSV or copy the deck link to keep a backup or move the deck to another device.'
    ],
    faqs: [
      ['Is the flashcard maker really free?', 'Yes. The tool is free with no account, no watermark, no card limit and no daily limit.'],
      ['Do my cards get uploaded to a server?', 'No. Cards are stored in your browser localStorage and never leave your device. The site has no backend for this tool.'],
      ['How does the spaced repetition schedule work?', 'Cards start in box 1 and are due today. Good moves a card up one box, Easy moves it up two, Hard drops it one box and Again sends it back to box 1. Boxes 1 to 5 wait 0, 1, 3, 7 and 14 days.'],
      ['Can I print the flashcards?', 'Yes. The Print tab lays the cards out with cut guides on A4, US Letter or 3 × 5 index cards, and the backs page is mirrored so a long-edge duplex print lines up.'],
      ['Can I import cards from Quizlet, Anki or a spreadsheet?', 'Export your deck as CSV or a two-column list, then paste it into Bulk import using comma, pipe, semicolon or tab as the separator.'],
      ['Which paper or layout should I choose?', 'A4 or US Letter with 8 per page works for most home printers; index card mode is for 3 × 5 cards; 12 per page saves paper for small, short answers.'],
      ['Does it work on a phone and offline?', 'Yes. The layout is mobile-first, the deck is saved locally, and the tool keeps working offline after the first load.']
    ],
    caseStudy: {
      title: 'A nursing student revising 320 terms before finals',
      scenario: 'Maya had four days before a pharmacology final and 320 drug terms spread across lecture slides. Quizlet wanted an account for offline study, and printing from the slides wasted hours of cutting and taping.',
      result: 'She pasted the term list into Bulk import, studied the due queue each morning, and printed 10-per-page sheets for the two topics that kept slipping. Cards she missed came back the next day automatically, and the CSV backup let her reopen the deck on her tablet.'
    }
  },
  'test-grade-curve-calculator-for-teachers': {
    tagline: 'Curve a class test with clear math, class statistics and a printable report.',
    intro: [
      'Curving a test should not require a spreadsheet formula you have to re-check at 11 pm. This Test Grade Curve Calculator for Teachers takes your whole class list at once, converts raw points to percentages using your test maximum, and applies the curve method you choose: a flat point boost, scaling the top score to 100%, a square-root curve, or shifting the class to a target average.',
      'Every student gets a curved percentage and a letter grade from a scale you control, and the page shows the class mean, median and highest score before and after the curve, plus the letter-grade distribution. A comparison table puts all four methods side by side so you can pick the fairest one, and the printable report or CSV export gives you a clean record for your gradebook. Nothing is uploaded — scores stay in your browser.'
    ],
    features: [
      ['Whole-class input', 'Paste one student per line as “Name, score” or plain scores; the parser ignores blank lines and reports invalid entries.'],
      ['Four curve methods', 'Flat points added to everyone, scale so the highest score becomes 100%, square-root curve (10 × √score) or shift the class to a target average.'],
      ['Test maximum aware', 'Set what the test was out of (for example 60 points) and raw scores are converted to percentages before curving.'],
      ['Before/after statistics', 'Class mean, median and highest score before and after the curve, plus a letter-grade distribution (A to F).'],
      ['Method comparison', 'See the average and top score each curve method would produce for the same class before committing to one.'],
      ['Report, CSV and share link', 'Print a clean curved-grades report, download a CSV for your gradebook, or copy a link that reopens the same setup.']
    ],
    steps: [
      'Enter what the test was out of, then paste your class list — one “Name, score” per line (or just the scores).',
      'Pick a curve method: flat points, scale to highest, square root or target class average.',
      'Adjust the points to add, or the target average, and choose whether curved scores cap at 100%.',
      'Check the class statistics and the comparison table to see which method is fairest for this test.',
      'Adjust the letter-grade cut-offs if your school uses a different scale, then review each student’s curved score and grade.',
      'Print the report, download the CSV for your gradebook, or copy the result link to reopen the same setup.'
    ],
    faqs: [
      ['Is the grade curve calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many classes you curve.'],
      ['Are my students’ scores uploaded?', 'No. All parsing and math happens in your browser; scores are saved only in your own localStorage if you keep the page open.'],
      ['Which curve method should I use?', 'A flat curve is simplest and transparent. Scaling to the highest score rewards a class that found the test hard. Square root lifts low scores more than high ones, and the target-average curve is best when you need the class mean to land on a specific value.'],
      ['Does it handle tests marked out of 60 or 80?', 'Yes. Enter the maximum points at the top; raw scores are converted to percentages before any curve is applied.'],
      ['What happens to scores that go above 100%?', 'With the “Cap curved scores at 100%” option on (the default), curved scores stop at 100%. Turn it off if your school allows bonus percentages.'],
      ['Can I use a different letter-grade scale?', 'Yes. The A, B, C and D minimum percentages are editable inputs, so you can match a 10-point, 7-point or custom scale.'],
      ['Does it work on a phone?', 'Yes. The layout is mobile-first, the results table scrolls horizontally on small screens, and the tool works offline after it loads.']
    ],
    caseStudy: {
      title: 'A biology teacher curving a test that averaged 61%',
      scenario: 'A 10th-grade biology test out of 60 points averaged 61% and the top student scored 52/60. Rebuilding the class list in a spreadsheet and checking a square-root formula for 28 students took the teacher most of a lunch break, and three hand-typed scores had errors.',
      result: 'Pasting the gradebook list into the calculator converted every raw score, compared a flat +6 curve with scaling to the top score, and showed both means before choosing the flat curve. The letter distribution and printable report matched the gradebook on the first try, and the CSV went straight into the school system.'
    }
  },
  'job-offer-comparison-calculator-total-compensation': {
    tagline: 'Compare job offers on real total compensation, not just base salary.',
    intro: [
      'A job offer is never just a salary number. Signing bonus, annual bonus, equity that vests over four years, retirement matching, health benefits, paid time off and the cost of commuting all change what a package is really worth — and a bigger base salary in an expensive city can easily leave you with less. This Job Offer Comparison Calculator puts every component in one place and ranks offers by purchasing power instead of headline pay.',
      'You can compare up to four offers side by side in eight currencies. For each one the tool computes annual bonus value, equity per year, retirement match, total compensation, a cost-of-living adjusted total, monthly gross and an effective hourly rate based on your PTO. The ranking shows the winner and the exact yearly and monthly gap to the runner-up, and you can print a clean comparison, download a CSV or copy a shareable link. Everything is calculated in your browser — your salary details are never uploaded.'
    ],
    features: [
      ['Up to four offers', 'Add, rename and remove offers to compare several packages side by side on the same screen.'],
      ['Real total compensation', 'Base + signing bonus + annual bonus + equity per year + retirement match + benefits value − commute cost, all itemised.'],
      ['Cost-of-living ranking', 'Each offer is divided by its cost-of-living index so a high salary in an expensive city is judged fairly against a lower one.'],
      ['Monthly and hourly view', 'See monthly gross pay and an effective hourly rate that accounts for paid time off.'],
      ['Eight currencies', 'USD, INR, EUR, GBP, CAD, AUD, SGD and AED, formatted with your locale’s separators.'],
      ['Print, CSV and share link', 'Print a comparison report, export every field to CSV for a spreadsheet, or copy a link that reopens the same offers.']
    ],
    steps: [
      'Pick the currency your offers are quoted in.',
      'Enter each offer’s base salary, signing bonus, annual bonus percentage, equity grant and vesting years.',
      'Add the retirement match, benefits value, yearly commute cost, PTO days and cost-of-living index (100 = your current city).',
      'Press + Add offer to compare a third or fourth package — up to four at a time.',
      'Check the purchasing-power ranking, the winner line and the yearly and monthly gap between the top two offers.',
      'Print the comparison, download the CSV for your records, or copy the result link to share or reopen later.'
    ],
    faqs: [
      ['Is the job offer comparison calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many comparisons you run.'],
      ['Are my salary details uploaded?', 'No. Every calculation happens in your browser and the offers are only saved to your own localStorage; nothing is sent to a server.'],
      ['How is total compensation calculated?', 'Base salary + signing bonus + (base × annual bonus %) + (equity grant ÷ vesting years) + (base × retirement match %) + benefits value − yearly commute cost. Income tax is not included.'],
      ['What is the cost-of-living adjustment?', 'Each offer’s total is divided by its cost-of-living index ÷ 100. An offer in a city with index 120 needs 20% more pay to have the same purchasing power as one at 100.'],
      ['Which index should I use?', 'Use any consistent index, such as a national cost-of-living index or your city’s index. Only the ratios matter, so 100 for your current city works well as a baseline.'],
      ['Does it include taxes?', 'No. The comparison is gross compensation; take-home pay depends on your country, state and filing status. Use a tax calculator after you pick a favourite.'],
      ['Can I share the comparison with someone?', 'Yes. Copy the result link — the offers, currency and values are encoded in the link and open the same comparison on another device.'],
      ['Does it work on a phone and offline?', 'Yes. The layout stacks offer cards on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A product manager choosing between two offers in different cities',
      scenario: 'Two offers looked close: one paid $110,000 in a city with a cost-of-living index of 115, the other $100,000 back home at index 100. The first offered 5% bonus and no equity, the second 10% bonus, $40,000 of equity over four years and a 5% retirement match, but a longer commute.',
      result: 'Entering both packages showed the $100,000 offer was worth about $122,900 in total compensation and the $110,000 offer about $112,800 — and after the cost-of-living adjustment the lower salary was clearly ahead. The printable comparison made the decision easy to explain to family, and the CSV kept a record of the assumptions.'
    }
  },
  'star-method-interview-answer-builder-with-practice-plan': {
    tagline: 'Turn rough interview notes into a structured STAR answer you can actually say out loud.',
    intro: [
      'Most candidates know the STAR method — Situation, Task, Action, Result — but freeze when they try to tell the story in 90 seconds. This answer builder keeps the structure in front of you: choose a behavioural question, write each part in plain language, and the page assembles one clean answer with a speaking-time estimate, a word count and a readiness score built from detail, quantified results, strong action verbs and length.',
      'It goes beyond a text box. The readiness score flags the exact weak spots — an unquantified result, a thin Action, an answer that runs long — and a five-question practice plan rotates through roles, conflicts, failures and pressure questions so you rehearse a balanced set instead of one well-polished story. Save answers on your device, print a rehearsal sheet, download the answer as text, or copy a link that reopens the same answer. Everything runs in your browser and nothing is uploaded.'
    ],
    features: [
      ['Behavioural question bank', 'Twenty-four curated questions across teamwork, conflict, leadership, failure, pressure, customer impact, initiative and adaptability — plus your own custom question.'],
      ['Guided STAR fields', 'Separate Situation, Task, Action and Result boxes with live character counts and prompts that show what belongs in each part.'],
      ['Readiness score out of 100', 'Points for a detailed sentence in each STAR part, a quantified Result, at least two strong action verbs and a spoken length between 80 and 220 words.'],
      ['Speaking-time estimate', 'Word count and an out-loud duration at 130 words per minute, so you know whether the answer fits a 60–90 second slot.'],
      ['Targeted fixes', 'Plain-language tips point at what to change — quantify the result, lead with strong verbs, add detail, or trim the answer.'],
      ['Saved answers and print sheet', 'Keep up to 40 answers on your device, reload one into the form, print a clean rehearsal sheet or download it as a .txt file.'],
      ['Five-question practice plan', 'A rotating plan of five questions with progress ticks, so you rehearse the themes interviewers actually ask about.']
    ],
    steps: [
      'Pick a behavioural question from the bank, or type your own into the custom field.',
      'Write the Situation in two or three sentences — where you worked, what was at stake.',
      'Fill in the Task you owned, then the Action steps you personally took (start sentences with verbs).',
      'Add the Result with numbers: time saved, percent improved, users reached or money earned.',
      'Watch the score and speaking time, and apply the fixes until the answer is interview ready.',
      'Save the answer, print the rehearsal sheet or download the text, then tick questions off the practice plan.'
    ],
    faqs: [
      ['Is the STAR answer builder free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many answers you build or save.'],
      ['Are my answers uploaded?', 'No. Everything is assembled and scored in your browser, and saved answers live only in your own localStorage — nothing is sent to a server.'],
      ['What is a good STAR answer length?', 'Aim for 120–180 spoken words, which is about 60–90 seconds at a normal pace. The score rewards 80–220 words and warns when the answer runs longer than roughly two minutes.'],
      ['How is the readiness score calculated?', 'Each of the four STAR parts earns 15 points when it has at least one full sentence (40 characters), a quantified Result earns 15, two or more strong action verbs earn 10, and a good spoken length earns 15.'],
      ['What counts as a quantified result?', 'Any number in the Result — hours saved, percent faster, tickets closed, revenue added or people trained. Numbers make the story credible and easy to remember.'],
      ['Can I practise questions for my own role?', 'Yes. Type a role-specific question into the custom field and the builder scores and plans around it just like the built-in questions.'],
      ['Does it work on a phone and offline?', 'Yes. The form stacks cleanly on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A support lead rebuilding three interview stories the night before',
      scenario: 'After eight years at one company, a support lead had strong stories in her head but no structure. Her first mock answer about a difficult teammate rambled for four minutes and never mentioned a result, and she had a final-round panel the next morning.',
      result: 'Writing the same story into the builder cut it to 140 words, added the ticket-volume numbers she had forgotten, and raised the score from 45 to 90. She saved three answers, printed the rehearsal sheets, and practised the five-question plan out loud — the panel asked two of those exact themes.'
    }
  },
  'startup-runway-and-cash-flow-forecast-calculator': {
    tagline: 'See how many months of cash you really have, and when it runs out.',
    intro: [
      'Cash ÷ monthly burn is the runway number most founders quote, and it is usually wrong. Revenue changes, costs scale with it, and one-off payments land in specific months. This Startup Runway & Cash Flow Forecast Calculator projects 18 months month by month from your starting cash, monthly revenue and its growth rate, fixed expenses, variable costs as a percentage of revenue, and any one-off cash event you schedule.',
      'The result is a fractional runway (for example 10.5 months), the calendar month your cash hits zero, net and gross burn, the first break-even month and the cash you will have left after a year. A chart shows the cash curve, bear and bull scenarios show what two points of slower or faster growth does to survival, and the forecast table gives every month’s revenue, expenses, net and closing cash. Print the report, export the CSV or copy a shareable link — all calculated locally in your browser, with no account and no uploads.'
    ],
    features: [
      ['Real runway, not cash ÷ burn', 'Projects revenue and expenses month by month and interpolates the exact month cash crosses zero.'],
      ['Growth-aware revenue', 'Set a monthly growth rate and see how compounding revenue changes the burn over 18 months.'],
      ['Fixed + variable costs', 'Fixed monthly expenses plus variable costs as a percentage of revenue, matching how most businesses actually spend.'],
      ['One-off cash events', 'Schedule a large payment or inflow in a specific month — equipment, a tax bill, a grant or a big invoice.'],
      ['Burn and break-even', 'Net burn, gross burn, the first break-even month and cash left at month 12, all from the same model.'],
      ['Bear, base and bull scenarios', 'Compare runway at two points slower and two points faster growth with the same cost base.'],
      ['Chart, table, print, CSV and share link', 'An 18-month cash curve, a full forecast table, a printable report, CSV export and a link that reopens the same assumptions.']
    ],
    steps: [
      'Enter the cash you have in the bank today and your current monthly revenue.',
      'Set the monthly revenue growth rate you expect, then add fixed monthly expenses and variable costs as a percentage of revenue.',
      'If a large one-off payment is coming, enter the amount and the month number it lands in.',
      'Read the runway chip, cash-out date, net and gross burn, break-even month and cash at month 12.',
      'Check the cash curve and the bear / base / bull scenarios to see how sensitive your survival is to growth.',
      'Print the forecast, download the CSV for your finance sheet, or copy the result link to share with a co-founder or advisor.'
    ],
    faqs: [
      ['Is the runway calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many scenarios you run.'],
      ['Are my financial numbers uploaded?', 'No. The model runs entirely in your browser and assumptions are saved only to your own localStorage — nothing is sent to a server.'],
      ['How is runway calculated?', 'Each month the tool grows revenue by your monthly rate, adds fixed expenses plus variable costs plus any one-off event, and updates the cash balance. The runway is the number of full months before cash goes negative plus the fraction of the final month, so 10.5 months means cash runs out mid-way through month 11.'],
      ['What is the difference between gross and net burn?', 'Gross burn is total monthly spending (fixed plus variable costs). Net burn subtracts the revenue that month, so it is the real cash you are losing. Net burn is the number that drives runway.'],
      ['Does it include taxes?', 'Only if you include them in your expenses or variable percentage. The forecast is a cash model, not an accounting P&L; add a rough tax reserve as a fixed monthly cost if you want it reflected.'],
      ['What do the bear and bull scenarios do?', 'Bear runs the same model with growth two percentage points slower, bull two points faster. It shows how much your runway depends on hitting the revenue plan.'],
      ['Can I use it for a small business, not just a startup?', 'Yes. Any business with recurring revenue and monthly costs can use it — a shop, a freelance studio or a SaaS product all work with the same inputs.'],
      ['Does it work on a phone and offline?', 'Yes. The forecast table scrolls horizontally on small screens and the tool keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A two-founder SaaS with 100k in the bank and a hardware bill',
      scenario: 'A two-person SaaS had $100,000 in the bank, $22,000 of monthly revenue growing about 3% a month, $30,000 of fixed costs, hosting and payment fees around 12% of revenue, and a $20,000 server contract due in month three. The founders believed they had “about seven months” because they divided cash by total spend.',
      result: 'The forecast showed a 10.5-month runway with cash running out mid-way through month 11 and break-even only around month 16 — so the real gap was growth, not the cash balance. Running the bear scenario at 1% growth cut the runway to 8 months, which started a cost review, while the bull case at 5% kept them solvent past 18 months. The CSV became the base of their next investor update.'
    }
  },
  'utm-campaign-link-builder-with-bulk-tracking-export': {
    tagline: 'Tag campaign links correctly the first time, then bulk-tag a whole launch in one go.',
    intro: [
      'UTM parameters look simple until the first report: Newsletter and newsletter show up as two sources, spaces turn into %20, one link carries three campaign names, and nobody can remember which URL went into the Instagram bio. This builder keeps the five standard parameters — source, medium, campaign, term and content — plus the four optional GA4 fields in one form, rebuilds the tagged URL live, and scores the naming before it reaches analytics.',
      'The score is a checklist, not a mystery: a valid http(s) landing page, the three required parameters, lowercase values, no spaces, sensible lengths, no emails or phone numbers, no #fragment and no duplicate utm_ tags, and https on the page. Each failed check tells you exactly what to fix. It also works the other way round — paste a link a partner sent you and the builder reads its tags back into the form — and it will bulk-tag up to 200 URLs at once, with a per-line campaign override, then export the whole set as CSV. Save campaigns on your device, print a campaign sheet, or copy a setup link that reopens the same parameters. Everything runs in your browser and nothing is uploaded.'
    ],
    features: [
      ['Five standard parameters plus GA4 extras', 'utm_source, utm_medium, utm_campaign, utm_term and utm_content, plus utm_id, utm_source_platform, utm_creative_format and utm_marketing_tactic.'],
      ['Naming score with a fix list', 'A 100-point checklist for required tags, lowercase values, spacing, length, personal data, fragments and duplicate tags.'],
      ['Live tagged URL', 'The link rebuilds on every keystroke, and any existing utm_ parameters on the page URL are replaced rather than duplicated.'],
      ['Inspect an existing link', 'Paste a tagged URL from a partner or agency and load its values straight back into the form.'],
      ['Bulk tagging', 'Up to 200 URLs at once, with “ | campaign ” overrides per line, then a CSV with the base URL, tags, tagged link and validity.'],
      ['Saved campaigns and printable sheet', 'Keep up to 50 campaigns in this browser, print a clean campaign sheet or copy a setup link that reopens the parameters.']
    ],
    steps: [
      'Paste the full landing page URL, including https:// and the domain.',
      'Fill utm_source, utm_medium and utm_campaign — or tap a preset for newsletter, cpc or social.',
      'Add utm_term for paid keywords and utm_content for the ad or link variant.',
      'Open the optional GA4 parameters if you report on campaign IDs, platforms, creative formats or tactics.',
      'Read the score and clear every failing check until the link is tracking ready.',
      'Copy the link, save the campaign, or paste a list of URLs into section 6 and export the whole campaign as CSV.'
    ],
    faqs: [
      ['Is the UTM builder free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many links you build, save or export.'],
      ['Are my links uploaded?', 'No. The tags are assembled in your browser and saved campaigns live only in your own localStorage — nothing is sent to a server.'],
      ['Which parameters does GA4 actually need?', 'Source, medium and campaign are the three that GA4 uses to group traffic. Term and content are optional but worth adding for paid search and for comparing two creatives in the same campaign.'],
      ['Why does case matter in UTM values?', 'Analytics tools treat values as case-sensitive strings in most reports, so Newsletter and newsletter can appear as two separate sources. Keep everything lowercase and hyphenated so the report stays clean.'],
      ['What happens if I tag a URL that already has utm_ parameters?', 'The builder removes the old utm_ values before adding yours, so a link is never double-tagged. The page URL field also warns you when it spots existing tags.'],
      ['Can I tag a whole list of URLs at once?', 'Yes. Section 6 accepts one URL per line, up to 200 lines, and you can add “ | campaign-name ” to a line to override the campaign for that row before exporting the CSV.'],
      ['Should I use a #fragment in the landing page URL?', 'No. A #section is never sent to the server and can hide the tracking parameters from some tools, so point the campaign at the clean page URL instead.'],
      ['Does it work on a phone and offline?', 'Yes. The form stacks on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A 14-link product launch, tagged correctly the first time',
      scenario: 'A small marketing team was about to launch a feature across a newsletter, three paid ad sets, two Instagram posts, a LinkedIn post and a partner’s blog. Their last launch produced four separate campaign names in GA4, two “email” and “Email” mediums, and one link that had been copied with the previous campaign’s tags still attached.',
      result: 'They built the first link, cleared the two failing checks (a capital letter in the source and a space in the creative name), and saved it as the reference. Section 6 tagged the remaining thirteen URLs in one pass — the two Instagram posts got their own campaign override — and the CSV went straight into the tracking sheet. The launch reported under one campaign, one medium and one source, with no duplicate tags and no cleanup the following week.'
    }
  },
  'ab-test-significance-calculator-with-revenue-impact': {
    tagline: 'Find out whether your A/B test actually won — and what the lift is worth.',
    intro: [
      '“Variant B is 3% higher, ship it” is how teams make expensive mistakes. A difference of a few conversions is usually noise, and the only honest way to separate signal from noise is a significance test. This calculator runs a two-tailed two-proportion z-test on your two variants: it takes visitors and conversions for the control and the variant, returns the conversion rate of each, the relative uplift in percent, the absolute difference in percentage points, the z-score, the exact p-value and a confidence interval for the uplift.',
      'It also answers the two questions a dashboard never does. The sample size planner tells you how much traffic each variant needs to detect the lift you actually care about at 80% power, and the business section turns the measured lift into extra conversions, monthly revenue and yearly revenue using your own traffic and conversion value. A verdict line states the outcome in plain language and warns you when the sample is too small to trust. Print a report for the growth meeting, export the metrics as CSV or copy a link that reopens the same numbers — all in the browser, with no account and no uploads.'
    ],
    features: [
      ['Two-tailed z-test with a real p-value', 'Two-proportion test using the pooled standard error, with a normal CDF accurate to four decimals.'],
      ['Relative and absolute lift', 'See “+30.0% better” and “+3.00 percentage points” — the numbers analytics tools disagree about.'],
      ['Confidence interval for the uplift', 'A log-ratio interval shows the plausible range, so a wide interval never gets mistaken for a sure win.'],
      ['Plain-language verdict', 'Winner, no significant difference, or sample too small — with the reason stated.'],
      ['Sample size planner', 'Visitors needed per variant for any relative lift at 80% power, plus the progress and days at your traffic.'],
      ['Revenue impact', 'Extra conversions, monthly revenue and yearly revenue if you ship the winning variant.'],
      ['Print, CSV and share link', 'A printable report for the growth meeting, a CSV of every metric and a link that reopens the same test.']
    ],
    steps: [
      'Enter the total visitors and total conversions for the control and for the variant, using the same date range.',
      'Pick a confidence level — 95% is the normal choice, 99% when a mistake is expensive.',
      'Read the verdict: the winner is only called when the p-value clears the threshold and the sample is large enough.',
      'Check the confidence interval and the p-value before anyone says “ship it”.',
      'In the planner, enter the smallest lift worth acting on to see how much traffic the test really needed.',
      'Add monthly traffic and conversion value to see the revenue at stake, then print, export or share the result.'
    ],
    faqs: [
      ['Is the A/B test calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many tests you check.'],
      ['Are my test numbers uploaded?', 'No. The statistics run entirely in your browser and inputs are saved only to your own localStorage — nothing is sent to a server.'],
      ['What test does it use?', 'A two-tailed two-proportion z-test on conversion rates, which is the standard test for A/B conversion data. The p-value is the chance of seeing a difference this large, or larger, if the two variants were really identical.'],
      ['Is the p-value one-tailed or two-tailed?', 'Two-tailed, because you usually do not know in advance which variant will win. A one-tailed test would roughly halve the p-value and is only defensible when the direction was fixed before the test began.'],
      ['Why does the tool say the sample is too small?', 'Below roughly 30 conversions per variant, the normal approximation behind the z-test gets shaky and small samples swing wildly. The tool still computes the numbers but refuses to call a winner.'],
      ['How many visitors do I need?', 'It depends on the baseline rate and the lift. With a 10% baseline, detecting a 10% relative lift takes about 14,700 visitors per variant at 95% confidence and 80% power; detecting a 5% lift takes roughly four times as many.'],
      ['Does a significant result mean the variant will keep winning?', 'No. Significance is evidence for the test window only. Seasonality, tracking changes or a novelty effect can all flip a result, so rerun the test or validate before you rebuild the whole funnel.'],
      ['Can I use it for email, ads or app tests?', 'Yes. Any two groups with a visitor count and a conversion count work — email subjects, ad creatives, landing pages, onboarding flows or pricing pages.']
    ],
    caseStudy: {
      title: 'A pricing page test that looked like a 3% win and was not',
      scenario: 'A subscription team ran a new pricing-page headline for six days. The variant converted 13% against 10% on 1,000 visitors each, the dashboard showed “+30%”, and the team was ready to rebuild the page. One person ran the numbers first: the p-value was 0.0355 at 95% confidence, which is significant — but the confidence interval for the lift stretched from +1.7% to +66%, and the planner showed that a 10% lift needed nearly 14,700 visitors per variant.',
      result: 'They kept the test running instead of rebuilding the page on six days of data. Traffic continued for three more weeks, the lift settled at about +11%, and the team shipped the headline with a measured revenue gain rather than a guessed one. The printed report became the standard “before we ship” attachment for every later test.'
    }
  },
  'social-media-character-counter-multi-platform': {
    tagline: 'Count characters, words and hashtags against X, Instagram, LinkedIn, TikTok, YouTube, Facebook and Threads limits — live progress bars, reading time and one-click cleanup, all in your browser.',
    intro: [
      'Social platforms each enforce a different character limit, and going over by even one character can break a caption or get a post rejected. This character counter checks your text against X/Twitter (280), Instagram captions (2,200), Instagram bio (150), LinkedIn posts (3,000), TikTok captions (2,200), YouTube titles (100) and descriptions (5,000), Facebook posts (63,206) and Threads posts (500) as you type, so you know exactly how much room you have left before you publish.',
      'Every platform gets a live progress bar that fills as you type and turns red when you pass the limit, showing exactly how many characters are over or remaining. The page also counts words, sentences, hashtags and emojis, estimates reading and speaking time, and offers one-click cleanup for case conversion, extra spaces, hashtags and emojis. Nothing you type is uploaded — it stays in your browser tab.'
    ],
    features: [
      ['Multi-platform limits', 'X/Twitter, Instagram, LinkedIn, TikTok, YouTube, Facebook and Threads, each with its own live character limit.'],
      ['Live progress bars', 'A bar per platform fills as you type and turns red past the limit, with an over-by count and a characters-left readout.'],
      ['Words, sentences, hashtags, emojis', 'Separate counters for words, sentences, hashtags and emojis alongside the total character count.'],
      ['Reading and speaking time', 'Estimates how long the caption takes to read at 200 wpm and speak at 130 wpm.'],
      ['One-click cleanup', 'Convert to UPPERCASE, lowercase or Sentence case, strip extra spaces, hashtags or emojis in a single tap.'],
      ['Copy, download and shareable link', 'Copy the text, download it as a .txt file, or copy a result link that reopens this exact caption.'],
      ['100% local and private', 'Runs entirely in your browser — nothing uploads, no sign-up, works offline after the first visit.']
    ],
    steps: [
      'Paste or type your caption or post into the text box.',
      'Watch the per-platform bars fill as you type — red means you have gone over that platform’s limit.',
      'Use the quick-cleanup buttons to fix case, remove extra spaces or strip hashtags and emojis.',
      'Copy the text, download it as a .txt file, or copy a shareable result link to reuse it later.'
    ],
    faqs: [
      ['Is the character counter free?', 'Yes. There is no account, no watermark and no limit on how many captions you check.'],
      ['Is my text uploaded?', 'No. The counting runs entirely in your browser tab and nothing is sent to a Tools Maya server.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app for one-tap access.'],
      ['Which platforms are supported?', 'X/Twitter, Instagram captions and bio, LinkedIn, TikTok, YouTube titles and descriptions, Facebook and Threads.'],
      ['What happens when I go over the limit?', 'The platform’s progress bar turns red and shows exactly how many characters you are over, so you can trim before posting.'],
      ['Can I save my result?', 'Yes. You can copy the text, download it as a .txt file, or copy a result link that reopens this exact caption.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working offline because Tools Maya is a PWA.']
    ],
    caseStudy: {
      title: 'A LinkedIn post that fit exactly once the creator counted first',
      scenario: 'A content writer drafted a 3,200-character LinkedIn post about a product launch, only to find LinkedIn cuts posts at 3,000 characters. Instead of guessing which sentences to delete, they pasted the draft into Social Media Character Counter, saw the LinkedIn bar turn red with “200 over”, trimmed the closing paragraph until the bar showed “0 left”, and published with the full call-to-action intact.',
      result: 'The post went live without being truncated, and the writer now runs every caption through the counter before scheduling.'
    }
  },
  'break-even-roas-dropshipping-profit-calculator': {
    tagline: 'Find the break-even ROAS, the real profit per order and the ad return your store needs for a target margin — in any currency.',
    intro: [
      'A store can look busy and still lose money on every sale. The usual reason is simple: the selling price has to cover the product, shipping, packaging, payment fees, marketplace commission and refunds before a single dollar is left to buy traffic. This calculator works through all of those numbers at once and turns them into the two figures that actually decide whether a campaign is worth running: break-even ROAS and break-even CPA.',
      'Enter your average order value and costs, then the ad spend and order volume for a month. The tool shows net revenue per order, the contribution left before advertising, the profit or loss per order, your net margin, the ROAS you currently get and the ROAS you would need to hit a target margin such as 20%. A sensitivity table repeats the break-even ROAS at different refund rates, so you can see how fragile the numbers are. Everything runs in your browser — nothing is uploaded, and no account is needed.'
    ],
    features: [
      ['Break-even ROAS and CPA', 'See the exact ad return where profit hits zero, and the highest cost per order you can afford before losing money.'],
      ['Full order economics', 'Product cost, shipping, packaging, payment percentage plus fixed fee, marketplace commission and refund rate are all included.'],
      ['Target-margin ROAS', 'Pick a net margin such as 20% and the tool calculates the maximum ad spend per order and the ROAS required to reach it.'],
      ['Monthly projection', 'Revenue, ad spend and net profit for the month, using your actual order volume and conversion cost.'],
      ['Refund sensitivity table', 'Break-even ROAS and CPA at 0%, 2%, 5%, 10% and 15% refund rates, so a fragile margin is obvious before you scale.'],
      ['60+ currencies', 'Every input and result is formatted in the currency you choose, from USD and EUR to INR, NGN, BRL and AED.'],
      ['Instant health verdict', 'A plain-language line tells you whether the unit is winning, profitable but below target, or losing money on delivery.'],
      ['CSV export and copy', 'Download a record of the scenario as CSV or copy a clean summary for your media buyer or business partner.']
    ],
    steps: [
      'Choose your currency and enter the selling price or average order value.',
      'Add the real cost of the order: product cost, shipping and packaging.',
      'Enter your payment fee percentage and fixed fee, plus any marketplace commission such as Etsy or Amazon.',
      'Set an honest refund or return rate — this is the number most profit calculations quietly ignore.',
      'Add your monthly ad spend and order volume, then read break-even ROAS, profit per order and net margin.',
      'Adjust the target margin to see the ROAS your campaigns must hold, then download the CSV to track the scenario.'
    ],
    faqs: [
      ['What is break-even ROAS?', 'Break-even ROAS is the advertising return at which your net revenue per order equals everything you spend to get that order, before ad spend. If your break-even ROAS is 1.93x, a campaign returning 1.80x loses money and one returning 2.50x is profitable.'],
      ['Why does refund rate change the break-even point?', 'A refund removes the revenue but usually not the product cost, shipping or payment fee. Higher refund rates therefore shrink the contribution left for ads and push break-even ROAS up, which is why the sensitivity table can change quickly.'],
      ['Is break-even CPA the same as profit per order?', 'Break-even CPA is the maximum you can pay to acquire one order before profit becomes zero. Profit per order is what remains after your actual cost per order, which is monthly ad spend divided by orders.'],
      ['Does this work for services and digital products?', 'Yes. Set product cost, shipping and packaging to zero for a digital product, or use your delivery cost for a service. The formulas for fees, refunds and ad return stay the same.'],
      ['Should I include fixed business costs?', 'No. Break-even ROAS is about the contribution from one order, so only costs that scale with an order belong in the calculator. Rent, salaries and software subscriptions should be checked separately against total monthly profit.'],
      ['Is my data uploaded or stored?', 'No. Every calculation happens in your browser, nothing is sent to a server, and the tool works offline once the page has loaded.'],
      ['Can I use it on a phone?', 'Yes. The inputs stack vertically, the results use a single column on narrow screens, and the sensitivity table scrolls horizontally instead of squashing.']
    ],
    caseStudy: {
      title: 'A print-on-demand store found the fee it forgot',
      scenario: 'A store selling 39.99 USD hoodies assumed a healthy 30% margin. The owner entered the real product cost, shipping, a 2.9% plus 0.30 payment fee, 3% refunds and a 1,500 USD monthly ad budget across 100 orders. The calculator showed break-even ROAS at 1.93x and a net margin of 13.1% — profitable, but far below the 20% target. Moving the payment fee and refunds into the model explained most of the gap.',
      result: 'The store raised the price to 44.99 USD and renegotiated shipping. Profit per order climbed to 8.92 USD, the margin cleared the 20% target, and the scaled ad account stayed above its new 1.79x break-even ROAS.'
    }
  },
  'marketplace-fee-net-payout-comparison-calculator': {
    tagline: 'Compare what you really keep on Amazon, Etsy, eBay, Walmart, TikTok Shop and Shopify — fees, refunds and ad spend included.',
    intro: [
      'The same product can earn very different amounts depending on where it sells. A 39.99 USD item keeps about 6.29 USD on Amazon FBA, 13.04 USD on Etsy and 15.83 USD on a Shopify store once commission, payment processing, fulfilment, refunds and a five-dollar cost per order are all counted. Guessing at these differences is how sellers end up spending months on a marketplace that quietly keeps a third of every sale.',
      'This comparison calculator puts six marketplaces side by side with editable fee rates, so you can match your actual account level and category instead of relying on a blog post from last year. It calculates total fees, profit per order, net margin and monthly profit for each platform, highlights the winner, and exports the whole comparison to CSV. It works in more than 60 currencies, runs completely in your browser, and never asks for an account.'
    ],
    features: [
      ['Six marketplaces at once', 'Amazon FBA, Etsy, eBay, Walmart, TikTok Shop and a Shopify store are compared side by side on the same product.'],
      ['Editable fee tables', 'Commission, payment processing, fixed per-order fees and fulfilment costs can be changed per platform to match your category and account level.'],
      ['True profit per order', 'Product cost, your shipping, packaging, refund rate and a blended ad cost per order are all deducted before the comparison is shown.'],
      ['Automatic best platform', 'The highest net payout is highlighted with a BEST badge, along with its margin and monthly profit.'],
      ['Monthly projection', 'Enter orders per month to see what each marketplace would have paid you over the same period, at the same volume.'],
      ['CSV and copy', 'Download a clean CSV of every rate and result, or copy a readable summary for a partner or accountant.'],
      ['60+ currencies and mobile ready', 'Format everything in your own currency; the table scrolls sideways on phones instead of squashing the numbers.']
    ],
    steps: [
      'Choose your currency and enter the product price, product cost, shipping and packaging.',
      'Set the refund or return rate you actually see, plus the blended ad cost per order from your ad account.',
      'Check the default commission, payment, fixed and fulfilment fees for each marketplace and edit them to match your account.',
      'Read the profit per order and margin for every platform — negative values turn red.',
      'Change orders per month to see the monthly profit each marketplace would pay at that volume.',
      'Download the CSV to keep the comparison with your pricing notes.'
    ],
    faqs: [
      ['Which marketplace takes the smallest cut?', 'On the sample numbers a Shopify store keeps the most because the seller pays no referral commission — only payment processing — but the monthly subscription, apps and the traffic cost of running your own store are not included. Etsy often beats Amazon for low-cost handmade items because its commission is lower than a typical Amazon referral fee.'],
      ['Are the default fees accurate for my category?', 'They are realistic starting points: 15% referral for Amazon, 6.5% transaction for Etsy, 13.25% final value fee for eBay, 15% referral for Walmart, 8% commission for TikTok Shop and 2.9% + 0.30 payment processing for a Shopify store. Categories, account levels and FBA size tiers change these figures, so every field is editable.'],
      ['Why does Amazon show a fulfilment fee for FBA?', 'FBA charges a pick-and-pack fee per unit based on size and weight, on top of the referral fee. If you ship yourself, set the fulfilment fee to zero and add your real shipping cost in the shipping field instead.'],
      ['Does the calculator include taxes?', 'No. Sales tax, VAT, GST and income tax are not part of the comparison because they vary by country and entity. Use the pre-tax profit figures and apply your accountant’s tax treatment afterwards.'],
      ['What ad cost per order should I use?', 'Divide your total monthly ad spend by the number of orders it produced. That blended cost per acquisition is the fairest single number to apply to every marketplace, unless one channel clearly converts at a different cost.'],
      ['Is my data uploaded?', 'No. All calculations run in your browser tab, and nothing is stored on a server. The tool also works offline once loaded.'],
      ['Does it work on a phone?', 'Yes. The input grid stacks, the results stay readable, and the fee table scrolls horizontally. Tools Maya can be installed as a web app for quick access.']
    ],
    caseStudy: {
      title: 'A handmade jewellery seller moved 40% of orders to a better channel',
      scenario: 'A seller priced a 39.99 USD necklace identically on Amazon FBA and Etsy and assumed both paid roughly the same. Running the numbers with a 12 USD product cost, 4.50 USD shipping, 3% refunds and 5 USD ad cost per order showed 6.29 USD profit on Amazon after the referral and fulfilment fees, but 13.04 USD on Etsy — more than double.',
      result: 'The seller kept Amazon for discovery but pushed repeat buyers to the Etsy listing and a Shopify store, and monthly profit rose by roughly 470 USD at the same 100 orders without increasing ad spend.'
    }
  },
  'freelance-rate-calculator': {
    tagline: 'Turn the take-home income you want into the hourly, day and project rate that actually gets you there.',
    intro: [
      'Most freelance rate advice starts with what other people charge, which is how freelancers end up busy, tired and underpaid. The honest starting point is the opposite: decide what you need to take home, add the tax and overhead that come out before it reaches you, and divide by the hours you can genuinely bill. That number is your floor — and it is usually much higher than the rate quoted in forums or in a client’s first offer.',
      'This calculator does that arithmetic with the details freelancers actually face: unpaid holiday weeks, admin and sales hours that never reach an invoice, income tax plus self-employment or social contributions, a profit buffer for slow months, and a project quote that leaves room for revisions. Change one input and every figure updates, including how far your current rate sits from the target. It runs entirely in your browser, in 45 currencies, with country tax presets as a starting point.'
    ],
    features: [
      ['Rate from real take-home pay', 'Enter the money you want in your pocket after tax, and the calculator works backwards to the invoice revenue and hourly rate that produce it.'],
      ['Utilization instead of wishful hours', 'Working weeks, weekly hours and a billable percentage turn 40-hour weeks into the 25 to 30 hours that can actually be invoiced.'],
      ['Tax and contribution modelling', 'Set the combined income tax, self-employment and social contribution rate that applies to you, with editable presets for 33 countries.'],
      ['Day rate, retainer and revenue', 'See the equivalent day rate, weekly revenue, full-time monthly retainer and annual invoice total from the same numbers.'],
      ['Project quotes with buffers', 'Estimate billable hours, add a scope-risk buffer and an optional rush uplift, then split the quote into an upfront deposit and the balance on delivery.'],
      ['Coverage bar for your current rate', 'Type what you charge today and see the percentage of your target it covers, the gap per hour, and the raise or extra billable hours needed to close it.'],
      ['45 currencies, nothing uploaded', 'Format every figure in your own currency without any conversion, and keep the whole plan on your device — no account, no email, no upload.']
    ],
    steps: [
      'Choose your currency and enter the annual take-home income you want after tax.',
      'Add your yearly business expenses: software, hardware, insurance, accounting, coworking, professional fees.',
      'Pick a country tax preset or type your own combined tax and contribution rate, then set the profit buffer you want to keep for slow months and reinvestment.',
      'Enter how many weeks you will work, hours per week and the percentage of those hours that can be billed — admin, proposals and learning do not count.',
      'Read your minimum hourly rate, day rate, monthly retainer and the comparison bar against what you charge today.',
      'Quote a project: add the estimated hours, a scope-risk buffer, a rush uplift if the client needs it sooner, and the deposit percentage you require.'
    ],
    faqs: [
      ['Is this the rate I should charge every client?', 'It is your floor, not a ceiling. The number is what your target income requires given your billable hours, tax, overhead and profit buffer. Specialised, high-demand skills can and should go above it; discounting below it means giving up part of your own income.'],
      ['What is a realistic billable utilization percentage?', 'Solo freelancers usually bill 55 to 70 percent of their working hours, because sales calls, proposals, invoicing, admin and learning are unpaid. Small agencies that separate sales from delivery often reach 75 to 85 percent for delivery staff. Start with 65 percent and adjust to your own time log.'],
      ['Why is this rate higher than what other freelancers quote?', 'People who quote 30 USD an hour often bill far more hours, skip tax, insurance and retirement, or quietly work evenings for free. Once tax, expenses, unpaid admin time and a profit buffer are included, a comfortable take-home needs a much higher sticker rate.'],
      ['What should the tax percentage include?', 'Combined income tax plus self-employment or social contributions on your profit — for example US self-employment tax, UK National Insurance, or continental European social charges. Sales tax, VAT and GST are not included, because you collect them from clients and pass them on; they are not your income.'],
      ['Does changing the currency convert the numbers?', 'No. The currency option only changes the symbol and formatting of the amounts you type. No exchange rate is applied and no data leaves your browser; convert yourself if you invoice in a different currency.'],
      ['Can I use the monthly retainer figure for a part-time client?', 'The retainer shown is for your full target workload. For a part-time client, multiply the hourly rate by the billable hours per month you will reserve for them, and keep the unused capacity in mind when you agree to a low retainer.'],
      ['Is my income data uploaded anywhere?', 'No. The calculation runs in your browser tab only, with no server, account or tracking of the values you enter. The page also works offline once loaded.'],
      ['Does it work on a phone?', 'Yes. Inputs stack into a single column, the breakdown table scrolls sideways instead of shrinking, and Tools Maya can be installed as a web app for quick access.']
    ],
    caseStudy: {
      title: 'A freelance designer found a 38% gap between the market rate and the rate she needed',
      scenario: 'A designer wanted 60,000 USD take-home and spent 7,200 USD a year on software, insurance and accounting, with roughly 30% going to income tax and self-employment contributions. She worked 46 weeks at 40 hours with a 65% billable rate — about 1,196 billable hours — but quoted 65 USD an hour because that is what peers quoted. The calculator put her floor near 94 USD an hour and a 562 USD day rate before any profit buffer.',
      result: 'She moved new clients to a 95 USD hourly and 550 USD day rate, kept two long-standing clients on their old rate for three months, and crossed her income target within two quarters at the same number of working hours. The written scope and revision buffer in each quote did more for client acceptance than the price change itself.'
    }
  },
  'depreciation-calculator': {
    tagline: 'Work out what an asset loses in value each year — book depreciation or US tax depreciation, with a full schedule.',
    intro: [
      'Depreciation answers one question: how much of an asset’s cost can be written off this year? The answer changes the profit a business reports, the tax it pays and the book value left on the balance sheet, and it depends entirely on the method chosen. Straight-line spreads the cost evenly, declining balance front-loads it, sum-of-years-digits falls in between, units of production follows actual usage, and US MACRS uses fixed IRS percentages with a half-year convention.',
      'This calculator runs all five approaches from the same cost and salvage figures, so the difference is visible side by side instead of buried in a spreadsheet. It also handles the details that change the first year — half-year and mid-month conventions, bonus depreciation and partial-year service — then prints the year-by-year schedule with accumulated depreciation, book value and the percentage of cost recovered. Everything stays in your browser in the currency you choose.'
    ],
    features: [
      ['Five methods, one asset', 'Straight-line, double-declining (200%), 150% declining, sum-of-years-digits and units of production all use the same inputs.'],
      ['US MACRS tables built in', 'Official GDS half-year percentages for 3, 5, 7, 10, 15 and 20-year property, straight from IRS Publication 946.'],
      ['Bonus depreciation', 'Add the bonus percentage that applies to your tax year and see it taken in year one before the regular MACRS percentages.'],
      ['First-year conventions', 'Full-year, half-year and mid-month conventions show exactly how a partial first year changes the deduction and adds a final stub year.'],
      ['Year-by-year schedule', 'Every year lists the deduction, accumulated depreciation, closing book value and the share of cost recovered.'],
      ['Scrub any year', 'A year slider shows accumulated depreciation and book value at any point in the asset’s life, with a live percentage recovered bar.'],
      ['CSV, 30 currencies, offline', 'Download the schedule as CSV for your accountant, format figures in your own currency, and reopen the page without a connection.']
    ],
    steps: [
      'Enter the asset cost, its salvage or residual value and pick your currency.',
      'Choose a method: straight-line for books, declining balance for faster write-offs, units of production for machinery, or MACRS for US tax.',
      'Set the useful life, or pick the MACRS property class if you are following US tax rules.',
      'Choose the first-year convention and, for MACRS, the bonus depreciation percentage for your tax year.',
      'Move the year slider to inspect accumulated depreciation and book value at any point.',
      'Download the CSV or copy the summary for your bookkeeper or tax preparer.'
    ],
    faqs: [
      ['Which depreciation method should I use?', 'For internal books, straight-line is the simplest and most common. For US federal tax, MACRS is normally required for tangible business property. Declining balance and sum-of-years-digits are accelerated methods used in some accounting and management reporting. Use the method your accountant or tax software expects.'],
      ['How does MACRS half-year convention work?', 'MACRS assumes every asset is placed in service halfway through the first year, whatever the actual date, so year one gets half of the first annual percentage and the schedule runs one year past the class life. Mid-quarter convention applies instead when more than 40% of depreciable property is placed in service in the last quarter — this calculator does not apply that test.'],
      ['Why does MACRS ignore salvage value?', 'US tax depreciation writes off the full cost of the asset, so salvage value is not subtracted. Book depreciation under straight-line or declining balance usually does subtract salvage, which is why the totals can differ between the two.'],
      ['Is bonus depreciation always available?', 'No. The percentage depends on the tax year, the property type and current legislation, and it has been phased down in recent years. Enter the rate that applies to your situation or leave it at zero; the calculator does not assume a legal rate for you.'],
      ['What is book value here — is it market value?', 'No. Book value is cost minus accumulated depreciation. It is an accounting figure, not what the asset would sell for, and it is not a valuation of the business.'],
      ['Can I depreciate part of a year only?', 'Yes, for straight-line. Choose the mid-month convention and the month the asset entered service; the first year takes the remaining months and the final year takes the matching stub. Declining balance and MACRS half-year already spread the first year.'],
      ['Is my asset data uploaded anywhere?', 'No. Every calculation runs in your browser tab. Nothing is sent to a server, no account is needed, and the page works offline once loaded.'],
      ['Does this replace my accountant?', 'No. It is a planning and checking tool. Depreciation rules, listed property limits, Section 179 elections and state rules vary, so confirm the final schedule with a qualified tax professional.']
    ],
    caseStudy: {
      title: 'A two-person studio found 4,320 USD of year-one deductions instead of 2,400',
      scenario: 'A design studio spent 12,000 USD on laptops, cameras and monitors — all 5-year MACRS property. Under straight-line over five years the first-year deduction was 2,400 USD. With bonus depreciation entered at 20%, the calculator took 2,400 USD of bonus plus 20% of the 9,600 USD remaining basis, for a 4,320 USD first-year deduction and the rest spread across the six-year MACRS schedule.',
      result: 'At a 25% combined tax rate the higher first-year deduction reduced the tax bill by roughly 480 USD in that year alone, and the studio kept the printed schedule for its records instead of rebuilding a spreadsheet each April.'
    }
  },
  'late-payment-interest-calculator': {
    tagline: 'Work out exactly what an overdue invoice is worth today — interest, late fees and a reminder email ready to send.',
    intro: [
      'A late invoice is a small loan the client did not ask for and you did not agree to give. Most freelancers and small businesses absorb that cost silently, partly because the arithmetic feels awkward: statutory interest, a base rate that moves, grace days, and a fixed compensation charge that only some countries allow. This calculator does the arithmetic and shows the number you can put on a reminder without guessing.',
      'Enter the invoice amount, how many days late it is and the rate that applies — statutory presets are provided for the UK, EU, US, India, UAE and many more, and every rate stays editable because reference rates change. Add a grace period, choose simple or monthly compound interest, and include a flat fee or fixed compensation if your contract or local law allows it. You get the amount due today, what it becomes in 30, 60 and 90 more days, a month-by-month accrual table, and a polite reminder email you can copy straight into your mail app.'
    ],
    features: [
      ['Interest the way statutes work', 'Simple daily interest on a 365-day year, or monthly compounding when your contract allows it.'],
      ['Statutory country presets', 'Starting rates for the UK, eurozone, US, Canada, Australia, India, UAE, Saudi Arabia, Singapore and 20 more, all editable.'],
      ['Grace period', 'Set the days you allow before interest begins — common in net-30 and net-45 contracts.'],
      ['Flat fee and compensation', 'Add a contractual late fee percentage and a UK-style fixed compensation amount in one calculation.'],
      ['Projections and accrual table', 'See the total if payment arrives in 30, 60 or 90 more days, with the month-by-month build-up underneath.'],
      ['Reminder email included', 'A factual, non-aggressive email is generated with the invoice number, days late, interest and total due.'],
      ['30 currencies, nothing uploaded', 'Format the figures in your own currency; all maths happens in your browser and the page works offline.']
    ],
    steps: [
      'Enter the invoice amount and how many days overdue it is — today minus the due date.',
      'Set a grace period if your contract gives the client extra days before interest starts.',
      'Pick a country preset or type the annual rate from your contract or statute.',
      'Choose simple daily interest, monthly compounding, or no interest if you only want the flat fee.',
      'Add a late fee percentage and a fixed compensation amount if they apply.',
      'Copy the generated reminder email, or copy the summary figures into your accounting notes before you send it.'
    ],
    faqs: [
      ['Can I legally charge interest on a late invoice?', 'In most countries commercial invoices can carry interest if the contract says so, and several jurisdictions provide a statutory right when the contract is silent — for example the UK Late Payment of Commercial Debts Act and the EU Late Payment Directive. Consumer invoices follow different rules, often with caps. Check your contract and local law before you charge anything.'],
      ['Which rate should I enter?', 'Use the rate written in your contract first. If there is none, use the statutory rate for the governing law: roughly 8% above the Bank of England base rate in the UK, the ECB rate plus 8 points in the eurozone, and a state or court rate in the US. Presets are a starting point only because reference rates change every few months.'],
      ['Simple or compound interest?', 'Statutory late payment interest is normally simple. Compound interest needs clear contractual wording and courts may treat aggressive compounding as a penalty. When in doubt, use simple daily interest.'],
      ['Is a fixed compensation charge allowed?', 'In the UK, businesses can claim a fixed sum of 40, 70 or 100 GBP depending on the invoice size on top of statutory interest, with no need to prove a loss. The EU directive provides a similar 40 EUR charge. Elsewhere the contract must usually create the right, so enter zero if you are unsure.'],
      ['Can I charge both interest and a late fee?', 'Only if the contract allows both. A modest late fee plus statutory interest is common, but stacking several penalties can look unreasonable and may not be enforced. Keep the total proportionate to the delay and the amount owed.'],
      ['What if the client is in another country?', 'Cross-border commercial invoices usually follow the law named in the contract, and inside the EU the Late Payment Directive sets minimum protection. The presets help you pick a defensible starting rate, but the contract governs.'],
      ['Does the calculator add VAT or sales tax?', 'No. It works on the invoice amount as entered. If your contract allows interest on the tax-inclusive total, enter that total; otherwise use the net figure and keep the treatment consistent.'],
      ['Is my invoice data uploaded?', 'No. The invoice amount, client name and every figure stay in your browser tab. There is no account, no server and no tracking of the values, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A design agency turned a 95-day-old invoice into a clear, sendable demand',
      scenario: 'An agency had a 4,800 GBP invoice 95 days past its due date with no interest clause in the contract, so UK statutory interest applied: 8% above a 4% base rate, or 12% a year. The calculator produced 149.92 GBP of interest plus the 70 GBP fixed compensation for invoices between 1,000 and 9,999 GBP, taking the amount due to 5,019.92 GBP. It also projected the total climbing by about 1.58 GBP a day.',
      result: 'The agency sent the generated reminder with the breakdown instead of another vague chase email. The client paid the full amount within eight days and accepted the compensation charge without dispute, because the figures were itemised and traceable to the statute.'
    }
  },
  'gratuity-leave-encashment-calculator': {
    tagline: 'Work out your gratuity, leave encashment and how much of the settlement is tax-free — in one place.',
    intro: [
      'Gratuity is the thank-you cheque most Indian employees only think about on their last day, and the formula is easy to get wrong. Covered employers pay 15 days of wages for every completed year at a monthly salary divided by 26, while contract schemes often use 15/30, and a part-year over six months rounds up to a full year. Leave encashment then sits on top of that, taxed under a separate set of caps that almost no calculator bothers to show.',
      'This calculator does both. Enter your last drawn Basic + Dearness Allowance, years and months of service, and your unused leave days. It shows the gratuity using the right formula for your employer, the leave encashment at a ÷26 or ÷30 day rate, the five-year eligibility warning, and a clean split between the tax-exempt and taxable portions using the ₹20 lakh gratuity and ₹25 lakh leave-encashment limits. Everything runs in your browser, so salary figures never leave your phone.'
    ],
    features: [
      ['The right gratuity formula', '15/26 when the Payment of Gratuity Act covers your employer, 15/30 for contract or company schemes that use calendar days.'],
      ['Service rounding handled', 'A part-year over six months counts as a full year when the Act applies, so 10 years 7 months is paid as 11 years.'],
      ['Five-year check', 'The status line warns when you are below the five years of continuous service normally needed for gratuity.'],
      ['Leave encashment included', 'Price unused leave at monthly salary ÷ 26 or ÷ 30 and add it to the settlement.'],
      ['Exempt vs taxable split', 'Gratuity is tested against the ₹20 lakh lifetime limit and leave encashment against the least of 30 days per year, 10 months’ salary, ₹25 lakh or the actual amount.'],
      ['Settlement table and CSV', 'A component-by-component table shows amount, exempt and taxable figures, with a CSV download for your records.'],
      ['Nothing uploaded', 'No sign-up, no server and no analytics on the values — the page keeps working offline once loaded.']
    ],
    steps: [
      'Enter your last drawn Basic + Dearness Allowance per month, not the full CTC.',
      'Add completed years of service and any extra months in the final year.',
      'Choose whether the Payment of Gratuity Act covers your employer (15/26) or a contract scheme applies (15/30).',
      'Enter unused leave days and pick the per-day basis your company uses, ÷26 or ÷30.',
      'Set the leave days allowed per year so the exemption cap matches your policy.',
      'Read the exempt and taxable split, then download the CSV or copy the summary for your full-and-final settlement.'
    ],
    faqs: [
      ['How is gratuity calculated in India?', 'For employers covered by the Payment of Gratuity Act it is 15 days of wages for every completed year of service, calculated as (Basic + DA) ÷ 26 × 15 × years. Service beyond six months in the last year rounds up to a full year. Employees need five years of continuous service, except in cases of death or disablement.'],
      ['What is the difference between 15/26 and 15/30?', '15/26 divides the monthly salary by 26 working days, which is the method under the Payment of Gratuity Act. 15/30 divides by 30 calendar days and is common in contract schemes or company policies that are not covered by the Act, and usually gives a lower amount.'],
      ['Is gratuity taxable?', 'For non-government employees, gratuity up to ₹20,00,000 over your lifetime is exempt from income tax. Anything above that is added to your salary income and taxed at your slab. Government employees have different, more generous treatment.'],
      ['How is leave encashment taxed?', 'On retirement, superannuation or termination, the exempt amount is the least of: 30 days’ leave for every completed year (capped by your yearly accrual), 10 months’ average salary, ₹25,00,000, or the actual encashment. Leave encashed on resignation is generally taxable for private-sector employees, so check your situation.'],
      ['Does the calculator work if I am not covered by the Gratuity Act?', 'Yes. Choose the 15/30 option and the tool uses completed years only. The tax exemption for employees not covered by the Act is also narrower: it is limited to half a month’s salary for each completed year, capped at ₹20 lakh, which the calculator applies.'],
      ['Should I enter Basic + DA or my full salary?', 'Use Basic + Dearness Allowance only. HRA, special allowance, bonuses and employer PF contributions are excluded from the gratuity wage definition, so including them overstates the payout.'],
      ['What if I have 4 years and 10 months of service?', 'Gratuity normally requires five years of continuous service, so the calculator shows a warning and treats the amount as not yet payable. Some employers pay ex gratia at their own discretion, but that is a policy decision, not a statutory right.'],
      ['Is my salary data sent anywhere?', 'No. Every calculation happens inside your browser tab. There is no account, no upload and no tracking of the amounts, and the page keeps working offline after it loads.']
    ],
    caseStudy: {
      title: 'A 25-year employee found ₹6.46 lakh of the settlement was taxable before signing',
      scenario: 'A operations manager retired with a last drawn Basic + DA of ₹1,20,000, 25 completed years and 400 unused leave days. The calculator produced ₹17,30,769 of gratuity, fully exempt under the ₹20 lakh limit, and ₹18,46,154 of leave encashment. The leave exemption was capped at 10 months’ salary, ₹12,00,000, leaving ₹6,46,154 taxable.',
      result: 'Knowing the split in advance, the manager asked HR to confirm the TDS treatment and set aside the tax instead of spending the whole cheque. The CSV breakdown also settled a disagreement about how the leave days had been priced.'
    }
  },
  'stamp-duty-registration-calculator': {
    tagline: 'See the full cost of buying a property — stamp duty, registration, GST, loan and the cash you need on the day.',
    intro: [
      'The price on the agreement is never the amount you pay to buy a home in India. Stamp duty, registration charges, a metro cess in large cities, GST on under-construction property and a handful of legal fees all land on top, and most of them must be paid before the keys change hands. Buyers usually discover the real number at the sub-registrar’s office, when it is far too late to adjust the budget.',
      'This calculator builds the whole bill. Stamp duty and registration are charged on the higher of the agreement value and the circle (ready reckoner) rate, so the tool compares the two automatically. Pick an indicative state preset or type your own rates, add the metro cess, GST and legal charges, and set the home loan percentage. You get the total acquisition cost, the loan amount, the down payment and — the figure that actually matters — the cash you need on registration day. Everything is calculated in your browser and the page works offline.'
    ],
    features: [
      ['Circle rate checked automatically', 'Uses the higher of the agreement value and the circle or ready reckoner rate, which is how states actually levy stamp duty.'],
      ['Twelve state presets', 'Indicative starting rates for Maharashtra, Delhi, Karnataka, Tamil Nadu, Telangana, Uttar Pradesh, Gujarat, Rajasthan, West Bengal, Haryana, Punjab and Kerala — every field stays editable.'],
      ['Metro cess and GST', 'Add the municipal cess charged in Mumbai, Pune and similar cities, plus 5% or 1% GST for under-construction property.'],
      ['Every charge in one table', 'Stamp duty, cess, registration, GST and legal costs are itemised with base, rate and amount, then totalled.'],
      ['Real cash requirement', 'The loan funds a share of the property value, not the duty bill, so the tool adds the down payment and every charge to show the cash you need.'],
      ['Women-buyer concession ready', 'Many states charge a lower stamp duty for women buyers — enter the discounted rate and the whole calculation follows.'],
      ['CSV and copyable summary', 'Download the breakdown for your loan application or family budget. Nothing is uploaded and no account is needed.']
    ],
    steps: [
      'Enter the agreement value and, if you know it, the circle or ready reckoner rate for the locality.',
      'Pick your state to load indicative stamp duty, registration and metro cess rates.',
      'Adjust the rate fields for your municipal area, buyer category or any state concession.',
      'Add GST if the property is under construction, and any legal or franking charges.',
      'Set the home loan percentage your bank has offered.',
      'Read the total cost, down payment and cash needed on registration day, then download the CSV or copy the summary.'
    ],
    faqs: [
      ['How is stamp duty calculated in India?', 'States charge a percentage of the property value, and the value used is the higher of the agreement value and the circle (ready reckoner) rate. For example, 6% on a ₹50 lakh flat is ₹3 lakh, before registration and any cess. Rates, concessions and cesses differ by state and municipal area, so confirm the current figure locally.'],
      ['What is the circle rate and why does it matter?', 'The circle rate, also called the ready reckoner rate, is the minimum value the state assigns to a locality. If you agree to buy below it, stamp duty is still charged on the circle rate. That is why an undervalued agreement does not reduce the duty bill, and why the calculator compares both figures.'],
      ['How much is registration charged?', 'Usually between 0.5% and 4% of the property value, with some states applying a minimum fee or a cap. Tamil Nadu, for example, charges a comparatively high registration percentage, while Telangana charges a low one. Enter the rate that applies to you.'],
      ['Is GST payable on a property purchase?', 'GST applies only to under-construction property bought from a developer: 5% standard and 1% for affordable housing, with no input tax credit for the buyer. Resale property and ready-to-move projects with a completion certificate do not attract GST.'],
      ['Do women buyers pay less stamp duty?', 'In several states, yes. Delhi charges 4% for women against 6% for men, Maharashtra offers a 1% concession, and Punjab and Haryana have similar benefits. Joint ownership may get a partial concession. Enter the discounted rate in the stamp duty field to see the saving.'],
      ['How much cash do I need on registration day?', 'The down payment plus every government and legal charge. A bank typically lends 75–90% of the property value, never the stamp duty, so on a ₹50 lakh flat with a 20% down payment and 8.5% charges you need about ₹14.25 lakh in cash. The calculator shows this figure directly.'],
      ['Are the state presets exact?', 'No — they are indicative starting points compiled from commonly published rates. Stamp duty changes with state budgets, municipal boundaries and buyer category, and registration fees can have caps or minimums. Always confirm with the sub-registrar or your lawyer, then edit the fields.'],
      ['Does the calculator store my property details?', 'No. The property value, loan and every rate stay in your browser tab. There is no sign-up, no server and no tracking, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A Mumbai buyer found ₹10.7 lakh of charges hidden behind the ₹80 lakh price',
      scenario: 'A first-time buyer shortlisted an under-construction flat at ₹80,00,000 in Mumbai. At 6% stamp duty, 1% metro cess, 1% registration, 5% GST and ₹30,000 of legal costs, the calculator showed ₹10,70,000 of charges on top of the price, taking the acquisition cost to ₹90,70,000. With an 80% loan of ₹64,00,000, the down payment was ₹16,00,000 and the cash needed on registration day was ₹26,70,000.',
      result: 'The buyer had budgeted ₹20 lakh in cash. Seeing the real figure a month before booking let them negotiate a slightly lower price and arrange a family top-up instead of cancelling the booking at the last minute.'
    }
  },
  'paint-quantity-cost-calculator': {
    tagline: 'Find out how many litres of paint, primer and kilos of putty a room needs — and what the whole job will cost.',
    intro: [
      'Paint estimates go wrong in two directions. Buy too little and the second coat ends with a half-painted wall and a different batch number; buy too much and an expensive tin sits in the store room for years. The arithmetic is not difficult, but it has more parts than most people expect: wall area minus doors and windows, the ceiling, the number of coats, and the coverage printed on the tin in square feet per litre.',
      'This calculator handles all of it. Enter the room dimensions, how many rooms repeat, the doors and windows to deduct, and whether the ceiling is being painted. Choose one to five coats, set the coverage from your paint tin and add a wastage allowance. Tick primer or putty and the tool converts the same area into litres and kilos. Finally, enter local prices and a labour rate to get a full material and labour estimate, the cost per square foot, and the rounded-up quantity to ask for at the shop. Everything runs in your browser and works offline.'
    ],
    features: [
      ['Area done properly', 'Adds all four walls, optionally the ceiling, and deducts standard door (20 sq ft) and window (12 sq ft) openings.'],
      ['Paint, primer and putty', 'Converts one paintable area into litres of paint and primer and kilos of putty using the coverage you set.'],
      ['Coats and wastage', 'One to five coats with a wastage allowance for texture, spills and touch-ups.'],
      ['Metric or imperial', 'Switch between feet and metres; coverage defaults convert with the unit.'],
      ['Material and labour cost', 'Enter paint, primer and putty prices plus a per-square-foot labour rate for a complete estimate.'],
      ['Shop-ready quantity', 'Shows litres rounded up to whole litres, so you ask for the right pack size instead of guessing.'],
      ['30 currencies, no upload', 'Price the job in your own currency; no account, no server and no tracking of your room or budget.']
    ],
    steps: [
      'Enter the room length, width and wall height, and how many rooms of that size are being painted.',
      'Count the doors and windows to deduct; the tool removes standard openings automatically.',
      'Tick the ceiling if it is being painted as well.',
      'Set the number of coats, the coverage per litre from your paint tin and a wastage percentage.',
      'Tick primer or putty to include them, and adjust their coverage if your product differs.',
      'Enter local prices and labour, then read the material, labour and total estimate, and download or copy it.'
    ],
    faqs: [
      ['How much paint do I need for a 12x10 room?', 'With 10 ft walls, one door and two windows, the paintable area is 396 sq ft. At 120 sq ft per litre and two coats with 10% wastage, that is about 7.3 litres, so buy 8 litres. Add the ceiling (120 sq ft) and it rises to roughly 9.5 litres.'],
      ['How do I calculate wall area?', 'Add length and width, double it, then multiply by the wall height: 2 × (length + width) × height. For a 12 × 10 room with 10 ft walls that is 440 sq ft. Subtract about 20 sq ft per door and 12 sq ft per window, then add the ceiling area if you are painting it.'],
      ['How much area does one litre of paint cover?', 'Most interior emulsions cover 110–140 sq ft per litre per coat on a smooth, primed surface. Rough texture, fresh plaster and deep colours reduce that. Use the figure on your tin; the calculator default is 120 sq ft.'],
      ['Is primer included in the paint quantity?', 'No, primer is separate. Primer seals the wall and reduces how much paint the plaster absorbs, so it is usually applied as one coat before two coats of paint. Tick the primer box to add it to the estimate.'],
      ['How much putty do I need?', 'Wall putty coverage is roughly 10–15 sq ft per kg for a thin levelling coat, depending on the brand and how uneven the wall is. The calculator uses 12 sq ft per kg by default and shows the kilos to buy.'],
      ['Should I add wastage to the estimate?', 'Yes, a 5–10% allowance is sensible. It covers roller loss, cutting in, touch-ups and the odd patch that needs a third pass. Textured walls can absorb noticeably more.'],
      ['Why is labour separate from material?', 'Painters usually quote per square foot of surface, while paint is priced per litre. Keeping them separate lets you compare quotes and see whether a higher material cost is actually buying better coverage.'],
      ['Does the calculator store my room sizes?', 'No. The dimensions, prices and every other value stay in your browser tab. There is no sign-up, no upload and no tracking, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A living room repaint came in within ₹300 of the estimate',
      scenario: 'A homeowner planned a 16 × 12 ft living room with 10 ft walls, two doors, three windows and the ceiling included. The calculator found 676 sq ft of surface, about 12.4 litres of paint for two coats, 5 litres of primer and 62 kg of putty. At local prices of ₹450 per litre of paint, ₹280 per litre of primer, ₹45 per kg of putty and ₹22 per sq ft of labour, the estimate came to roughly ₹24,630.',
      result: 'The painter quoted for 15 litres of paint and 80 kg of putty. Showing the breakdown brought the order down to 13 litres and 65 kg, and the final bill landed within ₹300 of the calculator estimate with enough paint left for touch-ups.'
    }
  },
  'tile-quantity-cost-calculator': {
    tagline: 'Turn a room size and a tile size into tiles, boxes, adhesive bags and grout — with a complete material and labour estimate.',
    intro: [
      'Buying tiles is one of the easiest places to waste money. Tiles are sold by the box, cuts and breakages eat into the count, and adhesive and grout are almost always forgotten until the tiler asks for them. A room that looks like a simple rectangle can still need a surprising number of boxes once wastage and skirting are included, and the difference between 300 × 300 and 600 × 600 tiles changes both the tile count and the number of boxes you carry home.',
      'This calculator does the whole shopping list in one pass. Enter the room length, width and how many identical rooms there are, choose a tile size or type your own millimetres, set wastage, tiles per box and the price per box. Tick skirting to add the wall-edge strip at the same time. The tool then converts the area into tiles, rounds up to whole boxes, works out adhesive and grout bags from coverage per square metre, and adds a labour rate. You get a material total, a labour total, cost per square foot or square metre, a downloadable CSV and a copyable summary — all calculated in your browser with nothing uploaded.'
    ],
    features: [
      ['Tiles and boxes together', 'Converts the covered area into a tile count and then rounds up to the number of boxes you actually order.'],
      ['Wastage that matches the job', 'A 10% default for straight lays and up to 40% for diagonal patterns, large-format tiles or rooms with many cuts.'],
      ['Adhesive and grout included', 'Turns square metres into adhesive kilos and bags plus grout kilos and bags, using editable coverage rates.'],
      ['Skirting in the same order', 'Optionally adds the perimeter skirting strip so you do not need a second small tile order later.'],
      ['Tile size presets', 'Common sizes from 300 × 300 to 1200 × 600 mm, or type any custom millimetre size from the box.'],
      ['Feet or metres', 'Enter the room in feet or metres; the tool handles square-foot and square-metre area, labour units and conversions.'],
      ['Full cost and 30 currencies', 'Tiles, adhesive, grout and labour with a cost per unit, CSV export, copyable summary and no account needed.']
    ],
    steps: [
      'Enter the room length and width, and how many rooms of the same size are being tiled.',
      'Tick skirting if the same tile runs up the wall edge, and set the skirting height.',
      'Pick a tile size preset or type the tile length and width in millimetres.',
      'Set the wastage percentage, the number of tiles per box and the price per box.',
      'Enter adhesive and grout coverage, bag sizes and prices, then add a labour rate per square foot or square metre.',
      'Read the tiles, boxes, adhesive bags, grout bags and total estimate, then download the CSV or copy the summary.'
    ],
    faqs: [
      ['How many tiles do I need for a 12x10 room with 600x600 tiles?', 'A 12 × 10 ft floor is 120 sq ft, about 11.15 sq m. With 10% wastage you need 12.27 sq m, which is 34.1 tiles of 0.36 sq m each, so 35 tiles. At 4 tiles per box that is 9 boxes.'],
      ['How much wastage should I add for tiles?', '10% is normal for a simple straight lay in a rectangular room. Use 15% for diagonal or herringbone patterns, large-format tiles, small rooms with many cuts, or if you want a spare box for future repairs.'],
      ['How many boxes of tiles should I buy?', 'Divide the required tiles by the tiles per box and round up. Always buy all boxes in one go from the same batch so the shade and calibre match, and keep one spare box.'],
      ['How much adhesive and grout do I need?', 'Thin-set adhesive typically covers 4–5 kg per square metre and grout use depends on joint width and tile size. The calculator defaults to 4 kg/m² of adhesive and 0.5 kg/m² of grout, both editable to match the bag.'],
      ['Should I include skirting in the tile order?', 'If the skirting uses the same tile, yes. Adding it here avoids a second order and a possible shade mismatch. A common skirting height is 4 inches (about 10 cm).'],
      ['Does the calculator work in feet and metres?', 'Yes. Choose feet or metres for the room, and the area, labour rate and cost per unit switch with it. Tile sizes stay in millimetres because that is how boxes are labelled.'],
      ['Is my room data uploaded anywhere?', 'No. Every calculation runs locally in your browser, the page works offline once loaded, and there is no account, upload or tracking of your room size or budget.']
    ],
    caseStudy: {
      title: 'A kitchen floor order dropped from 12 boxes to 9',
      scenario: 'A homeowner measured a 12 × 10 ft kitchen floor and chose 600 × 600 mm tiles at 1,200 per box, 4 tiles per box. With 10% wastage the calculator found 35 tiles, 9 boxes, 3 adhesive bags and 2 grout bags. At a labour rate of 25 per sq ft the material estimate was 12,800 and labour 3,000, for a total of 15,800.',
      result: 'The showroom initially suggested 12 boxes “to be safe”, which would have left three spare boxes. The printed breakdown justified 9 boxes plus one kept spare, and the tiler finished the floor with only a few cut tiles left over.'
    }
  },
  'room-area-square-footage-calculator': {
    tagline: 'Work out the floor area of one or more rooms in square feet, metres, inches and yards, with wastage and flooring cost.',
    intro: [
      'Buying flooring by guesswork is an easy way to order too little — or pay for boxes you never use. A room that looks like a simple rectangle can still need extra material once skirting, doorways and cut waste are included, and an L-shaped room needs two rectangles added together before you know the real square footage.',
      'This calculator turns room measurements into a usable area in square feet, square metres, square inches and square yards. Add as many rooms as you need, choose feet or metres, set a wastage percentage and an optional flooring cost, and the page totals everything in your browser. Nothing is uploaded and no account is required.'
    ],
    features: [
      ['Room area in any unit', 'Square feet, square metres, square inches and square yards from the same length and width inputs.'],
      ['Multiple rooms', 'Add any number of rooms and the tool sums their areas into one total.'],
      ['L-shaped layouts', 'Enter a room as two rectangles — a main area plus an extension — so irregular floor plans are covered.'],
      ['Wastage allowance', 'Add a wastage percentage for cuts, breakage and spare material, then see the adjusted area and cost.'],
      ['Flooring cost estimate', 'Set a cost per square foot or square metre and get a total materials estimate in your chosen currency.'],
      ['Feet or metres', 'Switch the whole tool between feet and metres; every input, result and cost converts with it.'],
      ['Copy and CSV export', 'Copy the summary or download the room-by-room breakdown as a CSV file, all calculated locally.']
    ],
    steps: [
      'Choose feet or metres as your unit.',
      "Enter each room's length and width. For an L-shaped room, tick 'Extension' and add the second rectangle.",
      'Add more rooms with the Add room button, then review the per-room list.',
      'Set the wastage percentage and, optionally, the flooring cost per unit and currency.',
      'Read the total area, wastage-adjusted area and cost estimate, then copy the summary or download the CSV.'
    ],
    faqs: [
      ['How do I calculate square footage?', 'Multiply the room length by the width. A 12 × 10 ft room is 120 square feet. The calculator does this for every room you add and sums the total.'],
      ['What is wastage and how much should I add?', 'Wastage covers off-cuts, breakage and spare tiles or planks. Ten per cent is a common default for a straightforward rectangular room; use more for diagonal layouts, lots of cuts or small rooms.'],
      ['Can I measure an L-shaped room?', 'Yes. Tick "Extension" on a room and enter the second rectangle\'s length and width; the tool adds both rectangles together.'],
      ['Does it work in metres too?', 'Yes. Switch to metres and every input, result, wastage area and cost converts to square metres automatically.'],
      ['Is my room data uploaded anywhere?', 'No. Every calculation runs in your browser. The page works offline once loaded, and there is no account, upload or tracking of your room measurements.'],
      ['Can I export the results?', 'Yes. Copy the summary to your clipboard or download the room-by-room breakdown as a CSV file.']
    ],
    caseStudy: {
      title: 'A living-room reorder avoided with one measurement',
      scenario: 'A renter measured a 15 × 12 ft living room and a 6 × 4 ft alcove, chose laminate at $3.50 per sq ft with 10% wastage. The calculator found 204 sq ft of floor, 224.4 sq ft with wastage, and a materials estimate of about $785.',
      result: 'The salesperson had suggested buying enough for 250 sq ft "to be safe". The printed breakdown showed 224.4 sq ft was enough with wastage included, so the renter ordered the right amount and avoided roughly $90 of unused flooring.'
    }
  },
  'blueprint-scale-converter-floor-plan': {
    tagline: 'Convert blueprint and drawing measurements to real-world sizes — and back — using standard architectural scales such as 1:50 and 1:100.',
    intro: [
      'Architects, engineers, students and DIYers constantly move between a drawing and the real world. A wall that measures 100 millimetres on a 1:50 floor plan is actually 5 metres long, and getting that wrong means ordering the wrong materials or mis-sizing a room. Most floor-plan apps lock scale conversion behind a subscription, and desktop CAD tools are overkill for a single measurement.',
      'This converter does one thing and does it locally: pick a standard architectural or engineering scale from 1:10 to 1:1000, or enter a custom ratio, then convert a drawing measurement to its real-world size, or a real-world size back to the drawing size. It supports millimetres, centimetres, metres, kilometres, inches, feet, yards and miles, updates as you type, and never uploads your measurements anywhere.'
    ],
    features: [
      ['Drawing to real-world and back', 'Enter a measurement on the drawing and get the real-world size, or enter a real-world size and get what it would measure on the drawing at the chosen scale.'],
      ['Standard architectural scales', 'Presets from 1:10 detail drawings up to 1:1000 site plans, including 1:50, 1:75, 1:100, 1:200 and 1:250, plus a custom ratio field for any non-standard scale.'],
      ['Any length unit', 'Convert between millimetres, centimetres, metres, kilometres, inches, feet, yards and miles on both the drawing and real-world sides.'],
      ['Live results', 'Change the scale, unit or input and the result updates immediately. Copy the summary to your clipboard or download a CSV of the conversion.'],
      ['100% local and private', 'Every calculation runs in your browser. Nothing is uploaded, no account is needed, and the page works offline once loaded.']
    ],
    steps: [
      'Choose the conversion direction: Drawing → Real-world, or Real-world → Drawing.',
      'Pick a standard scale such as 1:50 or 1:100, or choose Custom and type your own ratio.',
      'Choose the length unit for the drawing side and the real-world side.',
      'Type the measurement you know; the other side updates automatically.',
      'Copy the summary or download the CSV for your records.'
    ],
    faqs: [
      ['What does 1:50 mean on a blueprint?', 'It means one unit on the drawing equals fifty of the same units in reality. So 100 mm on a 1:50 drawing is 5 metres in the real world.'],
      ['Can I use inches and feet together?', 'Yes. You can measure the drawing in millimetres and read the result in feet, or any combination — the tool converts units on both sides automatically.'],
      ['How do I enter a custom scale?', 'Choose Custom from the scale list and type the denominator, such as 75 for a 1:75 scale. The conversion updates as soon as you type.'],
      ['Is this accurate enough for construction?', 'It uses plain decimal arithmetic and is suitable for planning and estimates. For formal construction work, always verify against the dimensioned drawing and the architect\u2019s stated scale.'],
      ['Are my drawings or measurements uploaded?', 'No. Everything runs in your browser; nothing leaves your device and no account is required.'],
      ['Does it work offline?', 'Yes. Once the page has loaded, the conversion works without an internet connection.']
    ],
    caseStudy: {
      title: 'A kitchen cabinet order checked against the plan',
      scenario: 'A homeowner measured a wall as 86 millimetres on a 1:100 kitchen floor plan. The converter showed the real-world length as 8.6 metres, which matched the cabinet run the fitter had quoted.',
      result: 'Because the drawing measurement was confirmed before ordering, the cabinets arrived the right length and no return or re-cut was needed.'
    }
  },
  'trip-budget-expense-splitter': {
    tagline: 'Split group travel expenses across friends in 16 global currencies and see who owes whom with minimum transfers.',
    intro: [
      'Group trips are memorable until it is time to settle the bill. When one friend books the hotel in USD, another pays for dinner in JPY, and a third covers train tickets in EUR, tracking who owes whom in a spreadsheet quickly turns into a headache. Many popular expense-splitting apps now lock multi-currency conversion, unlimited daily entries, or CSV exports behind paid subscriptions.',
      'The Trip Budget & Group Expense Splitter on Tools Maya runs 100% locally in your browser with zero sign-up, zero ads, and no daily limits. Add travelers, log expenses in any of 16 global currencies, track your overall trip budget cap, and instantly compute the minimum number of transfers needed to settle every balance.'
    ],
    features: [
      'Minimum-transfer settlement algorithm that simplifies group debts into the fewest possible payments',
      '16 global currencies (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, THB, VND, BRL, TRY) with automatic base-currency conversion',
      'Live trip budget cap tracker with percentage-used progress bar',
      'One-click CSV and JSON report exports with live progress indicator',
      '100% client-side execution — your trip expenses never leave your device'
    ],
    steps: [
      'Enter your trip name, choose your base currency, and set an optional total budget cap.',
      'Add every traveler in your group under Travelers in Group.',
      'Log each expense with its description, amount, currency, category, and who paid.',
      'Review the Budget & Settlement Summary to see total spend, per-person average, and exact Who Owes Whom transfers.',
      'Export a clean CSV spreadsheet or JSON backup whenever you are ready to settle up.'
    ],
    faqs: [
      ['Is the Trip Budget & Group Expense Splitter completely free?', 'Yes. Unlike freemium apps that limit daily expenses or charge for multi-currency support, Tools Maya is 100% free with no sign-up or ads.'],
      ['Does it upload my trip or financial data to a server?', 'No. Every calculation, currency conversion, and CSV/JSON export happens locally in your browser.'],
      ['How does the minimum-transfer settlement work?', 'It nets each traveler’s total paid against their fair share and pairs the largest debtors with the largest creditors so everyone settles in the fewest possible payments.'],
      ['Can I log expenses in different currencies on the same trip?', 'Yes. Each expense can be logged in any of the 16 supported global currencies and is automatically converted to your chosen base currency.'],
      ['Does it work on mobile phones?', 'Yes. The interface is responsive and the expense table scrolls smoothly on mobile screens.']
    ],
    caseStudy: {
      title: 'Settling a 3-person Japan trip in 30 seconds',
      scenario: 'Three friends traveled to Tokyo and Kyoto: Alex paid $540 for the hotel in USD, Maya paid ¥18,000 for sushi in JPY, and Sam paid $270 for Shinkansen tickets in USD.',
      result: 'The splitter converted all expenses to USD, calculated the exact per-person share, and showed that Maya owed Alex $189.40 and Sam owed Alex $40.60 — settling the entire trip in just two transfers.'
    }
  },
  'schengen-90-180-day-calculator': {
    tagline: 'Calculate your exact rolling 180-day Schengen Area stay, check remaining visa-free days out of 90, and prevent overstays.',
    intro: [
      'The Schengen 90/180-day rule is one of the most misunderstood travel regulations in Europe. It does not reset on January 1 or on each new entry — instead, on any given day, you cannot have spent more than 90 days inside the Schengen Area within the preceding 180-day rolling window.',
      'Our Schengen 90/180-Day Visa Calculator runs 100% locally in your browser with zero email walls and zero ads. Add your past and planned trips, pick any future entry date, and immediately see your days used, days remaining, overstay alerts, and export a clean CSV report.'
    ],
    features: [
      'Exact rolling 180-day window calculation following official EU short-stay rules',
      'Instant overstay alert and remaining visa-free days counter',
      'Support for multiple past and planned Schengen trips',
      'One-click CSV report export with live progress indicator',
      '100% client-side execution — your travel dates never leave your browser'
    ],
    steps: [
      'Select your Evaluation / Entry Check Date (today or your next planned arrival).',
      'Add your past and planned Schengen Area trips with entry and exit dates.',
      'Check the Schengen 90/180 Allowance Status card for days used and days remaining.',
      'Export a CSV report if you want a printable record for your visa or border check.'
    ],
    faqs: [
      ['How does the Schengen 90/180-day rule work?', 'You may stay up to 90 days in any 180-day rolling period. Both your entry day and exit day count as full days in the Schengen Area.'],
      ['Does this calculator upload my travel dates?', 'No. All date math and CSV generation run 100% locally in your browser.'],
      ['Can I check a future planned trip?', 'Yes. Set the Check Date to your planned exit or entry date and add your upcoming trip to see if you stay within the 90-day limit.']
    ],
    caseStudy: {
      title: 'Avoiding a 4-day overstay on a winter Europe trip',
      scenario: 'A traveler spent 20 days in France in August and 21 days in Italy in October, then planned a 53-day winter stay starting December 1.',
      result: 'The calculator flagged a +4 day overstay in the rolling 180-day window, allowing the traveler to shorten the winter trip to 49 days and avoid a Schengen ban.'
    }
  },
  'hotel-vs-airbnb-true-cost-calculator': {
    tagline: 'Compare the true total cost of a hotel vs an Airbnb or vacation rental including resort fees, cleaning fees, service fees, and taxes.',
    intro: [
      'A $155/night vacation rental often looks cheaper than a $180/night hotel — until you reach checkout and see a $95 cleaning fee, 14% service fee, and local occupancy taxes. Meanwhile, hotels frequently add mandatory daily resort fees and parking charges.',
      'Our Hotel vs Airbnb True Cost & Resort Fee Calculator runs 100% locally in your browser across 16 global currencies. Enter the nightly rates and fees for both options to see the true per-night cost, total stay cost, and exact savings.'
    ],
    features: [
      'Side-by-side true total and true per-night cost comparison',
      'Accounts for hotel resort fees, parking, and taxes vs Airbnb cleaning and service fees',
      '16 global currencies supported (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, and more)',
      'One-click CSV report export with live progress indicator',
      '100% client-side, no sign-up, no ads'
    ],
    steps: [
      'Select your currency and enter the number of nights for your stay.',
      'Enter the hotel nightly rate, daily resort/amenity fee, parking, and tax percentage.',
      'Enter the Airbnb/rental nightly rate, one-time cleaning fee, service fee %, and occupancy tax %.',
      'Review the True Cost Comparison card to see which option saves you more money.'
    ],
    faqs: [
      ['Why is a lower nightly rate on Airbnb sometimes more expensive than a hotel?', 'One-time cleaning fees and percentage-based service fees can add 25%–45% to short stays of 1 to 4 nights, making a hotel cheaper overall.'],
      ['Does this tool upload my trip or pricing data?', 'No. All calculations and CSV exports run 100% locally in your browser.'],
      ['Can I use currencies other than USD?', 'Yes. 16 global currencies are supported including EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, and more.']
    ],
    caseStudy: {
      title: '5-night stay comparison: $180 hotel vs $155 Airbnb',
      scenario: 'A traveler compared a $180/night hotel ($35 resort fee, $25 parking, 14% tax) against a $155/night Airbnb ($95 cleaning fee, 14.2% service fee, 12% tax) for 5 nights.',
      result: 'The calculator showed the Airbnb true total was $1,097.24 ($219.45/night) vs $1,350.50 ($270.10/night) for the hotel — saving $253.26.'
    }
  },
  'hotel-points-redemption-value-calculator': {
    tagline: 'Work out whether your hotel night is cheaper in cash or loyalty points — and what each point is really worth.',
    intro: [
      'A "free" hotel night paid with points isn\'t always free. If a room costs $240 in cash or 40,000 points plus $45 in taxes and fees, each point is worth about 0.49¢ — a weak deal. But if that same room is 15,000 points plus the same $45, each point jumps to 1.3¢, which is solid value.',
      'I built this Hotel Points vs Cash Redemption Value Calculator so you can stop guessing. Enter the cash price, the points the program charges, the taxes and fees points don\'t cover, and your currency. You\'ll get cents-per-point (CPP), cost per night, and a straight points-or-cash recommendation — all calculated in your browser, nothing uploaded.'
    ],
    features: [
      'Cents-per-point (CPP) value for every hotel loyalty redemption you enter',
      'Presets for Marriott Bonvoy, Hilton Honors, World of Hyatt, IHG One Rewards, plus a custom program option',
      'Taxes and resort/parking fees deducted from redeemable value so CPP stays honest',
      'Cost-per-night and points-per-night breakdown for multi-night stays',
      '16 global currencies (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, THB, VND, BRL, TRY)',
      '100% client-side, no sign-up, no ads, works offline'
    ],
    steps: [
      'Pick your loyalty program — Marriott Bonvoy, Hilton Honors, World of Hyatt, IHG One Rewards, or Custom.',
      'Enter the cash price of the room, the points required per stay, and the taxes and fees that points don\'t cover.',
      'Choose your currency and the number of nights.',
      'Read the CPP value, per-night cost, and the points-or-cash verdict.',
      'Tap Copy results to save the comparison, or Reset to try another redemption.'
    ],
    faqs: [
      ['What is cents-per-point (CPP) and why does it matter?', 'CPP = (cash price minus fees covered by points) ÷ points, times 100. It tells you how much value you get from each loyalty point. Higher CPP means your points are working harder for you.'],
      ['Is a higher CPP always better?', 'Generally yes. Around 1.0¢ per point is fair value; 2.0¢ or more is strong. But if you were never going to pay the cash price anyway, a lower CPP can still be worth it if it saves you out-of-pocket cash.'],
      ['Do taxes and fees count toward CPP?', 'Only the taxes and fees you still pay out of pocket on an award stay are subtracted. Points cover the room rate; anything extra (resort fees, parking, occupancy tax) reduces your redeemable value.'],
      ['Can I use this for any hotel program?', 'Yes. Choose Marriott Bonvoy, Hilton Honors, World of Hyatt, or IHG One Rewards for program notes, or pick Custom and enter your own numbers for any program.'],
      ['Does this tool upload my trip or credit card details?', 'No. Everything runs locally in your browser. No data is sent to a server, and there\'s no sign-up.'],
      ['Which currencies are supported?', '16 global currencies including USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, THB, VND, BRL, and TRY.']
    ],
    caseStudy: {
      title: '$240 hotel room: 40,000 points vs 15,000 points',
      scenario: 'A traveler found a room priced at $240 per night in cash. The loyalty program offered two award options: 40,000 points plus $45 in fees, or 15,000 points plus the same $45 in fees, for a 2-night stay.',
      result: 'The calculator showed the 40,000-point option at 0.49¢ per point — weak value, book with cash. The 15,000-point option at 1.3¢ per point — solid value, book with points. Over two nights that\'s roughly $435 saved by picking the right redemption.'
    }
  },
  'recipe-scaler-unit-converter': {
    tagline: 'Scale any recipe up or down by servings and convert between cups, tablespoons, teaspoons, milliliters, grams, and ounces.',
    intro: [
      'Doubling a cake recipe or halving a dinner for two is easy until you hit 2.5 cups of flour or 1.5 teaspoons of baking powder. Doing kitchen math on the fly leads to mistakes, and many recipe-scaling apps lock unlimited recipes or unit conversions behind paid subscriptions.',
      'Our Recipe Scaler & Kitchen Unit Converter runs 100% locally in your browser with zero sign-up and zero ads. Enter your original and target servings, add your ingredients, convert between US and metric kitchen units, and export a clean CSV prep list.'
    ],
    features: [
      'Instant recipe scaling by original vs target servings',
      'Built-in kitchen volume and weight unit converter (cups, tbsp, tsp, ml, l, g, kg, oz, lb)',
      'One-click CSV prep list export with live progress indicator',
      '100% client-side, no sign-up, no ads'
    ],
    steps: [
      'Enter the Original Servings and your Target Servings.',
      'Add each ingredient with its original quantity and unit.',
      'Read the Scaled column for exact adjusted amounts, or use the Quick Kitchen Unit Converter below.',
      'Click Export CSV to download a printable prep sheet.'
    ],
    faqs: [
      ['How do I scale a recipe from 4 servings to 10?', 'Set Original Servings to 4 and Target Servings to 10. The tool automatically applies a 2.5x multiplier to every ingredient.'],
      ['Does this tool upload my recipes?', 'No. Everything runs 100% locally in your browser.'],
      ['Can I convert between cups and milliliters?', 'Yes. Use the Quick Kitchen Unit Converter section to convert between cups, tbsp, tsp, ml, and liters, or between grams, kg, oz, and lbs.']
    ],
    caseStudy: {
      title: 'Scaling a 4-serving pancake recipe for a 10-person brunch',
      scenario: 'A home cook needed to scale a 4-serving recipe (2.5 cups flour, 150g sugar, 300ml milk, 2 tsp baking powder) to 10 servings.',
      result: 'The scaler applied a 2.5x multiplier in one second — 6.25 cups flour, 375g sugar, 750ml milk, and 5 tsp baking powder — with zero mental math errors.'
    }
  },
  'recipe-cost-profit-margin-calculator': {
    tagline: 'Price your recipes accurately by calculating ingredient cost, waste %, packaging, and profit margin in 15+ currencies.',
    intro: [
      'Pricing homemade food, bakery boxes, or meal-prep bowls by guesswork is the fastest way to lose money on every order. A 500g bag of flour costs one price, your recipe uses 360g, and you still have to factor in butter, chocolate chips, boxes, and oven time.',
      'I built this Recipe Cost & Profit Margin Calculator so home bakers, cloud kitchens, and meal-prep creators can get exact batch costs and selling prices in seconds — without paying $20/month for recipe costing software or uploading private recipes to someone else’s server.'
    ],
    features: [
      '15+ global currencies including USD, EUR, GBP, INR, CAD, AUD, JPY, AED, and SGD',
      'Automatic unit conversion across g, kg, oz, lb, ml, L, and pieces',
      'Per-ingredient waste and trim percentage adjustment for realistic yield math',
      'Batch packaging, labor/overhead, and target profit margin pricing',
      'Live Food Cost % health indicator and one-click CSV cost sheet export'
    ],
    steps: [
      'Choose your local currency and enter your recipe name, batch servings, and target profit margin %.',
      'Add each ingredient with its package price, package size, and the exact quantity used in your recipe.',
      'Set a waste % for ingredients that lose weight during peeling, trimming, or cooking (for example, 10% on chicken breast).',
      'Enter your batch packaging cost and labor or utility overhead to see your true cost per serving.',
      'Review your suggested selling price and Food Cost %, then export a clean CSV cost sheet for your records.'
    ],
    faqs: [
      {
        q: 'How do you calculate the cost of a recipe per serving?',
        a: 'Divide each ingredient’s package cost by its package size, multiply by the quantity used (adjusted for waste %), sum all ingredients plus packaging and overhead, and divide by the number of servings.'
      },
      {
        q: 'What is a healthy Food Cost % for a bakery or food business?',
        a: 'Most profitable bakeries, cafes, and cloud kitchens aim for a Food Cost % between 25% and 32%. Anything above 35% usually means your selling price is too low or ingredient waste is eating your margin.'
      },
      {
        q: 'Why does waste percentage matter in recipe costing?',
        a: 'If you buy 1 kg of raw chicken or vegetables and lose 10% to trimming, you actually pay more per usable gram. Adding a 10% waste factor prevents underpricing.'
      },
      {
        q: 'Can I mix different units like kg and grams?',
        a: 'Yes. The calculator automatically converts between g, kg, oz, and lb for weight, and between ml and L for volume, so you can buy in bulk and measure in grams.'
      },
      {
        q: 'Is my recipe data saved on any server?',
        a: 'No. Everything runs 100% locally in your browser. Your recipes, supplier prices, and margins never leave your device.'
      },
      {
        q: 'Can I export my recipe cost breakdown?',
        a: 'Yes. Click Export Cost Sheet (CSV) to download a spreadsheet-ready breakdown of every ingredient, overhead cost, and suggested selling price.'
      }
    ],
    caseStudy: {
      scenario: 'A home baker in Austin prices a 12-count batch of artisan chocolate chip cookies.',
      result: 'Ingredients total $10.42, packaging is $1.80, and overhead is $2.50 ($14.72 batch cost, or $1.23 per cookie). At a 65% target margin, the suggested selling price is $3.51 per cookie with a healthy 24.7% food cost.'
    }
  },
  'recipe-nutrition-macro-calculator': {
    tagline: 'Calculate exact per-serving calories, protein, carbs, and fat for any recipe with instant CSV export.',
    intro: [
      'Knowing the exact calories and macros per serving of a homemade meal is essential for meal prep, fitness tracking, and food blogging — yet most recipe nutrition calculators lock exports or unlimited recipes behind monthly subscriptions.',
      'Our Recipe Nutrition & Macro Per-Serving Calculator runs 100% locally in your browser with zero sign-up and zero ads. Set your total servings, add ingredients, and immediately see per-serving calories, protein, carbs, and fat.'
    ],
    features: [
      'Instant per-serving calories, protein, carbs, and fat breakdown',
      'Built-in common ingredient presets for fast meal-prep math',
      'One-click CSV nutrition report export with live progress indicator',
      '100% client-side, no sign-up, no ads'
    ],
    steps: [
      'Enter the Total Servings your recipe makes.',
      'Select an ingredient preset and quantity, then click Add Ingredient.',
      'Review the Per-Serving Nutrition Summary card for calories, protein, carbs, and fat.',
      'Click Export CSV to download a printable nutrition breakdown.'
    ],
    faqs: [
      ['How are per-serving macros calculated?', 'Total calories, protein, carbs, and fat across all ingredients are divided by your Total Servings count.'],
      ['Does this tool upload my recipes?', 'No. All calculations and CSV exports run 100% locally in your browser.'],
      ['Is it free to export the nutrition CSV?', 'Yes. Export as many CSV nutrition reports as you need for free.']
    ],
    caseStudy: {
      title: 'Meal-prepping 4 high-protein chicken & rice bowls',
      scenario: 'A home cook combined 300g chicken breast, 400g cooked rice, and 2 tbsp olive oil divided into 4 servings.',
      result: 'The calculator showed 313 kcal, 26.0g protein, 28.0g carbs, and 9.8g fat per bowl in seconds.'
    },
    'body-surface-area-calculator': {
      tagline: 'Free body surface area (BSA) calculator using five clinical formulas — Mosteller, DuBois & DuBois, Haycock, Gehan & George, and Boyd — with metric and imperial units.',
      intro: [
        'Doctors and nurses use body surface area to size medication doses, especially chemotherapy and other weight-based treatments. Most free BSA calculators show just one formula and are cluttered with ads or push a mobile app. This page computes five established formulas at once — Mosteller (the common standard), DuBois & DuBois (the classic), Haycock (often better for children and obese adults), Gehan & George, and Boyd — so you can compare them side by side.',
        'Everything runs in your browser. Enter height and weight in metric (cm, kg) or imperial (in, lb), pick a formula, and the result in square metres updates instantly. Nothing is uploaded, no account is needed, and the page works offline once loaded. It is built for quick, private health checks on any phone or desktop.'
      ],
      features: [
        ['Five BSA formulas', 'Mosteller, DuBois & DuBois, Haycock, Gehan & George, and Boyd — each result shown with a one-line note on when it is best used.'],
        ['Metric and imperial', 'Switch between centimetres/kilograms and inches/pounds with instant conversion; no manual maths required.'],
        ['One-tap copy', 'Copy any BSA result to the clipboard with a single tap for notes or records.'],
        ['Autosave', 'Your height, weight, unit and formula choice save in this browser, so the page picks up where you left off.'],
        ['100% local and private', 'All calculations happen on your device. No uploads, no sign-up, no ads, and it works offline.']
      ],
      steps: [
        'Choose Metric (cm, kg) or Imperial (in, lb) at the top.',
        'Enter your height and weight. Values can include decimals.',
        'Select a formula, or compare all five results at once.',
        'Read the primary result (Mosteller) and the BMI line below it.',
        'Tap Copy on any result you want to save or share.',
        'Change any input and every result recalculates immediately.'
      ],
      faqs: [
        ['What is body surface area?', "BSA is the estimated surface area of a person's body in square metres (m²). Clinicians use it to scale medication doses, especially chemotherapy, so the dose fits the person rather than only their weight."],
        ['Which formula should I use?', 'Mosteller is the most common and easiest to verify by hand. DuBois & DuBois is the classic reference. Haycock is often preferred for children and very large adults. When in doubt, use Mosteller and confirm with a clinician.'],
        ['Is this tool free?', 'Yes. All five formulas, unit switching, copy buttons and offline use are free with no account, no watermark and no daily limit.'],
        ['Does it upload my height and weight?', 'No. The calculator runs entirely in your browser and never sends your inputs to a Tools Maya server.'],
        ['Can I use it on a phone?', 'Yes. The layout fits small screens, and Tools Maya can be installed as a web app for one-tap access.'],
        ['Can I rely on this for medical dosing?', 'No. This is an informational calculator, not medical advice. Always confirm doses with a qualified clinician before any treatment.']
      ],
      caseStudy: {
        title: 'Checking a chemotherapy BSA dose',
        scenario: 'A clinician needs the BSA for an adult who is 175 cm tall and weighs 70 kg before calculating a weight-based dose.',
        result: 'Mosteller gives 1.85 m², DuBois & DuBois 1.83 m², Haycock 1.83 m², Gehan & George 1.84 m², and Boyd 1.83 m² — a narrow range the clinician can use as a cross-check.'
      }
    },
    'one-rep-max-calculator': {
      tagline: "One Rep Max (1RM) Calculator — estimate your max lift with five proven formulas, free and private in your browser.",
      intro: [
        "One Rep Max (1RM) Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter the weight you lifted and the number of reps, pick a formula, and read your estimated one-rep max — all on your device.",
        "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere, and there is no sign-up, no ads, and no daily limit."
      ],
      features: [
        "Five 1RM formulas: Epley, Brzycki, Lombardi, Mayhew and O'Conner — switch between them and compare results side by side.",
        "Weight and reps to estimated one-rep max, with a kg / lbs toggle that converts your inputs automatically.",
        "Rep-to-max reference table for common rep ranges (1 to 12 reps) at a glance.",
        "Working set percentages from 60% to 95% of your estimated 1RM, useful for planning training sessions.",
        "Pick your lift — bench press, squat, deadlift, overhead press, barbell row or custom — and label your result.",
        "Autosaves your last lift, unit, formula and weight in this browser so the page picks up where you left off.",
        "100% client-side, no sign-up, no ads, works offline."
      ],
      steps: [
        'Choose your unit — Metric (kg) or Imperial (lb) — at the top.',
        'Pick your lift (bench press, squat, deadlift, overhead press, barbell row or custom).',
        'Enter the weight you lifted and the number of reps you completed with it.',
        'Select a 1RM formula (Epley is the default) or compare all five at once.',
        'Read your estimated one-rep max and the matching working-set percentages below.',
        'Use the rep-to-max table to see how the estimate changes across rep ranges.',
        'Change any input and every result recalculates immediately.'
      ],
      faqs: [
        ['What is a one rep max?', "A one rep max (1RM) is the maximum weight you can lift for a single repetition of a given exercise with good form. It is a common measure of maximal strength."],
        ['Which formula should I use?', "Epley is the most widely used and is accurate for most rep ranges. Brzycki tends to be more conservative at higher reps. Lombardi suits lower rep ranges. Compare all five and use the average as a planning baseline."],
        ['Is this tool free?', 'Yes. All five formulas, unit switching, the rep-to-max table, working sets and offline use are free with no account, no watermark and no daily limit.'],
        ['Does it upload my lifting data?', 'No. The calculator runs entirely in your browser and never sends your inputs to a Tools Maya server.'],
        ['Can I use it on a phone?', 'Yes. The layout fits small screens, and Tools Maya can be installed as a web app for one-tap access at the gym.'],
        ['Are the results exact?', 'No. These are estimates. Your true 1RM depends on fatigue, technique, rest and the specific exercise. Use the results to guide training, and build up to heavy loads safely.']
      ],
      caseStudy: {
        title: 'Planning a bench press session',
        scenario: 'A lifter benched 100 kg for 5 reps and wants to pick working-set weights for the next session.',
        result: "Epley estimates a 1RM of 116.7 kg. The tool suggests working sets of 70 kg (60%), 76 kg (65%), 82 kg (70%) and 90 kg (75% of 1RM), which the lifter can load directly onto the bar."
      }
    },
    'waist-to-height-ratio-calculator': {
      tagline: "Waist-to-Height Ratio Health Calculator — screen abdominal-fat risk in seconds, free and private in your browser.",
      intro: [
        "Waist-to-Height Ratio (WHtR) is a simple, evidence-based screening number: waist circumference divided by height. It is increasingly used as a faster, more practical signal of abdominal fat and cardiometabolic risk than BMI alone.",
        "Enter your waist and height, pick metric or inches, and read your ratio with a color-coded risk band and your healthy target waist size — all calculated locally on your device. Nothing is uploaded, and there is no sign-up, no ads, and no daily limit."
      ],
      features: [
        "Waist-to-Height Ratio (WHtR) from waist and height in the same units.",
        "Color-coded risk band: healthy, increased risk, or higher risk, based on the widely cited 0.5 threshold.",
        "Healthy target waist size (height × 0.5) shown right beside your result.",
        "Metric (cm) and imperial (inches) toggle that converts your inputs automatically.",
        "Age-aware screening notes and keep-waist-under-half-height guidance.",
        "Shareable result link plus autosaved inputs so the page remembers where you left off.",
        "100% client-side, no sign-up, no ads, works offline."
      ],
      steps: [
        'Pick your unit — Metric (cm) or Imperial (inches) — at the top.',
        'Measure your waist at the top of your hip bone, breathing out normally.',
        'Enter your waist and your height (without shoes).',
        'Read your WHtR ratio and the color-coded risk band below.',
        'Check your healthy target waist size — aim to keep your waist under half your height.',
        'Use the shareable link to save or send your result, then change any input to recalculate instantly.'
      ],
      faqs: [
        ['What is waist-to-height ratio?', "It is your waist circumference divided by your height, using the same units for both. A WHtR under 0.5 generally signals lower abdominal-fat risk."],
        ['Is WHtR better than BMI?', "WHtR focuses on where fat is stored (around the waist) rather than weight alone, which many health bodies consider a more useful screen for cardiometabolic risk. It complements, not replaces, BMI."],
        ['Is this tool free?', 'Yes. The ratio, risk band, target waist, unit switching, shareable link and offline use are free with no account, no watermark and no daily limit.'],
        ['Does it upload my measurements?', 'No. The calculator runs entirely in your browser and never sends your inputs to a Tools Maya server.'],
        ['Can I use it on a phone?', 'Yes. The layout fits small screens, and Tools Maya can be installed as a web app for one-tap access.'],
        ['Are the results medical advice?', 'No. This is a screening estimate, not a diagnosis. Verify any health concern with a qualified clinician.'],
        ['What waist measurement should I use?', 'Measure at the top of your hip bone, usually level with your belly button, breathing out normally, and measure height without shoes.']
      ],
      caseStudy: {
        title: 'Checking abdominal-fat risk',
        scenario: 'A 34-year-old with a 94 cm waist and 176 cm height wants to know if their waist size is a health concern.',
        result: "WHtR = 94 / 176 = 0.534 — the tool shows the 'increased risk' band and a healthy target waist of 88 cm, giving a clear, actionable goal to bring the ratio under 0.5."
      }
    },
    'yoga-calorie-burn-calculator': {
      tagline: "Yoga Calorie Burn Calculator — estimate calories burned in a yoga session by style, weight and duration, free and private in your browser.",
      intro: [
        "Yoga burns more than you think — and it depends heavily on the style. A vigorous Power Yoga class torches far more calories than a gentle Yin or Restorative session, even at the same length.",
        "Pick your yoga style, enter your body weight and session length, and read an MET-based calorie estimate plus per-minute burn rate — all calculated locally on your device. Nothing is uploaded, and there is no sign-up, no ads, and no daily limit."
      ],
      features: [
        "Calories burned by yoga style (Hatha, Yin/Restorative, Kundalini, Vinyasa/Flow, Ashtanga, Power, Hot/Bikram) using MET values.",
        "Session duration in minutes plus body weight with metric (kg) / imperial (lb) toggle.",
        "Per-minute burn rate shown alongside the session total.",
        "MET-based estimate explained: calories = MET × weight(kg) × hours.",
        "Shareable result link plus autosaved inputs so the page remembers where you left off.",
        "100% client-side, no sign-up, no ads, works offline."
      ],
      steps: [
        'Pick your unit — Metric (kg) or Imperial (lb) — at the top.',
        'Choose your yoga style from the dropdown.',
        'Enter your body weight and session duration in minutes.',
        'Read your estimated calories burned and per-minute rate below.',
        'Check the style note to see how intense that yoga style typically is.',
        'Use the shareable link to save or send your result, then change any input to recalculate instantly.'
      ],
      faqs: [
        ['How is yoga calorie burn estimated?', "Using MET (Metabolic Equivalent of Task) values: calories burned = MET × body weight in kg × duration in hours. Each yoga style has its own MET value."],
        ['Which yoga style burns the most calories?', "Power Yoga and Hot/Bikram Yoga (MET ≈ 5) typically burn the most, followed by Vinyasa/Flow and Ashtanga (MET ≈ 4). Yin/Restorative burns the least (MET ≈ 2)."],
        ['Is this tool free?', 'Yes. The estimate, style selection, unit switching, shareable link and offline use are free with no account, no watermark and no daily limit.'],
        ['Does it upload my weight or duration?', 'No. The calculator runs entirely in your browser and never sends your inputs to a Tools Maya server.'],
        ['Can I use it on a phone?', 'Yes. The layout fits small screens, and Tools Maya can be installed as a web app for one-tap access.'],
        ['Are the results exact?', 'No. This is an estimate based on average MET values; actual burn varies by intensity, experience and body composition. It is not medical advice.'],
        ['Does yoga count as exercise?', 'Yes — yoga builds strength, flexibility and balance while burning calories, with gentler styles offering recovery benefits too.']
      ],
      caseStudy: {
        title: 'Estimating a Vinyasa session burn',
        scenario: 'A 70 kg person doing 45 minutes of Vinyasa Yoga wants to know roughly how many calories they burned.',
        result: "Vinyasa MET ≈ 4: 4 × 70 kg × 0.75 h = 210 kcal. The tool shows ≈ 210 kcal total and ≈ 4.7 kcal per minute."
      }
    },
    'pregnancy-weight-gain-tracker': {
      tagline: "Pregnancy Weight Gain Tracker — IOM 2009 weight-gain targets by pre-pregnancy BMI, single or twin, with metric/imperial units and a browser-based weekly log.",
      intro: [
        "How much weight you should gain in pregnancy depends on your starting BMI, not a single number for everyone. The U.S. Institute of Medicine (IOM) 2009 guidelines give a total range — about 28–40 lb if you start underweight, 25–35 lb at a normal weight, 15–25 lb if overweight, and 11–20 lb if obese — plus a steady weekly gain through the second and third trimesters.",
        "Enter your pre-pregnancy weight and height, pick metric or imperial units, choose single or twin pregnancy, and see your recommended total range, weekly rate and a suggested weight at your current week. A weekly log saved in your browser (never uploaded) and a live progress bar help you stay on track — all calculated locally, with no sign-up, no ads and no data leaving your device."
      ],
      features: [
        "IOM 2009 total weight-gain range by pre-pregnancy BMI: underweight, normal weight, overweight and obese.",
        "Singleton and twin pregnancy modes, with a clinician note where IOM gives no fixed underweight-twin range.",
        "Metric (kg / cm) and imperial (lb / inch) toggle with instant conversion on every input.",
        "Week-by-week suggested weight: minimal gain in the first trimester, then a steady weekly rate through the second and third trimesters.",
        "Weekly weight log saved to localStorage in your own browser — nothing is uploaded, stored or shared.",
        "Live progress bar showing where you sit against the mid-range goal, plus print and reset controls.",
        "100% client-side, no sign-up, no ads, works offline, and is not a substitute for medical advice."
      ],
      steps: [
        'Choose your unit — Metric (kg / cm) or Imperial (lb / inch) — at the top.',
        'Enter your pre-pregnancy weight and height.',
        'Pick Single pregnancy or Twins, and your current pregnancy week (1–42).',
        'Read your BMI, category, recommended total gain and weekly rate below.',
        'Optionally enter your current weight to see the live progress bar against the mid-range goal.',
        'Add each weigh-in to the weekly log, then print or reset anytime.'
      ],
      faqs: [
        ['Is the pregnancy weight gain tracker free?', 'Yes. The calculator, BMI category, weight-gain range, weekly log, progress bar, print and offline use are all free with no account, no watermark and no daily limit.'],
        ['Does it upload my weight or pregnancy details?', 'No. Everything runs in your browser. Your weekly log is saved to localStorage on your own device and is never sent to a Tools Maya server.'],
        ['Which guidelines does it use?', 'The ranges follow the U.S. Institute of Medicine (IOM) 2009 recommendations for total gestational weight gain based on pre-pregnancy BMI.'],
        ['Can I use it for a twin pregnancy?', 'Yes — choose Twins for twin-specific ranges. IOM does not publish a fixed underweight-twin range, so the tool shows a clinician note in that case.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive for small screens, and Tools Maya can be installed as a web app for one-tap access.'],
        ['Is this medical advice?', 'No. It is a general screening aid based on population averages. Your actual target depends on your health history — confirm with your obstetrician or midwife.'],
        ['Can I use it offline?', 'Yes. Once loaded, the tool works entirely offline in your browser.']
      ],
      caseStudy: {
        title: 'Checking weight gain at 24 weeks',
        scenario: 'A 68 kg, 165 cm person with a normal pre-pregnancy BMI is 24 weeks along and wants to know whether their gain is on track.',
        result: 'BMI ≈ 25.0 (upper edge of normal / overweight boundary depending on rounding), normal range gain 11.5–16 kg, ≈ 0.45 kg per week after week 13. At week 24 the tool suggests roughly 68 + 2 + 0.45 × 11 ≈ 77 kg as a mid-range target, and the progress bar fills as each weekly weigh-in is logged.'
      }
    },
    'contraction-timer': {
      tagline: "Contraction Timer — time labor contractions, track duration and frequency, and get 5-1-1 guidance with a private browser-saved log.",
      intro: [
        "When contractions start, knowing how long they last and how far apart they are matters. The common 5-1-1 guideline (contractions about 5 minutes apart, lasting about 1 minute, for about 1 hour) helps many people decide when to call their doctor or midwife — but timing by hand is stressful.",
        "This Contraction Timer lets you tap once to start and stop each contraction. It automatically calculates duration and the gap since the previous contraction, keeps a private history log in your browser, and shows a clear 5-1-1 pattern summary you can copy for your provider. Everything runs 100% client-side with no sign-up, no ads, and no data uploaded."
      ],
      features: [
        "One-tap Start/Stop timer with a live duration counter.",
        "Automatic duration and frequency (time between contractions) calculation.",
        "5-1-1 labor pattern guidance with calm, non-diagnostic prompts.",
        "Private contraction history saved in localStorage on your device only.",
        "Optional notes per contraction (intensity, water broke, back pain, etc.).",
        "Copyable summary for your doctor/midwife, plus undo/delete/clear controls.",
        "Works offline on mobile and desktop with no account required."
      ],
      steps: [
        'Tap "Start Contraction" when a contraction begins.',
        'Tap "Stop Contraction" when it ends — duration is saved automatically.',
        'Repeat for each contraction to build an accurate pattern.',
        'Watch the summary for average duration, average frequency, and last-hour count.',
        'Read the 5-1-1 guidance and contact your provider when the pattern matches their advice.',
        'Use "Copy Summary" to share your timing log with your doctor or midwife.'
      ],
      faqs: [
        ['Is the contraction timer free?', 'Yes. The timer, history log, 5-1-1 guidance, copy summary and offline use are all free with no account, no watermark and no daily limit.'],
        ['Does it upload my contraction data?', 'No. Everything runs in your browser. Your contraction log is saved to localStorage on your own device and is never sent to a Tools Maya server.'],
        ['What is the 5-1-1 rule?', 'A common guideline: contractions about 5 minutes apart, lasting about 1 minute each, for about 1 hour. Your provider may give you different instructions — always follow them.'],
        ['Can I add notes to contractions?', 'Yes. You can type an optional note before stopping a contraction, such as intensity, back pain, or water breaking.'],
        ['Does it work on a phone and offline?', 'Yes. The layout is mobile-friendly, and the tool works offline once loaded. You can also install Tools Maya as a web app.'],
        ['Is this medical advice?', 'No. This is a timing and information tool only. It is not a diagnosis. Contact your doctor, midwife, or emergency services if you are worried or have warning signs.'],
        ['Can I share my contraction log with my doctor?', 'Yes. Use the Copy Summary button to copy a plain-text summary you can paste into a message or show at the hospital.']
      ],
      caseStudy: {
        title: 'Timing contractions before heading to the hospital',
        scenario: 'A first-time parent notices contractions in the evening and wants to know whether they are getting regular.',
        result: 'After timing 6 contractions, the tool shows an average duration of 55 seconds and an average frequency of 6 minutes over the last hour. The 5-1-1 guidance suggests the pattern is getting closer and reminds them to call their provider for next steps.'
      }
    },
    'baby-growth-percentile-calculator': {
      tagline: "Baby Growth Percentile Calculator — WHO Child Growth Standards (0–24 months) percentiles and z-scores for weight, length, head circumference and BMI, computed locally in your browser.",
      intro: [
        "A baby's growth is best understood by comparing measurements to a reference population, not to a single number. The World Health Organization (WHO) Child Growth Standards describe how healthy children grow from birth to 24 months, broken down by sex and age in completed months.",
        "Enter your child's sex, birth date and measurement date, then add weight, length or height and head circumference. The tool uses the WHO LMS method to work out weight-for-age, length-for-age, head-circumference-for-age, weight-for-length and BMI-for-age percentiles and z-scores — all calculated in your browser, with nothing uploaded and no sign-up required."
      ],
      features: [
        ["WHO Child Growth Standards (0–24 months)", "Percentiles and z-scores using the WHO LMS reference curves, matched by age and sex."],
        ["Five growth indicators", "Weight-for-age, length/height-for-age, head-circumference-for-age, weight-for-length and BMI-for-age."],
        ["Metric and imperial units", "kg/cm and lb/inch toggle with instant conversion on every input."],
        ["Live percentile bands", "Color-coded results and a 0–100th percentile progress bar for every measurement."],
        ["Saved growth log", "Save measurements to your own browser (localStorage) and track growth over time — nothing leaves your device."],
        ["Print and offline", "Printable record and reset controls; the tool works offline once loaded."]
      ],
      steps: [
        'Choose Metric (kg, cm) or Imperial (lb, in) units at the top.',
        "Enter the child's sex, date of birth and the date the measurements were taken.",
        'Enter weight, length or height, and head circumference.',
        'Read the percentile, z-score and color-coded band for each indicator below.',
        'Save the measurement to your browser log to track growth across visits.',
        'Print the record or share it with your pediatrician.'
      ],
      faqs: [
        ['Is the baby growth percentile calculator free?', 'Yes. The calculator, percentiles, unit switching, growth log, print and offline use are free with no account, no watermark and no daily limit.'],
        ['Does it upload my child\u2019s measurements?', 'No. Everything runs in your browser. The saved growth log stays in localStorage on your own device and is never sent to a Tools Maya server.'],
        ['Which standards does it use?', 'The World Health Organization (WHO) Child Growth Standards for children from birth to 24 months, using the LMS method.'],
        ['Can I use it for a child older than 2 years?', 'The WHO reference curves in this tool cover 0–24 months. Results beyond that range are extrapolated and less reliable — consult a pediatrician.'],
        ['What does a percentile mean?', 'The 60th percentile means 60% of children the same age and sex measure less. Percentiles track growth patterns; a single measurement is not a diagnosis.'],
        ['Does it work on a phone and offline?', 'Yes. The layout fits small screens, Tools Maya can be installed as a web app, and the tool works offline once loaded.'],
        ['Is this medical advice?', 'No. It is a screening reference based on population averages. Always discuss your child\u2019s growth with a pediatrician or health worker.']
      ],
      caseStudy: {
        title: "Checking a 6-month-old\u2019s growth",
        scenario: 'A baby boy born on 1 January is measured on 1 July (about 6 months old): he weighs 7.9 kg, is 67.6 cm long and has a 43.0 cm head circumference.',
        result: "The tool plots him at about the 50th percentile for weight and length and roughly the 53rd for head circumference — right on the WHO median — and shows z-scores near 0, so his growth is tracking the reference average."
      }
    },
    'popup-modal-generator': {
      tagline: "Popup & Modal Generator — design customizable HTML/CSS popup modals, alert dialogs, cookie banners and newsletter signup popups with live preview and copy-ready code, all in your browser.",
      intro: [
        "Popups and modal dialogs are one of the most common UI patterns on the web, but building them from scratch means writing positioning, animation, overlay and accessibility code by hand. The Popup & Modal Generator lets you design a complete modal visually and exports the ready-to-paste HTML, CSS and JavaScript.",
        "Pick a modal type (standard popup, alert, confirm dialog, cookie consent banner or newsletter signup), choose a placement and entrance animation, set light or dark theme, customize colors and width, edit the title, message and button labels, then preview the result live. When you are happy with the design, copy the generated code blocks and drop them into your site — everything is created in your browser with nothing uploaded."
      ],
      features: [
        ["Five modal types", "Standard popup, alert, confirm dialog, cookie consent banner and newsletter signup."],
        ["Seven placement options", "Center, top, bottom, top-left, top-right, bottom-left and bottom-right."],
        ["Five entrance animations", "Fade, slide, scale, bounce and none, with live preview."],
        ["Light and dark themes", "Customizable modal background, accent color and text color for either theme."],
        ["Editable content", "Custom title, message, primary button and optional secondary button labels."],
        ["Copy-ready code", "Separate HTML, CSS and JavaScript blocks plus an all-in-one copy button."],
        ["100% client-side", "Code is generated entirely in your browser — nothing uploaded, no sign-up, works offline."]
      ],
      steps: [
        "Choose a modal type: popup, alert, confirm, cookie consent or newsletter signup.",
        "Select a placement (center, top, bottom or a corner) and an entrance animation.",
        "Pick light or dark theme and set the modal background, accent and text colors.",
        "Set the width and edit the title, message and button labels.",
        "Watch the live preview update as you change settings.",
        "Copy the HTML, CSS and JavaScript code blocks and paste them into your site."
      ],
      faqs: [
        ["Is the Popup & Modal Generator free?", "Yes. The generator, live preview, code export and copy features are free with no account, no watermark and no daily limit."],
        ["Does it upload my designs?", "No. Everything runs in your browser. The generated code is created locally and is never sent to a Tools Maya server."],
        ["What can I build with it?", "Standard popups, alert dialogs, confirm dialogs, cookie consent banners and newsletter signup modals — any modal that overlays page content."],
        ["Do I need to write CSS?", "No. The tool generates all the CSS for you, including positioning, animations, overlay and button styles."],
        ["Does the generated code work on mobile?", "Yes. The generated CSS uses responsive max-width and max-height constraints so modals fit small screens."],
        ["Can I use it offline?", "Yes. Once the tool page loads, the generator works entirely offline."],
        ["Is the code production-ready?", "The generated HTML/CSS/JS is a solid starting point. You may want to adjust z-index, accessibility attributes or integration with your site's existing modal logic before production use."]
      ],
      caseStudy: {
        title: "Cookie consent banner for a small business site",
        scenario: "A local bakery needs a GDPR-friendly cookie consent banner at the bottom of its website. The owner picks the cookie consent type, bottom placement, dark theme, edits the message to 'We use cookies to improve your experience', and sets the primary button to 'Accept' and secondary to 'Settings'.",
        result: "The generator produces copy-ready HTML, CSS and JavaScript for a bottom-anchored dark cookie banner with fade animation. The owner copies the three code blocks, pastes them into the site template, and the banner is live within minutes — no developer needed."
      }
    }
  },

  'race-pace-finish-time-predictor': {
    tagline: 'Race Pace & Finish Time Predictor — free, private, and instant browser tool by Tools Maya.',
    intro: [
      'Every runner has asked the same question: "If I can run 5 km in 25 minutes, what time can I expect for a 10 km or a marathon?" The Race Pace & Finish Time Predictor answers that using Peter Riegel’s proven formula, T₂ = T₁ × (D₂ ÷ D₁)¹·⁰⁶, which scales a known time to any target distance.',
      'Enter any known distance and time, pick your target distance, and the tool instantly predicts your finish time, average pace per kilometre or mile, and kilometre/mile split times. Quick presets cover 5K, 10K, half marathon and marathon. Everything runs 100% in your browser — no uploads, no sign-up, no ads, and no API key required.'
    ],
    features: [
      'Riegel formula: T₂ = T₁ × (D₂ ÷ D₁)¹·⁰⁶ for accurate time scaling',
      'Metric (km) and imperial (miles) unit toggle',
      'Predicts finish time, average pace and per-km / per-mile splits',
      'Quick presets: 5K, 10K, half marathon (21.1 km), marathon (42.195 km)',
      'Adjustable Riegel exponent (default 1.06, tweakable from 0.5 to 1.5)',
      'Copy result link, local storage, offline-friendly, 100% private'
    ],
    steps: [
      'Choose Metric (km) or Imperial (miles) as your unit.',
      'Enter a known distance you have already run and the time it took (hours, minutes, seconds).',
      'Enter your target race distance (or pick a quick preset).',
      'Read the predicted finish time, average pace and kilometre/mile splits instantly.',
      'Tap Copy result link to save or share your prediction with the inputs included.'
    ],
    faqs: [
      ['What is the Riegel formula?', 'T₂ = T₁ × (D₂ ÷ D₁)¹·⁰⁶. It predicts the time for a new distance based on a known time and distance, using an exponent of 1.06 that accounts for fatigue over longer distances.'],
      ['Is this race pace predictor free?', 'Yes. It is 100% free with no ads, sign-up, subscriptions or hidden paywalls.'],
      ['Does it work on mobile?', 'Yes. The layout is responsive and works on any phone or tablet.'],
      ['Is my data private?', 'Completely. All calculations run locally in your browser. Nothing is uploaded or stored on a server.'],
      ['Which distances are supported?', 'Any distance. Quick presets include 5K, 10K, half marathon and marathon, plus a custom distance field.'],
      ['Can I adjust the Riegel exponent?', 'Yes. The default is 1.06, but you can tweak it between 0.5 and 1.5 to match your own endurance profile.']
    ]
  },
  'breathing-exercise-timer': {
    tagline: 'Breathing Exercise Timer — free, private, guided breath cycles in your browser.',
    intro: [
      'Slow, controlled breathing is one of the fastest ways to calm your nervous system, yet most apps lock timers and sounds behind a subscription. The Breathing Exercise Timer gives you guided 4-7-8, box, equal and custom breathing patterns with a visual breath circle and audio cues — completely free.',
      'Pick a pattern, set your cycle count and breath duration, then press start. The expanding circle shows when to inhale, hold and exhale, with a soft tone at each phase. Everything runs 100% in your browser — no uploads, no sign-up, no ads, and no API key required.'
    ],
    features: [
      '4-7-8, box, equal and custom breathing patterns',
      'Visual expanding and contracting breath circle',
      'Audio tone cues at the start of each phase',
      'Adjustable cycle count and seconds per unit',
      'Copy shareable link, local storage, offline-friendly',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose a breathing pattern: 4-7-8, Box, Equal or Custom.',
      'Set the number of cycles and seconds per breath unit.',
      'Toggle sound on or off for the phase cues.',
      'Tap Start and follow the expanding circle for inhale, hold and exhale.',
      'Tap Copy result link to save or share your current settings.'
    ],
    faqs: [
      ['What is 4-7-8 breathing?', 'Inhale for 4 seconds, hold for 7, exhale for 8. It is a relaxing breath technique often used to ease stress and help with sleep.'],
      ['Is this breathing timer free?', 'Yes. It is 100% free with no ads, sign-up, subscriptions or hidden paywalls.'],
      ['Does it work on mobile?', 'Yes. The layout is responsive and works on any phone or tablet.'],
      ['Is my data private?', 'Completely. Everything runs locally in your browser. Nothing is uploaded or stored on a server.'],
      ['Can I use it offline?', 'Yes. Once loaded, the tool works without an internet connection.'],
      ['Do I need an API key?', 'No. There is no backend or AI involved — it is a local timer built with plain JavaScript.']
    ]
  },
  'ovulation-calculator-fertile-window': {
    tagline: 'Know your fertile window without handing your cycle data to an app.',
    intro: [
      'When you are trying to conceive, timing matters — but most period apps want an account, push ads, or lock predictions behind a subscription. This ovulation calculator gives you a clear estimate of your ovulation day, fertile window, and next period using the dates you already know.',
      'Enter the first day of your last period and your average cycle length. You will see your most likely ovulation day, the six-day fertile window, peak fertility dates, and a simple table for upcoming cycles. Everything runs in your browser. No sign-up, no uploads, and no tracking.'
    ],
    features: [
      'Estimates ovulation day from your last period and cycle length',
      'Shows the 6-day fertile window and peak fertility days',
      'Predicts your next period start date',
      'Upcoming cycles table for 1 to 6 months ahead',
      'Adjustable cycle length (20–45 days) and period length',
      'Copy a shareable result link, saved locally, works offline'
    ],
    steps: [
      'Pick the first day of your last period (LMP) on the calendar.',
      'Enter your average cycle length (28 days is common, but yours may differ).',
      'Adjust period length and how many cycles you want to see.',
      'Tap Calculate to see ovulation, fertile window, peak days, and next period.',
      'Use Copy result link to save or share the estimate privately.'
    ],
    faqs: [
      ['How does the ovulation calculator work?', 'It estimates ovulation as about 14 days before your next expected period. The fertile window covers the five days before ovulation plus ovulation day, because sperm can survive for several days.'],
      ['Is this ovulation calculator free?', 'Yes. It is free to use with no ads, no sign-up, and no paywall.'],
      ['Is my cycle data private?', 'Yes. Your dates stay in your browser. Nothing is uploaded to Tools Maya or any server.'],
      ['How accurate is an ovulation estimate?', 'It is a helpful estimate based on averages. Stress, illness, travel, and hormonal changes can shift ovulation. For precise tracking, combine this with ovulation tests or guidance from a clinician.'],
      ['Can I use it for irregular cycles?', 'You can, but treat the result as a rough guide. If your cycle length varies a lot, use your shortest and longest cycles to plan a wider fertile window and talk with a healthcare provider.'],
      ['Does it work on my phone?', 'Yes. The calculator is mobile-friendly and works offline after the page loads.']
    ]
  },
  'baby-sleep-schedule-wake-window-calculator': {
    tagline: 'Gentle wake windows and sleep schedules, without another paid baby app.',
    intro: [
      'When your baby is fussy and you are running on broken sleep, guessing the next nap can feel impossible. This baby sleep schedule and wake window calculator gives you a calm, age-based starting point so you can plan naps and bedtime with less guesswork.',
      'Enter your baby’s age in months or use a birth date. You’ll get a recommended wake window, nap count, daytime sleep, night sleep, and a simple age-by-age schedule table. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Wake windows by age from newborn to 5 years',
      'Suggested naps, daytime sleep, night sleep, and bedtime',
      'Enter age in months or calculate from birth date',
      'Full age-by-age sleep schedule table with your row highlighted',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose whether to enter age in months or a birth date.',
      'Enter your baby’s age (or select the birth date).',
      'Tap Show sleep schedule to see the recommended wake window and nap plan.',
      'Check the age-by-age table for what usually comes next.',
      'Use Copy result link to save the schedule or share it with a caregiver.'
    ],
    faqs: [
      ['What is a wake window for babies?', 'A wake window is the amount of time your baby can comfortably stay awake between sleeps. It usually gets longer as babies grow.'],
      ['Is this baby sleep calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Is my baby’s information private?', 'Yes. The age you enter stays in your browser. Nothing is uploaded to Tools Maya.'],
      ['Are wake windows exact?', 'No. They are general ranges. Some babies need shorter or longer windows depending on temperament, growth spurts, and daily routines.'],
      ['What if my baby was born premature?', 'For preemies, many pediatricians suggest adjusting age based on due date. Use this as a gentle guide and check with your pediatrician for personal advice.'],
      ['Does this replace medical advice?', 'No. It is practical guidance only. If you have concerns about sleep, feeding, or development, talk with a qualified child health professional.']
    ]
  },
  'period-calculator-next-period-predictor': {
    tagline: 'Know when your next period is due — without giving an app your cycle data.',
    intro: [
      'Wondering when your next period will start? Guessing can make planning trips, workouts, or even a quiet weekend harder than it needs to be. This period calculator gives you a clear estimate based on the dates you already know.',
      'Enter the first day of your last period, your average cycle length, and how long your period usually lasts. You’ll see your next period start and end dates, your current cycle day, days until your next period, and a table of upcoming cycles. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Predicts next period start and end dates',
      'Shows current cycle day and days until next period',
      'Upcoming cycles table with ovulation and fertile window estimates',
      'Adjustable cycle length (20–45 days) and period length',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Select the first day of your last period.',
      'Enter your average cycle length and usual period length.',
      'Choose how many future cycles you want to see.',
      'Tap Calculate to see your next period dates and cycle-day countdown.',
      'Use Copy result link to save or share your estimate privately.'
    ],
    faqs: [
      ['How does the period calculator predict my next period?', 'It adds your average cycle length to the first day of your last period to estimate the next start date. The period end date is based on the period length you enter.'],
      ['Is this period calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Is my period data private?', 'Yes. Your dates stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['Why can my period come early or late?', 'Stress, illness, travel, sleep changes, weight changes, and hormones can shift your cycle. Treat the result as a helpful estimate, not a guarantee.'],
      ['Can I use this for contraception?', 'No. This tool is for planning and awareness only. It should not be used as birth control or for medical diagnosis.'],
      ['Does it work on mobile and offline?', 'Yes. It is mobile-friendly and works offline after the page loads.']
    ]
  },
  'cologne-cost-per-spray-calculator': {
    tagline: 'See what every spray really costs before your favorite bottle runs out.',
    intro: [
      'A nice cologne can feel like a small daily luxury — until you realize the bottle is half empty and you have no idea how long it will last. This calculator breaks the price down to cost per spray, per day, and per year so you can spend with confidence.',
      'Enter your bottle price, size, and how many sprays you use. You’ll get total sprays, cost per spray, daily and monthly cost, and an estimate of how long the bottle will last. Pick from top global currencies. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Cost per spray, per day, per month, and per year',
      'Bottle longevity estimate in days, weeks, and months',
      'Adjustable sprays per ml and sprays-per-day routine',
      'Top global currencies including USD, EUR, GBP, INR, CAD, AUD, JPY, AED',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter the bottle price and choose your currency.',
      'Add the bottle size in ml and sprays per ml (10 is a common estimate).',
      'Set how many sprays you use per day and how many days per week.',
      'Tap Calculate to see cost per spray and how long the bottle will last.',
      'Use Copy result link to save or compare different colognes.'
    ],
    faqs: [
      ['How many sprays are in a 100 ml cologne bottle?', 'A common estimate is about 8–12 sprays per ml, so a 100 ml bottle gives roughly 800–1,200 sprays. The exact number depends on the atomizer.'],
      ['Is this cologne calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Which currencies are supported?', 'You can choose from top global currencies like USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, BRL, MXN, and ZAR.'],
      ['Is my data private?', 'Yes. Your inputs stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['How can I make a bottle last longer?', 'Use fewer sprays, apply to pulse points, and avoid overspraying clothes. The calculator helps you see how small changes affect longevity and cost.'],
      ['Does it work on mobile?', 'Yes. It is mobile-friendly and works offline after the page loads.']
    ]
  },
  'shoe-size-converter-us-uk-eu-cm': {
    tagline: 'Find your shoe size across US, UK, EU and CM without guessing.',
    intro: [
      'Buying shoes online gets tricky when one site lists US sizes, another uses EU, and the brand chart mentions centimeters. One wrong pick and you’re stuck with returns. This shoe size converter helps you find the closest match in seconds.',
      'Choose women’s, men’s, or kids’ sizing, enter the size you know, and see the matching US, UK, EU, and CM values. You also get a full size chart for quick comparison. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Converts between US, UK, EU, and CM (foot length)',
      'Women’s, men’s, and kids/youth size categories',
      'Closest-match result plus a full reference size chart',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private',
      'Clear note that brand sizing can vary'
    ],
    steps: [
      'Select Women’s, Men’s, or Kids/Youth.',
      'Choose the size system you know (US, UK, EU, or CM).',
      'Enter your size value.',
      'Tap Convert size to see the closest US, UK, EU, and CM match.',
      'Use Copy result link to save or share the conversion.'
    ],
    faqs: [
      ['How do I convert US shoe size to EU?', 'Select your category, choose US as the system you know, enter your US size, and the tool shows the closest EU match along with UK and CM.'],
      ['Is this shoe size converter free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Does it include kids shoe sizes?', 'Yes. You can switch between women’s, men’s, and kids/youth categories.'],
      ['Are shoe size conversions exact?', 'They are close general conversions. Brands, widths, and styles can vary, so check the brand’s chart when available.'],
      ['Is my data private?', 'Yes. Your inputs stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['What does CM mean in shoe sizing?', 'CM usually refers to foot length in centimeters. Measuring your foot length can be the most reliable way to compare sizes across regions.']
    ]
  },
  'sunscreen-amount-calculator': {
    tagline: 'Use enough sunscreen to actually get the protection on the label.',
    intro: [
      'Most people apply far less sunscreen than they think. That means the SPF on the bottle is not doing the full job. This sunscreen amount calculator helps you figure out how much to use for your face, neck, arms, legs, or full body.',
      'Pick the areas you want to cover and enter your bottle size. You’ll see the recommended amount in milliliters and teaspoons, plus how many applications you’ll get per bottle. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Sunscreen amount estimate based on the 2 mg/cm² guideline',
      'Select areas like face, neck, arms, legs, torso, or full body',
      'Results in ml, teaspoons, and face finger-length guidance',
      'Shows how many applications you get per bottle',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Select the body areas you plan to protect.',
      'Enter your sunscreen bottle size in ml.',
      'Tap Calculate amount to see the recommended quantity.',
      'Check ml, teaspoons, and applications per bottle.',
      'Use Copy result link to save or share your routine.'
    ],
    faqs: [
      ['How much sunscreen should I use on my face?', 'A common guide is about two finger lengths for face and neck (roughly 1.25 ml). The exact amount depends on face size.'],
      ['How much sunscreen for full body?', 'A common guideline is about 30 ml (a shot glass) for an average adult body, based on 2 mg/cm².'],
      ['Is this sunscreen calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Is my data private?', 'Yes. Your selections stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['How often should I reapply sunscreen?', 'General guidance is every 2 hours, and after swimming, sweating, or towel drying. Follow your product label and dermatologist advice.'],
      ['Does this replace medical advice?', 'No. It is general guidance only. For skin conditions or personalized advice, consult a dermatologist or healthcare professional.']
    ]
  },
  'bracelet-bangle-size-calculator': {
    tagline: 'Get the right bracelet or bangle size before you buy or gift.',
    intro: [
      'A bracelet that pinches or a bangle that will not slide on is frustrating — especially when it was meant to be a gift. This bracelet and bangle size calculator helps you turn a simple wrist measurement into a confident size choice.',
      'Measure your wrist, choose snug, comfort, or loose fit, and select bracelet or bangle. You’ll get a recommended size, length or diameter in cm and inches, plus a quick reference chart. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Bracelet and bangle size recommendations from wrist measurement',
      'Snug, comfort, and loose fit allowance options',
      'Results in cm and inches with a clear size label',
      'Quick reference chart for common wrist sizes',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Measure your wrist with a soft tape or string.',
      'Enter the measurement and choose cm or inches.',
      'Pick your fit (snug, comfort, loose) and jewelry type.',
      'Tap Calculate size to see the recommended size and measurements.',
      'Use Copy result link to save or share the size.'
    ],
    faqs: [
      ['How do I measure my wrist for a bracelet?', 'Wrap a soft measuring tape around your wrist bone where you normally wear a bracelet. Keep it snug but not tight, then add comfort allowance.'],
      ['What is the difference between bracelet and bangle sizing?', 'Bracelets are usually sized by length/circumference. Bangles are rigid, so you need an inner diameter that can pass over your hand.'],
      ['Is this bracelet size calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Is my data private?', 'Yes. Your measurements stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['Are sizes the same for every brand?', 'No. Brands and styles vary. Use this as a practical guide and check the seller’s size chart when available.'],
      ['Does it work on mobile?', 'Yes. It is mobile-friendly and works offline after the page loads.']
    ]
  },
  'wedding-drink-alcohol-calculator': {
    tagline: 'Plan wedding drinks with confidence, not guesswork.',
    intro: [
      'Buying drinks for a wedding is stressful. Too little and guests notice. Too much and your budget takes the hit. This wedding drink calculator helps you estimate beer, wine, spirits, mixers, and water based on your guest count and event hours.',
      'Enter your guest count, how many will drink alcohol, the event length, and your drink mix. You’ll get a clear estimate with a sensible buffer. Everything runs in your browser — no account, no uploads, and no tracking.'
    ],
    features: [
      'Estimates beer, wine, spirits, mixers, and water',
      'Adjustable guest count, drinking percentage, and event hours',
      'Custom drink mix split (beer/wine/cocktails/non-alcoholic)',
      'Includes buffer and responsible-serving reminder',
      'Copy a shareable result link, saved locally, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter your guest count and the percent who will drink alcohol.',
      'Set the event duration in hours.',
      'Adjust the drink mix for beer, wine, cocktails, and non-alcoholic.',
      'Tap Calculate drinks to see quantities and bottle estimates.',
      'Use Copy result link to save or share with your planner.'
    ],
    faqs: [
      ['How many drinks per person for a wedding?', 'A common rule is one drink per guest per hour. This calculator uses that rule and adds a buffer.'],
      ['How many glasses of wine are in a bottle?', 'A standard 750 ml wine bottle gives about 5 glasses.'],
      ['How many drinks from a 750 ml spirits bottle?', 'A standard 750 ml bottle gives about 16 standard mixed drinks.'],
      ['Is this wedding alcohol calculator free?', 'Yes. It is free with no ads, no sign-up, and no paywall.'],
      ['Is my event data private?', 'Yes. Your inputs stay in your browser. Nothing is uploaded to Tools Maya.'],
      ['Should I include non-alcoholic drinks?', 'Yes. Always offer water and non-alcoholic options, and plan safe transportation for guests.']
    ]
  },

  'social-media-video-cropper': {
    tagline: 'Resize and crop any video for Instagram Reels, TikTok, Shorts and YouTube in seconds.',
    intro: [
      'Posting the same video to Instagram Reels, TikTok, YouTube Shorts and a desktop feed means cropping it to four different shapes. Doing that in a paid editor often adds a watermark or asks for a subscription. This free video cropper lets you pick an aspect ratio, choose a crop mode, preview the result, and download — all inside your browser.',
      'Upload a video, select 9:16 for Reels/TikTok/Shorts, 1:1 for square posts, 4:5 for portrait, 16:9 for YouTube, or 21:9 for cinema. Choose Fit to keep the whole frame, Fill to blur the background, or Crop for a center cut. No file is ever uploaded, no account is needed, and there are no ads.'
    ],
    features: [
      'Aspect ratios: 9:16, 1:1, 4:5, 16:9 and 21:9',
      'Crop modes: Fit (letterbox), Fill (blur background), Crop (center)',
      'Custom output width and height in pixels',
      'Low, medium and high encoding quality',
      'Live preview before processing',
      'Download as WebM and copy a shareable result link',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Tap Choose video file and select a video from your device.',
      'Pick the aspect ratio for your target platform (for example, 9:16 for Reels).',
      'Choose a crop mode and set the output width and height.',
      'Watch the live preview and adjust until the framing looks right.',
      'Tap Process video, wait for the progress bar, then download the result.'
    ],
    faqs: [
      ['Is this video cropper free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which aspect ratio should I use?', 'Use 9:16 for Instagram Reels, TikTok and YouTube Shorts; 1:1 for square posts; 16:9 for YouTube and desktop; 4:5 for portrait feeds.'],
      ['Does Fill mode blur the background?', 'Yes. Fill stretches the video to fill the frame and adds a blurred copy behind it, so nothing gets cut off.'],
      ['Is my video uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Can I use it offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'],
      ['What format is the download?', 'The processed video downloads as a WebM file.'] 
    ]
  },

  'audio-joiner-merger': {
    tagline: 'Merge multiple audio files into one WAV file, right in your browser.',
    intro: [
      'Need to combine several audio clips — MP3, WAV, OGG or AAC — into a single file without installing software or uploading anything? This free audio joiner lets you add multiple files, arrange their order, set a gap between tracks, and merge everything into one WAV download.',
      'Everything happens locally in your browser using the Web Audio API. No file is ever sent to a server, no account is required, and there are no ads or file-size paywalls. It works offline once the page is loaded.'
    ],
    features: [
      'Merge multiple audio files into one continuous track',
      'Supports MP3, WAV, OGG, AAC and most browser audio formats',
      'Reorder files with move up/down buttons',
      'Adjustable gap between tracks (0-30 seconds)',
      'Optional volume normalization',
      'Live progress while decoding and rendering',
      'Download as WAV and copy a shareable result link',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Tap Choose audio files and select the tracks you want to merge.',
      'Use the move up/down buttons to set the playback order.',
      'Optionally set a gap between tracks and turn on volume normalization.',
      'Tap Join audio and watch the live progress bar.',
      'Download the merged WAV file or copy a shareable result link.'
    ],
    faqs: [
      ['Is this audio joiner free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which audio formats are supported?', 'MP3, WAV, OGG and AAC, plus most formats your browser can decode.'],
      ['Is my audio uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What format is the download?', 'The merged audio downloads as a WAV file.'],
      ['Can I reorder the tracks?', 'Yes. Use the move up and move down buttons next to each file.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'audio-speed-pitch-changer': {
    tagline: 'Change audio playback speed (0.25x to 3x) and shift pitch by semitones — free and private.',
    intro: [
      'Need to slow down a podcast episode, speed up a voice memo, or shift the pitch of a music track? This free audio speed and pitch changer lets you adjust playback speed from 0.25x to 3x and transpose pitch by up to 12 semitones, all inside your browser.',
      'Upload an audio file, set the speed and pitch, preview the first ten seconds, and download the result as WAV. Everything is processed locally with the Web Audio API — no file is ever uploaded, no account is needed, and there are no ads or paywalls.'
    ],
    features: [
      'Adjust playback speed from 0.25x to 3x',
      'Shift pitch up or down by semitones (-12 to +12)',
      'Optional reverse playback',
      'Preview the first 10 seconds before processing',
      'Live progress while decoding and encoding',
      'Download processed audio as WAV',
      'Copy a shareable result link, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose an audio file (MP3, WAV, OGG or AAC).',
      'Set the playback speed with the slider or input (0.25x to 3x).',
      'Optionally shift the pitch by semitones and enable reverse playback.',
      'Tap Process audio and watch the live progress bar.',
      'Download the processed WAV file or copy a shareable result link.'
    ],
    faqs: [
      ['Is this audio speed changer free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which audio formats are supported?', 'MP3, WAV, OGG and AAC, plus most formats your browser can decode.'],
      ['Is my audio uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What format is the download?', 'The processed audio downloads as a WAV file.'],
      ['Does changing speed also change pitch?', 'Yes — the Speed control changes both speed and pitch. Use the Pitch control to transpose semitones independently.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'audio-vocal-remover-karaoke-maker': {
    tagline: 'Remove or reduce vocals from a song to make a karaoke track, right in your browser.',
    intro: [
      'Want to sing along to a song but cannot find a karaoke version? This free vocal remover takes any stereo audio file and reduces the center-panned vocals so you get an instrumental track you can sing over — or isolate the vocal-center if you just want the voice.',
      'Everything runs locally in your browser using the Web Audio API. Your audio is never uploaded, no account is needed, and there are no ads or paywalls. It works offline once the page is loaded, and the result downloads as WAV.'
    ],
    features: [
      'Remove or reduce center-panned vocals (karaoke / instrumental)',
      'Keep-vocals mode to isolate the vocal-center',
      'Adjustable removal strength slider (0-100%)',
      'Live 0-100% progress while processing',
      'Preview original and processed audio before downloading',
      'Download processed audio as WAV',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose a stereo audio file (MP3, WAV, OGG or AAC).',
      'Pick Remove vocals for karaoke, or Keep vocals for vocal focus.',
      'Set the removal strength with the slider.',
      'Tap Process audio and watch the live progress bar.',
      'Preview the result, then download it as WAV.'
    ],
    faqs: [
      ['Is this vocal remover free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which audio formats are supported?', 'MP3, WAV, OGG and AAC, plus most formats your browser can decode. Stereo files give the best vocal removal.'],
      ['Is my audio uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What format is the download?', 'The processed audio downloads as a WAV file.'],
      ['Will it remove all the vocals perfectly?', 'Not always. Center-cancellation works best when vocals are dead-center. Bass, kick drums and other center-panned sounds are reduced too — it is not AI stem separation, so treat it as a practical karaoke tool rather than a perfect vocal extractor.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'print-bleed-safe-area-calculator': {
    tagline: 'Calculate print bleed, trim size and safe area — free and private.',
    intro: [
      'Designing for print? Get your bleed, trim and safe area right before you send files to the printer. This free calculator lets you enter your trim size, bleed margin and safe-area margin, then shows the total canvas size, safe-area size and pixel dimensions at your chosen DPI.',
      'Everything runs in your browser — no file is uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. A visual canvas diagram and PNG download make it easy to hand off correct specs to your print provider.'
    ],
    features: [
      'Calculate total canvas size (trim + bleed on all sides)',
      'Calculate safe area size (trim − safe margin on all sides)',
      'Supports inches, millimetres and pixels units',
      'Custom DPI for pixel dimension output',
      'Visual bleed / trim / safe-area canvas diagram',
      'Download diagram as PNG',
      'Copy a shareable result link, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose your unit (inches, millimetres or pixels).',
      'Enter the trim width and height of your print piece.',
      'Set the bleed and safe-area margins for each side.',
      'Optionally set the DPI for pixel dimensions.',
      'Read the results, view the diagram, and download it as PNG.'
    ],
    faqs: [
      ['Is this print bleed calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which units are supported?', 'Inches, millimetres and pixels (with custom DPI).'],
      ['Is my design uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What is bleed?', 'Bleed is the area added beyond the trim edge so the print extends to the edge after trimming.'],
      ['What is the safe area?', 'The safe area sits inside the trim edge and keeps important content away from the trim line so nothing gets cut off.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'package-dimensional-weight-calculator': {
    tagline: 'Calculate dimensional (volumetric) shipping weight from parcel dimensions — free and private.',
    intro: [
      'Shipping carriers bill on whichever is higher: the actual weight or the dimensional (volumetric) weight. This free calculator lets you enter parcel length, width and height, pick a carrier divisor (DHL, FedEx, UPS, USPS or custom), and instantly get the dimensional weight, chargeable weight and package volume.',
      'Everything runs in your browser — no shipment data is sent anywhere, no account is needed, and there are no ads or paywalls. It works offline once loaded. A copyable link and PNG label download make it easy to share quote details.'
    ],
    features: [
      'Dimensional weight = (L × W × H) ÷ carrier divisor',
      'Compare dimensional vs actual weight',
      'Chargeable weight = the higher of the two (what carriers bill)',
      'Preset divisors: DHL, FedEx, UPS, USPS, or a custom divisor',
      'Inches or centimetres; kilograms or pounds output',
      'Visual result cards and copyable shareable link',
      'Download result label as PNG, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose your unit (centimetres or inches).',
      'Enter the parcel length, width and height.',
      'Enter the actual weight and choose kg or lb.',
      'Select the courier (or enter a custom divisor).',
      'Read the dimensional and chargeable weight, then copy the link or download the label.'
    ],
    faqs: [
      ['Is this dimensional weight calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which carriers are supported?', 'DHL, FedEx, UPS, USPS (cubic) and a custom divisor option.'],
      ['Is my shipment data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What is chargeable weight?', 'The higher of dimensional weight and actual weight — this is what carriers use for billing.'],
      ['What is the DHL/FedEx/UPS divisor?', 'Commonly 139 in³/lb or 5000 cm³/kg; USPS uses 1728 in³/lb for cubic pricing. Always confirm your carrier’s current divisor.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'podcast-rss-feed-generator': {
    tagline: 'Generate a valid RSS 2.0 + iTunes podcast feed XML — free, private, and offline.',
    intro: [
      'Starting a podcast and need an RSS feed to submit to Apple Podcasts, Spotify, Google Podcasts, and other platforms? This free generator creates a valid RSS 2.0 feed with iTunes tags right in your browser. Add your show details and episodes, then download the feed.xml file — no hosting account, no sign-up, and no server uploads.',
      'Everything runs locally in your browser. Your podcast details and episode information never leave your device. It works offline once the page is loaded, and the generated feed downloads as an XML file you can publish anywhere.'
    ],
    features: [
      'Valid RSS 2.0 + iTunes podcast feed XML output',
      'Add unlimited episodes with title, description, audio URL, duration, and publish date',
      'Channel details: title, description, website, language, author, email, category, explicit rating, iTunes image',
      'Episode details: explicit, type (full/trailer/bonus), season, and episode number',
      'Live 0-100% progress while generating the feed',
      'Preview the generated RSS in the browser before downloading',
      'Download feed as .xml file, copy shareable tool link',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter your podcast channel details: title, description, language, author, and category.',
      'Optionally add website, owner email, iTunes author, summary, and cover image URL.',
      'Tap + Add episode for each episode and fill in title, description, audio URL, duration, and date.',
      'Add as many episodes as you need, then tap Generate RSS feed.',
      'Preview the feed, then download it as podcast-feed.xml and submit it to your podcast platforms.'
    ],
    faqs: [
      ['Is this RSS feed generator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Which platforms accept this feed?', 'Apple Podcasts, Spotify, Google Podcasts, Amazon Music, and any platform that accepts RSS 2.0 with iTunes tags.'],
      ['Is my podcast data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What file do I download?', 'A podcast-feed.xml file containing your RSS 2.0 feed with iTunes extensions.'],
      ['Do I need to host my audio files?', 'Yes. This tool generates the feed XML only — you host your audio files separately and put their URLs in the episode fields.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'shipping-label-packing-slip-generator': {
    tagline: 'Create print-ready shipping labels and packing slips — free, private, and offline.',
    intro: [
      'Selling online and need to ship orders? This free generator builds a clean, print-ready shipping label and packing slip right in your browser. Fill in sender and recipient addresses, package details, shipping method and order items, then print or download — no account, no carrier login, and nothing leaves your computer.',
      'Everything runs locally. Your customer addresses and order details stay on your device. It works offline once the page loads, and you can print straight from your browser or save the label as an HTML file.'
    ],
    features: [
      'Sender and recipient address blocks with country support',
      'Package weight, dimensions and declared value fields',
      'Shipping method, tracking number and order date inputs',
      'Order line items table with quantity, SKU and description',
      'Live 0-100% progress while generating the label and packing slip',
      'Print-ready shipping label and packing slip preview',
      'Print via browser (Ctrl+P) or download as HTML file',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter the sender and recipient addresses, including city, state, ZIP and country.',
      'Add package details: weight, dimensions, declared value, shipping method and tracking number.',
      'Tap + Add item for each product in the order and fill in SKU, name and quantity.',
      'Tap Generate label & packing slip to preview both documents.',
      'Print from your browser (Ctrl+P / Cmd+P) or download the label as an HTML file.'
    ],
    faqs: [
      ['Is this shipping label generator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Do I need a carrier account?', 'No. This tool only formats the label — you buy postage through your carrier (USPS, FedEx, DHL, etc.) and attach the printed label to your package.'],
      ['Is my customer data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Can I print this as a PDF?', 'Yes. Use your browser print dialog (Ctrl+P / Cmd+P) and choose "Save as PDF" as the printer.'],
      ['What file do I download?', 'An HTML file containing your formatted shipping label and packing slip.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'freight-density-class-calculator': {
    tagline: 'Calculate freight density and estimate NMFC class for LTL shipping — free and private.',
    intro: [
      'LTL carriers price freight by density and class. This free calculator takes your shipment dimensions, weight and piece count, works out the density in lbs/ft³ or kg/m³, and estimates the NMFC freight class so you can quote and book shipments with confidence.',
      'Everything runs in your browser — no shipment details are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. A copyable link and PNG label download make it easy to share estimates with your team or carrier.'
    ],
    features: [
      'Freight density = total weight ÷ total volume',
      'Output in lbs/ft³ or kg/m³',
      'Estimated NMFC freight class (density-based tiers)',
      'Supports inches or centimetres',
      'Supports pounds or kilograms',
      'Multiple pieces / pallets quantity',
      'Copy a shareable result link, works offline',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose your dimensions unit (inches or centimetres).',
      'Enter length, width and height per piece.',
      'Enter the weight per piece and choose lb or kg.',
      'Set the number of pieces or pallets.',
      'Read the density and estimated freight class, then copy the link or download the label.'
    ],
    faqs: [
      ['Is this freight class calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['How is freight class estimated?', 'From density (weight ÷ volume) using standard density-based class tiers.'],
      ['Is my shipment data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Which units are supported?', 'Inches or centimetres for dimensions; pounds or kilograms for weight.'],
      ['Is the freight class guaranteed?', 'It is an estimate based on density only. Actual NMFC class also depends on stowability, handling and liability — confirm with your carrier.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'courier-tracking-number-validator': {
    tagline: 'Validate and identify any courier tracking number — detect carrier, check format, get a direct tracking link — free and private.',
    intro: [
      'Got a tracking number but not sure which courier it belongs to? This free validator lets you paste one or many tracking numbers, auto-detects the carrier (FedEx, UPS, DHL, USPS, India Post, Blue Dart, Delhivery, Aramex and more), checks the format and gives you a direct tracking link — all in your browser.',
      'Everything runs locally — no tracking numbers are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. Bulk mode lets you validate many numbers at once, and you can copy the results or download them as a tab-separated list.'
    ],
    features: [
      'Auto-detect carrier from tracking number pattern',
      'Validate tracking number format and length',
      'Supports FedEx, UPS, DHL, USPS, India Post, Blue Dart, Delhivery, Aramex and more',
      'Direct carrier tracking link per detected courier',
      'Bulk validate multiple tracking numbers at once',
      'Copy results to clipboard',
      'Live 0-100% progress while validating',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Paste one or more tracking numbers, one per line.',
      'Turn on bulk mode if you want to validate many numbers together.',
      'Tap Validate tracking numbers to detect carrier, check format and get results.',
      'Copy the results or click a tracking link to open the carrier website.'
    ],
    faqs: [
      ['Is this tracking validator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Does it contact the courier to check delivery status?', 'No. Carrier detection is based on tracking number patterns only — it does not contact the courier or confirm delivery status. Verify on the carrier website.'],
      ['Is my tracking number uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Can I validate many tracking numbers at once?', 'Yes. Paste tracking numbers one per line in bulk mode and validate them all together.'],
      ['Which couriers are supported?', 'FedEx, UPS, DHL, USPS, India Post, Blue Dart, Delhivery, Aramex, Australia Post, Royal Mail, China Post and more. Unknown patterns are flagged for review.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'nda-generator': {
    tagline: 'Generate a mutual or one-way Non-Disclosure Agreement (NDA) in plain text — free and private.',
    intro: [
      'Need an NDA quickly without hiring a lawyer or signing up for a legal service? This free NDA generator lets you create a mutual or one-way Non-Disclosure Agreement by entering the parties, effective date, governing state, term and confidentiality definition. Preview the document, then copy it or download it as a plain-text .txt file.',
      'Everything runs in your browser — no agreement details are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. The generated document includes a disclaimer that it is not legal advice and you should consult an attorney before use.'
    ],
    features: [
      'Generate mutual or one-way NDA',
      'Custom parties, effective date, governing state and term',
      'Custom confidential-information definition and exclusions',
      'Optional return/destruction of materials clause',
      'Live preview of the agreement',
      'Copy NDA text to clipboard',
      'Download as plain-text .txt file',
      'Not-legal-advice disclaimer included; no API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose mutual or one-way agreement type.',
      'Enter the disclosing and receiving party names.',
      'Set the effective date, governing state and term in years.',
      'Optionally define confidential information and exclusions.',
      'Preview the NDA, then copy the text or download it as .txt.'
    ],
    faqs: [
      ['Is this NDA generator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Is the generated NDA legally binding?', 'The tool creates a plain-text draft for informational purposes. Whether it is binding depends on your jurisdiction and how it is executed — consult an attorney.'],
      ['Is my agreement data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What is the difference between mutual and one-way?', 'A mutual NDA protects both parties\' confidential information; a one-way NDA protects only the disclosing party\'s information.'],
      ['Can I download the NDA?', 'Yes — download it as a plain-text .txt file, or copy the text to your clipboard.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },

  'contract-payment-schedule-calculator': {
    tagline: 'Calculate contract installment amounts and due-date schedule — free and private.',
    intro: [
      'Need to split a service contract into installments with due dates? This free calculator takes the total contract value, down payment, retainer, number of installments and payment frequency, then works out the total payable, per-installment amount and a full due-date schedule with running balance.',
      'Everything runs in your browser — no contract details are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. A copyable link and .txt schedule download make it easy to share with clients or your finance team.'
    ],
    features: [
      'Total payable = contract value − down payment + retainer',
      'Per-installment amount and balance after each payment',
      'Multiple currencies: USD, INR, EUR, GBP, CAD, AUD',
      'Monthly, quarterly, yearly and one-time frequency',
      'Due-date schedule generation',
      'Copy a shareable schedule link, works offline',
      'Download schedule as .txt',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter the total contract value and choose a currency.',
      'Enter any down payment (advance) and retainer (upfront fee).',
      'Set the number of installments and payment frequency.',
      'Optionally set the start date for due dates.',
      'Read the summary and payment schedule, then copy the link or download the .txt schedule.'
    ],
    faqs: [
      ['Is this contract payment calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Is the schedule legally binding?', 'No — this is an estimation tool only and does not constitute legal or financial advice. Review actual contract terms with a qualified professional.'],
      ['Is my contract data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What currencies are supported?', 'USD, INR, EUR, GBP, CAD and AUD.'],
      ['Can I download the schedule?', 'Yes — download it as a plain-text .txt file, or copy the shareable link to your clipboard.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'life-insurance-coverage-calculator': {
    tagline: 'Estimate recommended life insurance coverage — free and private.',
    intro: [
      'Wondering how much life cover you actually need? This free calculator uses the Human Life Value approach: annual income, years to retirement, outstanding debt, future expenses, existing coverage and savings are combined to work out a recommended sum assured.',
      'Everything runs in your browser — no personal or financial details are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. A copyable link and .txt summary download make it easy to discuss with your advisor or family.'
    ],
    features: [
      'Human Life Value = annual income × years to retirement × multiplier',
      'Total needs = HLV + outstanding debt + future expenses',
      'Net recommended cover = total needs − existing coverage − savings',
      'Multiple currencies: USD, INR, EUR, GBP, CAD, AUD',
      'Adjustable income multiplier and years to retirement',
      'Copy a shareable result link, works offline',
      'Download summary as .txt',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter your annual income and choose a currency.',
      'Set years to retirement and the income multiplier.',
      'Enter outstanding debt, future expenses, existing coverage and current savings.',
      'Read the Human Life Value, net coverage need and coverage gap.',
      'Copy the link or download the .txt summary.'
    ],
    faqs: [
      ['Is this life insurance calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Is the result a guaranteed cover amount?', 'No — this is an estimation tool only and does not constitute financial or insurance advice. Consult a qualified advisor before buying any policy.'],
      ['Is my data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What is the Human Life Value approach?', "It estimates cover based on the economic value of your future earnings (income × working years left), plus debts and future expenses, minus existing cover and savings."],
      ['Can I download the summary?', 'Yes — download it as a plain-text .txt file, or copy the shareable link to your clipboard.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'loan-affordability-calculator': {
    tagline: 'Find the maximum loan amount and EMI you can afford — free and private.',
    intro: [
      'Not sure how much you can safely borrow? This free calculator takes your monthly income, existing EMIs, interest rate and loan term to work out the maximum affordable EMI and the maximum loan amount you can take without overstretching your budget.',
      'Everything runs in your browser — no financial details are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded. A copyable link and .txt summary download make it easy to discuss with your lender or family.'
    ],
    features: [
      'Max affordable EMI = (monthly income × affordability ratio) − existing EMIs',
      'Maximum loan amount from present value of affordable EMI',
      'Total interest and total amount payable over the term',
      'Multiple currencies: USD, INR, EUR, GBP, CAD, AUD',
      'Adjustable affordability ratio, interest rate and term',
      'Copy a shareable result link, works offline',
      'Download summary as .txt',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter your monthly income and choose a currency.',
      'Enter any existing monthly EMIs or debt payments.',
      'Set the affordability ratio (share of income for EMI), interest rate and loan term.',
      'Read the max affordable EMI, maximum loan amount and total interest.',
      'Copy the link or download the .txt summary.'
    ],
    faqs: [
      ['Is this loan affordability calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Is the result a guaranteed loan amount?', 'No — this is an estimation tool only and does not constitute financial advice. Actual eligibility depends on lender policies, credit score and documentation.'],
      ['Is my data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['What is the affordability ratio?', 'It is the percentage of your monthly income you are willing to spend on EMIs (commonly 30-40%).'],
      ['Can I download the summary?', 'Yes — download it as a plain-text .txt file, or copy the shareable link to your clipboard.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.']
    ]
  },

  'dividend-yield-reinvestment-calculator': {
    tagline: 'Project long-term dividend income, compound returns, and final portfolio value with DRIP reinvestment.',
    intro: [
      'Not sure how much dividend income your stock portfolio could generate over time? This free Dividend Yield & Reinvestment (DRIP) Calculator projects your portfolio growth year by year, showing how reinvested dividends buy more shares and compound your returns over decades.',
      'Enter your initial investment, stock price, annual dividend per share, monthly contribution, and your expected stock and dividend growth rates. The tool then builds a detailed yearly breakdown table with share price, shares held, portfolio value, annual dividends, and monthly dividend income. Everything runs locally in your browser — no financial data is uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while the simulation calculates, and you can download the results as a CSV file.'
    ],
    features: [
      'Year-by-year dividend and portfolio value projection',
      'DRIP reinvestment toggle — see compounding with or without reinvestment',
      'Monthly contribution plan to grow share count faster',
      'Adjustable annual stock growth and dividend growth rates',
      'Live percentage progress indicator during simulation',
      'Detailed yearly breakdown table (price, shares, value, dividends, monthly income)',
      'Export full projection to CSV for records or financial planning',
      'Global currency support (USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR)',
      '100% client-side, free, private — no signup, no server upload, no ads'
    ],
    steps: [
      'Enter your initial investment amount and current stock price.',
      'Enter the annual dividend per share you expect from the stock.',
      'Add your monthly contribution, expected annual stock growth rate, and dividend growth rate.',
      'Set your investment horizon in years and toggle Dividend Reinvestment (DRIP) on or off.',
      'Click Calculate DRIP Growth and watch the live progress reach 100%.',
      'Review your final portfolio value, total dividends earned, and ending annual income.',
      'Scroll through the year-by-year breakdown table to see how compounding builds wealth over time.',
      'Download the full projection as a CSV file.'
    ],
    faqs: [
      ['Is this dividend DRIP calculator free?', 'Yes. It is completely free with no ads, no sign-up, and no paywall.'],
      ['Is my investment data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What does DRIP mean?', 'DRIP stands for Dividend Reinvestment Plan. When enabled, dividends earned are used to buy additional shares, which then earn their own dividends — creating compound growth over time.'],
      ['Can I download my results?', 'Yes — click Export CSV to download your full year-by-year projection as a spreadsheet-compatible file.'],
      ['Does it work on mobile?', 'Yes. The layout and breakdown table are responsive, so you can plan your dividend portfolio on any phone or tablet.'],
      ['Which currencies does it support?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR are supported for display and cost formatting.'],
      ['Is this financial advice?', 'No — this is an estimation and planning tool only. Actual returns depend on market performance, dividend policy changes, and taxes. Consult a financial advisor before making investment decisions.']
    ]
  },

  'crypto-dca-profit-calculator': {
    tagline: 'Work out your average cost, total coins, current value and profit/loss across multiple crypto purchases.',
    intro: [
      'Buying crypto at different prices over time makes it hard to know your true average cost and whether you are actually in profit. This free Crypto Dollar-Cost Averaging (DCA) & Profit Calculator lets you add multiple purchases — each with the amount invested and the price you paid — then works out your average cost per coin, total coins held, current value and profit or loss.',
      'Enter every purchase you have made, set the current market price, and the tool builds a per-purchase breakdown table plus a summary of total invested, current value, profit/loss and return percentage. Everything runs locally in your browser — no wallet details, no exchange API keys, no account, no ads and nothing is uploaded to a server. A live progress indicator runs while the calculation happens, and you can download the full result as a CSV file.'
    ],
    features: [
      'Add multiple purchases, each with amount invested and price per coin',
      'Average cost per coin across all your purchases',
      'Total coins held, total invested and current market value',
      'Profit/loss and return percentage for the whole portfolio',
      'Per-purchase breakdown table (coins bought, cost basis, current value, profit/loss)',
      'Export the full calculation to CSV for your records or tax preparation',
      'Global currency support: USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR',
      'Live percentage progress indicator while calculating',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Choose your display currency from the dropdown (USD, EUR, GBP, INR and more).',
      'Click Add Purchase for each crypto buy you have made.',
      'Enter the amount invested and the price per coin at the time of purchase.',
      'Repeat for all your purchases, then enter the current market price.',
      'Click Calculate DCA & Profit and watch the live progress reach 100%.',
      'Review your average cost, total coins, current value and profit/loss summary.',
      'Scroll through the per-purchase breakdown table to see each position.',
      'Download the result as a CSV file.'
    ],
    faqs: [
      ['Is this crypto DCA calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my crypto data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server, and no exchange API keys are required.'],
      ['What is DCA?', 'Dollar-cost averaging means buying a fixed amount of an asset at regular intervals regardless of price. This calculator shows your blended average cost across all those buys.'],
      ['Can I download my results?', 'Yes — click Export CSV to download your full portfolio calculation as a spreadsheet-compatible file.'],
      ['Which currencies does it support?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR are supported for display.'],
      ['Does it work on mobile?', 'Yes. The layout and breakdown table are responsive, so you can track your crypto positions on any phone or tablet.'],
      ['Is this financial or tax advice?', 'No — this is an estimation and planning tool only. Crypto prices are volatile and tax rules vary by country. Consult a qualified professional before making investment or tax decisions.']
    ]
  },

  '50-30-20-budget-rule-calculator': {
    tagline: 'Split monthly after-tax income into needs (50%), wants (30%) and savings/debt (20%) with adjustable percentages.',
    intro: [
      'Not sure how to divide your paycheck each month? The 50/30/20 budget rule is a simple, time-tested framework: spend 50% of your after-tax income on needs, 30% on wants, and put 20% toward savings or debt repayment. This free 50/30/20 Budget Rule Calculator does the math for you and shows monthly, annual and weekly amounts for every category.',
      'Enter your monthly take-home pay, pick your currency, and tweak the percentage sliders if your situation calls for a different split. The tool validates that your percentages add up to 100%, builds a category breakdown table, and lets you export the plan as a CSV file. Everything runs locally in your browser — no income details are uploaded, no account is needed, and there are no ads or paywalls.'
    ],
    features: [
      '50/30/20 budget rule applied to monthly after-tax income',
      'Adjustable percentage sliders for needs, wants and savings/debt',
      'Monthly, annual and weekly amount per category',
      'Total percentage validator — turns green at 100%, red otherwise',
      'Export the full budget plan to CSV',
      'Global currency support: USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR',
      'Live percentage progress indicator while calculating',
      'Reset to defaults with one click',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Enter your monthly after-tax (take-home) income.',
      'Choose your display currency from the dropdown.',
      'Review the default 50% needs / 30% wants / 20% savings split.',
      'Drag the sliders to adjust percentages if your situation needs a different split.',
      'Watch the total percentage — it should add up to 100%.',
      'Read the monthly, annual and weekly amounts for each category.',
      'Download the plan as a CSV file.'
    ],
    faqs: [
      ['Is this budget calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my income data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What is the 50/30/20 rule?', 'It is a simple budgeting guideline: 50% of after-tax income for needs, 30% for wants, and 20% for savings or debt repayment.'],
      ['Can I change the percentages?', 'Yes — drag the sliders to set your own split. The validator shows whether the total adds up to 100%.'],
      ['Can I download my budget?', 'Yes — click Export CSV to download your full plan as a spreadsheet-compatible file.'],
      ['Which currencies does it support?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR are supported for display.'],
      ['Is this financial advice?', 'No — this is an estimation and planning tool only. Your actual budget depends on your obligations, goals and local cost of living. Consider consulting a qualified financial professional.']
    ]
  },

  '401k-contribution-match-calculator': {
    tagline: 'Calculate your 401(k) contribution, employer match and total annual savings based on salary and match rules.',
    intro: [
      'Not sure how much you and your employer are putting into your 401(k) each year? This free 401(k) Contribution & Employer Match Calculator takes your annual salary, your contribution percentage, your employer\'s match percentage and match cap, and works out exactly how much goes into your retirement account — monthly, per pay period and annually.',
      'Enter your salary, set your contribution %, choose the employer match % and the salary cap, and the tool builds a per-pay-period / monthly / annual breakdown plus a take-home impact row. Everything runs locally in your browser — no salary details are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the full plan as a CSV file.'
    ],
    features: [
      'Enter annual salary and your 401(k) contribution percentage',
      'Employer match percentage with a salary-based cap',
      'Your contribution vs employer match vs total per year',
      'Per pay period, monthly and annual breakdown table',
      'Take-home pay impact after your 401(k) contribution',
      'Export the full plan to CSV for your records',
      'Global currency support: USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR',
      'Live percentage progress indicator while calculating',
      'Reset to defaults with one click',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Enter your gross annual salary.',
      'Choose your display currency from the dropdown.',
      'Set your 401(k) contribution percentage with the slider.',
      'Set the employer match percentage.',
      'Set the employer match cap (% of salary).',
      'Review your contribution, employer match and total per year.',
      'Check the take-home impact row.',
      'Download the plan as a CSV file.'
    ],
    faqs: [
      ['Is this 401(k) calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my salary data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What is an employer match?', 'An employer match is money your employer contributes to your 401(k) based on your own contributions, up to a limit (for example, 50% of your contribution up to 6% of your salary).'],
      ['Can I change the match cap?', 'Yes — drag the slider to set the maximum % of salary your employer will match.'],
      ['Can I download my plan?', 'Yes — click Export CSV to download your full 401(k) plan as a spreadsheet-compatible file.'],
      ['Which currencies does it support?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR are supported for display.'],
      ['Is this financial or tax advice?', 'No — this is an estimation and planning tool only. 401(k) rules, contribution limits and tax treatment vary by country and employer plan. Consult a qualified financial or tax professional before making retirement decisions.']
    ]
  },

  'currency-converter-exchange-fee-calculator': {
    tagline: 'Convert between currencies using your own exchange rate, and see exactly how much you get after foreign transaction / card fees.',
    intro: [
      'Need to convert money between currencies and understand the true cost after fees? This free Currency Converter & Exchange Fee Calculator lets you enter any amount, your own exchange rate (1 From-currency = ? To-currency), and the foreign transaction / card fee percentage. It works out the gross converted amount, the fee, and the net amount you actually receive — all in your chosen display currency.',
      'Pick your from and to currencies, enter the amount and rate, set the fee %, and the tool builds a per-item breakdown table (source amount, converted gross, fee, net amount). Everything runs locally in your browser — no amounts are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the full result as a CSV file.'
    ],
    features: [
      'Convert between any two supported currencies using a manual exchange rate',
      'Exchange rate input (1 From-currency = ? To-currency)',
      'Exchange / foreign transaction fee percentage',
      'Gross converted amount, fee amount and net amount received',
      'Per-item breakdown table with currencies',
      'Export the full conversion to CSV for your records',
      'Global currency support: USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR',
      'Live percentage progress indicator while calculating',
      'Reset to defaults with one click',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Choose your From currency and To currency from the dropdowns.',
      'Enter the amount you want to convert.',
      'Enter the exchange rate (how many To-currency units equal 1 From-currency unit).',
      'Set the exchange fee / foreign transaction fee percentage.',
      'Review the converted gross amount, the fee and the net amount you receive.',
      'Check the per-item breakdown table.',
      'Download the result as a CSV file.'
    ],
    faqs: [
      ['Is this currency converter free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my conversion data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['Does it use live exchange rates?', 'No — you enter your own exchange rate manually, so you can use the rate your bank or card actually gives you.'],
      ['Can I change the fee percentage?', 'Yes — set the foreign transaction / card fee % to see exactly how much it cuts from your converted amount.'],
      ['Can I download my conversion?', 'Yes — click Export CSV to download your full conversion as a spreadsheet-compatible file.'],
      ['Which currencies does it support?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY and SAR are supported for display.'],
      ['Is this financial advice?', 'No — this is an estimation and planning tool only. Actual rates and fees depend on your provider. Check with your bank or card issuer before making foreign transactions.']
    ]
  },

  'percentage-calculator-multi': {
    tagline: 'Work out percentages fast: X% of Y, X is what % of Y, percentage increase / decrease, and add / subtract a percent.',
    intro: [
      'Need to figure out percentages without the fuss? This free Percentage Calculator (Multi-Mode) handles six common calculations in one place: X% of Y, X is what % of Y, percentage increase, percentage decrease, add a percent, and subtract a percent. Pick a mode, enter your numbers, and get the answer instantly with a step-by-step breakdown.',
      'Everything runs locally in your browser — no numbers are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the result as a CSV file. It works on mobile and desktop, and it works offline once loaded.'
    ],
    features: [
      'Six percentage modes: X% of Y, X is what % of Y, % increase, % decrease, add P%, subtract P%',
      'Dynamic input fields per mode with clear labels',
      'Step-by-step calculation breakdown table',
      'Instant result display',
      'Export result to CSV',
      'Reset to defaults button',
      'Live percentage progress indicator while calculating',
      'Mobile-safe responsive layout',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Pick a calculation mode from the six buttons (X% of Y, X is what % of Y, % increase, % decrease, Add P%, Subtract P%).',
      'Enter your numbers in the input fields that appear for that mode.',
      'Read the instant result shown in the result card.',
      'Review the step-by-step breakdown table to see how the result was worked out.',
      'Download the result as a CSV file.',
      'Switch modes or click Reset to start over.'
    ],
    faqs: [
      ['Is this percentage calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What modes does it support?', 'X% of Y, X is what % of Y, percentage increase, percentage decrease, add a percent, and subtract a percent.'],
      ['Can I download my result?', 'Yes — click Export CSV to download your result as a spreadsheet-compatible file.'],
      ['Does it work on mobile?', 'Yes — the layout and input fields are responsive, so you can calculate percentages on any phone or tablet.'],
      ['Does it work offline?', 'Yes — once the page is loaded, everything runs in your browser with no internet needed.'],
      ['Is this financial advice?', 'No — this is an estimation and planning tool only. For tax, payroll or financial decisions, consult a qualified professional.']
    ]
  },

  'mean-median-mode-std-calculator': {
    tagline: 'Enter a list of numbers and get count, sum, mean, median, mode, min, max, range, variance and standard deviation (sample and population).',
    intro: [
      'Got a list of numbers and need to understand its central tendency and spread? This free Mean, Median, Mode & Standard Deviation Calculator takes your data set — entered as comma-, space- or newline-separated values — and works out count, sum, mean, median, mode, min, max, range, plus variance and standard deviation for both sample and population.',
      'Paste your numbers, import them from a CSV or TXT file, or type them in. The tool shows a step-by-step breakdown table with formulas, a sorted data preview, and lets you export the full statistics to a CSV file. Everything runs locally in your browser — no data is uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and it works offline once loaded.'
    ],
    features: [
      'Enter numbers separated by commas, spaces or new lines',
      'Count, sum, mean, median, mode, min, max, range',
      'Variance and standard deviation (sample and population)',
      'Step-by-step breakdown table with formulas',
      'Sorted data preview (first 50 values)',
      'Import numbers from CSV / TXT file',
      'Export full statistics to CSV',
      'Live percentage progress indicator while calculating',
      'Clear all button',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Enter your numbers in the text area, separated by commas, spaces or new lines (or import from a CSV / TXT file).',
      'Read the instant results: count, sum, mean, median, mode, min, max and range.',
      'Check variance and standard deviation for both sample and population.',
      'Review the step-by-step breakdown table with formulas.',
      'View the sorted data preview (first 50 values).',
      'Download the full statistics as a CSV file.',
      'Click Clear to start over with a new data set.'
    ],
    faqs: [
      ['Is this statistics calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What formats can I import?', 'CSV or TXT files — the tool reads all numeric values from the file.'],
      ['Can I download my results?', 'Yes — click Export CSV to download the full statistics as a spreadsheet-compatible file.'],
      ['What is the difference between sample and population std dev?', 'Sample standard deviation divides by (N − 1); population standard deviation divides by N. Use sample when your data is a subset of a larger group.'],
      ['Does it work on mobile?', 'Yes — the layout and text area are responsive, so you can analyze data on any phone or tablet.'],
      ['Does it work offline?', 'Yes — once the page is loaded, everything runs in your browser with no internet needed.']
    ]
  },

  'ohms-law-calculator': {
    tagline: "Solve V = I × R and power P = I² × R. Pick what you want to find, enter any two values, and get the third instantly.",
    intro: [
      "Working with electrical circuits? This free Ohm's Law Calculator solves the four core relationships: Voltage (V = I × R), Current (I = V / R), Resistance (R = V / I), and Power (P = I² × R). Choose what you want to find, enter any two values, and get the third instantly with units (V, A, Ω, W).",
      'Everything runs locally in your browser — no values are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the result as a CSV file. It works on mobile and desktop, and it works offline once loaded.'
    ],
    features: [
      "Four solve modes: Voltage (V), Current (I), Resistance (R), Power (P)",
      'Dynamic input fields per mode with units (V, A, Ω, W)',
      'Step-by-step calculation breakdown table',
      'Instant result display with unit',
      'Export result to CSV',
      'Reset to defaults button',
      'Live percentage progress indicator while calculating',
      'Mobile-safe responsive layout',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      "Pick a solve mode from the four buttons (Voltage, Current, Resistance, Power).",
      'Enter any two known values in the input fields that appear for that mode.',
      'Read the instant result shown in the result card with its unit.',
      'Review the step-by-step breakdown table to see how the result was worked out.',
      'Download the result as a CSV file.',
      'Switch modes or click Reset to start over.'
    ],
    faqs: [
      ["Is this Ohm's Law calculator free?", 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What formulas does it use?', "V = I × R (voltage), I = V / R (current), R = V / I (resistance), P = I² × R (power)."],
      ['Can I download my result?', 'Yes — click Export CSV to download your result as a spreadsheet-compatible file.'],
      ['What units does it support?', 'Volts (V), Amperes (A), Ohms (Ω), and Watts (W).'],
      ['Does it work on mobile?', 'Yes — the layout and input fields are responsive, so you can calculate on any phone or tablet.'],
      ['Does it work offline?', 'Yes — once the page is loaded, everything runs in your browser with no internet needed.']
    ]
  },

  'electricity-bill-calculator': {
    tagline: 'Estimate your monthly electricity bill. Add appliances with wattage, daily usage hours and days per month, then set your electricity rate per kWh.',
    intro: [
      'Wondering how much your appliances contribute to your monthly electricity bill? This free Electricity Bill & Energy Cost Calculator lets you add multiple appliances with their wattage, daily usage hours and days per month, then applies your electricity rate per kWh to work out daily kWh, monthly kWh and the estimated bill amount.',
      'Enter your utility rate and billing days, add as many appliances as you need, and see a per-appliance cost breakdown. Everything runs locally in your browser — no data is uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the full breakdown as a CSV file. It works on mobile and desktop, and it works offline once loaded.'
    ],
    features: [
      'Add multiple appliances with name, wattage, hours/day and days/month',
      'Set electricity rate per kWh and billing days',
      'Daily kWh, monthly kWh and estimated bill',
      'Per-appliance cost breakdown table',
      'Add / remove appliances dynamically',
      'Export full breakdown to CSV',
      'Reset to defaults button',
      'Live percentage progress indicator while calculating',
      'Mobile-safe responsive layout',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Set your electricity rate per kWh and the number of billing days.',
      'Add appliances with their name, wattage, daily usage hours and days per month.',
      'Read the instant totals: daily kWh, monthly kWh and estimated bill.',
      'Review the per-appliance cost breakdown table.',
      'Add or remove appliances as needed to refine your estimate.',
      'Download the full breakdown as a CSV file.',
      'Click Reset to start over with a new estimate.'
    ],
    faqs: [
      ['Is this electricity bill calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['How is the bill calculated?', 'Each appliance uses (wattage × hours/day × days/month) ÷ 1000 kWh per month, multiplied by your rate per kWh.'],
      ['Can I add multiple appliances?', 'Yes — click Add appliance to add as many appliances as you need, each with its own wattage and usage.'],
      ['Can I download my results?', 'Yes — click Export CSV to download the full appliance breakdown as a spreadsheet-compatible file.'],
      ['Does it work on mobile?', 'Yes — the layout and input fields are responsive, so you can estimate your bill on any phone or tablet.'],
      ['Does it work offline?', 'Yes — once the page is loaded, everything runs in your browser with no internet needed.']
    ]
  },

  'torque-calculator': {
    tagline: 'Calculate torque (τ = F × r × sin θ). Solve for torque, force, distance or angle with unit conversion (N·m, lb·ft, kgf·m).',
    intro: [
      'Working with rotating machinery, engines or fasteners? This free Torque Calculator solves the core relationship τ = F × r × sin(θ). Choose what you want to find — torque, force, distance or angle — enter the other values, and get the result instantly with unit conversion between N·m, lb·ft and kgf·m.',
      'Everything runs locally in your browser — no values are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the result as a CSV file. It works on mobile and desktop, and it works offline once loaded.'
    ],
    features: [
      'Four solve modes: Torque (τ), Force (F), Distance (r), Angle (θ)',
      'Formula τ = F × r × sin(θ) with angle in degrees',
      'Unit conversion: N·m, lb·ft, kgf·m',
      'Step-by-step calculation breakdown table',
      'Instant result display with unit',
      'Export result to CSV',
      'Reset to defaults button',
      'Live percentage progress indicator while calculating',
      'Mobile-safe responsive layout',
      '100% client-side, free and private — no signup, no server upload, no ads'
    ],
    steps: [
      'Pick a solve mode from the four buttons (Torque, Force, Distance, Angle).',
      'Choose your torque unit (N·m, lb·ft or kgf·m).',
      'Enter the known values in the input fields that appear for that mode.',
      'Read the instant result shown in the result card with its unit.',
      'Review the step-by-step breakdown table to see how the result was worked out.',
      'Download the result as a CSV file.',
      'Switch modes or click Reset to start over.'
    ],
    faqs: [
      ['Is this torque calculator free?', 'Yes. It is completely free with no ads, no sign-up and no paywall.'],
      ['Is my data uploaded anywhere?', 'No. All calculations run locally in your web browser. Nothing is sent to or stored on any server.'],
      ['What formula does it use?', 'τ = F × r × sin(θ), where τ is torque, F is force, r is the lever-arm distance, and θ is the angle between the force and the lever arm.'],
      ['What units does it support?', 'Torque units: N·m (newton-meters), lb·ft (pound-feet) and kgf·m (kilogram-force meters). Force in newtons, distance in meters, angle in degrees.'],
      ['Can I download my result?', 'Yes — click Export CSV to download your result as a spreadsheet-compatible file.'],
      ['Does it work on mobile?', 'Yes — the layout and input fields are responsive, so you can calculate torque on any phone or tablet.'],
      ['Does it work offline?', 'Yes — once the page is loaded, everything runs in your browser with no internet needed.']
    ]
  },
  'land-area-calculator-irregular-plot': {
    tagline: 'Calculate irregular land plot area from sides + angles or coordinate pairs — free, private, multi-unit.',
    intro: [
      'Need to measure an irregularly shaped plot of land? This Land Area Calculator lets you enter side lengths with angles, or survey coordinate pairs (X, Y), to get the exact area in sq ft, sq m, acres, hectares, bigha, kanal, marla, guntha, or cents. It also shows perimeter, closure error, and optional coordinate adjustment using the compass (Bowditch) or transit rule.',
      'Nothing leaves your browser. No sign-up, no ads, no paywall, no server upload. A live progress bar runs while calculating, and you can copy a shareable link or download a .txt summary of your survey results. Works offline once loaded, on mobile and desktop.'
    ],
    features: [
      'Multiple input methods: side lengths + angles, coordinate pairs (X,Y), or manual vertex entry',
      'Area calculation using shoelace formula and traverse closure method',
      'Perimeter and total boundary length',
      'Closure error and precision check for survey coordinates',
      'Area units: sq ft, sq m, acres, hectares, bigha, kanal, marla, guntha, cents',
      'Coordinate adjustment (compass rule / transit rule) for survey traverses',
      'Live percentage progress indicator during calculation',
      'Shareable result link and downloadable .txt summary',
      'Mobile-safe responsive layout with overflow-x: auto tables',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Pick an input method: Sides + Angles or Coordinates (X, Y).',
      'Enter at least 3 sides (length + angle) or 3 coordinate points around the plot boundary.',
      'Choose your area unit from the dropdown (sq m, acres, hectares, bigha, kanal, marla, etc.).',
      'Select a coordinate adjustment method if your survey traverse has closure error.',
      'Click Calculate Area to see area, perimeter, closure error, and vertex count.',
      'Copy the shareable link or download the .txt summary for your records.'
    ],
    faqs: [
      ['Is this land area calculator free?', 'Yes. It is completely free with no ads, no sign-up, and no usage limits.'],
      ['Is my survey data private?', 'Yes. All calculations run 100% locally in your browser. No coordinates or measurements are uploaded or stored anywhere.'],
      ['What input methods does it support?', 'You can enter side lengths with interior angles, or X,Y coordinate pairs for survey points. Both methods use the shoelace formula for area.'],
      ['What is closure error?', 'Closure error is the distance between the last survey point and the starting point. A large error means the traverse does not perfectly close — use Compass rule or Transit rule adjustment to correct it.'],
      ['What area units are supported?', 'sq ft, sq m, acres, hectares, bigha, kanal, marla, guntha, and cents — covering South Asian, Western, and metric land measurement systems.'],
      ['Can I download or share results?', 'Yes — copy a shareable link to your clipboard or download the full summary as a plain-text .txt file.'],
      ['Does it work offline?', 'Yes. Once the page loads, the calculator works offline in your browser.']
    ]
  },
  'mole-mass-converter-solution-dilution': {
    tagline: 'Convert moles, mass, molarity — plus dilution, percent solution, and PPM — free and private.',
    intro: [
      'Working in a chemistry lab or studying chemistry? This Mole Mass Converter & Solution Dilution Calculator helps you convert between moles, mass, and molarity, calculate solution dilution using M₁V₁ = M₂V₂, prepare percent solutions, and convert to PPM. Includes a molar mass lookup for common elements and compounds.',
      'Everything runs locally in your browser — no values are uploaded, no account is needed, and there are no ads or paywalls. A live progress indicator runs while calculating, and you can download the result as a .txt file. Works on mobile and desktop, and offline once loaded.'
    ],
    features: [
      'Mole → mass → molarity conversion with atomic weight lookup',
      'Solution dilution calculator: M₁V₁ = M₂V₂ formula',
      'Percent solution preparation (w/v, w/w, v/v)',
      'PPM (parts per million) converter for dilute solutions',
      'Molar mass calculator for common elements and compounds',
      'Step-by-step calculation breakdown with units',
      'Live percentage progress indicator during calculation',
      'Shareable result link and downloadable .txt summary',
      'Mobile-safe responsive layout',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose a calculator mode: Mole → Mass → Molarity, Solution Dilution, Percent Solution, or PPM Converter.',
      'Enter your known values (mass, moles, molarity, volume, or formula).',
      'For dilution, enter any 3 of 4 values to solve for the 4th.',
      'Click Calculate to see instant results with units.',
      'Review the step-by-step breakdown and relationships.',
      'Download the result summary as a plain-text .txt file.'
    ],
    faqs: [
      ['Is this chemistry calculator free?', 'Yes. It is completely free with no ads, no sign-up, and no usage limits.'],
      ['Is my data private?', 'Yes. All calculations run 100% locally in your browser. No chemical data is uploaded or stored anywhere.'],
      ['What formulas does it support?', 'Common elements (H, O, Na, Cl, Fe, etc.) and compounds (H2O, NaCl, CO2, C6H12O6, etc.) are built into the molar mass lookup.'],
      ['How does dilution calculation work?', 'It uses M₁V₁ = M₂V₂: initial molarity times initial volume equals final molarity times final volume. Enter any 3 values to find the 4th.'],
      ['What is PPM?', 'PPM (parts per million) measures very dilute concentrations — 1 ppm = 1 mg of solute per kg of solution.'],
      ['Does it work offline?', 'Yes. Once the page loads, the calculator works offline in your browser.']
    ]
  },

  'secret-santa-gift-exchange-generator': {
    tagline: 'Run a Secret Santa or Christmas gift exchange with exclusion pairs — free, private, client-side.',
    intro: [
      'Organizing a Secret Santa or Christmas gift exchange? This generator helps you draw names randomly with guaranteed no self-matching and optional exclusion pairs (so couples, boss-employee, or siblings never draw each other).',
      'Everything runs locally in your browser — no names are uploaded, no account is needed, and there are no ads. Copy results to clipboard or download a .txt summary. Works on mobile and desktop, and offline once loaded.'
    ],
    features: [
      'Enter participant names (one per line or comma-separated)',
      'Exclusion pairs: prevent specific people from drawing each other',
      'Random assignment with guaranteed no self-matching',
      'Auto re-draw if constraints cannot be satisfied',
      'Shareable result link and clipboard copy',
      'Downloadable .txt summary of all assignments',
      'Email-ready output format',
      'Mobile-safe responsive layout',
      'No signup, no server, 100% client-side and private',
      'Works offline once loaded'
    ],
    steps: [
      'Enter participant names (one per line or comma-separated).',
      'Optionally add exclusion pairs (e.g. "Alice & Bob") so certain people never draw each other.',
      'Click Generate Assignments to run the random draw.',
      'Review the assignments — everyone gets a different person, no self-matches.',
      'Copy results to clipboard or download as a .txt file to share with your group.'
    ],
    faqs: [
      ['Is this Secret Santa generator free?', 'Yes. It is completely free with no ads, no sign-up, and no usage limits.'],
      ['Is my data private?', 'Yes. All names and assignments stay in your browser. Nothing is uploaded or stored on any server.'],
      ['Can I exclude certain pairs?', 'Yes. Enter exclusion pairs (one per line) so specific people — like couples or siblings — never draw each other.'],
      ['What if no valid assignment exists?', 'The generator tries up to 1000 random draws. If constraints are too strict, remove some exclusion pairs or add more participants.'],
      ['Can I share the results?', 'Yes. Copy the assignments to your clipboard or download them as a .txt file to share with your group.'],
      ['Does it work offline?', 'Yes. Once the page loads, the generator works offline in your browser.']
    ]
  },
  'christmas-gift-budget-calculator': {
    tagline: 'Plan your Christmas gift budget with per-person allocation, over-budget warnings, and a gift item tracker — free, private, client-side.',
    intro: [
      'Planning Christmas gifts? This budget calculator helps you split your total gift budget across family, friends, and colleagues with per-person averages and over-budget warnings.',
      'Everything runs locally in your browser — no data is uploaded, no account is needed, and there are no ads. Track individual gift costs as you shop, copy the summary to clipboard, or download a .txt file. Works on mobile and desktop, and offline once loaded.'
    ],
    features: [
      'Enter total Christmas gift budget',
      'Add number of recipients (family, friends, colleagues)',
      'Set per-person spending limits',
      'Auto-calculates remaining balance and per-person average',
      'Over-budget warning with color indicator',
      'Item-wise gift cost tracker with running total',
      'Downloadable .txt gift shopping list',
      'Clipboard copy of budget summary',
      'Mobile-safe responsive layout',
      'No signup, no server, 100% client-side and private'
    ],
    steps: [
      'Enter your total Christmas gift budget in rupees.',
      'Enter the number of recipients you plan to gift.',
      'Optionally set a maximum spend per person.',
      'Click Calculate Budget to see per-person allocation and remaining balance.',
      'Add individual gifts to the tracker to monitor running spend.',
      'Copy the summary to clipboard or download as a .txt file to share.'
    ],
    faqs: [
      ['Is this Christmas gift budget calculator free?', 'Yes. It is completely free with no ads, no sign-up, and no usage limits.'],
      ['Is my data private?', 'Yes. All budget numbers stay in your browser. Nothing is uploaded or stored on any server.'],
      ['Can I set a per-person spending limit?', 'Yes. Enter an optional max spend per person and the calculator will warn if your average exceeds it.'],
      ['Can I track individual gifts?', 'Yes. Use the gift item tracker to add each gift and its cost — the running total updates automatically.'],
      ['Can I share my budget plan?', 'Yes. Copy the summary to your clipboard or download it as a .txt file.'],
      ['Does it work offline?', 'Yes. Once the page loads, the calculator works offline in your browser.']
    ]
  },
  'christmas-decoration-cost-estimator': {
    tagline: 'Estimate Christmas decoration costs for your tree, lights, ornaments and more with a per-item budget breakdown.',
    intro: 'Decorating for Christmas can quickly become expensive if you do not plan ahead. The Christmas Decoration Cost Estimator helps you work out the total cost of your tree, lights, baubles, ribbons, stockings and other decor before you buy anything. Enter your tree size and the items you plan to purchase, and the calculator scales costs accordingly and shows a per-item breakdown.\n\nIt also compares DIY versus store-bought options, flags reusable versus one-time items, and warns if your estimate goes above a sensible budget. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Choose Christmas tree size: small, medium, large or extra large',
      'Add lights, ornaments, ribbons, tree skirt, wreath, stockings and candles',
      'Auto-calculates total decoration cost with per-item breakdown',
      'Budget vs actual spending tracker with over-budget warning',
      'DIY versus store-bought cost comparison',
      'Reusable versus one-time item tags',
      'Downloadable .txt decoration budget and clipboard copy',
      'Mobile-safe responsive layout, 100% client-side and private'
    ],
    steps: [
      'Select your Christmas tree size from the dropdown.',
      'Tick the decoration items you plan to buy and adjust each cost.',
      'Click Estimate Cost to see the total and per-item breakdown.',
      'Review the money-saving tips and budget recommendation.',
      'Copy the summary to clipboard or download it as a .txt file.'
    ],
    faqs: [
      { q: 'Is the Christmas decoration cost estimator free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All cost figures stay in your browser. Nothing is uploaded or stored on any server.' },
      { q: 'Can I compare DIY versus store-bought decor?', a: 'Yes. The tool includes money-saving tips that highlight DIY and reuse opportunities.' },
      { q: 'Can I download my decoration budget?', a: 'Yes. Copy the summary to your clipboard or download it as a .txt file.' },
      { q: 'Does it work offline?', a: 'Yes. Once the page loads, the estimator works offline in your browser.' }
    ]
  },

  'christmas-dinner-party-planner': {
    tagline: 'Plan your Christmas dinner party with guest count, dishes, budget and a shopping checklist — all in one place.',
    intro: 'Hosting Christmas dinner means juggling guests, dishes, portions and costs. The Christmas Dinner Party Planner helps you work out how much food you need, what it will cost, and what to buy. Enter your guest count, add dishes with estimated costs, and get a total budget plus per-guest cost.\n\nIt also suggests food quantities per person, includes a prep and cook-time scheduler, and gives you a printable shopping checklist. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Enter number of dinner guests',
      'Add dishes with per-person portion sizes and estimated cost',
      'Auto-calculates total food quantity needed and running cost',
      'Set total dinner budget with over-budget warning',
      'Shopping checklist with checkboxes',
      'Prep time and cook time scheduler',
      'Downloadable .txt dinner plan and clipboard copy',
      'Mobile-safe responsive layout, 100% client-side and private'
    ],
    steps: [
      'Enter the number of guests you expect at your Christmas dinner.',
      'Optionally set a total dinner budget.',
      'Add dishes with names and estimated costs using the dish planner.',
      'Review the suggested food quantities and shopping checklist.',
      'Copy the plan summary or download it as a .txt file.'
    ],
    faqs: [
      { q: 'Is the Christmas dinner party planner free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All guest counts, dish costs and budgets stay in your browser. Nothing is uploaded.' },
      { q: 'Can I set a total dinner budget?', a: 'Yes. Enter an optional total budget and the planner warns you if your dish costs go over it.' },
      { q: 'Can I track individual dishes?', a: 'Yes. Use the dish planner to add each dish and its cost — the running total updates automatically.' },
      { q: 'Can I download my dinner plan?', a: 'Yes. Copy the summary to your clipboard or download it as a .txt file.' }
    ]
  },

  'christmas-wish-message-generator': {
    tagline: 'Generate heartfelt Christmas wishes and messages for family, friends, colleagues and clients in any tone.',
    intro: 'Finding the right words for Christmas can be harder than it looks. The Christmas Wish and Message Generator helps you write warm, personal wishes for everyone on your list — family, friends, colleagues, clients, partners and more. Pick a tone, add a name, and get a ready-to-send message in seconds.\n\nChoose from formal, funny, religious, casual or poetic tones, adjust the message length, and copy or download your wish. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Generate Christmas wishes for different relationships',
      'Tone options: formal, funny, religious, casual and poetic',
      'Personalize with recipient name and relationship',
      'Add your own custom message or use a preset',
      'Short, medium or long message length options',
      'One-click clipboard copy and downloadable .txt file',
      'Holiday emoji support throughout',
      'Mobile-safe responsive layout, 100% client-side and private'
    ],
    steps: [
      'Enter the recipient name (optional) and choose their relationship.',
      'Select a tone: formal, funny, religious, casual or poetic.',
      'Choose a message length: short, medium or long.',
      'Click Generate Wish to create your Christmas message.',
      'Copy the message to clipboard or download it as a .txt file.'
    ],
    faqs: [
      { q: 'Is the Christmas wish message generator free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All names and messages stay in your browser. Nothing is uploaded or stored on any server.' },
      { q: 'What tones are available?', a: 'You can choose formal, funny, religious, casual or poetic tones for your Christmas wish.' },
      { q: 'Can I personalize messages with a name?', a: 'Yes. Enter a recipient name and relationship to make the wish more personal.' },
      { q: 'Can I download my generated wish?', a: 'Yes. Copy the message to your clipboard or download it as a .txt file.' }
    ]
  },

  'holiday-countdown-timer': {
    tagline: 'Count down to Christmas or any holiday with days, hours, minutes and seconds remaining.',
    intro: 'Whether you are counting down to Christmas Day or any other holiday, the Holiday Countdown Timer shows you exactly how much time is left. Set a custom target date and time, pick your timezone, and watch the seconds tick away.\n\nThe timer auto-adjusts for past target dates, gives you a shareable link, and lets you copy the countdown to your clipboard. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Count down to Christmas 2026 by default',
      'Set any custom target date and time',
      'Days, hours, minutes and seconds display',
      'Timezone selection for an accurate countdown',
      'Auto-adjusts for past target dates',
      'Shareable countdown link',
      'Copy countdown text to clipboard',
      'Mobile-safe responsive layout',
      'No signup, no server, 100% client-side and private',
      'Works offline once loaded'
    ],
    steps: [
      'Pick your target date and time using the datetime picker.',
      'Confirm or change the timezone for your countdown.',
      'Click Start Countdown to begin the live timer.',
      'Watch the days, hours, minutes and seconds tick down.',
      'Copy the countdown to clipboard or share the link.'
    ],
    faqs: [
      { q: 'Is the holiday countdown timer free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. Your target date and timezone stay in your browser. Nothing is uploaded.' },
      { q: 'Can I set a custom holiday date?', a: 'Yes. Choose any date and time — not just Christmas.' },
      { q: 'Can I share my countdown?', a: 'Yes. Copy the countdown text or share the tool link with others.' },
      { q: 'Does it work offline?', a: 'Yes. Once the page loads, the countdown runs offline in your browser.' }
    ]
  },

  'new-year-countdown-timer': {
    tagline: 'Count down to New Year 2027 with days, hours, minutes and seconds until midnight.',
    intro: 'The New Year Countdown Timer helps you count down to midnight on New Year\'s Eve 2027. See the days, hours, minutes and seconds ticking away, set a custom target date, choose your timezone, and switch on celebration mode for a festive visual effect.\n\nIt also gives you a shareable link, clipboard copy, and a dark theme for night viewing. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Count down to New Year 2027 by default',
      'Days, hours, minutes and seconds until midnight',
      'Set custom New Year date and time',
      'Multiple timezone support',
      'Celebration mode with visual effects',
      'Shareable countdown link',
      'Copy countdown to clipboard',
      'Dark theme for night viewing',
      'Mobile-safe responsive layout',
      'No signup, no server, 100% client-side and private'
    ],
    steps: [
      'Set your target New Year date and time (default is midnight, 1 January 2027).',
      'Choose your timezone for an accurate countdown.',
      'Click Start Countdown to begin the live timer.',
      'Watch the days, hours, minutes and seconds tick down to midnight.',
      'Copy the countdown or share the link with friends.'
    ],
    faqs: [
      { q: 'Is the New Year countdown timer free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. Your target date and timezone stay in your browser. Nothing is uploaded.' },
      { q: 'Can I set a custom New Year date?', a: 'Yes. Choose any date and time for your countdown target.' },
      { q: 'Can I share my countdown?', a: 'Yes. Copy the countdown text or share the tool link with others.' },
      { q: 'Does it work offline?', a: 'Yes. Once the page loads, the countdown runs offline in your browser.' }
    ]
  },

  'new-year-party-budget-planner': {
    tagline: 'Plan your New Year party budget with guest count, venue, food, drinks and entertainment costs.',
    intro: 'Throwing a New Year party means balancing a guest list, venue, catering, drinks and entertainment against your budget. The New Year Party Budget Planner helps you work out the total cost, per-guest cost, and where you can save. Enter your guest count, add cost items, and see the running total update live.\n\nIt also suggests cost-saving tips, flags when you are over budget, and lets you download or copy your plan. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Enter number of party guests',
      'Add venue, food, drinks, entertainment and miscellaneous costs',
      'Auto-calculates total party budget and per-guest cost',
      'Budget versus actual spending tracker',
      'Cost-saving suggestions and tips',
      'Item-wise cost editor with running total',
      'Downloadable .txt party budget and clipboard copy',
      'Mobile-safe responsive layout, 100% client-side and private'
    ],
    steps: [
      'Enter the number of guests you expect at your New Year party.',
      'Optionally set a total party budget.',
      'Add or adjust cost items: venue, food, drinks, entertainment and more.',
      'Review the per-guest cost and budget status.',
      'Copy the summary or download it as a .txt file.'
    ],
    faqs: [
      { q: 'Is the New Year party budget planner free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All guest counts and cost figures stay in your browser. Nothing is uploaded.' },
      { q: 'Can I set a total party budget?', a: 'Yes. Enter an optional total budget and the planner warns you if you go over it.' },
      { q: 'Can I track individual cost items?', a: 'Yes. Use the item-wise cost editor to add venue, food, drinks and more.' },
      { q: 'Can I download my party budget?', a: 'Yes. Copy the summary to your clipboard or download it as a .txt file.' }
    ]
  },

  'new-year-resolution-tracker': {
    tagline: 'Set, track and manage New Year resolutions with progress bars, categories and completion tracking.',
    intro: 'Making New Year resolutions is easy — sticking to them is harder. The New Year Resolution Tracker helps you set goals, assign categories and target dates, and watch your progress with visual bars. Mark resolutions complete as you achieve them and see your success rate and streaks.\n\nYou can add, edit or delete resolutions at any time, copy your list to clipboard, or download it as a .txt file. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Add multiple New Year resolutions',
      'Categories: health, career, finance, relationships, personal growth, travel, learning',
      'Target date and priority for each goal',
      'Progress bar with percentage completion',
      'Mark resolutions as complete or incomplete',
      'Success rate and streak calculator',
      'Edit or delete resolutions anytime',
      'Downloadable .txt resolution list and clipboard copy',
      'No signup, no server, 100% client-side and private'
    ],
    steps: [
      'Enter your resolution text and pick a category.',
      'Optionally set a target date for completion.',
      'Click Add Resolution to add it to your list.',
      'Check off resolutions as you complete them.',
      'Review your success rate and copy or download your list.'
    ],
    faqs: [
      { q: 'Is the New Year resolution tracker free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All your resolutions stay in your browser. Nothing is uploaded or stored on any server.' },
      { q: 'Can I categorize my resolutions?', a: 'Yes. Choose from health, career, finance, relationships, personal growth, travel and learning.' },
      { q: 'Can I track completion?', a: 'Yes. Mark resolutions as complete or incomplete and view your success rate.' },
      { q: 'Can I download my resolution list?', a: 'Yes. Copy the list to your clipboard or download it as a .txt file.' }
    ]
  },

  'new-year-savings-goal-calculator': {
    tagline: 'Calculate how much to save each month for your New Year goals with target amount, timeline and current savings.',
    intro: 'Whether you are saving for a holiday, a new gadget or a fresh start in the New Year, the New Year Savings Goal Calculator shows you exactly how much to put aside each month. Enter your target amount, timeline in months, and current savings, and get a monthly savings requirement plus weekly and daily breakdowns.\n\nIt also tells you whether your goal is easy, moderate or ambitious, shares savings tips, and lets you download or copy your plan. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'Enter target savings amount in rupees',
      'Set timeline in months or years',
      'Add current savings balance',
      'Monthly savings requirement calculator',
      'Projected total with per-week and per-day breakdown',
      'Time-to-goal estimator',
      'Adjustable monthly contribution',
      'Downloadable .txt savings plan and clipboard copy',
      'Mobile-safe responsive layout, 100% client-side and private'
    ],
    steps: [
      'Enter your target savings amount.',
      'Set your timeline in months.',
      'Optionally enter your current savings balance.',
      'Click Calculate Savings Plan to see your monthly requirement.',
      'Review the feasibility rating and copy or download your plan.'
    ],
    faqs: [
      { q: 'Is the New Year savings goal calculator free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. All savings figures stay in your browser. Nothing is uploaded or stored on any server.' },
      { q: 'Can I include my current savings?', a: 'Yes. Enter your current balance and the calculator subtracts it from your target.' },
      { q: 'Does it show weekly and daily breakdowns?', a: 'Yes. You get monthly, weekly and daily savings targets.' },
      { q: 'Can I download my savings plan?', a: 'Yes. Copy the summary to your clipboard or download it as a .txt file.' }
    ]
  },

  'new-year-time-zone-converter': {
    tagline: 'Convert New Year midnight across 20+ timezones and see when the New Year starts in cities worldwide.',
    intro: 'New Year\'s Eve happens at different times around the world. The New Year\'s Eve Time Zone Converter shows you when midnight strikes in New York, London, Dubai, Mumbai, Tokyo, Sydney and more than 20 other cities. Set your local New Year time and see the time difference for every city.\n\nIt auto-detects your local timezone, lets you copy times to clipboard, and download a schedule. Everything runs in your browser — nothing is uploaded, no sign-up is needed, and there are no ads.',
    features: [
      'See New Year midnight in 20+ cities worldwide',
      'Convert your local time to any timezone',
      'Time difference from your location for each city',
      'City list: New York, London, Dubai, Mumbai, Tokyo, Sydney and more',
      'Auto-detects your local timezone',
      'Copy timezone times to clipboard',
      'Downloadable .txt timezone schedule',
      'Mobile-safe responsive layout',
      'No signup, no server, 100% client-side and private',
      'Works offline once loaded'
    ],
    steps: [
      'Set your local New Year date and time (default is midnight, 1 January 2027).',
      'Click Convert Time Zones to see midnight in every city.',
      'Review the time difference for each city from your local time.',
      'Copy the schedule to clipboard or download it as a .txt file.'
    ],
    faqs: [
      { q: 'Is the New Year time zone converter free?', a: 'Yes. It is completely free with no ads, no sign-up, and no usage limits.' },
      { q: 'Is my data private?', a: 'Yes. Your local time and timezone stay in your browser. Nothing is uploaded.' },
      { q: 'How many cities are supported?', a: 'More than 20 cities including New York, London, Dubai, Mumbai, Tokyo, Sydney, Singapore and more.' },
      { q: 'Can I copy timezone times?', a: 'Yes. Copy the full schedule to your clipboard or download it as a .txt file.' },
      { q: 'Does it work offline?', a: 'Yes. Once the page loads, the converter works offline in your browser.' }
    ]
  },
  'free-online-teleprompter': {
    tagline: 'Read your script naturally on screen with smooth auto-scroll, mirror mode, and fullscreen — free and private.',
    intro: "A good take often falls apart for one simple reason: your eyes keep darting away from the camera to check your notes. A teleprompter fixes that. It keeps your words right where you need them, so you can speak like yourself instead of reading like a robot.\n\nMaya built this free online teleprompter for creators, teachers, founders, and anyone who has to talk to a camera without losing their place. Paste your script, pick a comfortable speed, and press Play. Need a beam-splitter setup? Flip the text horizontally or vertically. Recording on a laptop? Go fullscreen and use the countdown to settle in. Your script stays on your device — nothing is uploaded, and there is no account to create.",
    features: [
      'Smooth auto-scroll with adjustable speed (very slow to very fast)',
      'Font size, line height, and reading width controls for comfortable reading',
      'Mirror horizontal and vertical for beam-splitter teleprompter glass',
      'Fullscreen mode with a 0/3/5/10 second countdown before scrolling starts',
      'Live progress %, elapsed time, and remaining time while you read',
      'Save script locally, copy to clipboard, or export as a .txt file — 100% client-side'
    ],
    steps: [
      'Paste or type your script into the editor on the left.',
      'Set your scroll speed, font size, and (if needed) mirror/flip for your teleprompter rig.',
      'Choose a countdown, then press Play. Use Fullscreen when you are ready to record.',
      'Pause anytime, reset to the top, and save or export your script when you are done.'
    ],
    faqs: [
      { q: 'Is this online teleprompter really free?', a: 'Yes. It is completely free with no sign-up, no ads, and no usage limits. Everything runs in your browser.' },
      { q: 'Is my script private?', a: 'Yes. Your script never leaves your device. Nothing is uploaded to any server. When you click “Save locally”, it is stored only in your browser on this device.' },
      { q: 'Can I use this with a beam-splitter teleprompter?', a: 'Yes. Turn on Mirror horizontal (and Mirror vertical if your rig needs it) so the reflected text reads correctly through the glass.' },
      { q: 'Does the teleprompter work on a phone or tablet?', a: 'Yes. The layout adapts to small screens, so you can read from a phone or tablet. For the steadiest reading, place the device close to the camera lens.' },
      { q: 'How do I control the scroll speed?', a: 'Pick a speed from Very slow to Very fast before or during your session. A good starting point is Slow or Medium, then adjust until it matches your natural speaking pace.' },
      { q: 'Can I use it offline?', a: 'Yes. Once the page has loaded, the teleprompter works offline in your browser. You can keep reading even without an internet connection.' },
      { q: 'What is the countdown for?', a: 'The countdown (0, 3, 5, or 10 seconds) gives you a moment to look at the lens and settle before the script starts scrolling.' }
    ]
  },

  'cricket-net-run-rate-calculator': {
    tagline: 'Work out your cricket Net Run Rate and the exact margin you need to qualify — free, private, instant.',
    intro: "Net Run Rate decides who goes through when points are level, and it has broken more hearts than a last-ball six. The maths is simple on paper but messy in the middle of a tournament: overs are written as 19.4 (not 19.4 overs), all-out innings use the full quota, and every run you concede earlier still counts.\n\nMaya built this NRR calculator so you can stop guessing. Enter your team's totals to see the current Net Run Rate, then switch to the scenario planner to answer the real question: \"How much do we need to win by?\" or \"How fast do we have to chase?\" It runs entirely in your browser, so your match numbers stay with you.",
    features: [
      'Instant Net Run Rate from total runs scored/conceded and overs faced/bowled',
      'Scenario planner for batting first (defend a margin) and bowling first (chase in overs)',
      'Target NRR solver that tells you the required win margin or maximum chase overs',
      'Handles the all-out rule correctly (full quota overs when a team is bowled out)',
      'Accepts cricket overs notation (e.g. 19.4 = 19 overs 4 balls) with clear validation',
      'Live % progress, copyable scenario summary, and offline use — 100% client-side'
    ],
    steps: [
      'Enter your total runs scored and overs faced, plus total runs conceded and overs bowled across the tournament.',
      'Press “Calculate NRR” to see your current Net Run Rate and run rates for and against.',
      'Open “Qualification Scenario”, choose batting first or chasing, and enter the next-match numbers.',
      'Set a target NRR to see the exact margin (or chase pace) you need, then copy the summary.'
    ],
    faqs: [
      { q: 'How is Net Run Rate (NRR) calculated in cricket?', a: 'NRR = (total runs scored ÷ total overs faced) − (total runs conceded ÷ total overs bowled) across the tournament. A positive number means you score faster than you concede.' },
      { q: 'How do I enter overs like 19.4?', a: 'Type overs in cricket notation: 19.4 means 19 overs and 4 balls. The last digit must be 0–5 because an over has 6 balls. The calculator converts it correctly.' },
      { q: 'What happens if a team is all out?', a: 'If a team is bowled out before using its full quota, the full quota overs count (for example 20.0 in a T20 or 50.0 in an ODI), not the overs actually bowled. The calculator follows this rule when you enter the full quota.' },
      { q: 'Can this tell me how much I need to win by to qualify?', a: 'Yes. In the Qualification Scenario planner, enter your totals, the match scores, and a target NRR. It calculates the maximum runs you can concede (batting first) or the maximum overs to finish the chase (bowling first) to reach that NRR.' },
      { q: 'Is this NRR calculator free and private?', a: 'Yes. It is free with no sign-up and no ads. All calculations run in your browser and your match numbers are never uploaded.' },
      { q: 'Does it work for T20, ODI, and other formats?', a: 'Yes. It works for any format. Just enter the correct match overs quota (20 for T20, 50 for ODI, or your league’s format) and your totals.' },
      { q: 'Why does my NRR go down even after a win?', a: 'A win can still lower NRR if you won slowly or conceded runs quickly. NRR measures scoring rate across all matches, not just the result, which is why a narrow or slow win can reduce it.' }
    ]
  },

  'football-formation-lineup-builder': {
    tagline: 'Build a football lineup on a real pitch, name your players, and export a clean image — free and private.',
    intro: "Picking a formation is the easy part. Making it look clear enough to share with your team, your group chat, or your followers is where most tools get annoying — watermarks, sign-ups, tiny exports, or a pitch that looks like a spreadsheet.\n\nMaya made this football formation builder for coaches, Sunday-league captains, and fans who just want a clean lineup without handing over an email address. Choose a formation like 4-3-3 or 3-5-2, type in player names and numbers, set your shirt colors, and download a sharp PNG. Everything happens in your browser, so your squad stays on your device.",
    features: [
      'Ready-made formations: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2, 3-4-3, 4-1-4-1, 4-2-2-2',
      'Edit every player name, number, and role with a live pitch preview',
      'Team name, coach name, shirt/number colors, and classic or striped pitch styles',
      'Bench/substitutes list with add/remove support',
      'Download a high-quality PNG lineup image for sharing or printing',
      'Copy a shareable link that restores your lineup — 100% client-side, no sign-up'
    ],
    steps: [
      'Choose a formation and set your team name, coach, and shirt colors.',
      'Type player names and numbers for the starting 11 (roles update with the formation).',
      'Add substitutes on the bench if you want to show your full squad.',
      'Download the PNG or copy a shareable link to send the lineup to your team.'
    ],
    faqs: [
      { q: 'Is this football lineup builder free?', a: 'Yes. It is free to use with no sign-up, no watermark, and no ads. You can download the lineup image and copy a share link without creating an account.' },
      { q: 'Can I download the lineup as an image?', a: 'Yes. Click “Download PNG” to export a sharp pitch image with your formation, names, numbers, and team details. You can share it on WhatsApp, Instagram, X, or with your team.' },
      { q: 'Which formations are supported?', a: 'The builder includes popular formations like 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2, 3-4-3, 4-1-4-1, and 4-2-2-2. You can rename players and roles to match your tactic.' },
      { q: 'Is my team data private?', a: 'Yes. The lineup is built in your browser. Player names and settings are not uploaded to a server. If you use “Save locally” behavior in your browser storage or share a link, that data stays under your control.' },
      { q: 'Can I use it for soccer and futsal?', a: 'Yes. The pitch works for football/soccer lineups, and you can adapt names and roles for futsal, 7-a-side, or youth coaching by using the closest formation and editing labels.' },
      { q: 'Does the share link store my lineup on your servers?', a: 'No. The share link stores the lineup data in the link itself (after the #). Anyone with the link can open it, but Tools Maya does not store it on a server.' },
      { q: 'Can I make a lineup on my phone?', a: 'Yes. The editor and pitch preview work on mobile. For the easiest editing, type names in the form and then download the PNG when it looks right.' }
    ]
  },

  'obs-streaming-bitrate-calculator': {
    tagline: 'Find the right OBS bitrate for Twitch, YouTube, or Kick without guessing — free and private.',
    intro: "Dropping frames mid-stream feels awful, and blurry gameplay looks even worse. Most bitrate advice online is either vague (\"just use 6000\") or ignores the real limits: your upload speed, the platform cap, and how much motion your game has.\n\nMaya built this OBS streaming bitrate calculator to give you a number you can actually use. Pick your platform, resolution, FPS, encoder, and content type, and you will get a recommended video bitrate, a BPP quality score, and a clear upload headroom check. It also shows OBS-ready settings and a recording size estimate. Everything runs in your browser — no account, no uploads.",
    features: [
      'Recommended video and audio bitrate for Twitch, YouTube, Kick, Facebook, or custom ingest',
      'BPP (bits-per-pixel) quality score so you know if motion will look clean or blocky',
      'Upload headroom check using the 70% rule to reduce dropped frames',
      'Encoder-aware suggestions (x264, NVENC/AMF/QuickSync, AV1) with practical notes',
      'OBS-ready settings summary plus recording/storage estimate (MB/min, GB/hr)',
      'Copy summary or export as .txt — 100% client-side and private'
    ],
    steps: [
      'Choose your platform (Twitch, YouTube, Kick, Facebook) and set resolution/FPS.',
      'Select motion level and encoder, then enter your upload speed (Mbps).',
      'Click “Calculate bitrate” to see the recommended video/audio bitrate and BPP quality score.',
      'Copy the OBS-ready settings or export the summary, and adjust if your upload headroom is tight.'
    ],
    faqs: [
      { q: 'What bitrate should I use for Twitch in OBS?', a: 'Twitch commonly caps video bitrate around 6000 kbps for most streamers. For 1080p 60fps fast gameplay that is often tight, so many streamers use 936p or 720p at 60fps for a cleaner look. This calculator recommends a bitrate based on your exact settings and the Twitch cap.' },
      { q: 'What is BPP in streaming?', a: 'BPP (bits per pixel) measures how many bits you give each pixel per second. Higher BPP usually means cleaner motion and fewer compression blocks. As a rough guide, around 0.09–0.12 is good for H.264 live streaming, and fast games need more.' },
      { q: 'How much upload speed do I need for streaming?', a: 'A safe rule is to keep your total stream bitrate under about 70% of your upload speed. For example, a 6000 kbps video + 160 kbps audio stream (6.16 Mbps total) needs roughly 8.8 Mbps upload headroom.' },
      { q: 'Is NVENC or x264 better for OBS?', a: 'x264 can look slightly better at the same bitrate but uses your CPU. NVENC/AMF/QuickSync uses your GPU and is easier on most gaming PCs. AV1 can look better at lower bitrates but needs newer hardware and platform support.' },
      { q: 'Why does my stream look pixelated during fast motion?', a: 'Fast motion (FPS, racing, sports) needs more bitrate per pixel. If your BPP is low or you hit a platform cap, the encoder compresses harder and blocks appear. Lowering resolution/FPS or increasing bitrate usually fixes it.' },
      { q: 'Is this bitrate calculator private?', a: 'Yes. All calculations run in your browser. Your settings are not uploaded to any server. Saved preferences (if used) stay in your local browser storage.' },
      { q: 'What keyframe interval should I use?', a: 'Most platforms recommend a 2-second keyframe interval for live streaming. This tool shows that recommendation in the OBS settings summary.' }
    ]
  },

  'texas-holdem-poker-odds-calculator': {
    tagline: 'Know your Texas Hold\'em win, tie, and equity odds before you commit the chips — free and private.',
    intro: "Poker decisions get a lot easier when you know the numbers. Is your ace-king actually ahead on that flop, or does it just feel good? A quick odds check turns a guess into a decision you can defend.\n\nMaya built this Texas Hold'em poker odds calculator for real hands, not textbook examples. Pick your two hole cards, add the board as it comes (flop, turn, river), set how many opponents you are up against, and run a fast Monte Carlo simulation. You get win, tie, lose, and equity percentages plus a hand-strength breakdown. Everything runs in your browser — no account, no ads, no hand history uploaded anywhere.",
    features: [
      'Win, tie, lose, and equity percentages against 1–9 opponents',
      'Monte Carlo simulation with Fast (5k), Balanced (20k), and High (50k) runs',
      'Works at every stage: preflop, flop, turn, and river',
      'Hand-strength breakdown showing how often you make each hand type',
      'Live % progress while simulations run, with a copyable summary',
      '100% client-side and private — your cards never leave your device'
    ],
    steps: [
      'Select your two hole cards.',
      'Add board cards if the flop, turn, or river is already dealt (leave unknown cards empty).',
      'Choose the number of opponents and simulation accuracy, then press “Calculate odds”.',
      'Read your win/tie/lose/equity and the hand-strength breakdown, then copy the summary if you want to save it.'
    ],
    faqs: [
      { q: 'How accurate is this poker odds calculator?', a: 'It uses Monte Carlo simulation (randomly dealing the remaining cards thousands of times). The Balanced (20,000) and High (50,000) modes give very stable results for practical decisions. Small differences (a fraction of a percent) can vary slightly between runs.' },
      { q: 'What is equity in Texas Hold\'em?', a: 'Equity is your share of the pot on average. It is calculated as win% + (tie% ÷ 2). For example, 40% win and 10% tie gives 45% equity.' },
      { q: 'Can I calculate odds preflop with no board cards?', a: 'Yes. Leave the board empty, select your two hole cards, choose opponents, and calculate. The simulator will deal random boards to estimate your preflop odds.' },
      { q: 'Does it support multiple opponents?', a: 'Yes. You can calculate odds against 1 to 9 opponents. Your win percentage usually drops as more opponents enter the hand, which is useful for deciding when to play tight.' },
      { q: 'Is this poker odds calculator free and private?', a: 'Yes. It is free with no sign-up and no ads. All simulations run in your browser, and your cards are never sent to a server.' },
      { q: 'What does the hand-strength breakdown show?', a: 'It shows how often your final hand ends up as each type (High Card up to Straight Flush) across the simulated deals. This helps you see not just whether you win, but what you are making.' },
      { q: 'Why do my odds change when I add more opponents?', a: 'More opponents means more hands that can beat you. A hand like top pair may be strong heads-up but much weaker against five players, and the calculator reflects that.' }
    ]
  },
  'tax-saver-calculator': {
    tagline: 'Compare tax regimes, track deduction caps, and spot unused tax savings in seconds.',
    intro: 'Most people overpay on income tax simply because they leave eligible deductions on the table or pick the wrong filing regime. Whether you are weighing India\'s Old vs New Tax Regime (80C, 80D, NPS, 24b) or deciding between the US Standard Deduction and Itemized Deductions, doing the math by hand is tedious. This Tax Saver Calculator runs the numbers side by side so you can see your exact tax saved, your effective tax rate, and how much deduction room you still have left.\n\nEverything runs locally in your browser with zero sign-up and zero server uploads. Enter your gross income, adjust your retirement, health insurance, or home loan deductions, and click "Max Out All Deductions" to preview your best-case tax bill across 10+ countries and currencies.',
    features: [
      'Supports 10+ countries & currencies (India INR, US USD, UK GBP, Canada CAD, Australia AUD, EU EUR, UAE AED, Singapore SGD, Japan JPY, Switzerland CHF)',
      'India Old vs New Regime comparison with Section 80C (₹1.5L), 80CCD(1B) NPS (₹50k), 80D, 24(b), and HRA',
      'US IRS Standard vs Itemized Deduction comparison with 401(k), HSA, SALT ($10k cap), Mortgage & Charity',
      'Unused deduction gap finder with per-section utilization % and extra savings potential',
      'One-click Max Out Deductions simulator, Copy Summary, and CSV export — 100% client-side'
    ],
    steps: [
      'Select your Country & Currency (e.g., India INR or United States USD) and your filing status or age group.',
      'Enter your Annual Gross Income.',
      'Fill in your current or planned deductions (such as Section 80C/80D/NPS in India or 401(k)/HSA/SALT in the US).',
      'Click "Calculate Tax Savings" to see your Total Tax Saved, Optimized Tax Payable, and Unused Deduction Gap.',
      'Use "Max Out All Deductions" to test your maximum possible savings, or export your breakdown as CSV.'
    ],
    faqs: [
      { q: 'Is this Tax Saver Calculator free and private?', a: 'Yes. It is 100% free with no sign-up and no ads. All calculations run inside your browser, and your income or deduction numbers are never uploaded to any server.' },
      { q: 'How does it compare Old vs New Tax Regime in India?', a: 'It calculates your tax under the Old Regime (with 80C, 80CCD(1B) NPS, 80D, 24(b), and HRA deductions plus ₹50,000 standard deduction) and compares it against the New Regime (with ₹75,000 standard deduction and revised slabs), including 4% Health & Education Cess.' },
      { q: 'Does it compare Standard vs Itemized Deductions for US taxes?', a: 'Yes. For US filers (Single, Married Filing Jointly, Head of Household), it automatically compares your itemized total (SALT capped at $10,000, mortgage interest, and charity) against the IRS Standard Deduction and applies pre-tax 401(k) and HSA contributions.' },
      { q: 'What is the "Extra Savings Potential" metric?', a: 'It shows how much additional tax you could save if you maxed out all remaining unused deduction limits for your selected country.' },
      { q: 'Can I export my tax-saving breakdown?', a: 'Yes. Click "Copy Summary" to copy your key numbers to the clipboard, or click "Export CSV" to download a full section-by-section table.' },
      { q: 'Should I rely on this instead of a CPA or Chartered Accountant?', a: 'Use this tool for fast, private tax planning and scenario testing. For complex filings involving capital gains, business income, or multi-state returns, always confirm with a qualified tax professional.' }
    ]
  },
  'unit-converter': {
    tagline: 'Convert 70+ units across 12 categories instantly — length, weight, temperature, data, and more.',
    intro: 'Whether you are converting kilometers to miles for a road trip, Celsius to Fahrenheit in the kitchen, or gigabytes to mebibytes for a server spec, switching between five different converter tabs wastes time. This all-in-one Unit Converter puts 70+ everyday and engineering units across 12 categories in one clean, ad-free workspace.\n\nType any number and see both the direct conversion and an "All Units at a Glance" table updating live. Everything runs 100% locally in your browser—even offline—with one-click unit swapping, adjustable decimal precision, clipboard copy, and CSV export.',
    features: [
      '70+ units across 12 categories: Length, Weight, Temperature, Volume, Area, Speed, Data, Time, Pressure, Energy, Power & Angle',
      'Instant bidirectional conversion with one-click Swap and custom decimal precision (Auto, 2, 4, 6, 8)',
      'All-Units-at-a-Glance comparison table showing every unit in the category simultaneously',
      'Copy formatted result or export the full conversion table as CSV',
      '100% client-side and offline-ready with zero ads or sign-up'
    ],
    steps: [
      'Pick a category tab (e.g., Length & Distance, Weight & Mass, Temperature, or Data & Digital Storage).',
      'Select your "From" unit and "To" unit, or click Swap to reverse them.',
      'Enter your value—the converted result and the full "All Units at a Glance" table update immediately.',
      'Adjust decimal precision (Auto or 2–8 decimals) if needed.',
      'Click "Copy Result" or "Export All (CSV)" to save your conversions.'
    ],
    faqs: [
      { q: 'How many units and categories does this Unit Converter support?', a: 'It supports 70+ units across 12 categories: Length, Weight/Mass, Temperature, Volume, Area, Speed, Data/Digital Storage, Time, Pressure, Energy, Power, and Angle.' },
      { q: 'Does it work offline?', a: 'Yes. All conversion factors and formulas run locally in your browser with no server calls, so it works even without an internet connection.' },
      { q: 'What is the difference between KB/MB/GB and KiB/MiB/GiB in Data Storage?', a: 'KB, MB, and GB use decimal powers of 1,000 (used by storage manufacturers), while KiB, MiB, and GiB use binary powers of 1,024 (used by operating systems). Both are included.' },
      { q: 'How accurate are the temperature conversions?', a: 'Temperature conversions between Celsius (°C), Fahrenheit (°F), Kelvin (K), and Rankine (°R) use exact thermodynamic formulas rather than rounded approximations.' },
      { q: 'Can I export the conversion table?', a: 'Yes. Click "Export All (CSV)" to download a spreadsheet of your input converted into every unit in the active category.' }
    ]
  },
  'one-rm-rpe-overload-planner': {
    tagline: 'Estimate your true 1-Rep Max, load the barbell, and map a 6-week progressive overload plan.',
    intro: 'Guessing your next gym weight wastes weeks of training. If you lift too light, you stall; if you jump too heavy, your form breaks down. This planner takes your actual working set—weight, reps, and RPE (Rate of Perceived Exertion)—and calculates your estimated 1-Rep Max across Epley, Brzycki, and RPE-adjusted formulas.\n\nInstead of paying for a monthly strength app just to see your next progression, you get a complete 6-week progressive overload schedule, a per-side barbell plate breakdown in kg or lbs, and a ready-to-use RPE training matrix. Everything runs locally in your browser with zero sign-up.',
    features: [
      'Calculates RPE-adjusted 1RM alongside Epley and Brzycki formulas',
      'Generates a 6-week progressive overload schedule with custom weekly % jumps',
      'Instant barbell plate loader breakdown per side for 20kg and 45lb bars',
      'Full RPE & Rep Max training matrix (RPE 7 to RPE 10)',
      'Supports both Kilograms (kg) and Pounds (lbs) with gym-friendly rounding',
      'One-click copy and CSV export for your training log'
    ],
    steps: [
      'Select your exercise (Bench Press, Back Squat, Deadlift, Overhead Press, or Custom) and choose kg or lbs.',
      'Enter the weight you lifted, the number of reps completed (1–20), and your set RPE (effort level).',
      'Set your target weekly progressive overload percentage (for example, 2.5% per week).',
      'Review your estimated 1RM, exact barbell plate loading per side, and your 6-week schedule.',
      'Copy the plan to your notes or export it as a CSV file for your gym sessions.'
    ],
    faqs: [
      { q: 'What is RPE in strength training?', a: 'RPE stands for Rate of Perceived Exertion on a 1–10 scale. An RPE 8 set means you could have done about 2 more reps with good form (2 Reps in Reserve).' },
      { q: 'Which 1RM formula is most accurate?', a: 'Epley and Brzycki work well for 2–10 reps, while RPE-adjusted 1RM accounts for how hard the set actually felt. This tool averages all three for a balanced estimate.' },
      { q: 'Does this work for both kg and lbs?', a: 'Yes. Switch between Kilograms (20kg bar, 1.25kg steps) and Pounds (45lb bar, 2.5lb steps) anytime.' },
      { q: 'How much weekly progressive overload should I pick?', a: 'Beginners often progress 2.5%–5% per week on compound lifts, while intermediate lifters usually aim for 1%–2.5% per week.' },
      { q: 'Is my workout data uploaded anywhere?', a: 'No. Every calculation and CSV export runs 100% locally in your browser.' }
    ]
  },
  'cycling-ftp-power-zones-calculator': {
    tagline: 'Find your true Cycling FTP, Coggan 7-zone watt targets, W/kg rider rank, and climb times — free and private.',
    intro: 'If you ride with a power meter or smart trainer, you have probably noticed that most training apps lock your Functional Threshold Power (FTP) zones and climb pacing behind a monthly subscription. That is frustrating when all you want is a clean, honest set of numbers before your next ride.\n\nThis calculator takes your 20-minute test, 8-minute test, ramp test, or direct FTP and turns it into the full Coggan 7-Zone power table in seconds. You also get your power-to-weight ratio (W/kg), rider category benchmark, and a realistic climb time estimate — all calculated right inside your browser with zero sign-up.',
    features: [
      'Supports Direct FTP, 20-Min Test (×0.95), 8-Min Test (×0.90), and Ramp Test (×0.75)',
      'Full Coggan 7-Zone breakdown from Zone 1 Active Recovery to Zone 7 Neuromuscular Power',
      'Instant W/kg calculation with Male and Female rider category benchmarks',
      'Climb time estimator based on distance, average gradient, and target % of FTP',
      'One-click summary copy and CSV download for your bike computer or training log'
    ],
    steps: [
      'Pick your FTP test method (Direct, 20-Min, 8-Min, or Ramp Test).',
      'Enter your average test watts and your body weight in kg or lbs.',
      'Select your category (Male or Female) for accurate W/kg benchmarks.',
      'Optionally enter a climb distance, gradient %, and target % FTP effort.',
      'Review your 7 power zones, copy the summary, or download the CSV.'
    ],
    faqs: [
      { q: 'Which FTP test method should I use?', a: 'A 20-minute all-out effort (multiplied by 0.95) is the classic field standard. If you prefer shorter efforts, use the 8-minute test (×0.90) or indoor Ramp Test (×0.75).' },
      { q: 'What is a good W/kg for cycling?', a: 'For recreational riders, 2.5–3.2 W/kg is solid. Club racers often sit around 3.6–4.3 W/kg, while domestic elites and pros push 5.0+ W/kg.' },
      { q: 'How accurate is the climb time estimator?', a: 'It uses physics-based gravity and rolling resistance math (assuming ~8.5 kg bike/gear). Strong headwinds or drafting will shift real-world times slightly.' },
      { q: 'Can I export my power zones?', a: 'Yes. Click Download CSV to save your 7 zones, watt ranges, and W/kg targets for spreadsheets or head-unit setup.' },
      { q: 'Is my weight or power data sent to any server?', a: 'Never. Everything runs 100% locally in your browser with no account, no tracking, and no uploads.' }
    ]
  },
  'christmas-card-photo-maker': {
    tagline: 'Create custom Christmas greeting cards and photo frames in HD PNG with zero watermarks and zero sign-up.',
    intro: 'Every December, you just want to send a warm, personal Christmas card to family and friends — without hitting a paywall or seeing a giant watermark on your own photo. Most online card makers ask you to create an account first, then lock the best frames behind a Pro subscription.\n\nThis studio runs right inside your browser using HTML5 Canvas. Pick a festive theme, upload a family photo if you like, write your own message, and download a crisp, print-ready PNG in seconds. Your photos never leave your phone or laptop.',
    features: [
      'Four handcrafted festive themes: Classic Red & Gold, Snowy Pine, Midnight Starlight, and Warm Cream',
      'Three ready-to-share sizes: Portrait (1200×1500), Square (1200×1200), and Landscape (1600×900)',
      'Optional family photo upload with clean white-border framing',
      'Live preview for custom headline, holiday wish, signature, and falling snowflakes',
      'Instant HD PNG download with zero watermarks and 100% local privacy'
    ],
    steps: [
      'Choose a festive theme and card size (Portrait, Square, or Landscape).',
      'Optionally upload a family or holiday photo from your device.',
      'Type your custom headline, holiday message, and signature.',
      'Toggle the falling snowflakes overlay if you want extra winter sparkle.',
      'Click Download HD PNG to save your card and share it on WhatsApp, Instagram, or print.'
    ],
    faqs: [
      { q: 'Are my family photos uploaded to a server?', a: 'No. Your photo is read locally in your browser via FileReader and drawn onto an HTML5 Canvas. Nothing is ever uploaded.' },
      { q: 'Is there any watermark on the downloaded card?', a: 'None at all. You get a clean, high-resolution PNG file ready for printing or social media.' },
      { q: 'Can I make a Christmas card without uploading a photo?', a: 'Yes! If you skip the photo upload, the card automatically centers your headline and message in a classic typographic layout.' },
      { q: 'Which size is best for WhatsApp and Instagram?', a: 'Portrait (4:5) looks great on Instagram feeds and WhatsApp, while Square (1:1) works everywhere.' }
    ]
  },
  'pdf-metadata-remover-privacy-sanitizer': {
    tagline: 'Strip author names, XMP data, hidden scripts, links and device IDs from any PDF — fully local, no upload.',
    intro: 'Ever sent a PDF and only later realised it still carried your name, your editing software, and the exact minute you created it? A job application, a scanned bank statement, a contract draft — the pages look clean, but the file underneath can quietly reveal who wrote it, which program produced it, and which links it can open when someone clicks. Most free online removers ask you to upload that very document to their servers first, which is exactly the part that should make you pause.\n\nThis tool works the other way around. Your PDF is read, inspected and rewritten inside your own browser. You get a plain-language list of what was hiding in the file, choose what to strip, and download a clean copy. No account, no queue, no watermark, and nothing ever leaves your device — even if you sanitize ten files in one go.',
    features: [
      'Finds document info fields such as Author, Creator, Producer and CreationDate',
      'Detects XMP metadata blocks, embedded JavaScript, launch actions and external URI links',
      'Strips comments, highlights, link annotations and AcroForm fields that can hold personal data',
      'Replaces the original document ID with a fresh random identifier on export',
      'Before-and-after marker counts plus a downloadable .txt privacy report',
      'Batch mode for up to 10 PDFs with a live 0–100% progress indicator'
    ],
    steps: [
      'Click Choose PDF File(s) and select one to ten documents from your device.',
      'Read the marker count shown under each file — that is what the raw scan found.',
      'Untick any category you want to keep, such as external links in a brochure.',
      'Click Sanitize PDF(s) and watch the live progress bar finish.',
      'Download each clean PDF, or grab the .txt report for your records.'
    ],
    faqs: [
      { q: 'Is my PDF uploaded to a server?', a: 'No. The file is read with the browser File API, rewritten with a locally loaded PDF library, and downloaded straight back to you. Nothing is transmitted.' },
      { q: 'What is XMP metadata and why does it matter?', a: 'XMP is a hidden XML block inside the PDF that can store the original author, editing history, software version and timestamps even after you clear the basic document info fields.' },
      { q: 'Will this delete the text or images on my pages?', a: 'No. Visible page content stays exactly as it is. This tool only removes metadata and hidden objects. For actual black-bar redaction of visible text, use our Local PDF Redactor.' },
      { q: 'Can I keep clickable links but still remove the author?', a: 'Yes. Untick Comments, highlights & links before sanitizing, and leave Author, title, creator & dates checked.' },
      { q: 'Does it work on scanned documents and photos inside PDFs?', a: 'Yes for their metadata and hidden objects. A scan cannot reveal text baked into the image pixels — this tool does not run OCR or rewrite image content.' },
      { q: 'Is this enough for legal discovery or FOIA redaction?', a: 'Not on its own. Metadata removal is one step, but you should inspect the exported file with a PDF inspector and use a flattening redaction tool for anything sensitive.' },
      { q: 'Does it work offline and on a phone?', a: 'Yes. The layout is mobile-friendly and the PDF library is bundled with the site, so after the page loads the tool keeps working without a network connection.' }
    ]
  },
  'ats-resume-score-checker': {
    tagline: 'Paste your resume and a job description to get an instant ATS match score, missing keywords and section checks — all in your browser.',
    intro: 'Sending a resume into an ATS black box is frustrating. You never know whether a real person will ever see it, or whether an automated filter rejected it before anyone looked. The ATS Resume Score Checker takes the guesswork out: paste your resume and the job description, and it compares keywords, scores the match from 0 to 100, lists the keywords you are missing, and checks whether all the important sections are present.\n\nIt works entirely in your browser. Your resume and the job description never leave your device, there is no signup, no upload and no paywall — unlike tools that charge per scan or hide results behind a subscription. Think of it as a free, private dress rehearsal before you hit apply.',
    features: [
      'Instant 0-100 ATS match score based on keyword overlap with the job description',
      'Missing keyword list so you know exactly what to add',
      'Common keywords already covered in both documents',
      'Resume section check: contact, summary, experience, education and skills',
      'Word counts, keyword counts and plain-language ATS formatting tips',
      'One-click copy or download of the score report as a .txt file',
      '100% client-side, free, private — no signup, no upload, no API key'
    ],
    steps: [
      'Paste your resume text into the Resume text box.',
      'Paste the job description into the Job description box.',
      'Click Calculate ATS Score and watch the live progress reach 100%.',
      'Read your match score, verdict, missing keywords and section checklist.',
      'Add the missing keywords naturally, then re-check until you are happy.',
      'Copy or download the report to keep it handy while you edit.'
    ],
    faqs: [
      { q: 'Is this ATS score checker really free?', a: 'Yes. It is 100% free with no signup, no subscription, no paywall and no ads.' },
      { q: 'Does my resume get uploaded anywhere?', a: 'No. Everything is calculated in your own browser. Your resume and job description never leave your device.' },
      { q: 'Which jobs does this work for?', a: 'Any role where you have a job description to compare against — tech, marketing, operations, retail, healthcare and more.' },
      { q: 'Does a high score guarantee an interview?', a: 'No. The score helps your resume pass keyword filters, but interviews still depend on your experience, portfolio and how you present yourself.' },
      { q: 'Can I use this without a job description?', a: 'You need a job description for the comparison. Without one, there is nothing to match your resume against.' },
      { q: 'What file formats does it support?', a: 'It works with plain text you paste in. Copy from PDF, Word or Google Docs and paste — the tool does not parse files directly.' },
      { q: 'Does it work on a phone?', a: 'Yes. The layout is mobile-friendly, so you can check your resume from any phone or tablet.' }
    ]
  },
  'startup-equity-dilution-calculator': {
    tagline: 'Model SAFE conversions and priced rounds, then see exactly how much dilution costs you.',
    intro: [
      'You raised a SAFE, you are planning a priced round, and you want to know what your cap table will actually look like afterwards. Put your founders, option pool and notes in once, then add each round. The tool shows price per share, post-money valuation and every holder’s ownership after the deal closes.',
      'Founders usually feel dilution in the gap between a headline valuation and their real percentage. That gap comes from the option pool top-up and from notes converting below the new round price. This calculator makes both visible, side by side, so you can negotiate with numbers instead of guesswork. Everything runs locally in your browser — your cap table never gets uploaded.'
    ],
    features: [
      ['Build your starting cap table', 'List founders and existing holders with their share counts, plus the current employee option pool. Add or remove holders as your company changes.'],
      ['SAFE and note conversion', 'For each note, enter the amount, valuation cap and discount. The tool converts at the lower of the cap price and the discounted price, then adds those shares before the priced round.'],
      ['Round-by-round modelling', 'Run several rounds in sequence. Each round takes a pre-money valuation, new investment and a target option pool percentage of the fully diluted post-round table.'],
      ['See real dilution', 'A dilution report shows each starting holder before and after the rounds. A final cap table lists every holder, share count and ownership percentage.'],
      ['Numbers you can take away', 'Copy a plain-text summary or download the cap table and round history as a CSV. Fifteen global currencies are supported, from USD and INR to AED and BRL.'],
      ['Private and free', 'No account, no upload, no ads. The projection is computed in your browser and disappears when you close the tab.']
    ],
    steps: [
      ['Set up the starting table', 'Choose your currency, enter the option pool shares, and add each founder or existing holder with their share count.'],
      ['Add your first round', 'Give the round a name, pre-money valuation and investment amount. Set the option pool target you expect the investor to ask for.'],
      ['List converting notes', 'Add any SAFEs or convertible notes that convert in this round, with their amount, cap and discount. Leave the cap at zero if there is none.'],
      ['Add more rounds if needed', 'Repeat for Series A, B and beyond. Each round builds on the cap table left by the previous one.'],
      ['Read and export', 'Check the summary, dilution report and round history, then copy the numbers or download the CSV for your records.']
    ],
    faqs: [
      ['Is this equity dilution calculator free?', 'Yes. It is free to use with no sign-up, no paywall and no ads.'],
      ['Does my cap table get uploaded?', 'No. Every calculation happens in your own browser. Nothing is sent to a server or stored anywhere.'],
      ['How are SAFE notes converted?', 'Each note converts at the lower of its valuation cap price and the discounted price based on the pre-round share count. Those shares join the cap table before the priced round.'],
      ['What is an option pool top-up?', 'It is the extra shares added so the employee pool reaches the percentage investors want after the round. The tool solves for the top-up that meets your target and shows the dilution it causes.'],
      ['Can I model more than one round?', 'Yes. Add as many rounds as you like. Each one uses the fully diluted cap table produced by the round before it.'],
      ['Which currencies are supported?', 'USD, EUR, GBP, INR, CAD, AUD, JPY, AED, SGD, CHF, CNY, SAR, BRL, NGN and ZAR.'],
      ['Are these numbers legally binding?', 'No. This is an estimate for planning. Actual conversion terms, pool definitions and legal documents can change the outcome — always check the signed agreements.']
    ]
  },
  'instagram-hashtag-generator': {
    tagline: 'Generate topic-based hashtags for Instagram, TikTok, X and LinkedIn — private, instant, no sign-up.',
    intro: [
      'You know the feeling: the photo is good, the caption is written, and then you stare at an empty hashtag line. This generator gives you a relevant set in one second. Type what your post is about, pick a platform, and get a clean list you can tap to copy — one tag at a time or all at once.',
      'Everything happens in your browser with no account, no API key and no upload. I also made the scores stable, so the list does not jump around while you type. One honest caveat: these are topic-based suggestions, not live trend data. Use them as a starting point and keep the ones that fit your account.'
    ],
    features: [
      'Topic-based hashtags with a stable relevance score — no reshuffle on every keystroke',
      'Platform-aware limits: 30 for Instagram and TikTok, 5 for X and LinkedIn',
      'Platform-specific tips so you know how many tags to actually use',
      'Tap any hashtag to copy it, or copy the whole set in one click',
      '100% client-side, works offline after the page loads, no sign-up or ads'
    ],
    steps: [
      'Type your post topic or a few keywords into the topic box.',
      'Choose the platform you are posting to.',
      'Review the hashtags — the list updates as you type without stealing focus.',
      'Tap a single tag to copy it, or use Copy all hashtags.',
      'Paste them into your caption or first comment and post.'
    ],
    faqs: [
      { q: 'Are my hashtags uploaded anywhere?', a: 'No. Generation runs entirely in your browser. Nothing is stored, uploaded or sent to a server.' },
      { q: 'Do I need an API key or an account?', a: 'No. It is free, needs no sign-up, and works offline once the page is loaded.' },
      { q: 'How many hashtags does it generate?', a: 'Instagram and TikTok get up to 30, X and LinkedIn up to 5, matching what each platform actually allows.' },
      { q: 'Are these trending hashtags?', a: 'They are topic-relevant suggestions with a stable relevance score, not live trend data. Treat them as a starting point and mix in tags you know work for your audience.' },
      { q: 'Can I use the list on more than one platform?', a: 'Yes. Switch the platform dropdown and the limits and tips update instantly.' },
      { q: 'Does it work on a phone?', a: 'Yes. The layout is mobile-friendly and the one-tap copy is built for touch screens.' }
    ]
  },
  'instagram-reels-caption-generator': {
    tagline: "Write scroll-stopping Instagram Reels captions with hooks, emojis, CTAs, and hashtags — 100% client-side, private, no API key or sign-up needed.",
    intro: "Instagram Reels move fast, and a great caption is what turns a view into a follow. Without the right hook, call-to-action, and hashtags, even a great Reel gets scrolled past. Our Instagram Reels Caption & Hashtag Generator helps you craft captions by niche, with optional custom text, CTA, emoji and hashtag controls — all generated locally in your browser. No data is uploaded or stored on any server.",
    features: [
      "Generate Reels captions by niche (fitness, food, travel, business, fashion, tech, beauty, lifestyle, motivation)",
      "Add your own custom caption text to personalize the result",
      "Optional call-to-action such as \"Tap the link in bio\"",
      "Adjustable hashtag count up to 30 and emoji count up to 5",
      "Live character counter with the 2,200 character limit",
      "One-click copy to clipboard and .txt download",
      "100% client-side, runs entirely in your browser"
    ],
    steps: [
      "Choose your content niche from the dropdown",
      "Optionally add your own caption text or offer details",
      "Toggle the call-to-action and set hashtag and emoji counts",
      "Click Regenerate Caption to see your live preview",
      "Copy the caption to clipboard or download it as a .txt file"
    ],
    faqs: [
      { q: "Is the caption generator truly private?", a: "Yes, 100%. All caption and hashtag generation runs locally in your browser. No data is uploaded, stored, or transmitted to any server." },
      { q: "Do I need an API key or sign-up?", a: "No. The tool is 100% free with no API key, no sign-up, no subscription, and no ads." },
      { q: "How many hashtags should I use on a Reel?", a: "Instagram allows up to 30 hashtags per post. We recommend 5-15 highly relevant hashtags for best reach and engagement." },
      { q: "Can I download my caption?", a: "Yes. Use the Download .txt button to save your caption as a plain text file." },
      { q: "Does this work offline?", a: "Yes. Once the page loads, everything runs in your browser so it works offline too." }
    ]
  },
  "instagram-reels-safe-zone-checker": {
    tagline: "Check Instagram Reels UI safe zones and 4:5 profile grid crops before you post.",
    intro: "Nothing ruins a great Reel faster than realizing your hook text sits right behind the Like button or gets sliced off on your profile grid. You spend an hour editing, hit publish, and watch your title disappear under the caption bar.\n\nI built this Reels Safe Zone Checker so you can test any 9:16 image or video frame in seconds—right in your browser, with zero uploads. Toggle the top header, right-side action icons, bottom caption area, and the 4:5 profile grid crop to see exactly what your viewers see.",
    features: [
      "Accurate 9:16 (1080×1920) Instagram Reels UI overlay",
      "4:5 profile grid crop box so your cover text never gets cut off",
      "Works with both images and video files locally in your browser",
      "Adjustable danger-zone opacity and rule-of-thirds composition grid",
      "One-click export for an annotated safe-zone PNG or a clean 1080×1350 cover"
    ],
    steps: [
      "Click Upload Image / Video (9:16) or load the sample template.",
      "Choose Combined Reels + Profile Grid Safe Zone mode.",
      "Toggle the Top Bar, Right Action Bar, and Bottom Caption overlays.",
      "Adjust the danger-zone opacity slider to inspect your text placement.",
      "Download the annotated Safe-Zone PNG for your editor, or export a clean 4:5 cover."
    ],
    faqs: [
      { q: "What is the safe zone for Instagram Reels in 2026?", a: "Keep your key text and faces inside the center area: avoid the top 11% (header), the right 16% (like/comment/share icons), and the bottom 22% (username, caption, and audio bar)." },
      { q: "Why does my Reels cover look cropped on my Instagram profile?", a: "Instagram Reels play in 9:16 (1080×1920), but your profile grid displays a centered 4:5 (1080×1350) crop. Any text near the top or bottom edge will be hidden on your grid." },
      { q: "Are my videos or images uploaded to a server?", a: "No. Everything runs 100% locally in your browser using HTML5 Canvas. Your unreleased drafts never leave your device." },
      { q: "Can I export a clean 4:5 cover image?", a: "Yes. Click Export Clean 4:5 Cover to download a crisp 1080×1350 PNG cropped to the exact center of your 9:16 frame." },
      { q: "Is this tool free and does it add a watermark?", a: "It is 100% free, requires no sign-up, and never adds watermarks to your exports." }
    ]
  },
  "tiktok-shorts-earnings-calculator": {
    tagline: "Estimate TikTok Creator Rewards, YouTube Shorts RPM earnings, engagement rate, and brand deal rates.",
    intro: "Short-form creators often guess what 100,000 views actually pay—only to be surprised by regional RPM differences. A million views in the US pays very differently than a million views in India or Brazil, and engagement rate matters just as much as raw views when brands negotiate.\n\nI built this calculator so you can plug in your views, likes, comments, shares, saves, and follower count to see realistic RPM earnings, engagement rate, brand sponsorship ranges, and a 0–100 viral score in 12 global currencies—all locally in your browser.",
    features: [
      "Switch between TikTok Creator Rewards and YouTube Shorts Ad Share",
      "12 global currencies including USD, EUR, GBP, INR, BRL, IDR, JPY, and AED",
      "Audience tier selector (Tier 1, Tier 2, Tier 3) for realistic RPM ranges",
      "Engagement rate by both views and followers, plus Viral Potential Score",
      "Estimated brand sponsorship rate per video with one-click summary copy"
    ],
    steps: [
      "Select your platform (TikTok or YouTube Shorts) and preferred currency.",
      "Choose your audience/niche RPM tier (Tier 1, Tier 2, or Tier 3).",
      "Enter your total views, likes, comments, shares, saves, and follower count.",
      "Review your estimated earnings range, engagement rate, brand deal rate, and viral score.",
      "Click Copy Results Summary to save or share your metrics."
    ],
    faqs: [
      { q: "How much does TikTok pay per 1,000 views?", a: "Under TikTok Creator Rewards for qualified 1+ minute videos, RPM typically ranges from $0.35 to $1.15 per 1,000 views in Tier 1 countries, and lower in Tier 2/3 regions." },
      { q: "How much does YouTube Shorts pay per 1,000 views?", a: "YouTube Shorts ad-revenue sharing typically pays around $0.04 to $0.14 per 1,000 views in Tier 1 countries, depending on niche and music licensing." },
      { q: "What is a good engagement rate on TikTok or Shorts?", a: "An engagement rate above 5% (likes + comments + shares + saves divided by views) is solid, while 10%+ signals strong viral momentum." },
      { q: "How are brand sponsorship rates estimated?", a: "Creators commonly charge $6 to $18 per 1,000 followers for dedicated short-form integrations, adjusted by audience region and engagement." },
      { q: "Is my account data stored anywhere?", a: "No. All calculations run 100% locally in your browser with zero tracking or account login." }
    ]
  },
  "readability-clarity-checker": {
    tagline: "Check Flesch-Kincaid grade level, reading ease, hard sentences, passive voice, and adverbs.",
    intro: "Good writing feels effortless to read—even when the topic is complex. Most writers don't realize a paragraph has drifted into a 35-word maze until a reader bounces.\n\nI built this Readability & Clarity Checker as a fast, free alternative to paid desktop editors. Paste your draft to see your Flesch-Kincaid Grade Level, Reading Ease score, hard-to-read sentences, adverbs, and passive voice highlighted live—100% locally in your browser.",
    features: [
      "Instant Flesch-Kincaid Grade Level and Flesch Reading Ease (0–100)",
      "Color-coded live preview for hard (14+ words) and very hard (23+ words) sentences",
      "Automatic detection of adverbs (-ly) and passive voice",
      "Real-time word count, sentence count, and estimated reading time",
      "100% private—your drafts never leave your browser"
    ],
    steps: [
      "Paste or type your article, email, or landing page copy into the editor.",
      "Check your Grade Level and Flesch Reading Ease score on the right.",
      "Look at the Live Highlighted Preview to spot red/amber long sentences.",
      "Trim unnecessary adverbs and convert passive voice to active voice.",
      "Click Copy Readability Report to save your final metrics."
    ],
    faqs: [
      { q: "What is a good Flesch-Kincaid Grade Level for web content?", a: "Aim for Grade 6 to Grade 8 for blog posts, emails, and marketing copy so the widest audience can read it comfortably." },
      { q: "What does Flesch Reading Ease mean?", a: "It scores text from 0 to 100—higher is easier. A score between 60 and 70 is ideal for general web readers." },
      { q: "Is my text uploaded to any server?", a: "No. Every calculation and highlight runs 100% locally in your browser." },
      { q: "Why should I reduce very hard sentences?", a: "Sentences over 22 words force readers to hold too many clauses in memory, which increases bounce rates on mobile screens." },
      { q: "Is this tool free with no word limits?", a: "Yes, it is 100% free with no sign-up and no daily word limits." }
    ]
  },
  "ai-prompt-optimizer-token-calculator": {
    tagline: "Structure high-converting AI prompts, count tokens, and estimate API costs across Gemini, GPT-4o, and Claude.",
    intro: "Vague prompts produce vague answers. When you give an AI model a clear role, concrete context, tone, and output constraints, the first draft is usually 10x better—saving you both time and API tokens.\n\nI built this AI Prompt Optimizer & Token Cost Calculator so you can turn rough ideas into structured prompts in seconds, check your exact token count, and compare API costs across Gemini, GPT-4o, and Claude in 12 global currencies—all locally in your browser.",
    features: [
      "Structured Role, Task, Context, Tone, Format, and Constraints builder",
      "Real-time token, word, and character counter",
      "Live API cost comparison for Gemini Flash/Pro, GPT-4o, and Claude Sonnet",
      "12 global currencies including USD, EUR, GBP, INR, JPY, and AED",
      "100% private—your prompts never leave your browser"
    ],
    steps: [
      "Enter the AI Role/Persona and your Core Task.",
      "Add Context & Audience details so the model understands your goal.",
      "Pick your preferred Tone, Output Format, and Constraints.",
      "Check the Optimized Prompt, token count, and API cost table on the right.",
      "Click Copy Optimized Prompt and paste it into your AI tool."
    ],
    faqs: [
      { q: "How are AI tokens calculated?", a: "For English text, 1 token is roughly 4 characters or 0.75 words. This tool estimates tokens live as you type." },
      { q: "Does this tool require an API key?", a: "No. Everything runs 100% locally in your browser with no API key or login needed." },
      { q: "Which AI models are included in the cost table?", a: "It compares Gemini Flash, Gemini Pro, GPT-4o mini, GPT-4o, and Claude 3.7 Sonnet." },
      { q: "Are my prompts saved or sent to any server?", a: "No. Your prompts stay strictly on your device." },
      { q: "Is this tool free?", a: "Yes, 100% free with unlimited prompts." }
    ]
  },
  "color-palette-wcag-contrast-checker": {
    tagline: "Generate harmonious color palettes, check WCAG AA/AAA contrast ratios, and export CSS variables or PNGs.",
    intro: "Picking colors that look great together is only half the job—they also need enough contrast so everyone can read your text. Many designers build a sleek palette only to fail WCAG accessibility checks right before launch.\n\nI built this Color Palette & WCAG Contrast Checker so you can generate 5-color harmonies, copy HEX codes in one click, test foreground/background contrast ratios against AA and AAA standards, and export CSS variables or a PNG swatch card—all locally in your browser.",
    features: [
      "4 color harmony modes: Analogous, Complementary, Triadic, and Monochromatic",
      "Real-time WCAG 2.1 contrast ratio checker (AA Normal, AA Large, AAA Normal, AAA Large)",
      "Click any swatch to copy its HEX code instantly",
      "Export ready-to-use CSS custom properties (:root variables) or a 1000×300 PNG",
      "100% client-side with zero sign-up or limits"
    ],
    steps: [
      "Pick a base color or click Randomize to explore new palettes.",
      "Choose a harmony mode (Analogous, Complementary, Triadic, or Monochromatic).",
      "Click any swatch to copy its HEX code, or export CSS Variables / PNG.",
      "In the WCAG Contrast Checker below, set your Text Color and Background Color.",
      "Verify that your contrast ratio passes AA (4.5:1) or AAA (7.0:1)."
    ],
    faqs: [
      { q: "What is the minimum WCAG contrast ratio for normal text?", a: "WCAG AA requires at least 4.5:1 for normal text and 3.0:1 for large text (18pt+ or 14pt+ bold)." },
      { q: "What is WCAG AAA contrast?", a: "WCAG AAA is the strictest accessibility level, requiring 7.0:1 for normal text and 4.5:1 for large text." },
      { q: "Can I export my palette as CSS variables?", a: "Yes. Click Copy CSS Variables to copy a :root block with --color-1 through --color-5." },
      { q: "Can I download the palette as an image?", a: "Yes. Click Download PNG to save a clean 1000×300 swatch card with HEX labels." },
      { q: "Is this tool free and private?", a: "Yes, 100% free and everything runs locally in your browser." }
    ]
  },
  "landed-cost-calculator": {
    tagline: "Work out the true per-unit cost of imported goods — freight, duty, tax and fees — and a price that protects your margin.",
    intro: "A $10 product is never a $10 product by the time it reaches your warehouse. Freight, insurance, customs duty, GST or VAT, and a broker fee all pile on — and if you price from the supplier invoice alone, your margin quietly disappears. This calculator puts every cost in one row so you can see what each unit actually costs you.\n\nI built it for small importers and dropshippers who do not want a sign-up wall or a spreadsheet full of formulas. Pick your currency and route, enter your real rates, and get a per-unit landed cost plus a suggested selling price for your target margin. One honest limit: duty depends on the HS code and the destination's current tariff, so the tool uses the rate you enter. Always verify it with a broker before you commit to a price.",
    features: [
      "Full breakdown: product cost, freight, insurance, customs duty, VAT/GST and broker handling",
      "Per-unit and whole-shipment numbers with a colour-coded cost-composition bar",
      "Suggested selling price for your target profit margin, and gross profit per unit",
      "20 world currencies and 20 origin/destination countries with reference tax rates",
      "Copy a plain-text summary or download the breakdown as CSV",
      "100% client-side — no sign-up, no upload, works offline after the page loads"
    ],
    steps: [
      "Choose the currency you want to enter all amounts in, plus your origin and destination countries.",
      "Enter the product cost per unit, number of units, freight for the whole shipment and insurance percentage.",
      "Fill in your customs duty rate, the destination tax rate and any broker or handling fee.",
      "Press Calculate landed cost and watch the 0-100% progress bar finish.",
      "Read the per-unit landed cost and suggested price, then copy the summary or download the CSV."
    ],
    faqs: [
      { q: "What is landed cost?", a: "It is the total cost of a product once it arrives at your door: the supplier price plus freight, insurance, customs duty, taxes and handling. Dividing by the number of units gives your true cost per unit." },
      { q: "Does it look up live customs duty rates?", a: "No. Duty depends on the product's HS code, origin and current trade rules, so a generic lookup would be wrong more often than right. You enter the rate your broker gives you, and the calculator does the maths." },
      { q: "Can I use different currencies for costs and selling price?", a: "All cost fields use one selected currency. If you sell in another currency, convert the suggested price with your own exchange rate and add your payment gateway fees." },
      { q: "How is the suggested selling price calculated?", a: "Landed cost per unit divided by (1 minus your target margin). For a $15 unit and a 30% margin, that is about $21.45. It is a guide, not a competitor or demand analysis." },
      { q: "Is my shipment data uploaded?", a: "No. Everything is calculated inside your browser tab. There is no account, no server and no stored shipment history." },
      { q: "Can I download the breakdown?", a: "Yes. Download CSV gives you every component with per-unit and shipment totals, ready to paste into a spreadsheet." },
      { q: "Does it work on a phone?", a: "Yes. The layout is mobile-friendly and the breakdown table scrolls sideways instead of squashing." }
    ]
  },
  "amazon-listing-image-checker": {
    tagline: "Check Amazon main-image rules on your own device — square size, white background, subject fill and watermarks — with zero uploads.",
    intro: "A rejected main image can hold an entire listing back. Amazon expects a square image, a clean white background, a product that fills most of the frame, and no decorative borders, watermarks or text overlays. Most checklist tools either require a sign-in or ask you to upload your product photos to someone else's server.\n\nI built this Amazon Listing Image Checker so sellers can drop images into the page and get a local, pixel-level read on the common rules. It runs entirely in your browser — the photos are read by a canvas and never uploaded. One honest limitation: these are heuristics, not an official Amazon review. Exact rules vary by marketplace and category, so treat the result as a pre-flight check and confirm the final image in Seller Central.",
    features: [
      "Checks square shape, 1000 px minimum resolution and 2000 px zoom readiness",
      "Estimates white-background purity and how much of the frame the product fills",
      "Flags possible borders and corner watermarks with a manual-review note",
      "Drop multiple JPEG/PNG images and switch between them with visual cards",
      "Pass/Warn/Fail status per check plus a copyable report and CSV export",
      "100% client-side — no sign-up, no upload, works offline after the page loads"
    ],
    steps: [
      "Drop one or more JPEG or PNG product photos onto the upload area, or click to browse your files.",
      "Watch the 0-100% progress bar while each image is analyzed locally in your browser.",
      "Click an image card to see its individual checks with Pass, Warn or Fail status.",
      "Read the notes on background, fill and corner marks — text overlays always need a visual check.",
      "Copy the report or download the CSV, then confirm the final image in Amazon Seller Central."
    ],
    faqs: [
      { q: "Are my product photos uploaded anywhere?", a: "No. The images are decoded by a canvas inside your browser tab. Nothing is sent to a server, and there is no account or stored history." },
      { q: "Does this guarantee Amazon will accept my image?", a: "No. It checks common published rules with pixel heuristics. Exact requirements differ by marketplace and category, and Amazon makes the final decision. Always verify in Seller Central." },
      { q: "What image sizes should I use?", a: "The main image should be square and at least 1000 pixels on each side. Aim for 2000 pixels or more so buyers can zoom in. The tool marks both thresholds." },
      { q: "Why does it say text overlays need a manual check?", a: "Detecting text reliably from pixels would need OCR and would still produce false positives. A quick look at the image is faster and more accurate." },
      { q: "Can it detect a watermark in the middle of an image?", a: "It looks for dark or saturated ink in the corners, where logos and watermarks usually sit. A central watermark may not be flagged, so review the image visually." },
      { q: "Can I check several images at once?", a: "Yes. Drop multiple files and a card appears for each one. Click any card to see its checks, then copy or export the whole set." },
      { q: "Does it work on a phone?", a: "Yes. The layout is mobile-friendly; on a phone you can pick images from your gallery and read the same report." }
    ]
  },
  "freelance-quote-proposal-builder": {
    tagline: "Build a clear freelance quote with line items, tax, deposit and a print-ready proposal — privately in your browser.",
    intro: "A good quote does two jobs: it shows the client exactly what they are paying for, and it protects you from vague scope. Many quote tools make that simple task harder by asking for an account before you can even see a total. This builder keeps it direct — add line items, set a discount or tax, and see the numbers update live.\n\nI made it for freelancers and small agencies who need a clean proposal they can send today. You can copy the quote as text, download a CSV, or print/save the preview as a PDF. Everything runs on your device. One limit to know: this is a quote, not a signed contract or a tax-compliant e-invoice. Use your own terms and local rules before you send it.",
    features: [
      "Line items with quantity or hours, rate and automatic line totals",
      "Live subtotal, discount, tax, grand total, deposit and balance due",
      "Fixed-price or hourly mode with 14 currencies",
      "Print-ready proposal preview you can save as a PDF from your browser",
      "Copy the full quote as text or export the numbers as CSV",
      "100% client-side — no sign-up, no upload, works offline after the page loads"
    ],
    steps: [
      "Fill in your details, the client's name, the project name and the quote dates.",
      "Add line items with a description, quantity or hours, and a rate.",
      "Set discount, tax and deposit percentages if they apply to this job.",
      "Review the live total and the print-ready proposal preview.",
      "Copy the quote, download the CSV, or use Print / save PDF to share it with the client."
    ],
    faqs: [
      { q: "Is this the same as an invoice?", a: "No. A quote or proposal is sent before the work is approved. Once the client accepts and the work is delivered, you would usually issue an invoice." },
      { q: "Can I save the quote as a PDF?", a: "Yes. Use the Print / save PDF button. Your browser’s print dialog lets you save the preview as a PDF without uploading anything." },
      { q: "Does it store client data on a server?", a: "No. The quote lives in your browser tab only. Refreshing or closing the page clears it, so copy or export anything you need to keep." },
      { q: "Can I charge tax or add a discount?", a: "Yes. Enter a discount percentage, a tax percentage, or both. The totals update automatically, including the deposit and balance due." },
      { q: "Which currencies are supported?", a: "There are 14 common currencies including USD, EUR, GBP, INR, CAD, AUD, AED and SGD. The currency symbol/format is used for display; no exchange rates are fetched." },
      { q: "Is this legally binding?", a: "The numbers and terms can be part of an agreement, but this tool does not create a signed contract. Add your own terms and get written approval before starting work." },
      { q: "Does it work on a phone?", a: "Yes. The form and line-item table are mobile-friendly, and the table scrolls sideways on small screens." }
    ]
  },
  "cash-conversion-cycle-calculator": {
    tagline: "See how many days cash is tied up in your business with a clear DSO + DIO − DPO cash conversion cycle.",
    intro: "Profit on paper does not always mean cash in the bank. If customers pay slowly and inventory sits on shelves, cash gets stuck in the business. The cash conversion cycle (CCC) measures that gap in days: how long it takes to turn money spent on stock and operations back into cash from sales.\n\nI built this calculator so owners and bookkeepers can see the number without a spreadsheet. Enter your balances or type DSO, DIO and DPO directly, and you get the cycle in days plus a plain-English read on whether cash is moving fast or getting trapped. The result is a guide, not audited advice — compare it with your own history and industry norms.",
    features: [
      "Computes CCC = DSO + DIO − DPO from balances or direct day inputs",
      "Shows DSO, DIO, DPO and total cycle days with a clear status label",
      "Estimates cash tied in the cycle when you enter revenue/COGS and balances",
      "Copy a plain-text report or download the numbers as CSV",
      "14 currencies and a custom period (default 365 days)",
      "100% client-side — no sign-up, no upload, works offline after the page loads"
    ],
    steps: [
      "Pick a currency and choose whether to enter balances or known day values.",
      "For balances, enter annual revenue, COGS, average receivables, inventory and payables.",
      "Or switch to days mode and type DSO, DIO and DPO directly.",
      "Press Calculate CCC to see the cycle, each component and the status.",
      "Copy the report or download CSV to share it with your accountant or team."
    ],
    faqs: [
      { q: "What is a good cash conversion cycle?", a: "Lower is usually better, and a negative CCC means you collect cash before paying suppliers. What counts as good depends heavily on your industry, so compare with your own past months." },
      { q: "What do DSO, DIO and DPO mean?", a: "DSO is days sales outstanding (how fast customers pay). DIO is days inventory outstanding (how long stock sits). DPO is days payable outstanding (how long you take to pay suppliers)." },
      { q: "Can I use this without revenue and COGS numbers?", a: "Yes. Switch to days mode and enter DSO, DIO and DPO directly if you already know them." },
      { q: "Is the cash-tied figure exact?", a: "It is an estimate based on COGS × CCC / 365. Real working capital depends on timing, seasonality and accounting method." },
      { q: "Does this tool store my financial data?", a: "No. The calculation runs inside your browser. Nothing is uploaded or saved on a server." },
      { q: "Can I export the result?", a: "Yes. You can copy a plain-text report or download a CSV with the component days and CCC." },
      { q: "Does it work on a phone?", a: "Yes. The form and result cards are mobile-friendly." }
    ]
  },
  "early-payment-discount-calculator": {
    tagline: "Calculate 2/10 Net 30 savings, discount deadlines, and the real annualized cost of paying late.",
    intro: "Supplier terms like 2/10 Net 30 sound small, but they hide a big money decision. A 2% discount for paying 20 days early can be worth far more than it looks, and missing it can be like borrowing cash at a very high annualized rate. This calculator turns those terms into clear numbers you can act on.\n\nEnter the invoice amount, invoice date, and the discount terms. You'll see the discounted payment, the exact deadline, the net due date, and the annualized cost of skipping the discount. Everything runs in your browser, so invoice details stay private. It's a planning tool, not accounting or legal advice.",
    features: [
      "Common presets like 2/10 Net 30, 1/10 Net 30, and 2/15 Net 45 plus custom terms",
      "Discount amount, discounted payment, discount deadline, and net due date",
      "Annualized APR-style cost of forgoing the early-payment discount",
      "Copy a plain-text report or download CSV",
      "14 currencies and invoice-date based deadline calculation",
      "100% client-side — no sign-up, no upload, works offline after load"
    ],
    steps: [
      "Choose a currency and a payment-terms preset, or enter custom terms.",
      "Enter the invoice amount and invoice date.",
      "Set the discount percent, discount days, and net due days.",
      "Press Calculate discount to see savings, deadlines, and the annualized cost.",
      "Copy the report or download CSV for your records or approval workflow."
    ],
    faqs: [
      { q: "What does 2/10 Net 30 mean?", a: "It means you get a 2% discount if you pay within 10 days; otherwise the full invoice amount is due within 30 days." },
      { q: "How is the annualized cost calculated?", a: "It uses the formula (Discount% / (100 − Discount%)) × (365 / (Net days − Discount days)). It estimates the yearly cost of skipping the discount." },
      { q: "Is a bigger APR always bad?", a: "A high APR means missing the discount is expensive. Whether to take it depends on your cash flow and financing options, but the number helps you compare." },
      { q: "Does this store my invoice data?", a: "No. The calculation runs inside your browser. Nothing is uploaded or saved to a server." },
      { q: "Can I use custom terms?", a: "Yes. Pick Custom or edit the discount percent, discount days, and net days to match your supplier terms." },
      { q: "What if net days are not greater than discount days?", a: "The tool will still show the discount and dates, but the annualized cost needs a positive gap between net days and discount days." },
      { q: "Does it work on a phone?", a: "Yes. The form and results are mobile-friendly." }
    ]
  },
  "pay-raise-calculator": {
    tagline: "Calculate your new salary after a raise — with percent, flat amount, and full pay-period breakdown.",
    intro: "A raise sounds simple until you try to compare it across pay periods. A 10% increase means one number yearly, a different number monthly, and another hourly. This calculator shows the full picture so you can understand what a raise actually changes in your pay.\n\nEnter your current pay, choose a percent increase, flat amount, or a new salary, and see the updated pay across hourly, daily, weekly, monthly, and yearly periods. You can also add a rough tax rate to estimate take-home difference. Everything runs in your browser and no salary data is uploaded. Tax estimates are rough and vary by country and deductions.",
    features: [
      "Calculate raises by percent, flat amount, or a target new salary",
      "Full breakdown across hourly, daily, weekly, bi-weekly, monthly, and yearly pay",
      "Shows increase amount and percent change instantly",
      "Optional rough after-tax difference estimate using your tax rate",
      "Copy report or download CSV for negotiations or records",
      "14 currencies, 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Select your currency and the period your current pay is based on.",
      "Enter your current pay and choose raise type (percent, flat amount, or new pay).",
      "Enter the raise value, and optionally add hours/days per week and a rough tax rate.",
      "Press Calculate raise to see the new pay and full period breakdown.",
      "Copy the report or download CSV to save or share the result."
    ],
    faqs: [
      { q: "How do I calculate a 10% raise?", a: "Multiply your current pay by 0.10 to get the increase, then add it to your current pay. This tool does it automatically and shows the result across pay periods." },
      { q: "Can I enter a flat raise amount instead of a percent?", a: "Yes. Choose Flat increase amount and enter the raise in the same period as your current pay (for example, $5,000 yearly or $2 hourly)." },
      { q: "Can I calculate what percent raise I got?", a: "Yes. Choose New pay amount, enter your new salary, and the tool shows the increase amount and percent change." },
      { q: "Does the calculator include taxes?", a: "By default it shows gross pay. If you enter an estimated tax rate, it also shows a rough after-tax difference. Real take-home depends on local tax rules and deductions." },
      { q: "Is my salary information saved?", a: "No. Everything runs in your browser. No salary data is sent to a server or stored by ToolsMaya." },
      { q: "Why does hourly/yearly conversion need hours per week?", a: "Hourly and yearly pay are connected by how many hours you work. The calculator uses your hours per week and 52 weeks per year for the conversion." },
      { q: "Does it work on a phone?", a: "Yes. The calculator and breakdown table are mobile-friendly." }
    ]
  },
  "prorated-rent-calculator": {
    tagline: "Calculate prorated rent for a move-in or move-out — by actual days, 30-day, or yearly method.",
    intro: "When you move in or out mid-month, you usually shouldn't pay a full month's rent. Prorated rent charges you only for the days you actually occupy the place. The tricky part is that landlords use different methods: actual days in the month, a 30-day banker month, or a yearly average.\n\nThis calculator handles all three. Enter monthly rent, the billing month, and your move-in or move-out date to see the daily rate, days charged, and the exact prorated amount. You can also include utilities and calculate a second partial month. Everything runs in your browser — no lease details are uploaded. Always confirm the method in your lease or with your landlord.",
    features: [
      "Three proration methods: actual days in month, 30-day month, and yearly (monthly × 12 ÷ 365)",
      "Move-in and move-out date support with inclusive day counting",
      "Optional monthly utilities/parking proration",
      "Second partial month for move-in and move-out in different months",
      "Shows daily rate, charge period, days charged, and total with copy/CSV export",
      "14 currencies, 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Enter your monthly rent and optional utilities/parking amount.",
      "Choose a proration method and the billing month.",
      "Set the move-in date, move-out date, or both (dates inside the billing month are used).",
      "Optionally add a second partial month if move-in and move-out fall in different months.",
      "Press Calculate prorated rent, then copy the report or download CSV."
    ],
    faqs: [
      { q: "How is prorated rent calculated?", a: "A common method is (monthly rent ÷ days in the month) × days you occupy. Some leases use a 30-day month or a yearly average (monthly rent × 12 ÷ 365). This tool supports all three." },
      { q: "Which proration method should I use?", a: "Use the method written in your lease. If it isn't specified, the actual-days-in-month method is the most common and usually the fairest." },
      { q: "Are the move-in and move-out days counted?", a: "Yes. This calculator counts the start and end date as occupied (inclusive). If your lease treats the move-out day differently, adjust the date by one day." },
      { q: "Can I prorate utilities too?", a: "Yes. Add a monthly utilities/parking amount and it will be prorated using the same method and day count." },
      { q: "What if my move-in and move-out are in different months?", a: "Calculate the first month, then set the Second partial month field to the other month. The tool shows both partial months and a combined total." },
      { q: "Is this legal advice?", a: "No. It's a math estimate. Local laws and lease terms control how rent is prorated, so confirm with your landlord or property manager." },
      { q: "Does it work on a phone?", a: "Yes. The form and results are mobile-friendly." }
    ]
  },
  "wallpaper-roll-calculator": {
    tagline: "Estimate how many wallpaper rolls you need — with wall measurements, openings, and pattern repeat.",
    intro: "Buying wallpaper is easy to misjudge. A quick area calculation can leave you short when pattern repeat, trimming, and awkward wall widths waste material. Running out mid-job is worse, because the next batch may not match perfectly.\n\nThis calculator estimates rolls using a strip/drop method, which is closer to how installers actually cut wallpaper. Add each wall, subtract doors and windows, set your roll size, and include pattern repeat if your wallpaper has one. You'll see rolls needed, net area, drops, and an optional cost estimate. Everything runs in your browser. It's an estimate — always confirm with your installer and buy a little extra from the same batch.",
    features: [
      "Strip/drop-based roll estimate that accounts for pattern repeat and trim allowance",
      "Multiple walls plus door/window openings with quantities",
      "Metric (m) and imperial (ft) units with common roll defaults",
      "Extra waste % and optional cost-per-roll estimate",
      "Area-based roll count shown as a reference comparison",
      "Copy report or download CSV — 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Choose meters or feet and enter your wallpaper roll size (width and length).",
      "Add each wall's width and height. Add doors/windows as openings to subtract.",
      "Set pattern repeat and trim allowance if your wallpaper is patterned (use 0 for plain).",
      "Add an extra waste % and optional cost per roll.",
      "Press Calculate rolls, then copy the report or download CSV."
    ],
    faqs: [
      { q: "How many wallpaper rolls do I need?", a: "It depends on wall area, roll size, and pattern repeat. This tool calculates drops (strips) per wall and divides by usable roll length, then adds your waste allowance for a practical estimate." },
      { q: "Why is the strip method better than area only?", a: "Wallpaper is hung in vertical strips. Pattern repeats and wall heights create offcuts that area math ignores. The strip/drop method usually gives a more realistic roll count." },
      { q: "What is pattern repeat?", a: "Pattern repeat is the vertical distance before the design matches again. For patterned wallpaper, each drop may need extra length so patterns line up. Set it to 0 for plain wallpaper." },
      { q: "Should I subtract doors and windows?", a: "You can, and this tool does. But many installers still keep some extra because openings create offcuts. That's why an extra waste % is included." },
      { q: "What roll size should I enter?", a: "Check your wallpaper label. Common sizes are 0.53 m × 10.05 m or 1.73 ft × 33 ft, but rolls vary by brand." },
      { q: "Does this include glue or installation cost?", a: "No. It estimates rolls and optional roll material cost only. Labor, adhesive, and wall prep are separate." },
      { q: "Does it work on a phone?", a: "Yes. The calculator is mobile-friendly and the tables scroll on small screens." }
    ]
  },
  "gravel-calculator": {
    tagline: "Calculate how much gravel, sand, or stone you need — volume, tons, bags, and cost.",
    intro: "Ordering gravel or crushed stone is one of those jobs where guessing gets expensive. Too little and your project stalls mid-way; too much and you're paying to haul away a pile you didn't need. The right answer depends on area, depth, and the material's density.\\n\\nThis calculator estimates volume in cubic yards/meters, weight in US tons and tonnes, and optional bag count and cost. Pick a material preset (gravel, crushed stone, sand, topsoil) or enter your own density, then add a waste/compaction percentage for a realistic order. Everything runs in your browser. It's an estimate — material density varies with moisture and rock type, so confirm with your supplier before ordering.",
    features: [
      "Length × width or total area input with depth in imperial or metric units",
      "Material presets: gravel, crushed stone, pea gravel, river rock, dry/wet sand, topsoil, decomposed granite",
      "Custom density (kg/m³) for any aggregate or soil",
      "Volume (cu yd/cu ft/m³), weight (US tons/tonnes/lb), and bag count",
      "Optional cost by cubic yard, cubic meter, ton, tonne, or bag with 14 currencies",
      "Extra waste/compaction % — copy report or download CSV, 100% client-side"
    ],
    steps: [
      "Choose imperial or metric and enter area (length × width) or a total area.",
      "Enter the depth you want to fill (for example 3 inches for a path).",
      "Pick a material preset or enter a custom density, then add a waste/compaction %.",
      "Optionally enter bag weight and a price to estimate bags and cost.",
      "Press Calculate gravel, then copy the report or download CSV for your supplier."
    ],
    faqs: [
      { q: "How much gravel do I need?", a: "Multiply area by depth to get volume, then convert to cubic yards or tons using the material density. This calculator does it for you and adds a waste/compaction allowance." },
      { q: "How many cubic yards are in a ton of gravel?", a: "It depends on density. A common rule is about 1.4 tons per cubic yard for typical gravel, but crushed stone, sand, and wet material vary. Use the material preset or enter the supplier's density." },
      { q: "How deep should gravel be for a driveway or path?", a: "Paths often use 2–3 inches (5–8 cm). Driveways commonly use 4–6 inches (10–15 cm) in layers. Check your project's requirements and local practice." },
      { q: "Why add a waste or compaction percentage?", a: "Gravel compacts after spreading, and ground is rarely perfectly level. Adding 5–15% helps avoid ordering too little." },
      { q: "Does this work for sand, topsoil, or crushed stone?", a: "Yes. Choose the matching preset or enter a custom density in kg/m³ for any bulk material." },
      { q: "Is the weight exact?", a: "No. It's an estimate based on typical density. Moisture and rock type change weight, so confirm with your supplier whether they sell by ton or cubic yard." },
      { q: "Does it work on a phone?", a: "Yes. The calculator is mobile-friendly and works in your browser with no sign-up." }
    ]
  },
  "roof-pitch-calculator": {
    tagline: "Calculate roof pitch, angle, rafter length, and roof area from rise, run, or slope.",
    intro: "Roof pitch shows how steep a roof is, and it affects everything from rafter cuts to drainage, materials, and usable attic space. It's usually written as rise over 12 (like 6:12), but plans and site measurements can come as degrees, percent slope, or plain rise and run.\\n\\nThis calculator converts between those formats and estimates common rafter length, hip/valley rafter length, roof rise, and roof surface area for a simple gable roof. Add your run, roof length, and overhangs to get a practical planning estimate. Everything runs in your browser. It's for planning only — real framing depends on local code, loads, and structure, so confirm with a qualified builder or engineer.",
    features: [
      "Convert between roof pitch (x:12), angle (degrees), slope (%), and rise/run",
      "Common rafter length and hip/valley rafter length estimates",
      "Roof rise for a given run and roof area multiplier",
      "Optional eave and rake overhangs for a more realistic roof area",
      "Imperial (ft) or metric (m) units with clear breakdown",
      "Copy report or download CSV — 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Choose your unit and the value you know (pitch, rise/run, angle, or slope %).",
      "Enter the roof measurement (for example 6 for a 6:12 pitch).",
      "Enter roof run (half span), roof length, and any eave/rake overhangs.",
      "Press Calculate roof pitch to see pitch, angle, rafter lengths, and roof area.",
      "Copy the report or download CSV for your plans or material estimate."
    ],
    faqs: [
      { q: "What does a 6:12 roof pitch mean?", a: "It means the roof rises 6 inches (or 6 units) for every 12 inches (or 12 units) of horizontal run. This calculator converts that to angle, slope percent, and rafter length." },
      { q: "How do I calculate roof pitch?", a: "Divide rise by run, then multiply by 12 to get the x:12 pitch. For example, a 5 ft rise over a 10 ft run is 6:12. You can also enter angle or slope percent and the tool will convert it." },
      { q: "What is roof run vs roof span?", a: "Span is the full horizontal width of the building. Run is usually half the span — the horizontal distance from the outside wall to the ridge." },
      { q: "Does this calculate rafter length?", a: "Yes. It estimates common rafter length from run and pitch, and also shows a hip/valley rafter estimate. Real cut length depends on framing details and overhang style." },
      { q: "Can I use this to estimate roof area?", a: "Yes. Enter run, roof length, and overhangs to get an estimated roof surface area for a simple gable roof. Add waste when ordering materials." },
      { q: "Is this suitable for building permits or construction?", a: "It's a planning estimate only. Roof design depends on local building codes, loads, materials, and structural details, so confirm with a qualified professional." },
      { q: "Does it work on a phone?", a: "Yes. The calculator is mobile-friendly and runs in your browser with no sign-up." }
    ]
  },
  "trip-fuel-cost-calculator": {
    tagline: "Calculate trip fuel cost, gas needed, and MPG conversions for one-way or round trips.",
    intro: "Fuel costs add up fast on road trips, daily commutes, and delivery routes. But the math gets annoying when distance is in miles, efficiency is in MPG or L/100km, and fuel is priced per gallon or per liter. A small mistake can throw off your budget.\\n\\nThis calculator estimates how much fuel you need and what the trip will cost. Enter distance, fuel efficiency, and fuel price, then switch between one-way and round trip. It also shows cost per mile/km, a per-person split, and conversions between MPG (US/UK), km/L, and L/100km. Everything runs in your browser — no trip data is uploaded.",
    features: [
      "Trip fuel cost from distance, fuel efficiency, and fuel price",
      "One-way or round-trip totals with per-mile and per-km cost",
      "MPG (US/UK), km/L, and L/100km conversions shown together",
      "Fuel needed in US gallons, UK gallons, and liters",
      "Optional passenger split and 14 currencies",
      "Copy report or download CSV — 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Choose your currency, distance unit, and enter the trip distance.",
      "Select one-way or round trip, then enter your vehicle's fuel efficiency.",
      "Enter the fuel price and choose the price unit (per US gallon, liter, or UK gallon).",
      "Optionally add passengers to split the total cost.",
      "Press Calculate fuel cost, then copy the report or download CSV."
    ],
    faqs: [
      { q: "How do I calculate fuel cost for a trip?", a: "Divide trip distance by fuel efficiency to get fuel needed, then multiply by fuel price. This calculator does it automatically and supports round trips and different units." },
      { q: "What's the difference between MPG and L/100km?", a: "MPG (miles per gallon) measures how far you go per unit of fuel — higher is better. L/100km measures fuel used per 100 km — lower is better. The tool converts between them." },
      { q: "Does this support round trips?", a: "Yes. Choose Round trip and the calculator doubles the distance for fuel and cost totals." },
      { q: "Can I split fuel cost between passengers?", a: "Yes. Enter the number of passengers to see the per-person cost." },
      { q: "Which gallon does it use?", a: "You can choose fuel price per US gallon or UK (imperial) gallon. Results also show fuel needed in US gallons, UK gallons, and liters." },
      { q: "Is the result exact?", a: "It's an estimate. Real fuel use depends on speed, traffic, terrain, load, tire pressure, weather, and driving style." },
      { q: "Does it work on a phone?", a: "Yes. The calculator is mobile-friendly and works in your browser with no sign-up." }
    ]
  },
  "bike-gear-calculator": {
    tagline: "Calculate bike gear ratio, gear inches, and speed at cadence — compare multiple cogs instantly.",
    intro: "Choosing bike gearing is easier when you can see what the numbers actually mean. A 50/17 feels very different from a 34/28, but chainring and cog teeth alone don't tell you speed, rollout, or how a cassette will feel on the road.\\n\\nThis calculator turns chainring, cog, tire size, and cadence into gear ratio, gear inches, development (meters per pedal revolution), and speed in km/h and mph. Add multiple cogs to compare a whole cassette at once. It also shows fixed-gear skid patches for reference. Everything runs in your browser — no data is uploaded.",
    features: [
      "Gear ratio, gear inches, development, and speed at cadence",
      "Compare multiple cogs/cassette steps in one table",
      "Road, gravel, MTB, BMX and custom tire diameter presets",
      "Speed shown in km/h and mph for any cadence (RPM)",
      "Fixed-gear skid patch reference (single-sided and ambidextrous)",
      "Copy report or download CSV — 100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Enter your chainring teeth and primary cog teeth.",
      "Pick a tire preset or enter a custom tire diameter in mm.",
      "Enter your cadence (RPM) to estimate speed.",
      "Optionally list extra cogs to compare a full cassette range.",
      "Press Calculate gear, then copy the report or download CSV."
    ],
    faqs: [
      { q: "What is bike gear ratio?", a: "Gear ratio is chainring teeth divided by cog teeth. A higher ratio is harder but faster per pedal stroke; a lower ratio is easier for climbing." },
      { q: "What are gear inches?", a: "Gear inches combine gear ratio with wheel diameter to estimate effective gearing. It helps compare setups with different tire sizes." },
      { q: "What is development?", a: "Development is the distance the bike travels for one full pedal revolution, usually shown in meters." },
      { q: "How accurate is the speed estimate?", a: "It's a math estimate based on cadence and tire rollout. Real speed changes with wind, hills, tire pressure, and drivetrain losses." },
      { q: "Can I compare a full cassette?", a: "Yes. Enter multiple cogs separated by spaces or commas and the table will show ratio, gear inches, development, and speed for each." },
      { q: "What are skid patches?", a: "Skid patches are a fixed-gear concept showing how many tire contact points you use when skid-stopping. The tool shows single-sided and ambidextrous values for reference." },
      { q: "Does it work on a phone?", a: "Yes. The calculator and comparison table are mobile-friendly and run in your browser." }
    ]
  },
  "travel-packing-list-generator": {
    tagline: "Generate a smart travel packing checklist by trip type, weather, and activities.",
    intro: "Packing for a trip is easy to overthink and easy to mess up. Forget a charger, medicine, or the right jacket and the trip gets annoying fast. Generic lists help, but they usually miss the details that matter for your actual trip.\n\nThis Travel Packing List Generator builds a checklist based on your trip type, weather, number of days, travelers, and activities. You get a category-wise list you can check off as you pack, plus you can add your own items, copy the list, print/save it as PDF, or download CSV. Everything runs in your browser — your trip details stay private.",
    features: [
      "Smart packing checklist by trip type, weather, days, and travelers",
      "Activity extras like swimming, hiking, gym, work, photography, baby, and international travel",
      "Check off items with packed progress tracking",
      "Add or remove custom items in each category",
      "Copy list, print/save as PDF, or download CSV",
      "100% client-side, no sign-up, no upload"
    ],
    steps: [
      "Enter your trip name, trip type, weather, days, and number of travelers.",
      "Select activities or extras that apply to your trip.",
      "Click Generate packing list to build a category-wise checklist.",
      "Check off items as you pack and add any custom items you need.",
      "Copy the list, download CSV, or print/save it as a PDF checklist."
    ],
    faqs: [
      { q: "How does the packing list generator work?", a: "It combines a base travel checklist with extras based on your trip type, weather, trip length, travelers, and selected activities. You can then customize and check off items." },
      { q: "Can I add my own items?", a: "Yes. Each category has an Add item field so you can include personal items and remove anything you don't need." },
      { q: "Can I print the packing list?", a: "Yes. Use Print / Save PDF to open a printable checklist view. You can print it or save it as a PDF from your browser." },
      { q: "Does it save my list?", a: "The list stays on the page while you use it. For keeping a copy, use Copy list, Download CSV, or Print / Save PDF. No data is uploaded to Tools Maya." },
      { q: "Is this good for international travel?", a: "Yes. Select the International activity to include passport, visa/entry documents, travel adapter, insurance details, and copies of important documents." },
      { q: "Is the travel packing list generator free?", a: "Yes. It's free to use with no sign-up, no ads required, and no upload." },
      { q: "Does it work on a phone?", a: "Yes. The checklist is mobile-friendly and works in your browser so you can use it while packing." }
    ]
  },

  'visa-document-checklist-generator': {
    tagline: 'Build a visa document checklist by destination, nationality, trip purpose and stay duration — tick off documents as you gather them.',
    intro: 'Visa refusals often come down to missing or outdated documents rather than the applicant\u2019s profile. Every embassy has its own list, and requirements change without much notice, so arriving at an appointment with the wrong paperwork can cost weeks. This Visa Document Checklist Generator helps you assemble the right documents before you apply.\n\nPick your destination (Schengen Area, USA, UK, Canada, Australia, UAE or Other), your nationality, trip purpose and planned stay in days. The tool builds a category-wise checklist — identity, application, photos, travel, financial, support documents, ties to home country and more — plus destination-specific extras such as Schengen travel insurance and DS-160 confirmation for the USA. You can check documents off as you gather them, add embassy-specific items, then copy the list, print/save as PDF, or download CSV. Everything runs in your browser — your trip details stay private.',
    features: [
      'Visa document checklist by destination: Schengen Area, USA, UK, Canada, Australia, UAE and Other',
      'Trip-purpose extras: tourism, business, student, work and transit',
      'Category-wise checklist with check-off progress tracking',
      'Add and remove custom embassy-specific items in each category',
      'Copy list, print/save as PDF, or download CSV',
      '100% client-side, no sign-up, no upload'
    ],
    steps: [
      'Enter your name (optional), nationality, destination, trip purpose and planned stay in days.',
      'Click Generate checklist to build a category-wise document list.',
      'Check off documents as you gather them and add any embassy-specific custom items.',
      'Review your progress with the completion bar and per-category counts.',
      'Copy the list, download CSV, or print/save it as a PDF checklist.'
    ],
    faqs: [
      { q: 'Does this tool guarantee my visa will be approved?', a: 'No. It is a planning aid that helps you gather commonly requested documents. Final approval depends on the destination\u2019s embassy or consulate and your individual profile.' },
      { q: 'Can I add my own documents?', a: 'Yes. Each category has an Add item field so you can include embassy-specific documents and remove anything you do not need.' },
      { q: 'Can I print or save the checklist?', a: 'Yes. Use Print / Save PDF to open a printable checklist view, or download CSV to keep a spreadsheet copy.' },
      { q: 'Does it store my passport or travel details?', a: 'No. Everything is processed in your browser and nothing is uploaded or saved on Tools Maya.' },
      { q: 'Which destinations are covered?', a: 'Schengen Area, USA, UK, Canada, Australia, UAE and Other country presets are included, with destination-specific document extras.' },
      { q: 'Is it free and does it work on mobile?', a: 'Yes, 100% free with no ads, sign-up or paywall. The checklist is mobile-friendly and works in your browser.' }
    ]
  },

  'skincare-routine-step-order-am-pm-organizer': {
    tagline: 'Enter your skincare products and get them ordered by correct application sequence (cleanser to SPF), split into AM and PM routines, with ingredient compatibility warnings.',
    intro: 'Using great skincare products in the wrong order can stop them from working — or even irritate your skin. I built this Skincare Routine Step Order and AM/PM Organizer so you can list your products, see the right application sequence from cleanser to SPF, and split everything into morning and evening routines with compatibility warnings.\n\nAdd each product with its category (cleanser, toner, serum, exfoliant, eye cream, moisturizer, face oil, sunscreen or mask) and mark AM or PM. The tool sorts everything by the standard application order, builds your AM and PM step lists, and flags common ingredient clashes such as retinol with vitamin C or AHA/BHA with retinol. Everything runs in your browser — your routine stays private.',
    features: [
      'Product list with category and AM/PM assignment',
      'Correct application order from cleanser to SPF',
      'Ingredient compatibility warnings (e.g., retinol + vitamin C, AHA/BHA + retinol)',
      'Morning and evening routine split with step numbers',
      'Live 0-100% progress indicator while organizing',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Add each product with its name and category.',
      'Mark each product as AM or PM by tapping it.',
      'Click Organize My Routine and watch the live progress reach 100%.',
      'Read your ordered AM and PM routines and any compatibility warnings.'
    ],
    faqs: [
      {
        q: 'Why does skincare application order matter?',
        a: 'Products are generally applied from thinnest to thickest so each layer can absorb. Sunscreen always goes last in the morning to protect your skin, and treatments such as retinol belong in the evening.'
      },
      {
        q: 'Is my routine data uploaded anywhere?',
        a: 'No. Everything runs in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Which product categories are supported?',
        a: 'Cleanser, toner/essence, serum/treatment, exfoliant (AHA/BHA), eye cream, moisturizer, face oil, sunscreen (SPF), mask and other.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and works on any phone or tablet.'
      },
      {
        q: 'What does the compatibility warning mean?',
        a: 'It flags common ingredient clashes — for example retinol with vitamin C, or AHA/BHA exfoliants with retinol — and suggests using them at different times or on alternate nights.'
      },
      {
        q: 'Is the tool free?',
        a: 'Yes, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },

  'necklace-length-style-advisor': {
    tagline: 'Enter your neck measurement and neckline type to get the ideal necklace length (choker, princess, matinee, opera, rope) with style tips and inch/cm conversion.',
    intro: 'Buying a necklace online is a guessing game — too short and it chokes, too long and it hides your neckline. I built this Necklace Length and Style Advisor so you can enter your neck measurement in inches or centimetres, pick your neckline type, and get the ideal chain length tier (choker, princess, matinee, opera or rope) with styling tips.\\n\\nThe tool converts your measurement, adds the right ease for comfort, and recommends a length tier that sits well with your chosen neckline — crew, V-neck, scoop, off-shoulder or strapless. Everything runs in your browser — nothing is uploaded or stored.',
    features: [
      'Necklace length recommendation from neck size and neckline type',
      'Length tiers: choker, princess, matinee, opera and rope',
      'Inch and centimetre conversion for your measurement',
      'Neckline-specific styling tips (crew, V-neck, scoop, off-shoulder, strapless)',
      'Live 0-100% progress indicator while the advice is generated',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Enter your neck measurement in inches or centimetres.',
      'Pick your neckline type from the dropdown.',
      'Click Find My Length and watch the live progress reach 100%.',
      'Read your recommended length tier, where it sits, and styling tips.'
    ],
    faqs: [
      {
        q: 'How do I measure my neck for a necklace?',
        a: 'Wrap a flexible tape measure around the base of your neck where the necklace will sit, keep it snug but not tight, and note the measurement in inches or centimetres.'
      },
      {
        q: 'Which necklace length should I choose?',
        a: 'It depends on your neck size and neckline. Choker sits high on the neck, princess at the collarbone, matinee at the bust, opera below the bust, and rope is very long. The tool recommends a tier for you.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and works on any phone or tablet.'
      },
      {
        q: 'Is my measurement data uploaded anywhere?',
        a: 'No. Everything runs in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Is the tool free?',
        a: 'Yes, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },
  "photography-exposure-calculator": {
    tagline: "Calculate photography Exposure Value (EV) from aperture, shutter speed and ISO — equivalent exposures, scene presets, ND filters and flash guide number math.",
    intro: "Getting the right exposure is the foundation of a good photo, but juggling aperture, shutter speed and ISO by hand is error-prone. The Photography Exposure Value (EV) Calculator does the math for you so you can set your camera with confidence.\n\nEnter your aperture, shutter speed and ISO to get the EV and EV100 value instantly. The tool then shows equivalent exposures — all aperture/shutter/ISO combinations that give the same exposure — so you can trade depth of field for motion blur without changing brightness. Scene presets (sunny, cloudy, indoor, night and more) suggest starting settings based on lighting conditions. The ND filter calculator tells you what shutter speed to use when you add a filter, and the flash guide number calculator finds the right aperture for your subject distance. Everything runs in your browser — no uploads, no sign-up, no ads.",
    features: [
      "EV calculator from aperture, shutter speed and ISO",
      "Equivalent exposure table — same EV with different f-stop, shutter and ISO combos",
      "Scene lighting presets: sunny, partly cloudy, overcast, indoor, night, snow",
      "ND filter exposure adjustment — calculate new shutter speed with filters",
      "Flash guide number calculator for subject distance and aperture",
      "Stop difference between two exposure settings",
      "100% client-side, no sign-up, no uploads, works offline"
    ],
    steps: [
      "Enter your aperture (f-stop), shutter speed and ISO in the exposure settings panel.",
      "Read the EV and EV100 values shown at the top of the panel.",
      "Check the Equivalent exposures table for alternative settings with the same EV.",
      "Pick a scene preset (Sunny, Overcast, Indoor, Night, etc.) to see suggested starting settings.",
      "Use the ND filter calculator if you are shooting with neutral-density filters.",
      "Use the Flash guide number calculator to find the right aperture for your subject distance.",
      "Copy your results or reset to start a new calculation."
    ],
    faqs: [
      { q: 'What is Exposure Value (EV)?', a: 'EV is a single number that represents a combination of aperture, shutter speed and ISO. The same EV means the same exposure, so you can trade settings (for example wider aperture with faster shutter) without changing brightness.' },
      { q: 'Does this tool work offline?', a: 'Yes. Everything runs in your browser. Once the page loads, no internet connection is needed.' },
      { q: 'Do I need to upload any photos?', a: 'No. This is a calculator only — it never touches your photos or camera.' },
      { q: 'What are equivalent exposures?', a: 'Different aperture/shutter/ISO combinations that produce the same EV. For example, f/2.8 at 1/125s ISO 100 gives the same EV as f/4 at 1/60s ISO 100.' },
      { q: 'How does the ND filter calculator work?', a: 'Enter the number of stops your ND filter blocks, and the tool calculates the longer shutter speed you need to keep the same exposure.' },
      { q: 'Is it free?', a: 'Yes, 100% free with no ads, sign-up or paywall, and it works on mobile.' }
    ]
  },

  'wedding-guest-list-rsvp-tracker': {
    tagline: 'Build your wedding guest list with names, RSVP status, plus-ones, dietary restrictions and table numbers, plus a live count of confirmed, pending and declined guests.',
    intro: 'Keeping track of wedding guests by spreadsheet quickly becomes messy — names get lost, RSVPs go unanswered, and dietary needs are forgotten. I built this Wedding Guest List and RSVP Tracker so you can add every guest with their name, contact, RSVP status, plus-one, dietary restrictions and table number, and see a live count of confirmed, pending and declined guests.\\n\\nAdd each guest, mark their RSVP as confirmed, pending or declined, and the dashboard updates instantly. Everything runs in your browser — your guest list stays private and nothing is uploaded or stored on a server.',
    features: [
      'Guest list with name, contact, RSVP status and plus-one',
      'Dietary restrictions and table number per guest',
      'Live counts: total, confirmed, pending and declined',
      'Filter and sort by RSVP status or table',
      'Live 0-100% progress indicator',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Enter each guest\'s name and choose their RSVP status.',
      'Add plus-one, dietary restrictions and table number if needed.',
      'Click Add Guest — the live counts update right away.',
      'Copy the full guest list to share or save.'
    ],
    faqs: [
      {
        q: 'Is my guest list uploaded anywhere?',
        a: 'No. Everything runs in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and works on any phone or tablet.'
      },
      {
        q: 'Does it count plus-ones in the total?',
        a: 'Yes. Each guest marked with a plus-one is included in the final headcount so you know the total number of people.'
      },
      {
        q: 'Is the tool free?',
        a: 'Yes, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },

  'nd-filter-long-exposure-calculator': {
    tagline: 'Calculate the new shutter speed when you add an ND filter (3, 6, 10 stops or custom) to your base exposure — perfect for long exposure photography.',
    intro: 'Long exposure photography needs the right shutter speed once you add an ND filter, and doing the stop math in your head is easy to get wrong. I built this ND Filter and Long Exposure Calculator so you can enter your base shutter speed, pick an ND filter strength (3, 6, 10 stops or a custom value), and instantly see the new exposure time.\\n\\nIt also shows a reference table for common ND strengths so you can plan your shot before you reach for the filter. Aperture and ISO fields are included for your notes. Everything runs in your browser — nothing is uploaded or stored.',
    features: [
      'ND filter stop calculator (3, 6, 10 stops or custom value)',
      'New shutter speed from base exposure and filter strength',
      'Exposure time table for common ND strengths',
      'Aperture and ISO fields for reference',
      'Live 0-100% progress indicator',
      '100% client-side, free and private with no sign-up or uploads'
    ],
    steps: [
      'Enter your base shutter speed (seconds or 1/x fraction).',
      'Pick the ND filter strength (3, 6, 10 stops or custom).',
      'Click Calculate Exposure and watch the live progress reach 100%.',
      'Read the new shutter speed and the exposure time table.'
    ],
    faqs: [
      {
        q: 'How does an ND filter affect shutter speed?',
        a: 'Each stop of ND filter halves the light reaching the sensor, so you double the shutter speed to keep the same exposure. For example, a 6-stop ND64 filter turns 1/125 s into about 0.5 seconds.'
      },
      {
        q: 'Which ND strength should I use?',
        a: 'ND3 (3 stops) for mild long exposures, ND6 (6 stops) for smoother water, and ND10 (10 stops) for very long daytime exposures that blur clouds and water.'
      },
      {
        q: 'Can I use this on a phone?',
        a: 'Yes. The layout is responsive and works on any phone or tablet.'
      },
      {
        q: 'Is my calculation data uploaded anywhere?',
        a: 'No. Everything runs in your browser. Nothing is stored on a server or shared with third parties.'
      },
      {
        q: 'Is the tool free?',
        a: 'Yes, it is completely free with no ads, account or hidden paywall.'
      }
    ]
  },

  'pallet-calculator': {
    tagline: 'Calculate how many cartons fit on a pallet — free, private, and offline.',
    intro: [
      'Shipping goods on a pallet? This free pallet calculator works out how many cartons fit per layer, how many layers stack, total cartons, gross weight and pallet utilization — all right in your browser. Enter pallet and carton dimensions in cm or inches, add weights, and get a layer-by-layer load plan.',
      'Everything runs locally. Your dimensions and weights stay on your device. It works offline once the page loads, and you can print the load plan or download it as an HTML file to share with your warehouse team.'
    ],
    features: [
      'Pallet and carton dimensions in cm or inches',
      'Cartons per layer and total layers calculation',
      'Best-fit orientation (carton length along pallet length or width)',
      'Total cartons, carton weight, pallet weight and gross weight',
      'Max pallet weight check with weight utilization %',
      'Volume utilization % of the pallet',
      'Live 0-100% progress while calculating',
      'Print or download pallet load plan as HTML',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Choose cm or inches as the unit.',
      'Enter the pallet length, width and height, plus max pallet weight and pallet own weight.',
      'Enter the carton length, width, height and weight.',
      'Tap Calculate pallet load to preview the layer-by-layer plan.',
      'Print from your browser (Ctrl+P / Cmd+P) or download the plan as an HTML file.'
    ],
    faqs: [
      ['Is this pallet calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['Do I need to enter exact carton orientation?', 'No. The tool tries both orientations (carton length along pallet length or width) and picks the one that fits more cartons.'],
      ['Is my data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Can I print the result?', 'Yes. Use your browser print dialog (Ctrl+P / Cmd+P) or download the load plan as an HTML file.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'],
      ['Does it account for interlocking stacking or carrier rules?', 'No. It is a simple footprint and height estimate. Confirm stacking rules with your carrier before shipping.']
    ]
  },

  'shipping-zone-calculator': {
    tagline: 'Find the USPS shipping zone (1-9) between any two US ZIP codes — free, private, offline.',
    intro: [
      'USPS prices Priority Mail by shipping zone, which is based on the distance between origin and destination ZIP codes. This free calculator takes two US ZIP codes, works out the straight-line distance, and maps it to a USPS zone from 1 (local) to 9 (furthest). You get the zone, mileage band, distance and an indicative Priority Mail delivery estimate — all in your browser.',
      'Everything runs locally — no ZIP pairs are uploaded, no account is needed, and there are no ads or paywalls. It works offline once loaded thanks to an embedded ZIP centroid database. Batch lookups let you check many origin-destination pairs at once, and you can copy a shareable link or download a text summary.'
    ],
    features: [
      'Origin and destination US ZIP code lookup to shipping zone (1-9)',
      'Straight-line distance estimate in miles or kilometres',
      'Zone reference table: zones 1-9 with mileage ranges',
      'Indicative Priority Mail delivery estimate by zone',
      'Batch lookups: multiple origin-destination pairs at once',
      'Live 0-100% progress while calculating',
      'Embedded ZIP centroid database — works offline once loaded',
      'Copy a shareable result link',
      'Download result as plain-text summary',
      'No API, no signup, 100% client-side and private'
    ],
    steps: [
      'Enter the origin US ZIP code.',
      'Enter the destination US ZIP code.',
      'Choose miles or kilometres for distance.',
      'Read the shipping zone, distance, mileage band and delivery estimate.',
      'Optionally run batch lookups for multiple pairs, then copy the link or download the summary.'
    ],
    faqs: [
      ['Is this shipping zone calculator free?', 'Yes. It is free with no ads, no sign-up and no paywall.'],
      ['What is a USPS shipping zone?', 'It is a distance-based zone from 1 to 9 that USPS uses to price Priority Mail. Zone 1 is local; zone 9 is the furthest.'],
      ['How is the zone determined?', 'From the straight-line distance between the two ZIP centroids, mapped to USPS mileage bands for zones 1-9.'],
      ['Is my ZIP data uploaded anywhere?', 'No. Everything is processed locally in your browser. Nothing is sent to a server.'],
      ['Which ZIP codes are supported?', 'Common US ZIPs are in the embedded database. ZIPs not in the database are estimated from the nearest known centroid.'],
      ['Is the delivery estimate a real USPS quote?', 'No. It is indicative only. Confirm actual rates and delivery times with USPS before shipping.'],
      ['Does it work offline?', 'Yes. Once the page is loaded, the tool works offline in your browser.'] 
    ]
  },
  'audio-silence-noise-remover': {
    tagline: 'Strip dead air, long pauses, and low-end mic rumble from podcasts and voiceovers right in your browser.',
    intro: [
      'Nothing makes listeners hit skip faster than 12 seconds of awkward breathing and room hum between sentences. Most online podcast cleaners charge  to  a month and force you to upload raw recordings to their servers.',
      'This tool runs 100% locally using your browser’s Web Audio API. Set your silence threshold, trim out dead air while keeping natural breathing room, filter out low-frequency AC or desk rumble, and export a crisp WAV file in seconds.'
    ],
    features: [
      'Adjustable silence threshold (-60 dB to -15 dB) for any mic setup',
      'Minimum silence duration & padding sliders so cuts never sound robotic',
      'Built-in high-pass filter (0–160 Hz) to cut AC hum and desk thumps',
      'Live percentage progress bar with before/after duration stats',
      'Lossless 16-bit WAV export with zero server uploads'
    ],
    steps: [
      'Click Choose Audio File and pick an MP3, WAV, M4A, or OGG recording.',
      'Set Silence Threshold (start around -38 dB) and Keep Padding (80 ms works well for speech).',
      'Optionally set Low-Cut Rumble Filter to 80 Hz to remove background hum.',
      'Click Clean Audio & Remove Silence and watch the live progress bar.',
      'Preview the cleaned track in the player, then click Download Cleaned WAV.'
    ],
    faqs: [
      { q: 'Does this upload my podcast or voiceover to a server?', a: 'No. Decoding, filtering, and WAV encoding all happen inside your browser memory.' },
      { q: 'Why did my speech get clipped at the start of words?', a: 'Increase Keep Padding to 100–150 ms or lower the Silence Threshold to -45 dB.' },
      { q: 'What audio formats are supported?', a: 'Any format your browser can decode, including MP3, WAV, M4A, AAC, and OGG.' },
      { q: 'Is there a file length or monthly minute limit?', a: 'No limits and no paywall. Longer files only depend on your device RAM.' },
      { q: 'Why does it export as WAV?', a: 'WAV is lossless and fast to encode client-side without quality loss before your final edit.' }
    ]
  },
  'freelance-retainer-scope-calculator': {
    tagline: 'See your real effective hourly rate, catch unpaid scope creep early, and calculate exact client overage fees.',
    intro: [
      'Monthly retainers feel predictable until a few extra calls and quick revisions quietly add 9 unpaid hours to your month. Paid agency trackers charge  to  per seat just to show you that your effective rate dropped.',
      'Enter your retainer fee, included hours, actual hours logged, and overage multiplier. You get an instant breakdown of scope creep, recommended overage billing, and net take-home pay in 12 global currencies.'
    ],
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, AUD, and AED',
      'Instant comparison between contracted hourly rate and true effective rate',
      'Configurable overage multiplier (1.0x to 2.0x) for out-of-scope work',
      'Net take-home estimate after your tax and overhead percentage',
      'One-click copyable client overage summary for invoices'
    ],
    steps: [
      'Select your billing currency and enter your monthly retainer fee.',
      'Enter the hours included in your contract and the actual hours you worked.',
      'Set your overage multiplier (1.25x is standard for rush or extra scope).',
      'Enter your estimated tax and overhead percentage.',
      'Click Copy Client Overage Summary to paste the breakdown into your invoice.'
    ],
    faqs: [
      { q: 'What is a good overage multiplier for retainer scope creep?', a: 'Most freelancers and agencies charge 1.25x to 1.5x their base hourly rate for unscheduled out-of-scope hours.' },
      { q: 'Does this tool save my client rates or financial data?', a: 'No. Everything runs locally in your browser with zero server storage.' },
      { q: 'How is effective hourly rate calculated?', a: 'It divides your base monthly retainer fee by the actual hours you worked before overage billing.' },
      { q: 'Can I use this for non-USD clients?', a: 'Yes, you can switch between 12 major global currencies at any time.' },
      { q: 'When should I send an overage summary to a client?', a: 'Send it as soon as you cross 80–90% of included hours so the client can approve extra budget before month-end.' }
    ]
  },
  'cookie-consent-banner-generator': {
    tagline: 'Build a lightweight, GDPR and CCPA-ready cookie consent banner with zero monthly subscription fees.',
    intro: [
      'Paid cookie consent platforms charge $10 to $29 per month per domain and inject heavy third-party scripts that slow down your Core Web Vitals.',
      'This generator creates a clean, self-contained HTML and JavaScript banner you can paste before your closing body tag. It includes equal Accept and Reject buttons, custom colors, and localStorage persistence.'
    ],
    features: [
      'Live banner preview as you customize colors, position, and wording',
      'Equal-prominence Accept All and Reject Non-Essential buttons',
      'Zero external CDN requests, tracking pixels, or recurring fees',
      'Persists visitor choice cleanly in browser localStorage',
      'One-click copyable HTML and vanilla JavaScript snippet'
    ],
    steps: [
      'Choose your banner position (Bottom Bar, Bottom Left, or Bottom Right).',
      'Pick your background and Accept button colors to match your brand.',
      'Enter your Privacy Policy URL and customize the consent message.',
      'Preview the live banner above the code box.',
      'Click Copy Embed Code and paste it before </body> on your website.'
    ],
    faqs: [
      { q: 'Is this cookie banner free for commercial websites?', a: 'Yes, you can use the generated HTML and JavaScript on unlimited personal or commercial sites with zero fees.' },
      { q: 'Does it slow down my website or hurt LCP?', a: 'No. It is under 2 KB of inline HTML/JS with zero external network requests.' },
      { q: 'Why does it include a Reject button?', a: 'GDPR and ePrivacy guidelines require rejecting non-essential cookies to be just as easy as accepting them.' },
      { q: 'Where is the user choice stored?', a: 'It is saved locally in the visitor browser under localStorage key tm_cookie_consent.' },
      { q: 'Does this tool collect any data about my site?', a: 'No. Everything is generated 100% locally in your browser.' }
    ]
  },
  'ecommerce-profit-roas-calculator': {
    tagline: 'Know your exact net profit per order and break-even ROAS before scaling your ad spend.',
    intro: [
      'A store can hit a 2.5x ROAS in Meta or Google Ads and still lose money once product cost, shipping, payment gateway fees, and refunds are counted. Paid profit dashboards charge $25 to $129 a month just to run this math.',
      'This free calculator models your real unit economics in 12 global currencies. Plug in your selling price, COGS, shipping, gateway fee, return rate, and ad CPA to see your break-even ROAS and monthly net profit instantly.'
    ],
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, AUD, and AED',
      'Factors in COGS, shipping, payment gateway fees, and return/refund rate',
      'Instant Break-Even ROAS vs Current ROAS comparison',
      'Monthly net profit projection based on order volume',
      '100% private client-side math with one-click summary copy'
    ],
    steps: [
      'Select your store currency and enter your product selling price.',
      'Add your landed COGS, shipping cost, and payment gateway fee percentage.',
      'Enter your average ad cost per order (CPA) and expected return rate.',
      'Set your monthly order volume to project total net profit.',
      'Check your Break-Even ROAS and copy the unit economics summary.'
    ],
    faqs: [
      { q: 'What is Break-Even ROAS?', a: 'Break-Even ROAS is the minimum return on ad spend needed so your profit after COGS, shipping, fees, and refunds equals zero.' },
      { q: 'Does this tool connect to my Shopify or ad account?', a: 'No. Everything runs locally in your browser so your margins and supplier costs stay private.' },
      { q: 'Why include return rate in unit economics?', a: 'Even a 5% to 8% refund rate can wipe out net margin on low-ticket items if ignored.' },
      { q: 'What is a healthy net profit margin for e-commerce?', a: 'Most profitable DTC brands aim for 15% to 25% net margin after ad spend.' },
      { q: 'Can I use this for INR or EUR stores?', a: 'Yes, switch between 12 major currencies at the top.' }
    ]
  },
  'saas-mrr-churn-ltv-calculator': {
    tagline: 'Model your SaaS MRR, ARR, churn-adjusted LTV, LTV:CAC ratio, and CAC payback period in seconds.',
    intro: [
      'Subscription analytics platforms charge $100+ a month just to show you whether your unit economics actually work. Before you raise funding or scale paid ads, you need clear numbers on LTV, churn, and payback.',
      'Enter your active customers, ARPU, monthly logo churn, gross margin, and CAC. You get an instant health check in 12 global currencies with zero data leaving your browser.'
    ],
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, AUD, and AED',
      'Instant MRR and ARR calculation',
      'Gross-margin adjusted Customer Lifetime Value (LTV)',
      'LTV:CAC ratio health indicator (3.0x+ benchmark)',
      'CAC payback period in months with one-click summary copy'
    ],
    steps: [
      'Choose your reporting currency and enter active paying customers.',
      'Enter your average monthly revenue per user (ARPU).',
      'Input your monthly logo churn percentage and gross margin.',
      'Add your blended Customer Acquisition Cost (CAC).',
      'Review your LTV:CAC ratio and click Copy SaaS Metrics Summary.'
    ],
    faqs: [
      { q: 'What is a good LTV:CAC ratio for SaaS?', a: 'Most investors and operators target 3.0x or higher, meaning a customer generates at least 3x what it cost to acquire them.' },
      { q: 'Why does gross margin matter in LTV?', a: 'Revenue-only LTV overstates profitability. Multiplying by gross margin accounts for hosting and support costs.' },
      { q: 'What is an ideal CAC payback period?', a: 'Under 12 months is strong for SMB SaaS; under 6 months is exceptional.' },
      { q: 'Does this tool store my SaaS metrics?', a: 'No. All calculations run 100% locally in your browser.' },
      { q: 'Can I use this for non-USD SaaS pricing?', a: 'Yes, 12 major currencies are supported.' }
    ]
  },
  'remote-salary-ppp-converter': {
    tagline: 'Compare remote job offers across 15 countries using real Purchasing Power Parity (PPP) instead of raw exchange rates.',
    intro: [
      'A $100,000 salary in San Francisco does not buy the same lifestyle as $100,000 converted to INR, BRL, or EUR. Raw currency converters miss the biggest factor in remote compensation: local cost of living.',
      'Pick your source country, target country, and annual salary. You immediately see the PPP-equivalent annual and monthly pay alongside the nominal exchange rate across 15 major remote-hiring markets.'
    ],
    features: [
      'Covers 15 countries including US, India, UK, Germany, UAE, Singapore, Japan, and Brazil',
      'Shows both PPP-equivalent salary and nominal FX conversion',
      'Displays monthly take-home equivalent and cost-of-living ratio',
      '100% client-side with zero salary data uploaded',
      'One-click copyable comparison for offer negotiations'
    ],
    steps: [
      'Select the Source Country where the salary is benchmarked.',
      'Select the Target Country where you live or plan to relocate.',
      'Enter the annual salary in the source currency.',
      'Compare the PPP-Equivalent Salary against Nominal FX Conversion.',
      'Click Copy PPP Comparison to use the numbers in your negotiation.'
    ],
    faqs: [
      { q: 'What is Purchasing Power Parity (PPP) in remote salaries?', a: 'PPP adjusts currency conversion for local price levels so you can compare what a salary actually buys in two different countries.' },
      { q: 'Why is PPP different from the Google exchange rate?', a: 'Exchange rates only reflect currency trading, whereas PPP reflects local housing, food, and service costs.' },
      { q: 'Does this tool save my salary or offer details?', a: 'No. Everything runs locally in your browser.' },
      { q: 'Which countries are included?', a: '15 major markets: US, India, UK, Germany, Canada, Australia, UAE, Singapore, Japan, Brazil, Indonesia, Turkey, Vietnam, France, and Switzerland.' },
      { q: 'Can HR teams use this for global compensation bands?', a: 'Yes, it gives a fast baseline for location-adjusted remote pay.' }
    ]
  },
  'ai-system-prompt-json-schema-builder': {
    tagline: 'Build structured AI system prompts and strict JSON Schema outputs with live token counts in your browser.',
    intro: [
      'Hand-writing nested JSON Schema objects for LLM structured outputs is tedious and one missing required field breaks production API calls. Paid prompt studios charge $20 to $50 a month for basic schema editing.',
      'This builder lets you define your AI role, goal, and hard constraints alongside a strict JSON Schema. You see live token estimates and can copy a ready-to-use payload in one click.'
    ],
    features: [
      'Structured Role, Goal, and Hard Constraints prompt template',
      'Dynamic field editor for string, number, boolean, and array types',
      'Strict JSON Schema with additionalProperties: false',
      'Live character and token count estimate',
      '100% client-side with zero prompt data sent to any server'
    ],
    steps: [
      'Enter the AI Role, Primary Goal, and Hard Constraints.',
      'Add or edit fields in the Output JSON Schema section.',
      'Mark essential fields as Required (Req).',
      'Check the live token estimate below the field list.',
      'Click Copy System Prompt + JSON Schema to paste into your API code.'
    ],
    faqs: [
      { q: 'Which LLM APIs support strict JSON Schema?', a: 'OpenAI, Google Gemini, and Anthropic all support structured JSON Schema outputs.' },
      { q: 'Why is additionalProperties: false included?', a: 'Strict mode requires additionalProperties: false so the model cannot invent extra keys.' },
      { q: 'How accurate is the token estimate?', a: 'It uses the standard ~4 characters per token rule of thumb for English/JSON.' },
      { q: 'Are my proprietary system prompts uploaded?', a: 'No. Everything runs locally in your browser.' },
      { q: 'Can I add or remove schema fields?', a: 'Yes, click + Add Field or × to customize the schema.' }
    ]
  },
  'youtube-ctr-title-hook-analyzer': {
    tagline: 'Test YouTube and Reels titles for mobile truncation, power words, and thumbnail fit before publishing.',
    intro: [
      'YouTube hides anything past ~45 characters on mobile feeds, which means a great hook at the end of your title never gets read. Paid creator suites charge $15 to $19 a month just to preview and score titles.',
      'Paste your video title and optionally upload a 16:9 thumbnail. You immediately see desktop and mobile feed previews, a 0–100 CTR hook score, and specific tweaks to boost clicks.'
    ],
    features: [
      'Side-by-side Desktop (60 chars) and Mobile (45 chars) feed previews',
      'Instant 16:9 thumbnail upload preview without leaving your browser',
      '0–100 CTR hook score based on length, numbers, and power words',
      'Clear mobile truncation warning',
      '100% private: unpublished video titles stay on your device'
    ],
    steps: [
      'Type or paste your YouTube, Shorts, or Reels video title.',
      'Optionally click Preview Optional Thumbnail to load your 16:9 image.',
      'Check the Mobile Feed Preview to ensure the core hook fits before 45 characters.',
      'Review your CTR Hook Score and Power Words count.',
      'Apply the suggested tips until your title scores 80+.'
    ],
    faqs: [
      { q: 'What is the ideal YouTube title length?', a: 'Keep your main hook within 45 characters for mobile and the full title under 60 characters for desktop.' },
      { q: 'Does this upload my unpublished thumbnail?', a: 'No. The thumbnail is previewed locally using a browser Object URL.' },
      { q: 'Why do numbers and brackets help CTR?', a: 'Specific numbers and parenthetical context stand out visually in crowded feeds.' },
      { q: 'Can I use this for YouTube Shorts and Instagram Reels?', a: 'Yes, mobile truncation rules apply to Shorts and Reels titles as well.' },
      { q: 'Is there any daily limit?', a: 'No limits and no signup required.' }
    ]
  },
  'rent-vs-buy-home-calculator': {
    tagline: 'Compare the real long-term net wealth of buying a home versus renting and investing the difference.',
    intro: [
      'Comparing a monthly mortgage payment to monthly rent is misleading because part of your mortgage builds equity while renting frees up your down payment to compound in the market. Many calculators are locked behind paywalls or lead-gen forms.',
      'Enter your home price, down payment, mortgage rate, stay horizon, and alternative rent. You immediately see which option leaves you wealthier after appreciation, maintenance, selling costs, and investment returns.'
    ],
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, AUD, and AED',
      'Calculates exact 30-year fixed monthly P&I mortgage payment',
      'Models home appreciation, 6% selling costs, and property upkeep',
      'Compares against investing your down payment and monthly savings',
      '100% private client-side math with zero lender spam'
    ],
    steps: [
      'Select your currency and enter the home purchase price.',
      'Set your down payment percentage and mortgage interest rate.',
      'Enter how many years you plan to stay in the home.',
      'Input the monthly rent for a comparable home.',
      'Adjust home appreciation and investment return rates to see the verdict.'
    ],
    faqs: [
      { q: 'Why does stay horizon matter so much?', a: 'Buying has high upfront and selling costs (~6%), so staying fewer than 4 to 5 years often favors renting.' },
      { q: 'Does this include property taxes and maintenance?', a: 'Yes, it factors in an estimated 1.8% annual ownership cost for taxes and upkeep.' },
      { q: 'Does this tool collect my email or phone number?', a: 'No. Zero signup, zero lead-gen, and 100% browser-based.' },
      { q: 'Can I use this outside the US?', a: 'Yes, 12 major global currencies are built in.' },
      { q: 'What investment return should I use?', a: 'Many planners use 6% to 8% for diversified index fund comparisons.' }
    ]
  },
  'deep-work-time-blocker': {
    tagline: 'Pair a 50/10 deep work timer with a clean daily time-block planner—no subscription required.',
    intro: [
      'Daily time-blocking apps charge $19 to $34 a month just to put a timer next to your task list. Most people only need a focused sprint clock and a simple list of time blocks.',
      'This tool gives you a 50-minute deep work timer, a 10-minute break toggle, a live percentage progress bar, and an editable daily schedule you can copy in one click.'
    ],
    features: [
      '50-minute focus and 10-minute break timer with live % progress',
      'Add custom time blocks with start time and duration',
      'Check off finished blocks or remove distractions',
      'One-click copyable Markdown checklist for your notes',
      '100% private: your tasks never leave your browser'
    ],
    steps: [
      'Add your key tasks and durations using the + Block button.',
      'Click Start on the Deep Work Timer to begin a 50-minute sprint.',
      'Track your progress on the live percentage bar.',
      'Switch to Break (10m) when the sprint finishes.',
      'Click Copy Daily Time-Block Schedule to save your day.'
    ],
    faqs: [
      { q: 'Why 50/10 instead of 25/5 Pomodoro?', a: '50-minute blocks give you enough runway for coding, writing, or studying without constant interruptions.' },
      { q: 'Does the timer work offline?', a: 'Yes, once loaded it runs 100% locally in your browser.' },
      { q: 'Are my tasks saved on a server?', a: 'No. Zero accounts and zero server uploads.' },
      { q: 'Can I export my schedule?', a: 'Yes, click Copy Daily Time-Block Schedule for a clean Markdown checklist.' },
      { q: 'Is this free for students and teams?', a: 'Yes, completely free with no limits.' }
    ]
  },
  'cron-expression-builder-explainer': {
    tagline: 'Translate 5-field cron expressions into plain English and preview the next 5 exact run times.',
    intro: [
      'A single misplaced asterisk in a crontab or GitHub Actions schedule can run a billing job every minute instead of once a month. Paid cron monitors charge $20+ a month just to validate and track schedules.',
      'Type any 5-field cron expression or click a preset. You get an instant plain-English explanation and the next 5 exact timestamps in your local timezone.'
    ],
    features: [
      'One-click presets for common schedules (every 5m, hourly, weekdays, monthly)',
      'Instant plain-English translation of all 5 cron fields',
      'Calculates the next 5 exact run times in your local timezone',
      'Supports steps (*/5), ranges (1-5), and comma-separated lists',
      '100% client-side with zero server requests'
    ],
    steps: [
      'Click a preset or type your 5-field cron expression.',
      'Read the green plain-English explanation to verify intent.',
      'Check the Next 5 Scheduled Runs list to confirm exact dates and times.',
      'Adjust ranges or steps if needed.',
      'Click Copy Cron Expression to paste it into crontab or CI/CD.'
    ],
    faqs: [
      { q: 'What are the 5 fields in a standard cron expression?', a: 'From left to right: minute (0-59), hour (0-23), day of month (1-31), month (1-12), and day of week (0-6, Sunday=0).' },
      { q: 'Does this work for GitHub Actions and Linux crontab?', a: 'Yes, both use the standard 5-field POSIX cron syntax.' },
      { q: 'What timezone are the next 5 runs shown in?', a: 'Your browser local timezone.' },
      { q: 'Does it support */15 step syntax?', a: 'Yes, steps, ranges, and comma lists are all supported.' },
      { q: 'Is any schedule data uploaded?', a: 'No. Everything runs locally in your browser.' }
    ]
  },
  'jwt-decoder-expiry-inspector': {
    tagline: 'Decode JWT headers, inspect claims, and check expiration timestamps 100% locally in your browser.',
    intro: [
      'Pasting production or staging JWT tokens into random online decoders risks leaking user IDs, roles, and session claims to third-party analytics or server logs.',
      'This decoder runs 100% client-side using your browser Base64URL and TextDecoder APIs. Paste any JWT to inspect its header, payload claims, and exact local expiration time.'
    ],
    features: [
      'Decodes JWT header and payload JSON in real time',
      'Automatic exp claim check in your local timezone',
      'Handles UTF-8 characters cleanly via TextDecoder',
      'One-click copyable decoded payload JSON',
      'Zero network requests—tokens never leave your device'
    ],
    steps: [
      'Paste your 3-part JWT string into the input box (or click Load Sample JWT).',
      'Check the status banner to see if the token is valid or expired.',
      'Inspect the decoded Header for algorithm (alg) and type.',
      'Review the Payload JSON for sub, role, iat, and exp claims.',
      'Click Copy Decoded Payload JSON if needed.'
    ],
    faqs: [
      { q: 'Is it safe to paste my JWT here?', a: 'Yes. Decoding happens 100% in browser memory with zero server calls.' },
      { q: 'Does this verify the cryptographic signature?', a: 'No. Signature verification requires your secret key or public JWKS, which you should never paste into a browser tool.' },
      { q: 'How is the exp claim formatted?', a: 'JWT exp is a Unix timestamp in seconds; this tool converts it to your local date and time.' },
      { q: 'Can I decode JWE encrypted tokens?', a: 'No, only standard 3-part signed JWS/JWT tokens can be Base64URL decoded.' },
      { q: 'Does it work offline?', a: 'Yes, once loaded it works completely offline.' }
    ]
  },
  'json-to-csv-table-converter': {
    tagline: 'Flatten nested JSON into a clean table preview and download Excel-ready CSV in one click.',
    intro: [
      'Exporting API responses to spreadsheets usually breaks on nested objects or mangles UTF-8 characters when opened in Excel. Many online converters cap file rows or log your JSON on their servers.',
      'Paste any JSON array or object to flatten nested keys automatically, preview the table in your browser, and download a UTF-8 BOM CSV or TSV file.'
    ],
    features: [
      'Automatically flattens nested JSON keys (e.g. metrics.mrr)',
      'Live responsive table preview of your parsed rows',
      'Supports Comma, Semicolon (EU Excel), and Tab (TSV) delimiters',
      'Includes UTF-8 BOM so Excel opens special characters cleanly',
      '100% client-side with zero data uploaded'
    ],
    steps: [
      'Paste your JSON array or object into the editor.',
      'Choose Comma, Semicolon, or Tab delimiter.',
      'Verify columns and rows in the live table preview.',
      'Click Download CSV (Excel-Ready) or Copy CSV.',
      'Open the downloaded file directly in Excel or Google Sheets.'
    ],
    faqs: [
      { q: 'How are nested JSON objects handled?', a: 'Nested objects are flattened into dot-notation columns like user.name and metrics.mrr.' },
      { q: 'Why does Excel sometimes show garbled text for CSVs?', a: 'Excel needs a UTF-8 BOM header, which this tool adds automatically on download.' },
      { q: 'Is my API JSON sent to a server?', a: 'No. Parsing and CSV generation happen 100% in your browser.' },
      { q: 'Can I export semicolon-delimited CSV for European Excel?', a: 'Yes, select Semicolon (;) from the delimiter dropdown.' },
      { q: 'Is there a row limit?', a: 'No artificial limit—only your browser memory.' }
    ]
  },
  'css-glassmorphism-generator': {
    tagline: 'Preview frosted-glass UI cards live and copy clean, Safari-compatible backdrop-filter CSS.',
    intro: [
      'Dialing in frosted-glass cards by hand takes dozens of browser refreshes to balance blur, background alpha, and border contrast. Many CSS generators inject ads or forget the -webkit-backdrop-filter prefix needed for Safari.',
      'Drag the sliders to preview your glass card over a vibrant gradient in real time, then copy production-ready CSS in one click.'
    ],
    features: [
      'Live preview over a high-contrast gradient backdrop',
      'Fine-grained sliders for blur, opacity, saturation, radius, and border',
      'Includes -webkit-backdrop-filter for Safari and iOS',
      'Clean, zero-dependency CSS output',
      '100% client-side with instant updates'
    ],
    steps: [
      'Adjust Blur (12–16px works well for cards).',
      'Set Opacity and Saturation for frosted contrast.',
      'Tweak Border Radius and Border Opacity for crisp edges.',
      'Check readability on the live preview card.',
      'Click Copy Glassmorphism CSS and paste into your stylesheet.'
    ],
    faqs: [
      { q: 'Does backdrop-filter work in Safari?', a: 'Yes, when you include -webkit-backdrop-filter, which this generator adds automatically.' },
      { q: 'What opacity works best for readable text?', a: 'Between 0.15 and 0.30 usually balances frosted depth with legible contrast.' },
      { q: 'Why add saturate() to backdrop-filter?', a: 'Boosting saturation (150%–180%) keeps underlying colors vibrant instead of muddy gray.' },
      { q: 'Is this free for commercial projects?', a: 'Yes, use the generated CSS anywhere with zero attribution.' },
      { q: 'Does it work offline?', a: 'Yes, 100% browser-based.' }
    ]
  },
  'email-subject-line-spam-checker': {
    tagline: 'Check email subject lines for spam triggers, mobile truncation, and open-rate score before you hit send.',
    intro: [
      'One spam-trigger phrase or an all-caps word can send an entire campaign straight to the Promotions or Spam folder. Most email suites lock subject-line testing behind paid marketing plans.',
      'Paste your subject line and preheader text to see an instant 0–100 deliverability score, flagged spam words, and a 35-character mobile inbox preview.'
    ],
    features: [
      'Instant 0–100 open-rate and deliverability score',
      'Flags common spam-trigger words and phrases',
      'Live 35-character mobile inbox + preheader preview',
      'Detects ALL-CAPS words and excessive exclamation marks',
      '100% private: unpublished campaign copy stays in your browser'
    ],
    steps: [
      'Type or paste your Email Subject Line.',
      'Add your Preview / Preheader Text.',
      'Check the Mobile Inbox Preview to make sure the hook fits.',
      'Remove any flagged spam triggers or ALL-CAPS words.',
      'Aim for an 85+ score before scheduling your send.'
    ],
    faqs: [
      { q: 'What is the ideal email subject line length?', a: 'Keep your core message under 35–45 characters so it does not get cut off on mobile phones.' },
      { q: 'Does this tool store my email campaigns?', a: 'No. Everything runs locally in your browser.' },
      { q: 'Why do spam-trigger words hurt deliverability?', a: 'Filters score aggressive sales words like FREE, URGENT, and RISK-FREE as higher spam risk.' },
      { q: 'Why test preheader text too?', a: 'The preheader acts as a second headline in Gmail and Apple Mail.' },
      { q: 'Is there a daily check limit?', a: 'No limits and no signup required.' }
    ]
  },
  'tdee-bmr-macro-calculator': {
    tagline: 'Calculate your exact BMR, daily TDEE calories, and protein, carbs, and fat macros in seconds.',
    intro: [
      'Generic calorie apps lock macro targets behind $10 to $20 monthly subscriptions and clutter your screen with ads. Before you start a cut or lean bulk, you only need accurate BMR, TDEE, and macro numbers.',
      'Enter your age, weight, height, activity level, and goal. This calculator uses the Mifflin-St Jeor equation to give you daily calories and exact protein, carb, and fat grams.'
    ],
    features: [
      'Uses the clinically validated Mifflin-St Jeor BMR equation',
      '5 activity-level multipliers from Sedentary to Athlete',
      'Automatic calorie adjustment for Fat Loss, Maintenance, or Lean Bulk',
      'Calculates daily Protein, Carbs, and Fat in grams',
      '100% private: body metrics stay in your browser'
    ],
    steps: [
      'Select your Sex and enter Age, Weight (kg), and Height (cm).',
      'Choose your weekly Activity Level.',
      'Pick your Goal (Fat Loss, Maintain, or Lean Bulk).',
      'Review your BMR, TDEE, and Daily Target Calories.',
      'Click Copy Daily Macro Plan to save your numbers.'
    ],
    faqs: [
      { q: 'What is the difference between BMR and TDEE?', a: 'BMR is the calories your body burns at complete rest; TDEE multiplies BMR by your daily movement and exercise.' },
      { q: 'How is protein calculated here?', a: 'It uses 2.0g of protein per kg of body weight to support muscle retention during fat loss or growth.' },
      { q: 'Does this tool save my weight or age?', a: 'No. Everything runs locally in your browser.' },
      { q: 'How often should I recalculate TDEE?', a: 'Recalculate every 4 to 6 weeks or after losing/gaining 3–4 kg.' },
      { q: 'Is this free?', a: 'Yes, 100% free with no signup.' }
    ]
  },
  'jet-lag-recovery-planner': {
    tagline: 'Generate a personalized light-exposure and sleep shift plan to recover from jet lag faster.',
    intro: [
      'Flying across 6 to 10 timezones can wreck your first three days of a trip if you get sunlight at the wrong hour. Paid jet-lag apps charge annual subscriptions just to tell you when to seek or avoid bright light.',
      'Pick your departure city, arrival city, and usual wake-up time. You immediately get an eastward or westward circadian shift schedule you can copy to your notes.'
    ],
    features: [
      '10 major global hub presets (New York, London, Dubai, Mumbai, Tokyo, Sydney)',
      'Automatically detects eastward vs westward clock shift',
      '2-day pre-flight and arrival-day light-exposure windows',
      'Estimated natural recovery duration in days',
      '100% client-side with one-click plan copy'
    ],
    steps: [
      'Select your Departure City and Arrival City.',
      'Enter your usual home wake-up time.',
      'Check whether your trip is an Eastward advance or Westward delay.',
      'Follow the light-seeking and light-avoidance windows.',
      'Click Copy Jet Lag Recovery Plan to save it for your flight.'
    ],
    faqs: [
      { q: 'Why is flying east harder than flying west?', a: 'Advancing your internal clock (eastward) is harder for most humans than delaying it (westward).' },
      { q: 'Why does light timing matter for jet lag?', a: 'Morning light advances your circadian rhythm, while late-afternoon light delays it.' },
      { q: 'Does this tool save my travel itinerary?', a: 'No. Everything runs locally in your browser.' },
      { q: 'How many days does jet lag usually take?', a: 'Roughly 1 day per 1.5 timezones crossed without light-timing strategy.' },
      { q: 'Is this free?', a: 'Yes, 100% free.' }
    ]
  },
  'stream-bitrate-calculator': {
    tagline: 'Find your ideal OBS video bitrate and minimum upload speed for Twitch, YouTube Live, and Kick.',
    intro: [
      'Streaming at 1080p60 on a 6 Mbps upload connection causes instant dropped frames and buffering, while setting bitrate too low makes fast FPS games look blurry.',
      'Pick your platform, resolution, FPS, game motion level, and internet upload speed. You get exact OBS CBR bitrate settings with a 25% stability buffer.'
    ],
    features: [
      'Respects platform caps (6,000 kbps Twitch, 8,000 kbps Kick, 51,000 kbps YouTube)',
      'Adjusts bitrate for 30/60 FPS and low/medium/high game motion',
      'Calculates minimum upload speed with 25% safety headroom',
      'Warns you before you drop frames live',
      'One-click copyable OBS settings summary'
    ],
    steps: [
      'Select your streaming platform (Twitch, YouTube, or Kick).',
      'Choose your target Resolution and Frame Rate.',
      'Pick your Game Motion complexity.',
      'Enter your real internet Upload Speed in Mbps.',
      'Click Copy OBS Bitrate Settings and paste into OBS Studio.'
    ],
    faqs: [
      { q: 'What is the max bitrate for Twitch?', a: 'Twitch officially recommends up to 6,000 kbps for 1080p60.' },
      { q: 'Why add 25% upload headroom?', a: 'Online games, Discord, and network jitter need extra bandwidth so your stream does not drop frames.' },
      { q: 'Should I use CBR or VBR for live streaming?', a: 'Always use CBR (Constant Bitrate) for Twitch and YouTube Live.' },
      { q: 'Does this tool test my internet speed?', a: 'No, enter your upload speed from a speed test to get exact OBS settings locally.' },
      { q: 'Is this free?', a: 'Yes, 100% free.' }
    ]
  },
  'book-spine-cover-calculator': {
    tagline: 'Get exact paperback spine width and full wrap cover dimensions in inches, mm, and 300 DPI pixels.',
    intro: [
      'Uploading a paperback cover that is even 0.05 inches off triggers an instant print-on-demand rejection. Looking up paper calipers and adding 0.125-inch bleed manually is error-prone.',
      'Pick your trim size, interior page count, and paper type. You immediately get the exact spine width, full wrap cover size, and 300 DPI pixel canvas for Canva, Photoshop, or Affinity.'
    ],
    features: [
      'Supports 6×9, 5.5×8.5, 8.5×11, and A5 trim sizes',
      'Accurate calipers for White, Cream, and Premium Color paper',
      'Includes 0.125-inch bleed on all outer edges',
      'Outputs inches, millimeters, and 300 DPI pixel dimensions',
      'One-click copyable cover spec summary'
    ],
    steps: [
      'Select your book Trim Size.',
      'Enter your total Interior Page Count.',
      'Choose White, Cream, or Premium Color paper.',
      'Read your Spine Width and Full Cover dimensions.',
      'Click Copy Cover Dimensions and set up your design canvas.'
    ],
    faqs: [
      { q: 'Why does Cream paper have a thicker spine than White?', a: 'Cream paper is slightly thicker (0.0025" per page) than standard White paper (0.002252" per page).' },
      { q: 'Is 0.125-inch bleed included?', a: 'Yes, 0.125" is added to top, bottom, left, and right outer edges.' },
      { q: 'What DPI should I use for print covers?', a: 'Always export print book covers at 300 DPI.' },
      { q: 'Does this work for Amazon KDP and IngramSpark?', a: 'Yes, the caliper math matches standard KDP paperback specs.' },
      { q: 'Is this tool free?', a: 'Yes, 100% free.' }
    ]
  },
  'nda-confidentiality-agreement-generator': {
    tagline: 'Draft a clean Mutual or One-Way Non-Disclosure Agreement (NDA) in seconds—with zero legal-template paywalls.',
    intro: [
      'Before sharing product specs, client lists, or source code with a contractor or partner, you need a clear NDA. Legal template sites often charge $39+ or force you into a recurring subscription just to download a basic document.',
      'Fill in both party names, the business purpose, confidentiality term, and governing law. Your Mutual or One-Way NDA updates live in your browser and exports cleanly.'
    ],
    features: [
      'Switch between Mutual (two-way) and One-Way (unilateral) NDA',
      'Customizable party names, effective date, and business purpose',
      'Configurable confidentiality duration in years',
      'Includes standard exclusions and signature blocks',
      '100% private: confidential deal details never leave your browser'
    ],
    steps: [
      'Choose Mutual NDA or One-Way NDA.',
      'Enter Disclosing Party and Receiving Party names.',
      'Set the Effective Date, Term (Years), and Governing Law.',
      'Describe the Business Purpose.',
      'Click Copy NDA Text or Download .TXT.'
    ],
    faqs: [
      { q: 'When should I use a Mutual NDA vs One-Way NDA?', a: 'Use a Mutual NDA when both sides share sensitive info; use One-Way when only one party discloses.' },
      { q: 'Is this a substitute for a lawyer?', a: 'No. It provides a standard baseline template; consult a licensed attorney for high-stakes or regulated deals.' },
      { q: 'Does this tool store party names or deal details?', a: 'No. Everything runs locally in your browser.' },
      { q: 'What is a typical NDA term?', a: 'Most commercial NDAs run 2 to 5 years.' },
      { q: 'Is it free?', a: 'Yes, 100% free.' }
    ]
  },
  'camera-dof-hyperfocal-calculator': {
    tagline: 'Calculate exact Depth of Field, Near/Far focus limits, and Hyperfocal Distance for any camera sensor.',
    intro: [
      'Shooting landscapes or portraits without knowing your exact hyperfocal distance or depth of field leads to soft backgrounds or missed eyes. Paid photography apps charge $10+ just for basic optical math.',
      'Pick your sensor size, focal length, aperture, and subject distance. You immediately see near focus, far focus, total DoF, and hyperfocal distance in meters.'
    ],
    features: [
      'Presets for Full Frame, Sony/Nikon APS-C, Canon APS-C, Micro 4/3, and 1-inch',
      'Calculates Near Focus Limit, Far Focus Limit, and Total DoF',
      'Exact Hyperfocal Distance for front-to-back sharp landscapes',
      'One-click copyable field notes',
      'Works offline in any mobile or desktop browser'
    ],
    steps: [
      'Select your Camera Sensor (CoC).',
      'Enter your lens Focal Length in mm.',
      'Set your Aperture (f-stop) and Subject Distance in meters.',
      'Read your Near/Far Focus Limits and Hyperfocal Distance.',
      'Click Copy DoF Field Notes to save for your shoot.'
    ],
    faqs: [
      { q: 'What is Hyperfocal Distance?', a: 'It is the closest focusing distance at which everything from half that distance to infinity stays acceptably sharp.' },
      { q: 'Why does sensor size change Depth of Field?', a: 'Smaller sensors use a smaller Circle of Confusion (CoC) and require shorter focal lengths for the same framing.' },
      { q: 'Does this work offline on location?', a: 'Yes, once loaded it runs 100% locally.' },
      { q: 'What aperture is best for hyperfocal landscapes?', a: 'f/8 to f/11 usually balances deep DoF with peak lens sharpness.' },
      { q: 'Is it free?', a: 'Yes, 100% free.' }
    ]
  },
  'paint-wall-coverage-calculator': {
    tagline: 'Calculate exact gallons and liters of paint needed for any room—minus doors and windows—in seconds.',
    intro: [
      'Guessing how much paint to buy usually leaves you either two gallons short mid-project or stuck with expensive leftover cans. Store calculators often require email signups or push brand-specific upsells.',
      'Enter your room dimensions, doors, windows, coats, and paint price. You immediately get net paintable area in sq ft and m², exact gallons and liters, and total cost in 12 global currencies.'
    ],
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, AUD, and AED',
      'Automatically subtracts standard door (21 sq ft) and window (15 sq ft) areas',
      'Shows both Gallons and Liters based on 350 sq ft/gal coverage',
      'Rounds up to whole cans to buy and estimates total cost',
      '100% client-side with one-click shopping list copy'
    ],
    steps: [
      'Select your currency and enter Room Length, Width, and Wall Height.',
      'Enter the number of Doors and Windows.',
      'Choose the Number of Coats (2 is standard).',
      'Enter your Paint Price per Gallon.',
      'Click Copy Paint Shopping List before heading to the store.'
    ],
    faqs: [
      { q: 'How many square feet does 1 gallon of paint cover?', a: 'Standard interior latex paint covers roughly 350 square feet per gallon per coat.' },
      { q: 'Should I buy 2 coats for a color change?', a: 'Yes, 2 coats are recommended for even coverage, especially when painting over darker colors.' },
      { q: 'Does this include ceiling area?', a: 'No, this calculates the four walls minus doors and windows.' },
      { q: 'Can I see liters instead of gallons?', a: 'Yes, both Gallons and Liters are displayed side by side.' },
      { q: 'Is this free?', a: 'Yes, 100% free.' }
    ]
  },
  'bpm-tap-delay-ms-calculator': {
    tagline: 'Tap any beat to find BPM and get exact straight, dotted, and triplet delay times in milliseconds.',
    intro: [
      'Dialing in reverb pre-delay or non-synced hardware delays by ear takes guesswork, especially when you need dotted-eighth grooves or tight 1/64th vocal pre-delay.',
      'Tap the Tap Tempo button or type any BPM. You immediately get a full table of straight, dotted, and triplet millisecond values plus LFO Hz rates.'
    ],
    features: [
      'Responsive Tap Tempo button averaging your last 8 taps',
      'Covers 1/1 Whole notes down to 1/64 Pre-delay',
      'Displays Straight, Dotted, and Triplet values in ms',
      'Includes LFO frequency in Hz for synth modulation',
      '100% client-side with one-click delay sheet copy'
    ],
    steps: [
      'Click Tap Tempo along with your track or type a known BPM.',
      'Find your target note division (e.g. 1/8 Dotted for guitar/vocals).',
      'Use 1/64 or 1/32 ms values for reverb pre-delay.',
      'Use the LFO (Hz) column to sync tremolo or filter sweeps.',
      'Click Copy Delay Sheet to save the numbers in your session notes.'
    ],
    faqs: [
      { q: 'How is quarter-note delay in ms calculated?', a: '60,000 divided by BPM gives the exact quarter-note duration in milliseconds.' },
      { q: 'What is a dotted eighth delay?', a: 'It is 1.5× the length of a straight eighth note, creating a classic rhythmic bounce.' },
      { q: 'Why use 1/64 or 1/32 for reverb pre-delay?', a: 'A tempo-synced pre-delay of 15–40 ms separates dry vocals from the reverb tail without sounding muddy.' },
      { q: 'Does it work offline in the studio?', a: 'Yes, 100% browser-based.' },
      { q: 'Is it free?', a: 'Yes, completely free.' }
    ]
  },
  'podcast-show-notes-chapter-generator': {
    tagline: 'Build clean podcast show notes and YouTube/Spotify timestamp chapters in Markdown without paid suites.',
    intro: [
      'Formatting episode summaries, guest bios, key takeaways, and MM:SS chapters before publishing every week gets repetitive fast. Paid podcast platforms charge $12 to $24 a month for simple show-notes templates.',
      'Fill in your episode details and chapter timestamps to generate clean Markdown show notes you can copy or download as a .MD file in one click.'
    ],
    features: [
      'Dynamic MM:SS timestamp chapter builder',
      'Structured Markdown output for YouTube, Spotify, and RSS',
      'One-click Copy Show Notes and Download .MD',
      '100% client-side with zero audio or script uploads',
      'Works offline in any browser'
    ],
    steps: [
      'Enter your Episode Title, Guest Name, and Summary.',
      'List your Key Takeaways (one per line).',
      'Add or edit Timestamp Chapters starting at 00:00.',
      'Preview the formatted Markdown output.',
      'Click Copy Show Notes or Download .MD.'
    ],
    faqs: [
      { q: 'Why must YouTube chapters start at 00:00?', a: 'YouTube requires the first timestamp to be 00:00 and at least 3 chapters for automatic chapter bars.' },
      { q: 'Can I paste these into Spotify for Podcasters?', a: 'Yes, MM:SS chapter lines and Markdown/plain text summaries work cleanly.' },
      { q: 'Does this tool store my episode drafts?', a: 'No. Everything runs locally in your browser.' },
      { q: 'Is it free?', a: 'Yes, 100% free.' },
      { q: 'Can I add unlimited chapters?', a: 'Yes, click + Add Chapter as many times as needed.' }
    ]
  },
  'solar-panel-payback-calculator': {
    tagline: 'Size your home solar system, estimate 400W panel count, and calculate net payback period after tax credits.',
    intro: 'Switching to rooftop solar starts with knowing how many kilowatts your home actually needs and how long the system takes to pay for itself. Our Home Solar Panel Size & Payback Calculator converts your monthly electricity bill, local utility rate, and daily peak sun hours into a practical system size in kW and an exact 400W panel count.\n\nWhether you are comparing quotes in the US with the 30% federal solar tax credit or evaluating rooftop solar in Europe, India, Australia, or Canada, this tool supports 12 global currencies and runs 100% locally in your browser without any sign-up or lead-gen spam.',
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, and AUD',
      'Calculates recommended solar array size in kW and 400W panel count',
      'Factors in regional peak sun hours and system efficiency losses',
      'Applies federal or local solar tax credits to show net out-of-pocket cost',
      'Estimates annual electricity bill savings and exact payback period in years',
      'One-click summary copy for comparing installer quotes'
    ],
    steps: [
      'Select your preferred currency from the 12 supported global options.',
      'Enter your average monthly electricity bill and local electricity rate per kWh.',
      'Adjust your location peak sun hours per day (typically 3.5 to 6.0 hours).',
      'Enter the estimated installation cost per kW and your applicable tax credit percentage.',
      'Review your recommended kW size, 400W panel count, net cost, and payback years, then copy the summary.'
    ],
    faqs: [
      { q: 'Is the Home Solar Panel Size & Payback Calculator free?', a: 'Yes, it is 100% free to use with no sign-up, no email gate, and no installer spam.' },
      { q: 'Does this tool send my electricity bill data to a server?', a: 'No. Every calculation runs locally in your browser, so your utility bill and location estimates stay completely private.' },
      { q: 'How are peak sun hours used in the calculation?', a: 'Peak sun hours represent the equivalent hours per day of full 1,000 W/m2 sunlight. Higher sun hours mean fewer panels are needed to offset the same monthly kWh usage.' },
      { q: 'What panel wattage does the calculator assume?', a: 'It uses standard modern 400W residential solar panels to give you a realistic roof panel count.' },
      { q: 'Does it include the 30% US federal solar tax credit?', a: 'Yes, the tax credit field defaults to 30% and can be adjusted to match your country or local solar incentive.' }
    ]
  },
  'freelance-rate-profit-calculator': {
    tagline: 'Calculate your exact freelance hourly rate, day rate, and gross revenue needed to hit your target take-home income.',
    intro: 'Pricing your freelance services by guessing what others charge often leaves you underpaid once taxes, software subscriptions, and unpaid time off are counted. Our Freelance Hourly Rate & Annual Profit Calculator works backward from your desired annual take-home pay to give you a sustainable hourly and daily rate.\n\nDesigned for independent contractors, consultants, designers, and developers worldwide, it supports 12 global currencies and runs 100% locally in your browser with zero sign-up or data collection.',
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, and AUD',
      'Accounts for annual business expenses, overhead, and estimated tax rate',
      'Adjusts for realistic weekly billable hours and unpaid vacation weeks',
      'Shows recommended hourly rate, 8-hour day rate, and gross revenue target',
      'One-click summary copy for proposals and financial planning'
    ],
    steps: [
      'Select your preferred currency from the 12 supported global options.',
      'Enter your target annual net take-home income and annual business expenses.',
      'Set your estimated effective tax rate percentage.',
      'Enter your realistic billable hours per week and unpaid vacation weeks per year.',
      'Review your recommended hourly rate, day rate, and gross revenue target, then copy the summary.'
    ],
    faqs: [
      { q: 'Is the Freelance Hourly Rate Calculator free?', a: 'Yes, it is 100% free with no account required and no ads.' },
      { q: 'Does it store my income or tax numbers?', a: 'No. All calculations happen locally in your browser and nothing is ever uploaded.' },
      { q: 'Why are billable hours lower than 40 hours per week?', a: 'Freelancers spend time on admin, proposals, marketing, and invoicing. Most full-time freelancers bill 25 to 30 hours per week.' },
      { q: 'How is the gross revenue target calculated?', a: 'Gross revenue equals (Target Net Income + Annual Expenses) divided by (1 - Tax Rate), ensuring you hit your take-home goal after taxes and overhead.' },
      { q: 'Can I use this for international consulting?', a: 'Yes, you can switch between 12 major global currencies anytime.' }
    ]
  },
  'creator-sponsorship-rate-calculator': {
    tagline: 'Price your YouTube, TikTok, and Instagram brand deals with confidence using views, niche CPM, and usage rights.',
    intro: 'Knowing what to charge for a brand sponsorship can be tricky—charge too little and you leave money on the table, charge too much without data and you lose the deal. Our YouTube & TikTok Sponsorship Rate Card Calculator estimates your base rate, total package with usage rights, and negotiation range.\n\nBuilt for creators, influencers, and talent managers worldwide, it supports 12 global currencies and runs 100% locally in your browser with no sign-up or data tracking.',
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, and AUD',
      'Covers YouTube Dedicated, 60s Integration, TikTok/Reels, and Instagram',
      'Adjusts CPM by content niche (Finance, Tech, Education, Lifestyle, Gaming)',
      'Calculates usage rights and exclusivity add-on percentages',
      'One-click rate card summary copy for brand pitch emails'
    ],
    steps: [
      'Select your preferred currency from the 12 supported global options.',
      'Choose your platform and sponsorship format (e.g., YouTube 60s Integration).',
      'Select your content niche to apply the industry CPM multiplier.',
      'Enter your average views per video, engagement rate %, and usage rights %.',
      'Review your recommended base rate, total package, and negotiation range.'
    ],
    faqs: [
      { q: 'Is the Sponsorship Rate Card Calculator free?', a: 'Yes, it is 100% free with no account required and no ads.' },
      { q: 'Does it store my channel views or pricing?', a: 'No. All calculations happen locally in your browser.' },
      { q: 'Why do Finance and Tech niches have higher CPMs?', a: 'Brands in finance, B2B, and SaaS have higher customer lifetime values, so they pay higher sponsorship CPMs than general entertainment.' },
      { q: 'How much should I charge for usage rights?', a: 'Most creators add 20% to 50% per month if a brand wants to run your sponsored video as a paid ad.' },
      { q: 'Can I copy the rate card for brand emails?', a: 'Yes, click Copy Rate Card to copy a clean breakdown to your clipboard.' }
    ]
  },
  'ai-token-cost-calculator': {
    tagline: 'Estimate per-request, daily, monthly, and annual LLM API costs for Gemini, GPT-4o, Claude, and custom models.',
    intro: 'Building AI-powered apps means keeping a close eye on token usage so your API bill does not surprise you at the end of the month. Our AI Token & API Cost Estimator turns your average input/output tokens, daily request volume, and prompt caching discount into an instant cost forecast.\n\nDesigned for developers, AI engineers, and SaaS founders worldwide, it includes presets for Gemini 2.5 Flash, Gemini 2.5 Pro, GPT-4o, Claude 3.7 Sonnet, and custom models across 12 global currencies—100% client-side.',
    features: [
      'Built-in presets for Gemini 2.5 Flash/Pro, GPT-4o, GPT-4o mini, and Claude 3.7 Sonnet',
      'Supports custom input/output pricing per 1 million tokens',
      'Includes cached input token discount percentage',
      'Displays cost per request, daily, 30-day monthly, and annual API spend',
      'Supports 12 global currencies with one-click summary copy'
    ],
    steps: [
      'Select your preferred currency and choose an LLM model preset (or Custom).',
      'Adjust input and output token prices per 1M tokens if needed.',
      'Enter your average input tokens and output tokens per API request.',
      'Set your expected requests per day and any cached input discount percentage.',
      'Review your per-request, daily, monthly, and annual API cost, then copy the estimate.'
    ],
    faqs: [
      { q: 'Is the AI Token & API Cost Estimator free?', a: 'Yes, it is 100% free with no sign-up and no ads.' },
      { q: 'Does it connect to any external AI API?', a: 'No. Everything runs locally in your browser with zero API keys or server calls.' },
      { q: 'How does prompt caching affect the cost?', a: 'Prompt caching reduces the cost of repeated input tokens. Entering your cache hit discount % lowers your effective input token price.' },
      { q: 'Can I use custom pricing for open-source or self-hosted models?', a: 'Yes, select Custom Model Pricing and enter any input/output cost per 1M tokens.' },
      { q: 'Are the currency conversions exact?', a: 'It uses standard reference exchange rates for quick budgeting across 12 global currencies.' }
    ]
  },
  'saas-ltv-cac-churn-calculator': {
    tagline: 'Calculate SaaS Customer LTV, LTV:CAC ratio, CAC payback period, and annualized churn in seconds.',
    intro: 'Healthy SaaS unit economics depend on how much value a customer generates compared to what it costs to acquire them. Our SaaS Churn, LTV & CAC Payback Calculator turns your ARPU, gross margin, monthly churn rate, and CAC into investor-ready metrics.\n\nBuilt for SaaS founders, growth marketers, and finance teams worldwide, it supports 12 global currencies and runs 100% locally in your browser with no sign-up or data tracking.',
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, and AUD',
      'Calculates Customer Lifetime Value (LTV) adjusted for gross margin',
      'Computes LTV:CAC ratio and CAC payback period in months',
      'Converts monthly churn rate into annualized churn and average lifetime',
      'One-click summary copy for investor decks and board updates'
    ],
    steps: [
      'Select your preferred currency from the 12 supported global options.',
      'Enter your Monthly ARPU (Average Revenue Per User) and Gross Margin %.',
      'Set your Monthly Churn Rate %.',
      'Enter your Customer Acquisition Cost (CAC).',
      'Review your Customer LTV, LTV:CAC ratio, CAC payback months, and annualized churn.'
    ],
    faqs: [
      { q: 'Is the SaaS LTV & CAC Calculator free?', a: 'Yes, it is 100% free with no account required and no ads.' },
      { q: 'Does it store my startup metrics?', a: 'No. All calculations happen locally in your browser and nothing is uploaded.' },
      { q: 'What is a good LTV:CAC ratio for SaaS?', a: 'A healthy SaaS benchmark is 3:1 or higher, meaning a customer generates at least 3x their acquisition cost.' },
      { q: 'Why does gross margin matter in LTV?', a: 'True LTV measures gross profit over a customer lifetime, not just top-line revenue.' },
      { q: 'What is a good CAC payback period?', a: 'Most B2B SaaS companies aim for a CAC payback period under 12 months.' }
    ]
  },
  'shipping-dim-weight-cbm-calculator': {
    tagline: 'Calculate shipping CBM, dimensional weight, and carrier billable weight for Air Express and Sea Freight.',
    intro: 'Carriers like DHL, FedEx, UPS, and ocean freight forwarders charge by whichever is higher: actual weight or dimensional (volumetric) weight. Our Shipping Box Dimensional Weight & CBM Calculator gives you exact cubic meters (CBM), volumetric weight, and billable weight across multiple boxes in seconds.\n\nBuilt for e-commerce sellers, Amazon FBA shippers, and logistics teams worldwide, it supports both Metric (cm/kg) and Imperial (in/lb) units and runs 100% locally in your browser.',
    features: [
      'Supports Metric (cm / kg) and Imperial (in / lb) unit systems',
      'Built-in carrier divisors for Express Air (5000 / 139) and Standard/Sea (6000 / 166)',
      'Calculates total CBM (m3), dimensional weight, and actual weight',
      'Highlights the final billable weight for multi-box shipments',
      'One-click shipping summary copy for freight quotes'
    ],
    steps: [
      'Choose Metric (cm/kg) or Imperial (in/lb) units.',
      'Select your carrier divisor (Express Air or Standard/Sea).',
      'Enter box Length, Width, Height, and actual weight per box.',
      'Enter the total number of boxes in your shipment.',
      'Review your total CBM, dimensional weight, and final billable weight.'
    ],
    faqs: [
      { q: 'Is the Shipping CBM & Dimensional Weight Calculator free?', a: 'Yes, it is 100% free with no sign-up and no ads.' },
      { q: 'Does it upload my shipment dimensions?', a: 'No. Everything is calculated locally in your browser.' },
      { q: 'What is CBM in shipping?', a: 'CBM stands for Cubic Meters, which measures the total volume of your cargo for sea and air freight quotes.' },
      { q: 'How do carriers calculate billable weight?', a: 'Carriers compare actual weight against dimensional weight (L x W x H / divisor) and bill you for whichever is greater.' },
      { q: 'Which divisor should I use for DHL, FedEx, or UPS?', a: 'Express air shipments typically use 5000 for cm/kg or 139 for in/lb.' }
    ]
  },
  '3d-print-filament-cost-calculator': {
    tagline: 'Calculate 3D print filament cost, electricity cost, total production cost, and selling price with markup.',
    intro: 'Pricing 3D printed parts accurately requires counting both filament weight and electricity consumed during long prints. Our 3D Print Filament Cost & Print Time Calculator converts your spool price, part grams, print hours, and printer wattage into an instant production cost and selling quote.\n\nBuilt for makers, Etsy sellers, and 3D printing services worldwide, it supports 12 global currencies and runs 100% locally in your browser.',
    features: [
      'Supports 12 global currencies including USD, EUR, GBP, INR, CAD, and AUD',
      'Calculates filament cost from spool price, spool weight, and part grams',
      'Includes printer power (Watts), print duration, and local kWh electricity rate',
      'Adds configurable profit markup % for client quotes',
      'One-click quote summary copy'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your filament spool price and spool weight (usually 1000g).',
      'Enter the part filament used in grams from your slicer.',
      'Enter print time in hours, printer wattage, and electricity rate per kWh.',
      'Set your profit markup % and copy the suggested selling price.'
    ],
    faqs: [
      { q: 'Is the 3D Print Filament Cost Calculator free?', a: 'Yes, it is 100% free with no sign-up and no ads.' },
      { q: 'Does it upload my 3D model or slicer data?', a: 'No. All calculations run locally in your browser.' },
      { q: 'How much electricity does a 3D printer use?', a: 'Most desktop FDM printers average 100W to 200W during printing, depending on bed temperature.' },
      { q: 'What markup % should I use for selling 3D prints?', a: 'Makers typically add 30% to 100% markup to cover failed prints, nozzle wear, and post-processing.' },
      { q: 'Can I use this for resin 3D printing?', a: 'Yes, enter your resin bottle price and ml/grams used.' }
    ]
  },
  'coffee-brew-ratio-calculator': {
    tagline: 'Dial in your coffee-to-water ratio, bloom water, and extraction yield % for pour-over, French press, and espresso.',
    intro: 'Great specialty coffee comes down to repeatable ratios. Our Coffee Brew Ratio, TDS & Extraction Yield Calculator converts your coffee dose in grams and brew method into exact water weight, bloom water, and extraction yield percentage.\n\nBuilt for home baristas and coffee enthusiasts, it runs 100% locally in your browser with zero sign-up or ads.',
    features: [
      'Built-in presets for V60 Pour-Over, French Press, AeroPress, Espresso, and Cold Brew',
      'Calculates total water needed and 2x bloom water weight',
      'Estimates final beverage weight and extraction yield % from TDS',
      'One-click brew recipe copy'
    ],
    steps: [
      'Select your brew method preset (or customize the ratio).',
      'Enter your coffee dose in grams.',
      'Adjust the water-to-coffee ratio (e.g., 1:16 for pour-over).',
      'Enter your target TDS % to check extraction yield.',
      'Review your water weight, bloom water, and copy the recipe.'
    ],
    faqs: [
      { q: 'Is the Coffee Brew Ratio Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'What is the golden ratio for pour-over coffee?', a: 'Most baristas start with 1:15 to 1:16 (15g to 16g of water per 1g of coffee).' },
      { q: 'What is a good extraction yield for coffee?', a: 'Specialty coffee typically tastes most balanced between 18% and 22% extraction yield.' },
      { q: 'How much water should I use for the bloom?', a: 'A standard bloom uses 2x the coffee dose in grams of water for 30-45 seconds.' }
    ]
  },
  'audio-bitrate-filesize-calculator': {
    tagline: 'Calculate exact MP3, AAC, and WAV audio file sizes in MB and GB from duration and bitrate.',
    intro: 'Whether you are exporting a podcast episode, mastering an album, or uploading audio to a hosting platform with file size limits, knowing the exact output size saves time. Our Audio Bitrate & Podcast File Size Calculator converts duration and bitrate (kbps) into precise MB and GB estimates.\n\nBuilt for podcasters, musicians, and audio engineers, it runs 100% locally in your browser with zero sign-up or ads.',
    features: [
      'Built-in presets for MP3 (128, 192, 320 kbps), AAC (256 kbps), and WAV (16/24-bit)',
      'Calculates file size in MB, GB, and data rate in MB per minute',
      'Supports custom bitrates and exact minute/second durations',
      'One-click summary copy'
    ],
    steps: [
      'Select an audio format preset (or enter a custom bitrate in kbps).',
      'Enter the audio duration in minutes and seconds.',
      'Review the estimated file size in MB, GB, and MB/minute.',
      'Click Copy Audio Estimate to save the details.'
    ],
    faqs: [
      { q: 'Is the Audio Bitrate & File Size Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'What bitrate is best for podcasts?', a: 'Most spoken-word podcasts use 128 kbps stereo or 64-96 kbps mono MP3 for a great balance of clarity and small file size.' },
      { q: 'Why are WAV files so much larger than MP3?', a: 'WAV is uncompressed PCM audio (1,411 kbps for CD quality), whereas MP3 compresses audio to 128-320 kbps.' },
      { q: 'Does it upload any audio files?', a: 'No. Everything is calculated locally in your browser.' }
    ]
  },
  'video-bitrate-storage-calculator': {
    tagline: 'Calculate video file size in GB/MB and maximum SD card recording time from bitrate and duration.',
    intro: 'Running out of SD card space mid-shoot or underestimating cloud storage for 4K footage can ruin a production day. Our Video Bitrate & SD Card Storage Calculator converts your video bitrate (Mbps), audio bitrate (kbps), and recording duration into exact GB/MB sizes and maximum card capacity.\n\nBuilt for filmmakers, YouTubers, and live streamers, it includes presets for H.264, 4K60, and Apple ProRes and runs 100% locally in your browser.',
    features: [
      'Presets for 1080p60, 4K30, 4K60, ProRes 422, and Twitch/YouTube Live',
      'Calculates file size in GB, MB, and GB per hour',
      'Estimates maximum recording hours on your SD card or SSD',
      'One-click summary copy'
    ],
    steps: [
      'Select a video codec or quality preset (or enter custom Mbps).',
      'Enter your recording duration in minutes.',
      'Adjust audio bitrate (kbps) and your SD card/drive capacity in GB.',
      'Review total file size, GB/hour, and max recording time.'
    ],
    faqs: [
      { q: 'Is the Video Bitrate & Storage Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'How much storage does 4K video use per hour?', a: 'Standard 4K30 at 45 Mbps uses about 20.3 GB per hour, while 4K ProRes 422 HQ uses over 330 GB per hour.' },
      { q: 'Does it upload any video files?', a: 'No. Everything is calculated locally in your browser.' }
    ]
  },
  'print-dpi-size-calculator': {
    tagline: 'Convert image pixel dimensions and DPI into exact print size in inches, centimeters, megapixels, and aspect ratio.',
    intro: 'Printing a digital photo or AI artwork without checking DPI can result in blurry posters or cropped edges. Our Print DPI, Megapixels & Poster Size Calculator converts your pixel width, pixel height, and target DPI into maximum print dimensions in both inches and centimeters.\n\nBuilt for photographers, graphic designers, and print-on-demand sellers, it runs 100% locally in your browser with zero sign-up or image uploads.',
    features: [
      'Converts pixel dimensions and DPI into inches and centimeters',
      'Calculates total megapixels and simplified aspect ratio',
      'Works for 300 DPI photo prints, 150 DPI posters, and large banners',
      'One-click summary copy'
    ],
    steps: [
      'Enter your image width and height in pixels.',
      'Set your target print DPI (300 DPI for sharp photo prints, 150 DPI for wall posters).',
      'Review maximum print size in inches and cm, plus megapixels and aspect ratio.'
    ],
    faqs: [
      { q: 'Is the Print DPI & Size Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'What DPI is best for printing photos?', a: '300 DPI is the industry standard for sharp handheld photo prints and books, while 150 DPI works well for large wall posters.' },
      { q: 'Does it upload my images?', a: 'No. You only enter pixel dimensions and everything runs locally in your browser.' }
    ]
  },
  'reading-speaking-time-calculator': {
    tagline: 'Calculate silent reading time and spoken script duration for speeches, podcasts, and YouTube videos.',
    intro: 'Whether you are timing a 5-minute keynote speech, pacing a YouTube voiceover, or adding a reading-time badge to an article, knowing your exact word-to-time ratio keeps your audience engaged. Our Reading Time & Speaking Time Calculator gives instant word counts, silent reading time, and spoken duration.\n\nBuilt for writers, speakers, and video creators, it runs 100% locally in your browser so your unpublished scripts stay completely private.',
    features: [
      'Instant word count, character count, reading time, and speaking time',
      'Customizable reading speed (225 WPM default) and speaking speed (135 WPM default)',
      'One-click summary copy'
    ],
    steps: [
      'Paste your script, article, or speech into the text box.',
      'Adjust your reading speed or speaking speed (WPM) if needed.',
      'Review total words, silent reading time, and spoken duration.'
    ],
    faqs: [
      { q: 'Is the Reading & Speaking Time Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'Does it upload my script or text?', a: 'No. Everything is processed locally in your browser.' },
      { q: 'What is the average speaking speed in WPM?', a: 'Most conversational speakers and YouTubers speak at 130 to 150 words per minute.' }
    ]
  },
  'navy-body-fat-calculator': {
    tagline: 'Estimate body fat percentage, fat mass, and lean body mass using the US Navy circumference method.',
    intro: 'A standard bathroom scale only shows total weight, not how much is muscle versus fat. Our Body Fat Percentage (US Navy Method) & Lean Mass Calculator uses simple tape-measure circumferences—neck, waist, and hip—to estimate your body fat %, lean mass, and fitness category.\n\nEverything runs 100% locally in your browser so your personal health measurements stay completely private.',
    features: [
      'Official US Navy circumference formula for both men and women',
      'Calculates Body Fat %, Fat Mass (kg), Lean Body Mass (kg), and ACE Fitness Category',
      'One-click summary copy'
    ],
    steps: [
      'Select Male or Female.',
      'Enter your height (cm) and weight (kg).',
      'Measure and enter your neck, waist (at navel), and hip (for women) circumferences in cm.',
      'Review your Body Fat %, Fat Mass, Lean Mass, and Fitness Category.'
    ],
    faqs: [
      { q: 'Is the US Navy Body Fat Calculator free?', a: 'Yes, 100% free with no sign-up and no ads.' },
      { q: 'How accurate is the US Navy body fat method?', a: 'It is typically within 3-4% of DEXA scans when tape measurements are taken consistently.' },
      { q: 'Does it store my body measurements?', a: 'No. All calculations happen locally in your browser.' }
    ]
  },
};
/* Core pages that get the same head/OG treatment but are not tools. */
export const CORE_PAGES = [
  { file: 'index.html', url: 'https://toolsmaya.com/', image: 'home.webp', title: 'Free PDF, Image & Finance Tools — No Uploads | Tools Maya', desc: 'Convert PDFs and images, calculate US taxes and loans, format code and more — free browser tools that never upload your files. No sign-up, no limits.' },
  { file: 'blog/index.html', url: 'https://toolsmaya.com/blog/', image: 'blog.webp', title: 'Tools Maya Blog — Guides for Every Free Browser Tool', desc: 'In-depth guides and tutorials for every Tools Maya browser utility, from PDF redaction and image conversion to mortgage maths and passport photos.' },
  { file: 'about.html', url: 'https://toolsmaya.com/about', image: 'home.webp', title: 'About Tools Maya — 100% Local, Private Browser Tools', desc: 'Tools Maya is a fast, privacy-first collection of free browser utilities. Every calculator, converter and PDF tool runs 100% locally — no uploads, no signup.' },
  { file: 'contact.html', url: 'https://toolsmaya.com/contact', image: 'home.webp', title: 'Contact Tools Maya — Tool Requests, Bugs & Feedback', desc: 'Contact Tools Maya for tool requests, bug reports or feedback. Email support@toolsmaya.com — we read every message and keep all tools free and local-first.' },
  { file: 'privacy-policy.html', url: 'https://toolsmaya.com/privacy-policy', image: 'home.webp', title: 'Privacy Policy — Tools Maya Keeps Your Data 100% Local', desc: 'Tools Maya processes all files, calculations and conversions locally in your browser. Zero uploads, zero file storage, and standard privacy-safe analytics.' },
  { file: 'terms.html', url: 'https://toolsmaya.com/terms', image: 'home.webp', title: 'Terms of Service — Tools Maya Free Local Browser Tools', desc: 'Terms of Service for Tools Maya. All browser utilities are provided free of charge for informational and productivity purposes, with no account required.' },
  { file: 'disclaimer.html', url: 'https://toolsmaya.com/disclaimer', image: 'home.webp', title: 'Disclaimer — Tools Maya Free Local Browser Tools & Limits', desc: 'Disclaimer for Tools Maya. Calculators, converters, PDF redactors, and photo tools are for informational and productivity purposes only. Verify before use.' },
  { file: 'faq.html', url: 'https://toolsmaya.com/faq', image: 'home.webp', title: 'Tools Maya FAQ — Local-First Browser Tools Explained', desc: 'Common questions about Tools Maya: are tools really 100% local, do I need an account, is it free, does it work offline, and how do I report a bug?' }
];

