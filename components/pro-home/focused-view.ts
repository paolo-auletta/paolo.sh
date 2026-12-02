"use client"

import {
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { flushSync } from "react-dom"

export type FocusedViewId = "experience" | "research"

export type ViewSlotRefs = {
  hash: string
  sectionRef: RefObject<HTMLElement | null>
  headingRef: RefObject<HTMLHeadingElement | null>
  fallbackTriggerRef: RefObject<HTMLElement | null>
}

export type FocusedViewState = {
  activeView: FocusedViewId | null
  busy: boolean
  reveal: boolean
  headingView: FocusedViewId | null
  instantHeading: boolean
  revision: number
}

type ActiveTransition = {
  targetView: FocusedViewId | null
  animations: Animation[]
  headingTimer: number | null
}

type UseFocusedViewOptions = {
  rootRef: RefObject<HTMLElement | null>
  views: Record<FocusedViewId, ViewSlotRefs>
  onInstantView?: (targetView: FocusedViewId | null) => void
  onBeforeClose?: (closingView: FocusedViewId) => void
  onBeforeSwapToFocused?: (targetView: FocusedViewId) => void
  onRevealFocused?: (targetView: FocusedViewId) => void
}

const OPEN_OUTGOING_MS = 165
const CLOSE_OUTGOING_MS = 205
const OPEN_GLIDE_MS = 490
const CLOSE_GLIDE_MS = 360
const OPEN_HEADING_OFFSET_MS = 190
const CLOSE_HEADING_OFFSET_MS = 180
const BACK_FADE_MS = 170
const BACK_FADE_OFFSET_MS = 100
const GROUP_SETTLE_MS = 250
const GROUP_STAGGER_MS = 65
const OVERVIEW_RETURN_FADE_MS = 175
const OVERVIEW_RETURN_OFFSET_MS = 75

export function useFocusedView({
  rootRef,
  views,
  onInstantView,
  onBeforeClose,
  onBeforeSwapToFocused,
  onRevealFocused,
}: UseFocusedViewOptions) {
  const [state, setState] = useState<FocusedViewState>({
    activeView: null,
    busy: false,
    reveal: false,
    headingView: null,
    instantHeading: false,
    revision: 0,
  })

  const transitionRef = useRef<ActiveTransition | null>(null)
  const overviewScrollRef = useRef(0)
  const focusPendingRef = useRef<FocusedViewId | "trigger" | null>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const lastFocusedViewRef = useRef<FocusedViewId | null>(null)

  function hashToView(hash: string): FocusedViewId | null {
    if (hash === views.experience.hash) return "experience"
    if (hash === views.research.hash) return "research"
    return null
  }

  function cancelTransition(active: ActiveTransition | null) {
    if (!active) return
    if (active.headingTimer !== null) {
      window.clearTimeout(active.headingTimer)
      active.headingTimer = null
    }
    active.animations.forEach((animation) => animation.cancel())
  }

  function setInstantView(targetView: FocusedViewId | null) {
    focusPendingRef.current = targetView ?? "trigger"
    if (targetView) lastFocusedViewRef.current = targetView
    onInstantView?.(targetView)
    setState((previous) => ({
      activeView: targetView,
      busy: false,
      reveal: false,
      headingView: targetView,
      instantHeading: true,
      revision: previous.revision + 1,
    }))
  }

  async function changeView(targetView: FocusedViewId | null, instant = false) {
    const root = rootRef.current
    const active = transitionRef.current
    const currentView = active ? active.targetView : state.activeView

    if (!root || (!instant && currentView === targetView)) return

    // Switching directly between two focused views or while a transition is running: snap cleanly.
    const isCrossView = currentView !== null && targetView !== null
    const risingView = targetView ?? currentView
    const section = risingView ? views[risingView].sectionRef.current : null
    if (!section) return

    if (targetView !== null && state.activeView === null && !active) {
      overviewScrollRef.current = window.scrollY
    }
    const scrollTarget = targetView !== null ? 0 : overviewScrollRef.current

    if (
      active ||
      instant ||
      isCrossView ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      transitionRef.current = null
      cancelTransition(active)
      flushSync(() => setInstantView(targetView))
      window.scrollTo({ top: scrollTarget, behavior: "instant" })
      return
    }

    const opening = targetView !== null
    const viewId = risingView!
    const otherView: FocusedViewId =
      viewId === "experience" ? "research" : "experience"

    if (opening) {
      lastFocusedViewRef.current = viewId
    }

    const easing = getComputedStyle(root)
      .getPropertyValue("--ease-out-strong")
      .trim()
    const run: ActiveTransition = {
      targetView,
      animations: [],
      headingTimer: null,
    }
    transitionRef.current = run

    function play(
      elements: Iterable<Element>,
      keyframes: Keyframe[],
      duration: number,
      delay = 0
    ) {
      const animations = Array.from(elements, (element) =>
        element.animate(keyframes, { duration, delay, easing, fill: "both" })
      )
      run.animations.push(...animations)
      return animations
    }

    const fadeOut: Keyframe[] = [{ opacity: 1 }, { opacity: 0 }]
    const fadeIn: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }]

    if (
      !opening &&
      document.activeElement === views[viewId].headingRef.current
    ) {
      views[viewId].headingRef.current?.blur()
    }

    flushSync(() => {
      if (!opening) onBeforeClose?.(viewId)
      setState((previous) => ({ ...previous, busy: true }))
    })

    const outgoingSelector = opening
      ? `[data-home-overview], [data-home-section="${otherView}"], [data-home-trigger="${viewId}"], [data-home-footer]`
      : `[data-home-group="${viewId}"], [data-home-back="${viewId}"]`

    const outgoing = play(
      root.querySelectorAll(outgoingSelector),
      fadeOut,
      opening ? OPEN_OUTGOING_MS : CLOSE_OUTGOING_MS
    )
    const closingSubtree = opening
      ? []
      : section.getAnimations({ subtree: true })

    await Promise.allSettled(
      [...outgoing, ...closingSubtree].map((animation) => animation.finished)
    )
    if (transitionRef.current !== run) return

    // Change the layout, scroll offset and inverse transform before the next paint.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    if (transitionRef.current !== run) return

    const before = section.getBoundingClientRect()
    flushSync(() => {
      if (opening) onBeforeSwapToFocused?.(viewId)
      setState((previous) => ({ ...previous, activeView: targetView }))
    })
    window.scrollTo({ top: scrollTarget, behavior: "instant" })
    const after = section.getBoundingClientRect()
    const offset = Math.max(before.top, -before.height) - after.top
    const glideTime = opening ? OPEN_GLIDE_MS : CLOSE_GLIDE_MS

    const glide = play(
      [section],
      [{ transform: `translateY(${offset}px)` }, { transform: "none" }],
      glideTime
    )

    outgoing.forEach((animation) => animation.cancel())

    // Trigger the glitch heading decode as the section arrives.
    const headingDelay = Math.max(
      0,
      glideTime - (opening ? OPEN_HEADING_OFFSET_MS : CLOSE_HEADING_OFFSET_MS)
    )
    run.headingTimer = window.setTimeout(() => {
      if (transitionRef.current !== run) return
      run.headingTimer = null
      setState((previous) => ({
        ...previous,
        headingView: targetView,
        instantHeading: false,
      }))
    }, headingDelay)

    const incoming = opening
      ? [
          ...play(
            root.querySelectorAll(`[data-home-back="${viewId}"]`),
            fadeIn,
            BACK_FADE_MS,
            glideTime - BACK_FADE_OFFSET_MS
          ),
          ...Array.from(
            root.querySelectorAll(`[data-home-group="${viewId}"]`),
            (element, index) =>
              play(
                [element],
                [
                  {
                    opacity: 0,
                    transform: "translateY(var(--settle-distance))",
                  },
                  { opacity: 1, transform: "none" },
                ],
                GROUP_SETTLE_MS,
                glideTime + index * GROUP_STAGGER_MS
              )
          ).flat(),
        ]
      : play(
          root.querySelectorAll(
            `[data-home-overview], [data-home-section="${otherView}"], [data-home-trigger="${viewId}"], [data-home-footer]`
          ),
          fadeIn,
          OVERVIEW_RETURN_FADE_MS,
          glideTime - OVERVIEW_RETURN_OFFSET_MS
        )

    if (opening) {
      await Promise.allSettled(glide.map((animation) => animation.finished))
      if (transitionRef.current !== run) return
      flushSync(() => {
        onRevealFocused?.(viewId)
        setState((previous) => ({ ...previous, reveal: true }))
      })
    }

    const details = section.getAnimations({ subtree: true })
    await Promise.allSettled(
      [...glide, ...incoming, ...details].map((animation) => animation.finished)
    )
    if (transitionRef.current !== run) return

    if (run.headingTimer !== null) {
      window.clearTimeout(run.headingTimer)
      run.headingTimer = null
    }
    transitionRef.current = null
    run.animations.forEach((animation) => animation.cancel())
    focusPendingRef.current = targetView ?? "trigger"
    setState((previous) => ({
      ...previous,
      busy: false,
      reveal: false,
      headingView: targetView,
      instantHeading: false,
    }))
  }

  function openView(targetView: FocusedViewId, triggerEl?: HTMLElement | null) {
    if (triggerEl) lastTriggerRef.current = triggerEl
    window.history.pushState(
      { homeView: targetView },
      "",
      views[targetView].hash
    )
    void changeView(targetView)
  }

  function closeView() {
    const currentView = transitionRef.current?.targetView ?? state.activeView
    if (!currentView) return
    if (window.history.state?.homeView === currentView) {
      window.history.back()
    } else {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      )
      void changeView(null)
    }
  }

  const initializeHash = useEffectEvent(() => {
    const initialView = hashToView(window.location.hash)
    if (initialView) void changeView(initialView, true)
  })

  const syncHistory = useEffectEvent(() => {
    if (window.location.pathname === "/") {
      void changeView(hashToView(window.location.hash))
    }
  })

  const escape = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.key === "Escape" &&
      !event.defaultPrevented &&
      hashToView(window.location.hash) !== null
    ) {
      event.preventDefault()
      closeView()
    }
  })

  const reduceMotion = useEffectEvent((event: MediaQueryListEvent) => {
    if (event.matches && transitionRef.current) {
      void changeView(transitionRef.current.targetView, true)
    }
  })

  useLayoutEffect(() => {
    // Restore the overview's scroll position in the same frame as the layout swap.
    const history = window.history
    const previousRestoration = history.scrollRestoration
    history.scrollRestoration = "manual"
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    let mounted = true

    if (
      window.location.hash === "#experience" ||
      window.location.hash === "#research"
    ) {
      // The URL fragment is available only on the client.
      queueMicrotask(() => {
        if (mounted) initializeHash()
      })
    }

    window.addEventListener("popstate", syncHistory)
    window.addEventListener("hashchange", syncHistory)
    window.addEventListener("keydown", escape)
    media.addEventListener("change", reduceMotion)
    return () => {
      mounted = false
      window.removeEventListener("popstate", syncHistory)
      window.removeEventListener("hashchange", syncHistory)
      window.removeEventListener("keydown", escape)
      media.removeEventListener("change", reduceMotion)
      history.scrollRestoration = previousRestoration
      const active = transitionRef.current
      transitionRef.current = null
      if (active) {
        if (active.headingTimer !== null) {
          window.clearTimeout(active.headingTimer)
        }
        active.animations.forEach((animation) => animation.cancel())
      }
    }
  }, [])

  useLayoutEffect(() => {
    if (!state.busy && focusPendingRef.current) {
      const target = focusPendingRef.current
      focusPendingRef.current = null
      if (target === "trigger") {
        const lastView = lastFocusedViewRef.current
        const fallback = lastView
          ? views[lastView].fallbackTriggerRef.current
          : null
        const destination =
          lastTriggerRef.current && lastTriggerRef.current.isConnected
            ? lastTriggerRef.current
            : fallback
        destination?.focus({ preventScroll: true })
      } else {
        views[target].headingRef.current?.focus({ preventScroll: true })
      }
    }
  }, [state, views])

  return {
    ...state,
    openView,
    closeView,
  }
}
