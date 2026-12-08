#!/usr/bin/env node
/**
 * Standby.im local D1 seed.
 *
 * Generates and applies realistic local development data:
 * 40 talent users with profiles across 12 professions and 15 countries,
 * plus 6 hirer users as counterparties for offers, conversations,
 * messages, work history, and reviews.
 *
 * - Deterministic: a fixed PRNG seed makes every run identical.
 * - Emails use the reserved example.com domain; no real people.
 * - Timestamps are Unix epoch milliseconds, anchored to the generation
 *   run, with standby expiries a few days out (the cron sweep will
 *   lapse those that pass — that is intended, realistic behavior).
 * - Writes db/seed.sql for review, then applies it directly to the
 *   local D1 sqlite file under .cloudflare/state.
 */

import { mkdirSync, writeFileSync } from "node:fs"

/* ── Deterministic PRNG (mulberry32) ──────────────────────────────── */

let rngState = 0x5eed1a7e
function rng() {
  rngState |= 0
  rngState = (rngState + 0x6d2b79f5) | 0
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = (list) => list[Math.floor(rng() * list.length)]
const between = (min, max) => min + Math.floor(rng() * (max - min + 1))

/** Deterministic UUID-shaped ids, so re-seeding produces stable rows. */
function uuid() {
  const hex = () =>
    Math.floor(rng() * 0x10000)
      .toString(16)
      .padStart(4, "0")
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-a${hex().slice(1)}-${hex()}${hex()}${hex()}`
}

/* ── SQL helpers ──────────────────────────────────────────────────── */

const q = (value) => `'${String(value).replaceAll("'", "''")}'`
const j = (value) => q(JSON.stringify(value))
/** SQL NULL for absent values; the value (already SQL-quoted) otherwise. */
const nullable = (value) =>
  value === null || value === undefined || value === "NULL" ? "NULL" : value
const ms = (days) => days * 24 * 60 * 60 * 1000

const now = Date.now()
const DAY = ms(1)
const ts = (daysAgo) => now - daysAgo * DAY

/* ── Persona catalogue (12 professions × 15 countries) ───────────── */

const talent = [
  // Nigeria (3)
  [
    "Amara Okafor",
    "Registered Nurse",
    "Lagos",
    "Africa/Lagos",
    "Paediatric nurse available for clinic contracts",
    ["English", "Igbo"],
    "NGN",
    85000,
    "DAILY",
  ],
  [
    "Chinedu Eze",
    "Electrician",
    "Enugu",
    "Africa/Lagos",
    "Industrial electrician for installations and maintenance",
    ["English", "Igbo"],
    "NGN",
    62000,
    "DAILY",
  ],
  [
    "Adaeze Nwosu",
    "Accountant",
    "Abuja",
    "Africa/Lagos",
    "Chartered accountant covering audits and month-end close",
    ["English"],
    "NGN",
    190000,
    "WEEKLY",
  ],
  // Germany (3)
  [
    "Jonas Weber",
    "Machine Fitter",
    "Leipzig",
    "Europe/Berlin",
    "CNC machine fitter for production lines and repairs",
    ["German", "English"],
    "EUR",
    380,
    "DAILY",
  ],
  [
    "Lena Hartmann",
    "Software Engineer",
    "Munich",
    "Europe/Berlin",
    "Backend engineer specialising in Go and Postgres",
    ["German", "English"],
    "EUR",
    92,
    "HOURLY",
  ],
  [
    "Paul Brandt",
    "Welder",
    "Duisburg",
    "Europe/Berlin",
    "Certified TIG welder for pressure vessels and pipelines",
    ["German"],
    "EUR",
    340,
    "DAILY",
  ],
  // Brazil (3)
  [
    "Lucas Almeida",
    "Graphic Designer",
    "São Paulo",
    "America/Sao_Paulo",
    "Brand and packaging designer for growing companies",
    ["Portuguese", "English"],
    "BRL",
    1200,
    "WEEKLY",
  ],
  [
    "Fernanda Costa",
    "Data Analyst",
    "Rio de Janeiro",
    "America/Sao_Paulo",
    "Analytics engineer building dashboards teams actually use",
    ["Portuguese", "English"],
    "BRL",
    1450,
    "WEEKLY",
  ],
  // India (3)
  [
    "Priya Sharma",
    "Software Engineer",
    "Bengaluru",
    "Asia/Kolkata",
    "Full-stack engineer with React and Node in production",
    ["Hindi", "English"],
    "INR",
    2600,
    "DAILY",
  ],
  [
    "Arjun Mehta",
    "Project Manager",
    "Pune",
    "Asia/Kolkata",
    "Agile delivery manager for platform migrations",
    ["Hindi", "English", "Marathi"],
    "INR",
    4800,
    "DAILY",
  ],
  [
    "Kavita Rao",
    "HR Consultant",
    "Hyderabad",
    "Asia/Kolkata",
    "HR consultant for hiring process design and compliance",
    ["English", "Hindi", "Telugu"],
    "INR",
    3500,
    "WEEKLY",
  ],
  // Poland (3)
  [
    "Jakub Kowalski",
    "Welder",
    "Katowice",
    "Europe/Warsaw",
    "MIG and arc welder, fabrication shop and on-site work",
    ["Polish", "English"],
    "PLN",
    780,
    "DAILY",
  ],
  [
    "Zofia Nowak",
    "Translator",
    "Kraków",
    "Europe/Warsaw",
    "EN–PL technical and legal translator, sworn qualified",
    ["Polish", "English", "German"],
    "PLN",
    120,
    "HOURLY",
  ],
  [
    "Marek Zieliński",
    "Machine Fitter",
    "Gdańsk",
    "Europe/Warsaw",
    "Marine and industrial machinery fitter",
    ["Polish"],
    "PLN",
    700,
    "DAILY",
  ],
  // Kenya (3)
  [
    "Wanjiru Kamau",
    "Registered Nurse",
    "Nairobi",
    "Africa/Nairobi",
    "Theatre nurse for short-staffed hospitals",
    ["English", "Swahili", "Kikuyu"],
    "KES",
    21000,
    "DAILY",
  ],
  [
    "Otieno Ochieng",
    "Electrician",
    "Kisumu",
    "Africa/Nairobi",
    "Solar installation and grid-tie electrician",
    ["English", "Swahili", "Dholuo"],
    "KES",
    15500,
    "DAILY",
  ],
  [
    "Aisha Mwangi",
    "Accountant",
    "Mombasa",
    "Africa/Nairobi",
    "Tax and payroll accountant for SMEs",
    ["English", "Swahili"],
    "KES",
    48000,
    "WEEKLY",
  ],
  // Vietnam (2)
  [
    "Linh Nguyen",
    "Graphic Designer",
    "Hanoi",
    "Asia/Ho_Chi_Minh",
    "UI designer for SaaS products, Figma-first",
    ["Vietnamese", "English"],
    "USD",
    30,
    "HOURLY",
  ],
  [
    "Minh Tran",
    "Data Analyst",
    "Ho Chi Minh City",
    "Asia/Ho_Chi_Minh",
    "SQL and dbt analyst for e-commerce teams",
    ["Vietnamese", "English"],
    "USD",
    28,
    "HOURLY",
  ],
  // Mexico (2)
  [
    "Diego Ramírez",
    "Machine Fitter",
    "Monterrey",
    "America/Monterrey",
    "Assembly line fitter, automotive plants",
    ["Spanish", "English"],
    "MXN",
    2100,
    "DAILY",
  ],
  [
    "Sofía Herrera",
    "Photographer",
    "Mexico City",
    "America/Mexico_City",
    "Editorial and wedding photographer",
    ["Spanish", "English"],
    "MXN",
    3800,
    "ONE_OFF",
  ],
  // Philippines (3)
  [
    "Maria Santos",
    "Registered Nurse",
    "Cebu City",
    "Asia/Manila",
    "ER nurse with international licensing in process",
    ["English", "Filipino", "Cebuano"],
    "USD",
    26,
    "HOURLY",
  ],
  [
    "Miguel Reyes",
    "Software Engineer",
    "Manila",
    "Asia/Manila",
    "Mobile engineer, Flutter and Swift",
    ["English", "Filipino"],
    "USD",
    38,
    "HOURLY",
  ],
  [
    "Angelica Cruz",
    "HR Consultant",
    "Davao",
    "Asia/Manila",
    "Remote-first HR operations consultant",
    ["English", "Filipino"],
    "USD",
    45,
    "HOURLY",
  ],
  // United Kingdom (3)
  [
    "Eleanor Whitfield",
    "Accountant",
    "Manchester",
    "Europe/London",
    "Management accountant, FP&A and budgeting",
    ["English"],
    "GBP",
    300,
    "DAILY",
  ],
  [
    "Oliver Grant",
    "Electrician",
    "Birmingham",
    "Europe/London",
    "Commercial electrician, 18th edition certified",
    ["English"],
    "GBP",
    260,
    "DAILY",
  ],
  [
    "Hannah Clarke",
    "Project Manager",
    "Bristol",
    "Europe/London",
    "Construction project manager, PRINCE2",
    ["English"],
    "GBP",
    420,
    "DAILY",
  ],
  // Ukraine (2)
  [
    "Olena Kovalenko",
    "Translator",
    "Kyiv",
    "Europe/Kyiv",
    "UA–EN interpreter for technical negotiations",
    ["Ukrainian", "English", "Polish"],
    "EUR",
    45,
    "HOURLY",
  ],
  [
    "Dmytro Shevchenko",
    "Welder",
    "Lviv",
    "Europe/Kyiv",
    "Pipeline welder, offshore certified",
    ["Ukrainian", "English"],
    "EUR",
    300,
    "DAILY",
  ],
  // Canada (3)
  [
    "Emily Tremblay",
    "Registered Nurse",
    "Montréal",
    "America/Toronto",
    "ICU nurse, critical care contracts",
    ["French", "English"],
    "CAD",
    480,
    "DAILY",
  ],
  [
    "Noah Beaulieu",
    "Data Analyst",
    "Toronto",
    "America/Toronto",
    "Marketing analyst, attribution and funnel work",
    ["English", "French"],
    "CAD",
    70,
    "HOURLY",
  ],
  [
    "Grace MacLeod",
    "Photographer",
    "Vancouver",
    "America/Vancouver",
    "Real estate and architecture photographer",
    ["English"],
    "CAD",
    550,
    "ONE_OFF",
  ],
  // Indonesia (3)
  [
    "Dewi Lestari",
    "Graphic Designer",
    "Bandung",
    "Asia/Jakarta",
    "Illustrator and brand designer for agencies",
    ["Indonesian", "English"],
    "IDR",
    4500000,
    "WEEKLY",
  ],
  [
    "Rizky Pratama",
    "Software Engineer",
    "Jakarta",
    "Asia/Jakarta",
    "DevOps engineer, Terraform and Kubernetes",
    ["Indonesian", "English"],
    "IDR",
    9000000,
    "WEEKLY",
  ],
  [
    "Siti Rahayu",
    "Registered Nurse",
    "Surabaya",
    "Asia/Jakarta",
    "Community health nurse, vaccination programs",
    ["Indonesian", "Javanese"],
    "IDR",
    3200000,
    "WEEKLY",
  ],
  // Egypt (3)
  [
    "Yasmine Hassan",
    "Accountant",
    "Cairo",
    "Africa/Cairo",
    "Cost accountant for manufacturing groups",
    ["Arabic", "English"],
    "EGP",
    2800,
    "DAILY",
  ],
  [
    "Omar Farouk",
    "Electrician",
    "Alexandria",
    "Africa/Cairo",
    "Heavy industry electrician, PLC controls",
    ["Arabic"],
    "EGP",
    2200,
    "DAILY",
  ],
  [
    "Nadia Adel",
    "HR Consultant",
    "Giza",
    "Africa/Cairo",
    "People operations consultant for scale-ups",
    ["Arabic", "English"],
    "EGP",
    5200,
    "WEEKLY",
  ],
  // Portugal (2)
  [
    "Tiago Ferreira",
    "Project Manager",
    "Porto",
    "Europe/Lisbon",
    "Software delivery manager for fintech teams",
    ["Portuguese", "English"],
    "EUR",
    72,
    "HOURLY",
  ],
  [
    "Inês Carvalho",
    "Data Analyst",
    "Lisbon",
    "Europe/Lisbon",
    "Product analyst, experimentation and metrics design",
    ["Portuguese", "English"],
    "EUR",
    65,
    "HOURLY",
  ],
]

// 40 personas across 15 countries: 3+3+2+3+3+3+2+2+3+3+2+3+3+3+2 = 40
if (talent.length !== 40) {
  throw new Error(`expected 40 personas, got ${talent.length}`)
}

const countries = {
  Lagos: "Nigeria",
  Enugu: "Nigeria",
  Abuja: "Nigeria",
  Leipzig: "Germany",
  Munich: "Germany",
  Duisburg: "Germany",
  "São Paulo": "Brazil",
  "Rio de Janeiro": "Brazil",
  Curitiba: "Brazil",
  Bengaluru: "India",
  Pune: "India",
  Hyderabad: "India",
  Katowice: "Poland",
  Kraków: "Poland",
  Gdańsk: "Poland",
  Nairobi: "Kenya",
  Kisumu: "Kenya",
  Mombasa: "Kenya",
  Hanoi: "Vietnam",
  "Ho Chi Minh City": "Vietnam",
  Monterrey: "Mexico",
  "Mexico City": "Mexico",
  "Cebu City": "Philippines",
  Manila: "Philippines",
  Davao: "Philippines",
  Manchester: "United Kingdom",
  Birmingham: "United Kingdom",
  Bristol: "United Kingdom",
  Kyiv: "Ukraine",
  Lviv: "Ukraine",
  Montréal: "Canada",
  Toronto: "Canada",
  Vancouver: "Canada",
  Bandung: "Indonesia",
  Jakarta: "Indonesia",
  Surabaya: "Indonesia",
  Cairo: "Egypt",
  Alexandria: "Egypt",
  Giza: "Egypt",
  Porto: "Portugal",
  Lisbon: "Portugal",
}

/** Expertise pools per profession (normalized catalogue). */
const expertiseByProfession = {
  "Registered Nurse": [
    "Paediatrics",
    "Critical Care",
    "Theatre Nursing",
    "Community Health",
    "IV Therapy",
    "Emergency Triage",
  ],
  "Machine Fitter": [
    "CNC Machinery",
    "Hydraulics",
    "Conveyor Systems",
    "Marine Machinery",
    "Preventive Maintenance",
  ],
  "Software Engineer": [
    "React",
    "Node.js",
    "Go",
    "TypeScript",
    "Kubernetes",
    "PostgreSQL",
    "Flutter",
  ],
  "Graphic Designer": [
    "Brand Identity",
    "Packaging Design",
    "UI Design",
    "Illustration",
    "Figma",
  ],
  Electrician: [
    "Industrial Wiring",
    "Solar Installation",
    "PLC Controls",
    "Grid-Tie Systems",
    "Panel Building",
  ],
  Accountant: [
    "IFRS Reporting",
    "Management Accounts",
    "Tax Compliance",
    "Payroll",
    "FP&A",
  ],
  Translator: [
    "Technical Translation",
    "Legal Translation",
    "Simultaneous Interpreting",
    "Localization",
  ],
  Photographer: [
    "Product Photography",
    "Editorial Photography",
    "Architectural Photography",
    "Retouching",
  ],
  Welder: [
    "TIG Welding",
    "MIG Welding",
    "Pipeline Welding",
    "Pressure Vessels",
    "Offshore Certification",
  ],
  "Project Manager": [
    "Agile Delivery",
    "PRINCE2",
    "Construction Delivery",
    "Stakeholder Management",
    "Jira",
  ],
  "Data Analyst": [
    "SQL",
    "dbt",
    "Experimentation",
    "Attribution Modelling",
    "Power BI",
    "Funnel Analytics",
  ],
  "HR Consultant": [
    "Hiring Design",
    "People Operations",
    "Compliance",
    "Compensation Design",
    "Onboarding",
  ],
}

const certificateIdeas = {
  "Registered Nurse": [
    ["Registered Nurse License", "National Nursing Council", 2018],
    ["Basic Life Support", "Red Cross", 2025],
  ],
  Welder: [
    ["TIG Welding 6G", "International Welding Institute", 2021],
    ["Offshore Safety Passport", "OPITO", 2023],
  ],
  Electrician: [
    ["18th Edition Wiring Regulations", "IET", 2024],
    ["Solar PV Installation", "City & Guilds", 2022],
  ],
  Accountant: [
    ["ACCA", "ACCA Global", 2019],
    ["IFRS Certification", "Deloitte Academy", 2023],
  ],
  "Project Manager": [["PRINCE2 Practitioner", "AXELOS", 2020]],
  "Registered Nurse ": [],
}

const hirers = [
  [
    "Clara Bennett",
    "clara.bennett@example.com",
    "Meridian Health Group",
    "Private clinic group running rotating nurse cover.",
  ],
  [
    "Tobias Krause",
    "tobias.krause@example.com",
    "Krause Industrietechnik",
    "Mid-size plant maintenance contractor.",
  ],
  [
    "Sarah Okonkwo",
    "sarah.okonkwo@example.com",
    "Ledgerline",
    "Accounting services for cross-border SMEs.",
  ],
  [
    "Daniel Moreau",
    "daniel.moreau@example.com",
    "Northlight Studio",
    "Design and content studio.",
  ],
  [
    "Aisha Bello",
    "aisha.bello@example.com",
    "GridWorks Energy",
    "Solar farm installation company.",
  ],
  [
    "Mark Stevenson",
    "mark.stevenson@example.com",
    "Harbourline Logistics",
    "Port logistics operator.",
  ],
]

/* ── Row builders ─────────────────────────────────────────────────── */

const statements = []
const insert = (table, cols, rows) => {
  for (const row of rows) {
    statements.push(
      `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${row.join(", ")});`,
    )
  }
}

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")

const usedSlugs = new Set()
function uniqueSlug(name) {
  const base = slugify(name)
  let slug = base
  let n = 1
  while (usedSlugs.has(slug)) {
    n += 1
    slug = `${base}-${n}`
  }
  usedSlugs.add(slug)
  return slug
}

const workModePool = ["REMOTE", "HYBRID", "ON_SITE", "RELOCATION"]

// Users: talent first, hirers after.
const talentUsers = talent.map(([name, , , , , , , ,]) => {
  const email = `${slugify(name)}@example.com`
  return { id: uuid(), name, email }
})

const hirerUsers = hirers.map(([name, email]) => ({ id: uuid(), name, email }))

insert(
  "users",
  ["id", "name", "email", "email_verified", "created_at", "updated_at"],
  [
    ...talentUsers.map((user, i) => [
      q(user.id),
      q(user.name),
      q(user.email),
      ts(200 - i),
      ts(200 - i),
      ts(200 - i),
    ]),
    ...hirerUsers.map((user, i) => [
      q(user.id),
      q(user.name),
      q(user.email),
      ts(150 - i),
      ts(150 - i),
      ts(150 - i),
    ]),
  ],
)

// Profiles: one per talent user.
const profileRows = []
const profileByIndex = []
talent.forEach((persona, i) => {
  const [
    name,
    profession,
    city,
    timezone,
    headline,
    languages,
    currency,
    rateAmount,
    ratePreference,
  ] = persona
  const country = countries[city]
  const userId = talentUsers[i].id
  const id = uuid()
  profileByIndex.push({ id, userId, profession })

  const workModes = []
  const modeCount = between(1, 3)
  while (workModes.length < modeCount) {
    const mode = pick(workModePool)
    if (!workModes.includes(mode)) workModes.push(mode)
  }

  // ~60% standby with an unexpired signal, rest hired.
  const isStandby = i % 5 < 3
  const standbyExpiresAt = isStandby ? now + between(2, 18) * DAY : null
  const confirmedAt = isStandby ? ts(between(0, 9)) : null
  const currentStatus = isStandby ? "STANDBY" : "HIRED"
  const statusChangedAt = ts(between(0, 12))

  profileRows.push([
    q(id),
    q(userId),
    q(name),
    q(slugify(name)),
    q(headline),
    q(
      `${name.split(" ")[0]} works as ${/^[AEIOU]/.test(profession) ? "an" : "a"} ${profession.toLowerCase()} based in ${city}, ${country}. Available for contracts on clear terms, with references available on request.`,
    ),
    q(profession),
    q(country),
    q(city),
    q(timezone),
    q(pick(["25-34", "35-44", "45-54"])),
    q(pick(["female", "male"])),
    q(`https://files.standby.im/photos/${slugify(name)}.jpg`),
    rng() > 0.5 ? q(`https://linkedin.com/in/${slugify(name)}`) : "NULL",
    rng() > 0.7 ? q(`https://${slugify(name)}.example.com`) : "NULL",
    j([]), // socialLinks — filled for a few below via UPDATE? keep JSON literal empty array
    q(ratePreference),
    rateAmount,
    q(currency),
    j(languages),
    j(workModes),
    q(uniqueSlug(name)),
    between(45, 95),
    q(currentStatus),
    standbyExpiresAt === null ? "NULL" : String(standbyExpiresAt),
    String(statusChangedAt),
    "NULL", // deleted_at
    ts(between(120, 200)),
    ts(between(0, 10)),
  ])

  // Status events: one earlier HIRED entry for half the roster, plus
  // the current state.
  const events = []
  if (rng() > 0.5) {
    events.push(["HIRED", null, null, [], null, null, null, ts(between(90, 120))])
  }
  events.push([
    currentStatus,
    isStandby ? String(now + between(0, 3) * DAY) : null,
    isStandby ? String(between(8, 40)) : null,
    isStandby ? [pick(["CONTRACT", "FREELANCE"]), "PART_TIME"] : [],
    isStandby ? "Looking for the next engagement." : null,
    confirmedAt === null ? "NULL" : String(confirmedAt),
    standbyExpiresAt === null ? "NULL" : String(standbyExpiresAt),
    String(statusChangedAt),
  ])
  insert(
    "status_events",
    [
      "id",
      "user_id",
      "state",
      "available_from",
      "hours_per_week",
      "engagement_types",
      "note",
      "confirmed_at",
      "expires_at",
      "created_at",
    ],
    events.map(
      ([
        state,
        availableFrom,
        hours,
        engagementTypes,
        note,
        confirmed,
        expires,
        createdAt,
      ]) => [
        q(uuid()),
        q(userId),
        q(state),
        nullable(availableFrom),
        nullable(hours),
        j(engagementTypes),
        nullable(note === null ? null : q(note)),
        nullable(confirmed),
        nullable(expires),
        createdAt,
      ],
    ),
  )
})

insert(
  "profiles",
  [
    "id",
    "user_id",
    "display_name",
    "id_name_part",
    "headline",
    "bio",
    "profession",
    "country",
    "city",
    "timezone",
    "age_range",
    "gender",
    "photo_url",
    "linkedin_url",
    "website",
    "social_links",
    "rate_preference",
    "rate_amount",
    "currency",
    "languages",
    "work_modes",
    "public_slug",
    "completeness",
    "current_status",
    "standby_expires_at",
    "current_status_updated_at",
    "deleted_at",
    "created_at",
    "updated_at",
  ],
  profileRows,
)

// Expertise catalogue (normalized) + per-profile join rows.
const expertiseIds = new Map()
const expertiseRows = []
for (const pool of Object.values(expertiseByProfession)) {
  for (const name of pool) {
    if (!expertiseIds.has(name)) {
      const id = uuid()
      expertiseIds.set(name, id)
      expertiseRows.push([q(id), q(name), String(ts(between(100, 200)))])
    }
  }
}
insert("expertises", ["id", "name", "created_at"], expertiseRows)

const levelPool = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]
const profileExpertiseRows = []
for (const profile of profileByIndex) {
  const pool = expertiseByProfession[profile.profession]
  const count = between(2, 4)
  const chosen = new Set()
  while (chosen.size < Math.min(count, pool.length)) chosen.add(pick(pool))
  for (const name of chosen) {
    profileExpertiseRows.push([
      q(uuid()),
      q(profile.id),
      q(expertiseIds.get(name)),
      q(pick(levelPool)),
      String(between(1, 18)),
    ])
  }
}
insert(
  "profile_expertises",
  ["id", "profile_id", "expertise_id", "level", "years"],
  profileExpertiseRows,
)

// Experiences: 1–3 per profile.
const experienceRows = []
for (const profile of profileByIndex) {
  const count = between(1, 3)
  for (let n = 0; n < count; n++) {
    const startYearsAgo = between(2, 9)
    const isCurrent = n === 0 && rng() > 0.6
    experienceRows.push([
      q(uuid()),
      q(profile.id),
      q(
        pick([
          "Meridian Health Group",
          "Krause Industrientechnik",
          "Northwind Studios",
          "Atlas Manufacturing",
          "Helios Solar",
          "Brightline Agency",
          "Portside Logistics",
          "Corvus Systems",
        ]),
      ),
      q(
        profile.profession === "Software Engineer"
          ? pick(["Senior Engineer", "Platform Engineer", "Full-stack Engineer"])
          : profile.profession,
      ),
      String(ts(startYearsAgo * 365)),
      isCurrent ? "NULL" : String(ts(between(0, startYearsAgo * 365 - 30))),
      q(
        "Delivered scheduled work with a small, reliable team. References available on request.",
      ),
    ])
  }
}
insert(
  "experiences",
  ["id", "profile_id", "company", "role", "start", "end", "description"],
  experienceRows,
)

// Certificates for professions that commonly hold them.
const certificateRows = []
for (const profile of profileByIndex) {
  const ideas = certificateIdeas[profile.profession]
  if (!ideas || rng() > 0.55) continue
  for (const [title, issuer, year] of ideas.slice(0, between(1, ideas.length))) {
    certificateRows.push([
      q(uuid()),
      q(profile.id),
      q(title),
      q(issuer),
      String(year),
      q(`files://certificates/${profile.id}.pdf`),
      q(pick(["VERIFIED", "PENDING", "UNVERIFIED"])),
      String(ts(between(1, 60))),
    ])
  }
}
insert(
  "certificates",
  [
    "id",
    "profile_id",
    "title",
    "issuer",
    "year",
    "file_url",
    "verification_status",
    "created_at",
  ],
  certificateRows,
)

// Offers: mixed states across hirer → talent pairs.
const offerStates = [
  "SENT",
  "SENT",
  "SENT",
  "ACCEPTED",
  "ACCEPTED",
  "ACCEPTED",
  "DECLINED",
  "DECLINED",
  "COUNTERED",
  "COMPLETED",
  "COMPLETED",
  "COMPLETED",
  "WITHDRAWN",
  "SENT",
]
const offerRows = []
const offers = []
offerStates.forEach((state, i) => {
  const hirer = hirerUsers[i % hirerUsers.length]
  const talent = talentUsers[between(0, talentUsers.length - 1)]
  const id = uuid()
  offers.push({ id, state, hirerId: hirer.id, talentId: talent.id })
  offerRows.push([
    q(id),
    q(hirer.id),
    q(talent.id),
    q(
      "We have a short engagement that looks like a fit for your profile. Are you available to talk this week?",
    ),
    q(pick(["DAILY", "HOURLY", "WEEKLY", "ONE_OFF"])),
    String(between(200, 900)),
    q(pick(["USD", "EUR", "GBP"])),
    String(now + between(3, 30) * DAY),
    q(state),
    String(ts(between(1, 30))),
    String(ts(between(0, 5))),
  ])
})
insert(
  "offers",
  [
    "id",
    "hirer_id",
    "talent_id",
    "message",
    "rate_type",
    "amount",
    "currency",
    "start_date",
    "state",
    "created_at",
    "updated_at",
  ],
  offerRows,
)

// Conversations + messages for accepted/completed offers.
const conversationRows = []
const messageRows = []
for (const offer of offers.filter((o) => ["ACCEPTED", "COMPLETED"].includes(o.state))) {
  const id = uuid()
  conversationRows.push([
    q(id),
    q(offer.hirerId),
    q(offer.talentId),
    q(offer.id),
    String(ts(between(0, 4))),
    String(ts(between(5, 25))),
  ])
  const turns = between(2, 4)
  for (let turn = 0; turn < turns; turn++) {
    const fromHirer = turn % 2 === 0
    messageRows.push([
      q(uuid()),
      q(id),
      q(fromHirer ? offer.hirerId : offer.talentId),
      q(
        fromHirer
          ? pick([
              "Happy to walk you through the scope — does Thursday work?",
              "The start date has some flexibility if it helps.",
              "Great — I'll send the paperwork today.",
            ])
          : pick([
              "Thursday works on my end.",
              "I can start on the 15th.",
              "Received, thanks for the quick turnaround.",
            ]),
      ),
      String(ts(between(1, 20))),
      turn < turns - 1 ? "NULL" : "NULL",
    ])
  }
}
insert(
  "conversations",
  ["id", "hirer_id", "talent_id", "offer_id", "last_message_at", "created_at"],
  conversationRows,
)
insert(
  "messages",
  ["id", "conversation_id", "sender_id", "body", "sent_at", "read_at"],
  messageRows,
)

// Work history + reviews for completed offers.
const workHistoryRows = []
const reviewRows = []
for (const offer of offers.filter((o) => o.state === "COMPLETED")) {
  const start = ts(between(90, 160))
  workHistoryRows.push([
    q(uuid()),
    q(offer.talentId),
    q(offer.hirerId),
    q(offer.id),
    q("Contract engagement via Standby.im"),
    String(start),
    String(start + between(20, 60) * DAY),
    q(pick(["COMPLETED", "EXTENDED"])),
    String(start),
  ])
  reviewRows.push([
    q(uuid()),
    q(offer.id),
    q(offer.hirerId),
    q(offer.talentId),
    String(between(4, 5)),
    q(
      pick([
        "Reliable, communicative, and delivered exactly what we agreed. Would hire again.",
        "Great fit for the job. On time, clear updates, no surprises.",
        "Solid work throughout the engagement; the contract ran without a hitch.",
      ]),
    ),
    String(start + 65 * DAY),
  ])
}
insert(
  "work_histories",
  [
    "id",
    "talent_id",
    "hirer_id",
    "offer_id",
    "title",
    "period_start",
    "period_end",
    "outcome",
    "created_at",
  ],
  workHistoryRows,
)
insert(
  "reviews",
  ["id", "offer_id", "author_id", "talent_id", "rating", "text", "created_at"],
  reviewRows,
)

// Notifications for a few users.
const notificationRows = []
const notificationSamples = [
  [
    "OFFER_RECEIVED",
    "New offer from Meridian Health Group",
    "They saw your standby signal and sent you an offer.",
  ],
  [
    "OFFER_ACCEPTED",
    "Your offer was accepted",
    "The professional accepted your contract terms.",
  ],
  [
    "STATUS_EXPIRING",
    "Your standby signal expires soon",
    "Confirm your status to keep the green signal live.",
  ],
  ["MESSAGE_RECEIVED", "New message", "You have a new message in a conversation."],
]
for (let i = 0; i < 12; i++) {
  const user = talentUsers[between(0, talentUsers.length - 1)]
  const [type, title, body] = notificationSamples[i % notificationSamples.length]
  notificationRows.push([
    q(uuid()),
    q(user.id),
    q(type),
    q(title),
    q(body),
    "NULL",
    String(ts(between(0, 14))),
  ])
}
insert(
  "notifications",
  ["id", "user_id", "type", "title", "body", "read_at", "created_at"],
  notificationRows,
)

// Verification badges and privacy settings for a few profiles.
const badgeRows = []
const badgeKinds = ["IDENTITY", "PROFESSION", "CERTIFICATE", "EMPLOYMENT", "PLATFORM"]
for (let i = 0; i < 8; i++) {
  const profile = profileByIndex[between(0, profileByIndex.length - 1)]
  badgeRows.push([
    q(uuid()),
    q(profile.id),
    q(badgeKinds[i % badgeKinds.length]),
    q(
      pick([
        "Identity verified",
        "Profession verified",
        "Employment verified",
        "Platform vetted",
      ]),
    ),
    String(ts(between(10, 90))),
    "NULL",
    q("standby-im-verification"),
  ])
}
insert(
  "verification_badges",
  ["id", "profile_id", "kind", "label", "verified_at", "expires_at", "source"],
  badgeRows,
)

const privacyRows = []
for (let i = 0; i < 10; i++) {
  const profile = profileByIndex[between(0, profileByIndex.length - 1)]
  privacyRows.push([
    q(uuid()),
    q(profile.id),
    q(pick(["ageRange", "gender", "ratePreference", "city", "socialLinks"])),
    q(pick(["PUBLIC", "MEMBERS", "HIDDEN"])),
  ])
}
insert("privacy_settings", ["id", "profile_id", "field", "visibility"], privacyRows)

// Two open reports (moderation queue example).
insert(
  "reports",
  ["id", "reporter_id", "target_user_id", "reason", "details", "state", "created_at"],
  [
    [
      q(uuid()),
      q(hirerUsers[0].id),
      q(talentUsers[7].id),
      q("FAKE_PROFILE"),
      q("Profile photo looks like a stock image."),
      q("OPEN"),
      String(ts(3)),
    ],
    [
      q(uuid()),
      q(hirerUsers[2].id),
      q(talentUsers[19].id),
      q("SPAM"),
      q("Repeated off-platform payment requests in messages."),
      q("OPEN"),
      String(ts(6)),
    ],
  ],
)

/* ── Write and apply ──────────────────────────────────────────────── */

// Re-runnable: clear all rows first, children before parents.
const cleanup = [
  "reports",
  "privacy_settings",
  "verification_badges",
  "notifications",
  "reviews",
  "work_histories",
  "messages",
  "conversations",
  "offers",
  "status_events",
  "certificates",
  "experiences",
  "profile_expertises",
  "expertises",
  "profiles_fts",
  "expertises_fts",
  "profiles",
  "sessions",
  "accounts",
  "users",
]
  .map((table) => `DELETE FROM ${table};`)
  .join("\n")

mkdirSync("db", { recursive: true })
writeFileSync(
  "db/seed.sql",
  `-- Standby.im local D1 seed (generated ${new Date().toISOString()})\n-- Apply with: npm run db:seed (destructive: clears all rows first)\n\n${cleanup}\n${statements.join("\n")}\n`,
)

console.log(`db/seed.sql written: ${statements.length} statements`)

const sql = `${cleanup}\n${statements.join("\n")}`

// Apply directly to the local D1 sqlite file. The local simulation
// stores each database as a plain sqlite file under the miniflare
// state directory (the non-metadata .sqlite next to metadata.sqlite);
// writing it directly avoids the D1 HTTP API's flaky multi-statement
// splitting around multibyte characters.
import { readdirSync } from "node:fs"
import { DatabaseSync } from "node:sqlite"
import { join } from "node:path"

const d1StateDir = join(
  ".cloudflare",
  "state",
  "v3",
  "d1",
  "miniflare-D1DatabaseObject",
)
const databaseFile = readdirSync(d1StateDir)
  .filter((name) => name.endsWith(".sqlite") && name !== "metadata.sqlite")
  .map((name) => join(d1StateDir, name))[0]

if (!databaseFile) {
  throw new Error(
    `no local D1 database found in ${d1StateDir} — run "npm run dev" once so the local simulation creates it`,
  )
}

const database = new DatabaseSync(databaseFile)
database.exec("BEGIN")
try {
  database.exec(sql)
  database.exec("COMMIT")
} catch (error) {
  database.exec("ROLLBACK")
  throw error
} finally {
  database.close()
}
console.log(`seed applied to ${databaseFile}`)
