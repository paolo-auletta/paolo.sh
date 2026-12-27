"use client"

import Link from "next/link"
import {
  type MouseEvent,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react"

import { PAPERS } from "@/lib/papers"

import {
  proActionLinkClassName,
  proEntryDateClassName,
  proLinkClassName,
  proMetaClassName,
  proQuietLinkClassName,
} from "./classes"
import { GITHUB_URL } from "./links"
import { PaperAuthors } from "./paper-authors"
import { IndexExpandableItem } from "./disclosure"
import {
  currentExperienceEntries,
  previousExperienceEntries,
  projectEntries,
} from "./home-data"
import { useFocusedView } from "./focused-view"
import { GlitchText } from "./glitch-text"
import styles from "./home.module.css"

const closedRows = [false, false]
const openRows = [true, true]

// What I do there, then where: "Research at" stays plain text, only the
// organisation is a link.
function entryLead(entry: { prefix: string; name: string; url: string }) {
  return (
    <>
      {entry.prefix} {entryLink(entry)}
    </>
  )
}

function entryLink(entry: { name: string; url: string }) {
  return entry.url.startsWith("/") ? (
    <Link className={proLinkClassName} href={entry.url}>
      {entry.name}
    </Link>
  ) : (
    <a
      className={proLinkClassName}
      href={entry.url}
      target="_blank"
      rel="noreferrer"
    >
      {entry.name}
    </a>
  )
}

export function HomeViews({
  portrait,
  intro,
  footer,
}: {
  portrait: ReactNode
  intro: ReactNode
  footer: ReactNode
}) {
  const [overviewRows, setOverviewRows] = useState(closedRows)
  const [experienceRows, setExperienceRows] = useState(closedRows)
  const [researchExpanded, setResearchExpanded] = useState(false)

  const mainRef = useRef<HTMLElement>(null)
  const experienceSectionRef = useRef<HTMLElement>(null)
  const experienceHeadingRef = useRef<HTMLHeadingElement>(null)
  const experienceTriggerRef = useRef<HTMLButtonElement>(null)
  const projectsSectionRef = useRef<HTMLElement>(null)
  const projectsHeadingRef = useRef<HTMLHeadingElement>(null)
  const researchSectionRef = useRef<HTMLElement>(null)
  const researchHeadingRef = useRef<HTMLHeadingElement>(null)
  const researchTriggerRef = useRef<HTMLAnchorElement>(null)

  const views = useMemo(
    () => ({
      experience: {
        hash: "#experience",
        sectionRef: experienceSectionRef,
        headingRef: experienceHeadingRef,
        fallbackTriggerRef: experienceTriggerRef,
      },
      research: {
        hash: "#research",
        sectionRef: researchSectionRef,
        headingRef: researchHeadingRef,
        fallbackTriggerRef: researchTriggerRef,
      },
    }),
    []
  )

  const anchors = useMemo(
    () => ({
      projects: {
        hash: "#projects",
        view: "experience" as const,
        sectionRef: projectsSectionRef,
        headingRef: projectsHeadingRef,
      },
    }),
    []
  )

  const {
    activeView,
    busy,
    reveal,
    headingView,
    instantHeading,
    revision,
    openView,
    closeView,
  } = useFocusedView({
    rootRef: mainRef,
    views,
    anchors,
    onInstantView: (target) => {
      if (target === "experience") {
        setExperienceRows(openRows)
        setResearchExpanded(false)
      } else if (target === "research") {
        setResearchExpanded(true)
      } else {
        setResearchExpanded(false)
      }
    },
    onBeforeClose: (closing) => {
      if (closing === "experience") {
        setExperienceRows(overviewRows)
      } else if (closing === "research") {
        setResearchExpanded(false)
      }
    },
    onBeforeSwapToFocused: (target, anchor) => {
      if (target === "experience") {
        setExperienceRows(anchor ? openRows : overviewRows)
      } else if (target === "research") {
        setResearchExpanded(false)
      }
    },
    onRevealFocused: (target) => {
      if (target === "experience") {
        setExperienceRows(openRows)
      } else if (target === "research") {
        setResearchExpanded(true)
      }
    },
  })

  function handleResearchClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    event.preventDefault()
    openView("research", event.currentTarget)
  }

  function handleIntroClick(event: MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }
    const anchor =
      event.target instanceof Element ? event.target.closest("a") : null
    const hash = anchor?.getAttribute("href")
    if (hash === "#research") {
      event.preventDefault()
      openView("research", anchor)
    } else if (hash === "#projects") {
      event.preventDefault()
      openView("experience", anchor, "projects")
    }
  }

  const focused = activeView !== null
  const isExperience = activeView === "experience"
  const isResearch = activeView === "research"
  const rows = isExperience ? experienceRows : overviewRows
  const updateRows = isExperience ? setExperienceRows : setOverviewRows

  return (
    <main
      ref={mainRef}
      className={styles.layout}
      data-home-busy={busy}
      data-home-focused={focused}
      data-home-view={activeView ?? "overview"}
    >
      <div hidden={focused} inert={busy || focused} data-home-overview>
        <header className={styles.masthead}>
          <div className={styles.identity}>
            <div className={styles.portraitWrap}>{portrait}</div>
            <h1 className="font-serif text-[1.1875rem] leading-tight text-foreground sm:text-[1.25rem]">
              Paolo Auletta
            </h1>
          </div>
          <nav
            aria-label="Primary"
            className={`${styles.nav} ${proMetaClassName} text-sm`}
          >
            <a
              href="#research"
              onClick={handleResearchClick}
              className={`${proActionLinkClassName} ${styles.textAction}`}
            >
              Research
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={`${proActionLinkClassName} ${styles.textAction}`}
            >
              Projects
            </a>
            <a
              href="/paolo-auletta-cv.pdf"
              target="_blank"
              rel="noreferrer"
              className={`${proActionLinkClassName} ${styles.textAction}`}
            >
              CV
            </a>
          </nav>
        </header>
      </div>

      <div
        className={`${styles.sections} text-base leading-relaxed text-muted-foreground`}
      >
        <div
          hidden={focused}
          inert={busy || focused}
          data-home-overview
          onClick={handleIntroClick}
        >
          {intro}
        </div>

        <section
          ref={experienceSectionRef}
          aria-labelledby="home-currently-heading"
          data-home-section="experience"
          hidden={isResearch}
          inert={busy || isResearch}
        >
          <div className={styles.sectionTitle}>
            <h2
              ref={experienceHeadingRef}
              tabIndex={-1}
              id="home-currently-heading"
              className={styles.sectionHeading}
            >
              <GlitchText
                text={headingView === "experience" ? "Experience" : "Currently"}
                instant={instantHeading}
                durationMs={headingView === "experience" ? 400 : 360}
              />
            </h2>
            {isExperience && (
              <button
                type="button"
                onClick={closeView}
                data-home-back="experience"
                inert={busy}
                className={`${styles.backAction} ${styles.textAction} ${proMetaClassName} ${proQuietLinkClassName} text-sm`}
              >
                <BackArrow />
                Back
              </button>
            )}
          </div>
          <ul
            key={`exp-${revision}`}
            className={styles.indexList}
            inert={busy}
            data-home-reveal={reveal && isExperience}
          >
            {currentExperienceEntries.map((entry, index) => (
              <IndexExpandableItem
                key={entry.name}
                lead={entryLead(entry)}
                role={entry.caption}
                dates={entry.date}
                expanded={rows[index]}
                onToggle={() =>
                  updateRows((previous) =>
                    previous.map((open, row) => (row === index ? !open : open))
                  )
                }
              >
                {entry.detail}
              </IndexExpandableItem>
            ))}
            {isExperience &&
              previousExperienceEntries.map((entry) => (
                <IndexExpandableItem
                  key={entry.name}
                  lead={entryLead(entry)}
                  role={entry.caption}
                  dates={entry.date}
                  dataGroup="experience"
                >
                  {entry.detail}
                </IndexExpandableItem>
              ))}
          </ul>
          {!focused && (
            <p
              className={`${styles.moreWrap} text-sm`}
              data-home-trigger="experience"
              inert={busy}
            >
              <button
                ref={experienceTriggerRef}
                type="button"
                aria-expanded={false}
                aria-controls="home-experience"
                onClick={(event) => openView("experience", event.currentTarget)}
                className={`${styles.textAction} ${proActionLinkClassName}`}
              >
                All experience
              </button>
            </p>
          )}
        </section>

        <div
          id="home-experience"
          className={styles.experienceGroups}
          hidden={!isExperience}
          inert={busy || !isExperience}
        >
          {isExperience && (
            <section
              ref={projectsSectionRef}
              aria-labelledby="home-projects-heading"
              data-home-group="experience"
            >
              <div className={styles.sectionTitle}>
                <h2
                  ref={projectsHeadingRef}
                  tabIndex={-1}
                  id="home-projects-heading"
                  className={styles.sectionHeading}
                >
                  Projects
                </h2>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.headingAction} ${styles.textAction} ${proMetaClassName} text-sm text-muted-foreground underline decoration-muted-foreground/25 underline-offset-4 transition-colors hover:text-foreground hover:decoration-muted-foreground`}
                >
                  GitHub
                </a>
              </div>
              <ul className={styles.indexList}>
                {projectEntries.map((entry) => (
                  <li key={entry.name} className={styles.indexRow}>
                    <div className={styles.entryHeading}>
                      {entryLink(entry)}
                      <span className={proEntryDateClassName}>
                        {entry.date}
                      </span>
                    </div>
                    <p
                      className={`${styles.projectDescription} text-sm text-pretty`}
                    >
                      {entry.caption}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section
          ref={researchSectionRef}
          aria-labelledby="home-publications-heading"
          data-home-section="research"
          hidden={isExperience}
          inert={busy || isExperience}
        >
          <div className={styles.sectionTitle}>
            <h2
              ref={researchHeadingRef}
              tabIndex={-1}
              id="home-publications-heading"
              className={styles.sectionHeading}
            >
              <GlitchText
                text={headingView === "research" ? "Research" : "Publications"}
                instant={instantHeading}
                durationMs={headingView === "research" ? 400 : 360}
              />
            </h2>
            {isResearch && (
              <button
                type="button"
                onClick={closeView}
                data-home-back="research"
                inert={busy}
                className={`${styles.backAction} ${styles.textAction} ${proMetaClassName} ${proQuietLinkClassName} text-sm`}
              >
                <BackArrow />
                Back
              </button>
            )}
          </div>
          <ul
            key={`res-list-${revision}`}
            className={styles.indexList}
            inert={busy}
            data-home-reveal={reveal && isResearch}
          >
            {PAPERS.map((paper) => (
              <li key={paper.title} className={styles.indexRow}>
                <div className={styles.paperHeading}>
                  <h3
                    className={`${styles.paperTitle} text-pretty text-foreground`}
                  >
                    {paper.title}
                  </h3>
                  <span
                    className={`${proMetaClassName} shrink-0 text-xs whitespace-nowrap text-muted-foreground`}
                  >
                    {paper.status}
                  </span>
                </div>
                <p className={`${styles.authors} text-sm sm:text-balance`}>
                  <PaperAuthors authors={paper.authors} />
                </p>
                <div
                  className={styles.detailPanel}
                  data-open={researchExpanded}
                  inert={!researchExpanded}
                  aria-hidden={!researchExpanded}
                >
                  <div>
                    <p
                      className={`${styles.detailCopy} text-pretty text-muted-foreground`}
                    >
                      {paper.summary}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {!focused && (
            <p
              className={`${styles.researchLink} text-sm`}
              data-home-trigger="research"
              inert={busy}
            >
              <a
                ref={researchTriggerRef}
                href="#research"
                onClick={handleResearchClick}
                className={`${proActionLinkClassName} ${styles.textAction}`}
              >
                All research
              </a>
            </p>
          )}
        </section>
      </div>

      <div
        className={styles.footerWrap}
        hidden={focused}
        inert={busy || focused}
        data-home-footer
      >
        {footer}
      </div>
    </main>
  )
}

/** A small up-left arrow, drawn so it matches the text at any size. */
function BackArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={styles.backArrow}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.5 9.5 2.5 2.5M2.5 7.5v-5h5" />
    </svg>
  )
}
