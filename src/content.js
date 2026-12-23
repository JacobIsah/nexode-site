// All editable site content lives here. To add a programme, add an entry to PROGRAMMES:
// its page, catalogue card, sitemap entry and checkout all come from this object.
//
// status: "enrolling" | "upcoming" | "in-progress" | "closed"
// plans: each plan is one price option. amount is in naira. closesAt (ISO, Lagos time) stops new
//        payments for that plan once passed. The server re-checks amount and plan on every payment.

const CLASS_GROUP = "https://chat.whatsapp.com/LBnA5cMYRcaH5jFSkxC2pr?s=cl&p=a&iam=2";
// The two price options shared by the 3-week programmes.
const TUTOR_PLANS = () => ({
  tutor: { label: "With a tutor", amount: 60000, lines: ["3 weeks, start any time", "Live sessions with your tutor, at times you agree together", "Feedback on your exercises and final project", "Certificate of completion"], next: "Your tutor will contact you on WhatsApp to agree your live session times." },
  selfpaced: { label: "Self-paced", amount: 25000, lines: ["Pre-recorded lessons, learn at your own pace", "Weekly exercises and the final project brief", "Certificate of completion when you finish the final project", "Class WhatsApp group"], next: "We'll email you access to your self-paced lessons and add you to the class WhatsApp group." },
});

export const PROGRAMMES = {
  "data-analyst-launchpad": {
    title: "Data Analyst Launchpad",
    category: "Data",
    flagship: true,
    status: "enrolling",
    summary: "Go from spreadsheets to real data analysis with Python, SQL and Power BI, and finish with a project you can show.",
    outcome: "In three weeks you'll clean, query and visualise real data with Python, SQL and Power BI, and build a portfolio project you can show employers or clients.",
    level: "Beginner",
    duration: "3 weeks",
    format: "With a tutor (live) or self-paced",
    startDate: null, // rolling: learners start any time
    commitment: null,
    forWho: [
      "Graduates and job seekers who want a first role in data",
      "Professionals who work with spreadsheets and want to analyse data properly",
      "Career switchers who want a practical, structured start",
    ],
    prerequisites: "No coding experience needed. You'll need a laptop and a stable internet connection.",
    tools: ["Python", "pandas", "Google Colab / Jupyter", "SQL (SQLite)", "Power BI", "Excel"],
    curriculum: [
      { title: "Week 1: Python for data", points: ["Setup and Python basics for analysts", "Conditions, loops and functions", "Getting data into pandas: loading, inspecting and filtering", "Cleaning messy data: missing values, duplicates, types, text and dates", "Summarising with groupby and pivot tables; bar and line charts"],
        live: "Setup clinic and Python Q&A; cleaning a messy sales dataset together", deliverable: "Clean a provided dataset and answer five business questions in a notebook" },
      { title: "Week 2: SQL for analysis", points: ["Databases and tables; SELECT, WHERE and ORDER BY", "Aggregates, GROUP BY and HAVING", "JOINs across customers, orders and products", "CASE, dates and simple subqueries", "Running SQL from Python and continuing in pandas"],
        live: "Query workshop on a retail database; business-question challenge", deliverable: "A 10-question SQL problem set" },
      { title: "Week 3: Power BI and your final project", points: ["Power BI Desktop and Power Query", "Data model, relationships and first DAX measures", "Visuals and a clear one-page dashboard", "Telling the story: turning findings into insights", "Project brief and publishing your portfolio"],
        live: "Building a dashboard together; final project presentations", deliverable: "Final project: clean a dataset in Python, query it in SQL and present it in a Power BI dashboard with a one-page insight summary" },
    ],
    projects: "Weekly exercises plus one end-to-end final project. With a tutor, your work is reviewed and you get feedback; learners who complete the final project receive a certificate of completion.",
    plans: TUTOR_PLANS(),
    group: CLASS_GROUP,
    faqs: [
      ["What's the difference between the two options?", "With a tutor, you get live sessions, answers to your questions and feedback on your work. Self-paced gives you the pre-recorded lessons and exercises to work through on your own."],
      ["When are the live sessions?", "You agree session times with your tutor, so they fit around your work or studies."],
      ["Do I need to know how to code?", "No. Week 1 starts from the basics of Python for analysis."],
      ["Do I get a certificate?", "Yes. Learners who complete the final project receive a certificate of completion."],
      ["How do I join after paying?", "Your confirmation page has the link to the class WhatsApp group, where we share access and next steps."],
    ],
  },

  "ai-for-work": {
    title: "AI for Work: 1-Day Intensive",
    short: "AI for Work",
    category: "AI",
    status: "enrolling",
    summary: "Prompting, documents, Excel with AI and one simple automation, in one hands-on day.",
    outcome: "In one day you'll learn to give AI clear instructions, handle documents faster, work smarter in Excel and set up one automation that keeps saving you time.",
    level: "Beginner",
    duration: "1 day",
    format: "Physical class in Yaba, Lagos, or online (recorded)",
    startDate: "2027-01-30T10:00:00+01:00",
    commitment: null,
    forWho: [
      "Admin, HR, finance, operations and sales staff who want to work faster",
      "Business owners who want to handle more of their own admin and paperwork",
      "Job seekers and graduates adding practical AI skills",
    ],
    prerequisites: "No coding or tech background needed. If you can use email and a spreadsheet, you can follow along.",
    tools: ["ChatGPT-style AI assistants", "Excel", "A simple no-code automation"],
    curriculum: [
      { title: "Prompting that works", points: ["How to give AI clear instructions", "Getting useful answers the first time, not generic text"] },
      { title: "AI for documents", points: ["Drafting, summarising and rewriting emails, reports, letters and proposals"] },
      { title: "Excel with AI", points: ["Writing formulas with AI", "Cleaning messy data", "Turning spreadsheets into clear summaries"] },
      { title: "One simple automation", points: ["Setting up one automation that handles a repetitive task for you"] },
    ],
    projects: "Hands-on exercises throughout the day using your own work tasks.",
    plans: {
      physical: { label: "Physical class", amount: 35000, lines: ["Saturday 30 January 2027, 10am", "Yaba, Lagos. Full venue shared after payment", "Recording included if you can't make it"], closesAt: "2027-01-30T09:00:00+01:00" },
      online: { label: "Online (recorded videos)", amount: 25000, lines: ["Recorded lessons covering the full day", "Learn at your own pace", "Join the course WhatsApp group"] },
    },
    group: "https://chat.whatsapp.com/HrYZWTEDwL24t6oaRbml6Y?s=cl&p=a&iam=2",
    faqs: [
      ["Where exactly is the physical class?", "In Yaba, Lagos. The full address is shared in the course WhatsApp group once you've paid."],
      ["What if I can't make it on the day?", "Physical-class attendees also get the recording, so you won't miss anything."],
      ["How does the online option work?", "You get recorded videos covering the full day, which you can watch at your own pace."],
      ["Can my company pay for a group?", "Yes. For team bookings or a private session for your staff, email info@nexodeschools.com."],
    ],
  },

  "python-foundations": {
    title: "Python Programming Foundations",
    short: "Python Foundations",
    category: "Programming",
    status: "enrolling",
    summary: "Learn programming from zero with Python through short lessons, daily practice and small projects.",
    outcome: "In three weeks you'll write working Python programs on your own, read and fix errors, and finish a small project you can show.",
    level: "Beginner",
    duration: "3 weeks",
    format: "With a tutor (live) or self-paced",
    startDate: null, // rolling: learners start any time
    commitment: null,
    forWho: [
      "Complete beginners who want to learn to code",
      "Students who want a solid programming foundation",
      "Anyone planning to move into data analysis, web development or automation",
    ],
    prerequisites: "No experience needed. You'll need a laptop (or Google Colab in a browser) and a stable internet connection.",
    tools: ["Python", "VS Code", "Google Colab", "GitHub"],
    curriculum: [
      { title: "Week 1: Thinking in code", points: ["Setup, your first program and variables", "Numbers, strings and user input", "Decisions with if, elif and else", "Loops with for and while", "Solving small problems step by step"],
        live: "Setup clinic and first-program walkthrough; plan it, code it, test it", deliverable: "Three small programs: a calculator, a grade checker and a number-guessing game" },
      { title: "Week 2: Organising programs", points: ["Lists and tuples", "Dictionaries and sets", "Writing functions with inputs and return values", "Modules and the standard library (random, math, datetime)", "Reading and writing files; handling errors"],
        live: "Code review of week 1 programs; build-along: a contact book that saves to a file", deliverable: "An expense tracker that saves entries to a CSV file and shows totals" },
      { title: "Week 3: Building projects", points: ["Debugging and reading error messages", "Introduction to classes", "Planning a project in small, testable steps", "Publishing your code on GitHub", "Next steps: data, web or automation"],
        live: "Project build-along and help clinic; project demos", deliverable: "Final project: a small app of your choice (quiz, budget tracker or to-do list), published on GitHub" },
    ],
    projects: "Practice exercises every week and a final project. With a tutor, your work is reviewed and you get feedback; learners who complete the final project receive a certificate of completion.",
    plans: TUTOR_PLANS(),
    group: CLASS_GROUP,
    faqs: [
      ["Is this for complete beginners?", "Yes. It starts from the very first line of code."],
      ["What's the difference between the two options?", "With a tutor, you get live sessions, answers to your questions and feedback on your work. Self-paced gives you the pre-recorded lessons and exercises to work through on your own."],
      ["When are the live sessions?", "You agree session times with your tutor, so they fit around your work or studies."],
      ["Do I get a certificate?", "Yes. Learners who complete the final project receive a certificate of completion."],
      ["What comes after this programme?", "Data Analyst Launchpad is the natural next step if you want to work with data."],
    ],
  },
};

export const PROGRAMME_ORDER = ["data-analyst-launchpad", "ai-for-work", "python-foundations"];

export const STATUS_LABEL = { enrolling: "Enrolling", upcoming: "Upcoming", "in-progress": "In progress", closed: "Closed" };

export const LEARNING_STEPS = [
  ["Pre-recorded lessons", "Short lessons you can watch and rewatch at your own pace."],
  ["Live sessions", "With the tutor option, sessions with your tutor at times you agree together, to work through problems and ask questions."],
  ["Guided practice", "Exercises after each lesson so you build the skill, not just watch it."],
  ["Projects", "Practical projects using realistic data and tasks that you can show."],
  ["Feedback and certificate", "With the tutor option, your tutor reviews your work. Complete the final project to earn a certificate."],
  ["Class support", "A class WhatsApp group for questions, announcements and help between sessions."],
];

export const SERVICES = [
  { id: "business-websites", title: "Business websites", short: "Fast, clear websites that explain what you do and turn visitors into enquiries.",
    problem: "Customers can't find you online, or your current site doesn't explain your offer or bring in enquiries.",
    deliverables: ["A professional, mobile-friendly website", "Pages written around what your customers need to know", "Contact forms and WhatsApp chat", "Basic search engine setup"] },
  { id: "sales-pages", title: "Sales and landing pages", short: "Single-offer pages with online payment, built to sell a course, product or event.",
    problem: "You're running ads or posts, but there's no focused page where people can understand the offer and pay.",
    deliverables: ["A focused page for one offer", "Online payment with Paystack", "Ad tracking (e.g. Meta Pixel)", "Confirmation page with next steps"] },
  { id: "web-apps", title: "Web and app development", short: "Web applications and installable, mobile-friendly apps built around how your team works.",
    problem: "Your team runs on spreadsheets, paper or disconnected tools, and needs one system that works on any device.",
    deliverables: ["User accounts and roles", "Dashboards and reports", "Mobile-friendly and offline-capable apps where needed", "Deployment and handover"] },
  { id: "custom-software", title: "Custom software", short: "Management systems and internal tools for schools, NGOs and businesses.",
    problem: "Off-the-shelf software doesn't fit your process, or you're paying for features you don't use.",
    deliverables: ["Requirements and process mapping", "A system built to your workflow", "Data migration from existing records", "Training for your staff"] },
  { id: "integrations", title: "Integrations and automation", short: "Connect payments, WhatsApp, forms and other tools so work happens automatically.",
    problem: "Staff copy data between tools by hand, and customers wait for replies.",
    deliverables: ["Payment and WhatsApp integrations", "API connections between systems", "Automated notifications and workflows"] },
  { id: "support", title: "Maintenance and support", short: "Keep your website or system secure, updated and running after launch.",
    problem: "Your site or system was built, but no one is looking after it.",
    deliverables: ["Updates and fixes", "Monitoring and backups", "Small improvements as your needs change"] },
];

export const PROCESS = [
  ["Discover", "We learn about your goals, users and constraints."],
  ["Plan", "We agree the scope, timeline and cost in writing."],
  ["Design", "We design the pages or screens for your approval."],
  ["Build", "We build it and share progress as we go."],
  ["Test", "We test on real devices and fix issues before launch."],
  ["Launch", "We put it live and hand over access."],
  ["Support", "We stay available for fixes and improvements."],
];

// Real projects only. `client` is shown only where we have permission to name the client.
export const PROJECTS = [
  {
    id: "iems",
    title: "IEMS: Education Management Suite",
    client: "Intaccess Consultants Ltd",
    type: "Client project · Custom software",
    link: "https://iemsng.com",
    summary: "A cloud school-management platform for nursery, primary and secondary schools.",
    challenge: "Schools needed one system for the work they were managing across paper records and spreadsheets: admissions, attendance, results and fees.",
    solution: "NEXODE Labs designed and built IEMS end to end, covering admissions, attendance, assessment and report cards, school fees and staff payroll.",
    tech: ["Python", "PostgreSQL", "AWS"],
    role: "Full-stack design and development of all modules.",
  },
  {
    id: "field-data-platform",
    title: "Field data platform for an NGO programme",
    client: null, // client kept confidential
    type: "Client project · Web and app development",
    link: null,
    summary: "An offline-first data collection and monitoring platform for savings-group (VSLA) and small-business programmes.",
    challenge: "Field officers collect data in areas with poor internet, and programme teams needed up-to-date monitoring across locations.",
    solution: "An installable app that works offline and syncs when a connection returns, an API, and a stakeholder dashboard with six views including maps.",
    tech: ["Django REST Framework", "PostgreSQL", "Progressive Web App", "AWS", "Docker"],
    role: "Backend, offline sync, dashboard and deployment. Built July–August 2026.",
  },
  {
    id: "nexode-site",
    title: "NEXODE website, checkout and WhatsApp assistant",
    client: "Internal project",
    type: "Internal project · Integrations",
    link: null,
    summary: "This website: course pages with Paystack checkout, server-side payment verification and a WhatsApp assistant that answers enquiries.",
    challenge: "Sell courses directly, confirm payments reliably and answer common questions without someone watching WhatsApp all day.",
    solution: "A fast site on Cloudflare's edge network with Paystack payments verified on the server, enrolment records, and an automated WhatsApp assistant with a staff inbox.",
    tech: ["Cloudflare Workers", "Paystack", "WhatsApp Cloud API"],
    role: "Design, development and integrations.",
  },
];

export const FAQ = [
  { group: "Academy", items: [
    ["Who are NEXODE Academy programmes for?", "Beginners, graduates, career switchers and working professionals who want practical tech skills. Each programme page lists who it's for and any requirements."],
    ["Are the programmes online or in person?", "Data Analyst Launchpad and Python Foundations are online, either with a tutor (live sessions) or self-paced (pre-recorded). AI for Work has a physical class in Yaba, Lagos and an online option."],
    ["What's the difference between learning with a tutor and self-paced?", "With a tutor, you get live sessions at times you agree with your tutor, answers to your questions and feedback on your work. Self-paced gives you the pre-recorded lessons and exercises to work through on your own, at a lower price."],
    ["Do I get a certificate?", "Learners who complete the final project of a 3-week programme receive a certificate of completion."],
    ["Do I need a laptop?", "For live and project-based programmes, yes. You'll need a laptop and a stable internet connection."],
  ]},
  { group: "Payments", items: [
    ["How do I pay?", "On the programme page, choose an option and pay securely with Paystack by card, bank transfer or USSD. Paystack emails you a receipt."],
    ["What is the refund policy?", "You get a full refund if you cancel before your first tutor session (With a tutor), before you get access to the lessons (Self-paced), or before a one-day class begins. There are no refunds after that. See the Refund Policy for details."],
    ["My bank transfer is still processing. What happens?", "Your confirmation page will show the payment as pending and update once Paystack confirms it. If it doesn't clear, email info@nexodeschools.com with your payment reference."],
    ["Can my company pay for a group?", "Yes. Email info@nexodeschools.com for group bookings or private training for your team."],
  ]},
  { group: "After you enrol", items: [
    ["How do I get access after paying?", "Your confirmation page explains the next step. For most programmes, we add you to the class WhatsApp group, where we share joining details, lesson links and announcements."],
    ["I paid but didn't see a confirmation page.", "Email info@nexodeschools.com or message us on WhatsApp with the email you paid with. We can find your payment and enrol you."],
  ]},
  { group: "Labs", items: [
    ["What does NEXODE Labs build?", "Business websites, sales pages, web and mobile-friendly apps, custom software, and integrations such as payments and WhatsApp."],
    ["How much does a project cost?", "It depends on the scope. Tell us about your project and we'll reply with questions or a proposal."],
    ["How long does a project take?", "Simple websites and sales pages take less time than custom software. We agree a timeline before we start."],
  ]},
];
