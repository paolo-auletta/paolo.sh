import Link from "next/link"

import { FunRevealLink } from "@/components/fun-reveal"

import {
  proLinkClassName,
  proMetaClassName,
  proQuietLinkClassName,
} from "./classes"
import { BAINSA_URL, EMAIL_URL, GITHUB_URL, SAPIENZA_URL } from "./links"
import { Portrait } from "./portrait"
import { HomeViews } from "./home-views"
import styles from "./home.module.css"

export function ProHome() {
  return (
    <HomeViews
      portrait={<Portrait sizes="42px" />}
      intro={
        <div className={styles.intro}>
          <p>
            I&apos;m a 19-year-old student in Economics, Management and Computer
            Science at{" "}
            <a
              target="_blank"
              rel="noreferrer"
              href="https://www.unibocconi.it/en/programs/bachelor-science/management-and-computer-science"
              className={proLinkClassName}
            >
              Bocconi
            </a>{" "}
            and a research student at{" "}
            <a
              target="_blank"
              rel="noreferrer"
              href={SAPIENZA_URL}
              className={proLinkClassName}
            >
              Sapienza
            </a>{" "}
            in Prof. Pietro Liò&apos;s group, working on mechanistic
            interpretability.
            <br />I also co-founded{" "}
            <a
              target="_blank"
              rel="noreferrer"
              href={BAINSA_URL}
              className={proLinkClassName}
            >
              BAINSA
            </a>
            , Italy&apos;s largest student-led AI research lab.
          </p>
          <p>
            Here is my{" "}
            <Link href="/research" className={proLinkClassName}>
              research
            </Link>{" "}
            and my{" "}
            <a
              target="_blank"
              rel="noreferrer"
              href={GITHUB_URL}
              className={proLinkClassName}
            >
              projects
            </a>
            . If you are interested in these topics, feel free to{" "}
            <a
              href={EMAIL_URL}
              className={`${proLinkClassName} whitespace-nowrap`}
            >
              email me
            </a>{" "}
            for a chat or a potential collaboration.
          </p>
        </div>
      }
      footer={
        <footer className={`${styles.footer} ${proMetaClassName} text-sm`}>
          <a
            href={EMAIL_URL}
            className={`${proQuietLinkClassName} ${styles.textAction}`}
          >
            Email
          </a>
          <div className={styles.footerLinks}>
            <a
              target="_blank"
              rel="noreferrer"
              href="https://www.linkedin.com/in/paoloauletta/"
              className={`${proQuietLinkClassName} ${styles.textAction}`}
            >
              LinkedIn
            </a>
            <a
              target="_blank"
              rel="noreferrer"
              href={GITHUB_URL}
              className={`${proQuietLinkClassName} ${styles.textAction}`}
            >
              GitHub
            </a>
            <FunRevealLink
              className={`${proQuietLinkClassName} ${styles.textAction}`}
            >
              Have some fun
            </FunRevealLink>
          </div>
        </footer>
      }
    />
  )
}
