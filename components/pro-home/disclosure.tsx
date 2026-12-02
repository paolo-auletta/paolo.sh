"use client"

import { type ReactNode, useId, useState } from "react"

import { proEntryDateClassName } from "./classes"
import styles from "./home.module.css"

type IndexExpandableItemProps = {
  lead: ReactNode
  role: string
  dates: string
  children: ReactNode
  expanded?: boolean
  onToggle?: () => void
  dataGroup?: string
}

export function IndexExpandableItem({
  lead,
  role,
  dates,
  children,
  expanded,
  onToggle,
  dataGroup,
}: IndexExpandableItemProps) {
  const [localOpen, setLocalOpen] = useState(false)
  const open = expanded ?? localOpen
  const panelId = useId()
  const nameId = useId()
  const roleId = useId()

  return (
    <li className={styles.indexRow} data-home-group={dataGroup}>
      <div className={styles.entrySummary}>
        <div className={styles.entryHeading}>
          <span id={nameId} className={styles.entryLead}>
            {lead}
          </span>
          <span className={proEntryDateClassName}>{dates}</span>
        </div>
        <button
          type="button"
          aria-labelledby={`${nameId} ${roleId}`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle ?? (() => setLocalOpen(!open))}
          className={`${styles.rowButton} text-sm text-pretty text-muted-foreground`}
        >
          <span id={roleId}>{role}</span>
        </button>
      </div>
      <div
        id={panelId}
        className={styles.detailPanel}
        data-open={open}
        inert={!open}
        aria-hidden={!open}
      >
        <div>
          <div
            className={`${styles.detailCopy} text-pretty text-muted-foreground`}
          >
            {children}
          </div>
        </div>
      </div>
    </li>
  )
}
