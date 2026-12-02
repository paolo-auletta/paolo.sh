import styles from "./pro-home.module.css"

/** Shared classes for the serious pages (the homepage at /). */

/** An inline link in running copy. */
export const proLinkClassName =
  "font-medium text-primary underline decoration-muted-foreground/25 decoration-1 underline-offset-4 transition-colors hover:decoration-muted-foreground"

/** A text action that looks like an inline link: "Previously", "All research". */
export const proActionLinkClassName =
  "font-medium text-primary underline decoration-muted-foreground/25 decoration-1 underline-offset-4 transition-colors hover:decoration-muted-foreground"

/** A quiet link: footer, back, CV. */
export const proQuietLinkClassName =
  "text-muted-foreground underline decoration-muted-foreground/25 underline-offset-4 transition-colors hover:text-foreground hover:decoration-muted-foreground"

export const proMetaClassName = styles.meta

export const proEntryDateClassName = `${proMetaClassName} shrink-0 text-right text-sm whitespace-nowrap text-muted-foreground tabular-nums`
