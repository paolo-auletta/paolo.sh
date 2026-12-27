import { BAINSA_URL, BARCLOUD_URL, SAPIENZA_URL } from "./links"

export const DUALOS_URL = "https://datapizza.tech/it/dualintelligence/"

export const currentExperienceEntries = [
  {
    prefix: "Research at",
    name: "Sapienza",
    url: SAPIENZA_URL,
    caption: "Mechanistic interpretability in Prof. Liò's group",
    date: "Jul 2026 – now",
    detail:
      "I study how a language model can be pulled back on track, from the inside, when a misleading source derails its answer. It turns out that the mistake and its correction largely run through the same small part of the model.",
  },
  {
    prefix: "Building",
    name: "BAINSA",
    url: BAINSA_URL,
    caption: "Co-founder and vice president of a student AI lab",
    date: "Sep 2025 – now",
    detail:
      "A student-led AI research lab with 150 members across Bocconi, Sapienza, Politecnico di Milano and Bologna. Research projects with companies and professors, weekly paper presentations, hackathons and panels at conferences.",
  },
] as const

export const previousExperienceEntries = [
  {
    prefix: "Engineering at",
    name: "BarCloud",
    url: BARCLOUD_URL,
    caption: "AI intern, building agents for ads and lead generation",
    date: "Jun – Aug 2026",
    detail:
      "Built AdsAgent, an agentic Google Ads workspace where LLM changes ship only after checks and human approval, and LeadGraph, a pipeline coding agents drive to find companies and contacts from a plain-language profile.",
  },
  {
    prefix: "Engineering on",
    name: "DualOS",
    url: DUALOS_URL,
    caption: "Intern at Datapizza, front end for an agent platform",
    date: "Apr – May 2026",
    detail:
      "Built the Next.js interfaces for a platform that runs company operations as AI-agent workflows, and sandboxed environments where agents write and run code.",
  },
] as const

export const projectEntries = [
  {
    name: "Whole",
    url: "https://whole.paolo.sh/",
    caption:
      "A Mac app to see what’s running, free up space, and keep it awake, integrated with your agents.",
    date: "Mac app",
  },
  {
    name: "Better T3",
    url: "https://better-t3.paolo.sh/",
    caption:
      "A calmer interface for T3 Code on Mac, my daily driver for working with agents.",
    date: "Interface",
  },
  {
    name: "mute",
    url: "/mute",
    // Placeholder copy — to be confirmed by Paolo
    caption: "A Chrome extension that hides what you describe in a sentence.",
    date: "Extension",
  },
  {
    name: "bainsa.ai",
    url: BAINSA_URL,
    // Placeholder copy — to be confirmed by Paolo
    caption: "BAINSA’s website and CMS, built with Next.js and Payload.",
    date: "Website",
  },
] as const
