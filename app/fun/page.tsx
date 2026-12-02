"use client"

import { motion, useReducedMotion } from "motion/react"
import { useTheme } from "next-themes"
import Image from "next/image"
import Link from "next/link"
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import {
  MoviesGhost,
  MusicGhost,
  usePinnedCardWidth,
} from "@/components/archive-ghost"
import {
  PreviewLinkCard,
  PreviewLinkCardContent,
  PreviewLinkCardImage,
  PreviewLinkCardTrigger,
} from "@/components/preview-link-card"
import { watchDoubleClicks } from "@/components/home/double-click"
import { GiantNight } from "@/components/home/giant-night"
import { readTheme, useHomeIntro, useHomeTheme } from "@/components/home/intro"
import { SkyScene } from "@/components/home/sky-scene"
import { EASE, entranceTransition, fadeUp } from "@/components/motion/entrance"
import { ARRIVE_MS, arriveHome } from "@/components/paper-fill"
import { FALLBACK_MOVIE_TITLE } from "@/lib/letterboxd"
import { FALLBACK_ALBUM_TITLE } from "@/lib/music/fallback"
import { cn } from "@/lib/utils"

const externalLinkProps = {
  target: "_blank",
  rel: "noreferrer",
} as const

/**
 * The scene behind the copy: the seaplane's sky by day, the Giant's night in
 * dark mode. The server can't know the theme, so it sends the day scene,
 * hidden from dark mode by CSS until the script has swapped the night in.
 * Only the theme the page loaded in plays its intro; switching themes
 * afterwards lands on the other scene already settled.
 */
function HomeScene({
  playIntro,
  onReveal,
}: {
  playIntro: boolean
  onReveal: () => void
}) {
  const { theme, intro } = useHomeTheme()

  if (theme === "dark") {
    return <GiantNight playIntro={playIntro && intro} onReveal={onReveal} />
  }
  return (
    <div className="dark:hidden">
      <SkyScene
        playIntro={playIntro && intro}
        // In dark mode this scene exists for one hidden pass before the
        // night replaces it: the copy is not its to reveal.
        onReveal={() => {
          if (readTheme() === "light") onReveal()
        }}
      />
    </div>
  )
}

/**
 * Links are the only dark text in the copy. A faint underline marks them,
 * filling in on hover.
 */
const inlineLinkClassName =
  "inline cursor-pointer font-medium whitespace-nowrap text-primary underline decoration-muted-foreground/12 decoration-1 underline-offset-3 transition-all hover:decoration-muted-foreground"

/**
 * Asides (what I'm listening to and watching): titles of works, set in
 * italics in the sentence's own grey, with a faint underline that darkens on
 * hover. Still links, with a preview on hover.
 */
const asideLinkClassName =
  "inline cursor-pointer whitespace-nowrap italic underline decoration-muted-foreground/30 decoration-1 underline-offset-3 transition-colors hover:text-foreground hover:decoration-foreground/50"

/**
 * An artwork preview is the picture as its page pins it: a square-cornered
 * frame with a hairline border, the size of a pinned card there. Clicking
 * through carries it onto that page (components/motion/carried-cover.ts).
 */
const artworkCardClassName = "rounded-none border-border/70 shadow-sm"

// Render previews only after mounting, without setting state in an effect.
const subscribeMounted = () => () => {}

type LinkPreviewProps = {
  children: ReactNode
  height: number
  href: string
  internal?: boolean
  /** A quieter aside link instead of a regular one. */
  quiet?: boolean
  src?: string
  width: number
}

function LinkPreview({
  children,
  height,
  href,
  internal = false,
  quiet = false,
  src,
  width,
}: LinkPreviewProps) {
  const { resolvedTheme } = useTheme()
  const isMounted = useSyncExternalStore(
    subscribeMounted,
    () => true,
    () => false
  )

  const className = quiet ? asideLinkClassName : inlineLinkClassName
  const trigger = internal ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <a href={href} {...externalLinkProps} className={className}>
      {children}
    </a>
  )

  // Artwork-backed previews stay plain links until their cover has loaded,
  // otherwise the card would fall back to a screenshot of an internal route.
  // Screenshots wait for the resolved theme so only one variant is requested.
  if ((internal && !src) || (!src && !isMounted)) {
    return trigger
  }

  return (
    <PreviewLinkCard
      closeDelay={80}
      colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
      height={height}
      href={href}
      openDelay={140}
      src={src}
      width={width}
    >
      <PreviewLinkCardTrigger>{trigger}</PreviewLinkCardTrigger>
      <PreviewLinkCardContent
        className={cn(
          "border-border/70 bg-background p-0",
          internal && artworkCardClassName
        )}
        side="top"
        {...(internal ? { "data-carry": "" } : externalLinkProps)}
      >
        <PreviewLinkCardImage className="block h-auto" />
      </PreviewLinkCardContent>
    </PreviewLinkCard>
  )
}

/** `row`: for the film, its row in /movies' diary list, if it is there. */
type Latest = { title?: string; image?: string; row?: number }

/**
 * The latest album and film, fetched once per visit. Coming back to the
 * homepage reuses them, so the copy never flickers back to the fallbacks.
 */
const latest: {
  movie?: Latest
  music?: Latest
  request?: Promise<void>
} = {}

function loadLatest() {
  latest.request ??= Promise.all([
    fetch("/api/letterboxd/latest")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load latest Letterboxd movie")
        }
        return response.json() as Promise<{
          posterUrl?: string
          row?: number
          title?: string
        }>
      })
      .then((movie) => {
        latest.movie = {
          title: movie.title,
          image: movie.posterUrl,
          row: movie.row,
        }
      })
      .catch(() => {
        // Keep the fallback copy when the feed is unavailable.
      }),
    fetch("/api/music/latest")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load latest music recap")
        }
        return response.json() as Promise<{
          album?: string
          artworkUrl?: string
        }>
      })
      .then((music) => {
        latest.music = { title: music.album, image: music.artworkUrl }
      })
      .catch(() => {
        // Keep the fallback copy when the recap is unavailable.
      }),
  ]).then(() => {
    // Warm the covers so the first hover card opens fully drawn.
    for (const src of [latest.movie?.image, latest.music?.image]) {
      if (src) new window.Image().src = src
    }
  })
  return latest.request
}

/**
 * A small note at the foot of the scene: what a double click does there.
 * Light on the day's grass, the copy's own ink at night; out of the way of
 * clicks. Once someone has tried it, it has said its piece and fades away.
 * Leaving the page, it goes with the copy (data-home-copy).
 */
function DoubleClickHint({ isRevealed }: { isRevealed: boolean }) {
  const { theme } = useHomeTheme()
  const prefersReducedMotion = useReducedMotion() ?? false
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    if (!isRevealed || isDismissed || prefersReducedMotion) return
    return watchDoubleClicks(() => setIsDismissed(true), { touch: true })
  }, [isRevealed, isDismissed, prefersReducedMotion])

  // Reduced motion keeps the plane and the beams still: nothing to call.
  if (prefersReducedMotion) return null

  const isShown = isRevealed && !isDismissed

  return (
    <div
      data-home-copy
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-5 z-10 select-none sm:bottom-6"
    >
      <motion.p
        className="text-center font-mono text-[11px] tracking-wide text-white/90 [text-shadow:0_1px_4px_oklch(0.25_0.05_140/0.5)] dark:text-foreground/55 dark:[text-shadow:none]"
        initial={{ opacity: 0, filter: "blur(0px)", y: 0 }}
        animate={
          isShown
            ? { opacity: 1, filter: "blur(0px)", y: 0 }
            : isDismissed
              ? { opacity: 0, filter: "blur(4px)", y: 4 }
              : { opacity: 0 }
        }
        transition={
          isDismissed
            ? { duration: 0.6, ease: EASE }
            : { duration: 1.2, delay: isShown ? 1.6 : 0, ease: EASE }
        }
      >
        {theme === "dark"
          ? "double-click anywhere, he\u2019ll light the way"
          : "double-click the sky, the plane will come"}
      </motion.p>
    </div>
  )
}

export default function Page() {
  const playIntro = useHomeIntro()
  // Coming back from another page: the scene starts all paper and the paper
  // draws back in to the copy. Set before the scene draws its first frame.
  const [arriving] = useState(() => {
    if (playIntro || typeof window === "undefined") return false
    arriveHome()
    return true
  })
  const [isRevealed, setIsRevealed] = useState(!playIntro)
  const prefersReducedMotion = useReducedMotion() ?? false
  const [latestMovie, setLatestMovie] = useState(() => latest.movie)
  const [latestMusic, setLatestMusic] = useState(() => latest.music)
  const latestMovieTitle = latestMovie?.title || FALLBACK_MOVIE_TITLE
  const latestMoviePoster = latestMovie?.image
  const latestMusicTitle = latestMusic?.title || FALLBACK_ALBUM_TITLE
  const latestMusicArtwork = latestMusic?.image
  const musicGhostRef = useRef<HTMLDivElement>(null)
  // The album and film previews open at their pinned cards' size. Their
  // pictures sit inside the frame's 1px border; posters are 2:3.
  const cardWidth = usePinnedCardWidth(musicGhostRef, 152)
  const coverSize = cardWidth - 2
  const posterHeight = cardWidth * 1.5 - 2

  useEffect(() => {
    if (latest.movie && latest.music) return
    let isMounted = true
    loadLatest().then(() => {
      if (!isMounted) return
      setLatestMovie(latest.movie)
      setLatestMusic(latest.music)
    })
    return () => {
      isMounted = false
    }
  }, [])

  const entranceInitial = playIntro || arriving ? "hidden" : false
  const entranceAnimate = isRevealed ? "visible" : "hidden"
  // Arriving, the copy waits for the paper to have mostly drawn back, then
  // settles onto it: quicker and closer together than the intro's entrance.
  const copyTransition = (delay: number) =>
    playIntro
      ? entranceTransition(delay)
      : arriving && !prefersReducedMotion
        ? {
            duration: 0.55,
            delay: (ARRIVE_MS / 1000) * 0.8 + delay * 0.35,
            ease: EASE,
          }
        : { duration: 0 }
  const entrance = (delay: number) => ({
    "data-home-fallback": true,
    variants: fadeUp,
    initial: entranceInitial,
    animate: entranceAnimate,
    transition: copyTransition(delay),
  })

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <HomeScene playIntro={playIntro} onReveal={() => setIsRevealed(true)} />
      {/* Where the album and the film will lie on their pages. */}
      <MusicGhost ref={musicGhostRef} />
      {latestMovie?.row !== undefined && <MoviesGhost row={latestMovie.row} />}
      <div
        data-home-copy
        className="relative z-10 flex flex-1 flex-col items-center [justify-content:safe_center] pt-[9svh] pb-[12svh] sm:pt-14 sm:pb-[40svh] md:pt-16"
      >
        <section className="w-full px-6 sm:px-10 md:px-16 lg:px-20">
          <div
            data-paper-keep
            className="mx-auto flex max-w-xl flex-col gap-8 text-base lg:max-w-[40rem]"
          >
            <div className="relative flex flex-col gap-4">
              <motion.div
                data-paper-keep
                className="relative h-24 w-24 overflow-hidden sm:h-26 sm:w-26 lg:absolute lg:top-1 lg:right-[calc(100%+1.5rem)]"
                {...entrance(0)}
              >
                {/* One photo by day, another by night. The theme is only
                    known on the client, so both ship and CSS picks one. */}
                <Image
                  src="/paolo-child.jpeg"
                  alt="Paolo as a child, in the snow"
                  fill
                  className="object-cover object-center dark:hidden"
                  sizes="(min-width: 640px) 104px, 96px"
                  priority
                />
                <Image
                  src="/paolo-child-night.jpeg"
                  alt="Paolo as a child, at home"
                  fill
                  className="hidden object-cover object-[center_30%] dark:block"
                  sizes="(min-width: 640px) 104px, 96px"
                />
              </motion.div>
              <div className="flex flex-col gap-2 leading-relaxed">
                <motion.h1 className="font-medium" {...entrance(0)}>
                  <span className="text-muted-foreground">Ciao, I&apos;m </span>
                  <span>Paolo</span>
                </motion.h1>
                <motion.p className="text-muted-foreground" {...entrance(0.15)}>
                  Recently, I&apos;ve also been listening to{" "}
                  <LinkPreview
                    height={coverSize}
                    href="/music"
                    internal
                    quiet
                    src={latestMusicArtwork}
                    width={coverSize}
                  >
                    {latestMusicTitle}
                  </LinkPreview>
                  , and watching{" "}
                  <LinkPreview
                    height={posterHeight}
                    href="/movies"
                    internal
                    quiet
                    src={latestMoviePoster}
                    width={coverSize}
                  >
                    {latestMovieTitle}
                  </LinkPreview>
                  .
                </motion.p>
              </div>
              <motion.p
                className="text-sm text-muted-foreground"
                {...entrance(0.3)}
              >
                <Link
                  href="/"
                  className="font-medium underline decoration-muted-foreground/25 decoration-1 underline-offset-3 transition-colors hover:text-foreground hover:decoration-foreground/50"
                >
                  Back to boring
                </Link>
              </motion.p>
            </div>
          </div>
        </section>
      </div>
      <DoubleClickHint isRevealed={isRevealed} />
    </div>
  )
}
