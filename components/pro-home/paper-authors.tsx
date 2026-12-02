import { Fragment } from "react"

import { ME } from "@/lib/papers"

export function PaperAuthors({ authors }: { authors: string[] }) {
  return authors.map((author, index) => (
    <Fragment key={author}>
      {index > 0 && " "}
      <span className="whitespace-nowrap">
        <span
          className={author === ME ? "font-medium text-foreground" : undefined}
        >
          {author}
        </span>
        {index < authors.length - 1 && ","}
      </span>
    </Fragment>
  ))
}
