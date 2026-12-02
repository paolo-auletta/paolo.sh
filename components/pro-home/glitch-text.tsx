"use client"

import { useEffect, useRef, useState } from "react"

import styles from "./home.module.css"

const BLOCK_GLYPHS = ["░", "▒", "▓", "█"] as const
const LETTER_GLYPHS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
const TICK_MS = 38

type GlitchCell = {
  char: string
  glitch: boolean
}

type GlitchState = {
  settledText: string
  cells: GlitchCell[] | null
}

function hashStep(index: number, tick: number, seed: number) {
  let x = (index + 1) * 374761393 + (tick + 1) * 668265263 + seed * 1442695041
  x = (x ^ (x >>> 13)) * 1274126177
  return (x ^ (x >>> 16)) >>> 0
}

function buildFrame(
  fromText: string,
  toText: string,
  elapsed: number,
  durationMs: number,
  seed: number
): GlitchCell[] {
  const maxLen = Math.max(fromText.length, toText.length)
  const progress = Math.min(1, elapsed / durationMs)
  const tick = Math.floor(elapsed / TICK_MS)
  const cells: GlitchCell[] = []

  for (let i = 0; i < maxLen; i++) {
    const isExcess = i >= toText.length
    const slotRatio = maxLen > 1 ? i / (maxLen - 1) : 0
    const jitter = (hashStep(i, 0, seed) % 100) / 100
    const startRatio = isExcess ? 0.04 : slotRatio * 0.24
    const endRatio = isExcess
      ? Math.min(
          0.46,
          0.22 +
            ((i - toText.length) / Math.max(1, maxLen - toText.length)) * 0.2
        )
      : Math.min(1, 0.36 + slotRatio * 0.58 + jitter * 0.06)

    if (progress >= endRatio) {
      if (!isExcess) {
        cells.push({ char: toText[i], glitch: false })
      }
      continue
    }

    if (progress < startRatio) {
      if (i < fromText.length) {
        cells.push({ char: fromText[i], glitch: false })
      } else {
        cells.push({ char: BLOCK_GLYPHS[0], glitch: true })
      }
      continue
    }

    const localProgress = (progress - startRatio) / (endRatio - startRatio)
    const h = hashStep(i, tick, seed)

    // Excess characters dissolve quietly through light blocks without stray letters.
    if (isExcess) {
      const blockIndex = localProgress > 0.55 ? 0 : h % 2
      cells.push({ char: BLOCK_GLYPHS[blockIndex], glitch: true })
      continue
    }

    // Keep whitespace as a space so multi-word labels never fuse.
    if (toText[i] === " " && localProgress > 0.5) {
      cells.push({ char: " ", glitch: false })
      continue
    }

    const useLetter = localProgress > 0.72 ? h % 10 < 5 : h % 10 < 2

    if (useLetter) {
      const char = LETTER_GLYPHS[h % LETTER_GLYPHS.length]
      cells.push({ char, glitch: true })
    } else {
      const blockIndex =
        localProgress > 0.6
          ? 1 + (h % 3) // denser ▒ ▓ █ as the letter locks in
          : h % BLOCK_GLYPHS.length
      cells.push({ char: BLOCK_GLYPHS[blockIndex], glitch: true })
    }
  }

  return cells
}

export function GlitchText({
  text,
  instant = false,
  durationMs = 420,
}: {
  text: string
  instant?: boolean
  durationMs?: number
}) {
  const [state, setState] = useState<GlitchState>({
    settledText: text,
    cells: null,
  })
  const prevTextRef = useRef(text)
  const seedRef = useRef(1)

  useEffect(() => {
    const fromText = prevTextRef.current
    if (fromText === text) return
    prevTextRef.current = text

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    if (instant || reduceMotion) {
      const frameId = requestAnimationFrame(() => {
        setState({ settledText: text, cells: null })
      })
      return () => cancelAnimationFrame(frameId)
    }

    const seed = ++seedRef.current
    let startTime: number | null = null
    let lastTick = -1
    let frameId = 0

    const step = (now: number) => {
      if (startTime === null) startTime = now
      const elapsed = now - startTime

      if (elapsed >= durationMs) {
        setState({ settledText: text, cells: null })
        return
      }

      const tick = Math.floor(elapsed / TICK_MS)
      if (tick !== lastTick) {
        lastTick = tick
        setState({
          settledText: text,
          cells: buildFrame(fromText, text, elapsed, durationMs, seed),
        })
      }

      frameId = requestAnimationFrame(step)
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [text, instant, durationMs])

  const liveContent = instant
    ? text
    : state.cells
      ? state.cells.map((cell, index) =>
          cell.glitch ? (
            <span key={index} className={styles.glitchGlyph}>
              {cell.char}
            </span>
          ) : (
            <span key={index}>{cell.char}</span>
          )
        )
      : state.settledText

  return (
    <span className={styles.glitchWrap}>
      <span className={styles.srOnly}>{text}</span>
      <span className={styles.glitchSizer} aria-hidden="true">
        {text}
      </span>
      <span className={styles.glitchLive} aria-hidden="true">
        {liveContent}
      </span>
    </span>
  )
}
