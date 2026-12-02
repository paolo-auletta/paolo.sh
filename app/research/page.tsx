import Link from "next/link"

import {
  proHeadingClassName,
  proMainClassName,
  proPaperStatusClassName,
  proQuietLinkClassName,
} from "@/components/pro-home/classes"
import { PaperAuthors } from "@/components/pro-home/paper-authors"
import styles from "@/components/pro-home/pro-home.module.css"
import { pageMetadata } from "@/lib/metadata"
import { PAPERS } from "@/lib/papers"

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Papers and notes on mechanistic interpretability, sparse-autoencoder interventions in RAG, and how segmentation models learn fine detail.",
  path: "/research",
})

export default function ResearchPage() {
  return (
    <main className={`${styles.home} ${proMainClassName}`}>
      <header className="mb-10">
        <h1 className="font-serif text-2xl sm:text-3xl">Research</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Mostly mechanistic interpretability. Notes will follow the papers.
        </p>
      </header>

      <section aria-labelledby="publications-heading">
        <h2 id="publications-heading" className={`mb-5 ${proHeadingClassName}`}>
          Publications
        </h2>
        <ul className="space-y-6 text-base leading-relaxed text-muted-foreground">
          {PAPERS.map((paper) => (
            <li
              key={paper.title}
              className="border-t border-border pt-6 first:border-t-0 first:pt-0"
            >
              <h3 className="text-pretty text-foreground">{paper.title}</h3>
              <p className="mt-1 text-sm text-balance">
                <PaperAuthors authors={paper.authors} />
              </p>
              <p className={`${proPaperStatusClassName} mt-1`}>
                {paper.status}
              </p>
              <p className="mt-4 text-pretty">{paper.summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-12 text-sm">
        <Link href="/" className={proQuietLinkClassName}>
          Back
        </Link>
      </footer>
    </main>
  )
}
