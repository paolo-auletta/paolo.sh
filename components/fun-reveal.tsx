"use client"

import { getImageProps } from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, type ReactNode } from "react"

import {
  cancelHomeIntro,
  readTheme,
  requestHomeIntro,
  skipHomeIntro,
} from "@/components/home/intro"
import {
  DAY_PAINTING,
  NIGHT_PAINTING,
  SCENE_LAYERS,
} from "@/components/home/scene-images"
import {
  isPlainClick,
  NAVIGATION_FALLBACK_MS,
  PAGE_OUT_MS,
} from "@/components/page-transition"
import {
  cancelFunReveal,
  prefersReducedMotion,
  requestFunReveal,
} from "@/components/paper-fill"

/** The scene waits under paper, then opens before its intro begins. */
export function FunRevealLink({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const router = useRouter()
  const busy = useRef(false)
  const fallback = useRef<number | undefined>(undefined)
  // An earlier visit's fallback must never cancel a later click.
  useEffect(() => () => window.clearTimeout(fallback.current), [])
  // Warm the browser's responsive candidate, rather than the unused raw painting.
  const warm = () => {
    router.prefetch("/fun")
    const theme = readTheme()
    const { props } = getImageProps(
      theme === "dark" ? NIGHT_PAINTING : DAY_PAINTING
    )
    const images = [
      { src: props.src, srcSet: props.srcSet, sizes: props.sizes },
      ...SCENE_LAYERS[theme].map((src) => ({
        src,
        srcSet: undefined,
        sizes: undefined,
      })),
    ]
    for (const props of images) {
      if (document.querySelector(`link[data-fun-warm="${props.src}"]`)) continue
      const link = document.createElement("link")
      link.rel = "preload"
      link.as = "image"
      if (props.srcSet) link.imageSrcset = props.srcSet
      if (props.sizes) link.imageSizes = props.sizes
      if (!props.srcSet) link.href = props.src
      link.dataset.funWarm = props.src
      document.head.append(link)
    }
  }
  return (
    <Link
      href="/fun"
      className={className}
      data-own-transition
      onPointerEnter={warm}
      onFocus={warm}
      onPointerDown={warm}
      onClick={(event) => {
        if (!isPlainClick(event)) return
        event.preventDefault()
        if (busy.current) return
        busy.current = true
        warm()
        if (
          prefersReducedMotion() ||
          (navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection?.saveData
        ) {
          skipHomeIntro()
        } else {
          requestHomeIntro()
          requestFunReveal()
        }
        document.documentElement.dataset.pageLeaving = ""
        window.setTimeout(() => router.push("/fun"), PAGE_OUT_MS)
        fallback.current = window.setTimeout(() => {
          if (location.pathname === "/fun") return
          busy.current = false
          cancelHomeIntro()
          cancelFunReveal()
          delete document.documentElement.dataset.pageLeaving
        }, NAVIGATION_FALLBACK_MS)
      }}
    >
      {children}
    </Link>
  )
}
