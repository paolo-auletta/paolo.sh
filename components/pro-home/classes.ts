import styles from "./pro-home.module.css"

/** Shared classes for the serious pages (the homepage at / and /research). */

/** An inline link in running copy. */
export const proLinkClassName =
  "font-medium text-primary underline decoration-muted-foreground/25 decoration-1 underline-offset-4 transition-colors hover:decoration-muted-foreground"

/** A text action that looks like an inline link: "Previously", "All research". */
export const proActionLinkClassName =
  "font-medium text-primary underline decoration-muted-foreground/25 decoration-1 underline-offset-4 transition-colors hover:decoration-muted-foreground"

/** A quiet link: footer, back, CV. */
export const proQuietLinkClassName =
  "text-muted-foreground underline decoration-muted-foreground/25 underline-offset-4 transition-colors hover:text-foreground hover:decoration-muted-foreground"

/** A section heading, set in the serif. */
export const proHeadingClassName =
  "border-b border-border pb-[8px] font-serif text-[1.4rem]/tight text-foreground"

export const proMetaClassName = styles.meta

export const proEntryDateClassName = `${proMetaClassName} shrink-0 text-right text-sm whitespace-nowrap text-muted-foreground tabular-nums`

export const proPaperStatusClassName = "text-xs/tight text-muted-foreground"

/** The page column. */
export const proMainClassName = "mx-auto max-w-[44rem] px-6 py-16 sm:py-24"
