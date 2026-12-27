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
export type FocusedAnchorId = "projects"

export type ViewSlotRefs = {
  hash: string
  sectionRef: RefObject<HTMLElement | null>
  headingRef: RefObject<HTMLHeadingElement | null>
  fallbackTriggerRef: RefObject<HTMLElement | null>
}

export type ViewAnchorRefs = {
  hash: string
  view: FocusedViewId
  sectionRef: RefObject<HTMLElement | null>
  headingRef: RefObject<HTMLHeadingElement | null>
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
  targetAnchor: FocusedAnchorId | null
  animations: Animation[]
  headingTimer: number | null
}

type FocusDestination =
  | { kind: "trigger" }
  | { kind: "view"; view: FocusedViewId }
  | { kind: "anchor"; anchor: FocusedAnchorId }

type UseFocusedViewOptions = {
  rootRef: RefObject<HTMLElement | null>
  views: Record<FocusedViewId, ViewSlotRefs>
  anchors?: Partial<Record<FocusedAnchorId, ViewAnchorRefs>>
  onInstantView?: (
    targetView: FocusedViewId | null,
    targetAnchor: FocusedAnchorId | null
  ) => void
  onBeforeClose?: (closingView: FocusedViewId) => void
  onBeforeSwapToFocused?: (
    targetView: FocusedViewId,
    targetAnchor: FocusedAnchorId | null
  ) => void
  onRevealFocused?: (targetView: FocusedViewId) => void
}

const OPEN_OUTGOING_MS = 165
const OPEN_ANCHOR_OUTGOING_MS = 130
const CLOSE_OUTGOING_MS = 205
const OPEN_GLIDE_MS = 490
const OPEN_ANCHOR_GLIDE_MS = 320
const CLOSE_GLIDE_MS = 360
const OPEN_HEADING_OFFSET_MS = 190
const CLOSE_HEADING_OFFSET_MS = 180
const BACK_FADE_MS = 170
const BACK_FADE_OFFSET_MS = 100
const GROUP_SETTLE_MS = 250
const GROUP_STAGGER_MS = 65
const ANCHOR_ENTER_MS = 280
const ANCHOR_ENTER_OFFSET_PX = 16
const ANCHOR_DETAIL_FADE_MS = 200
const OVERVIEW_RETURN_FADE_MS = 175
const OVERVIEW_RETURN_OFFSET_MS = 75

function computeAnchorScroll(
  root: HTMLElement,
  anchorEl: HTMLElement | null
): number {
  if (!anchorEl) return 0
  const topPad = parseFloat(getComputedStyle(root).paddingTop) || 0
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  )
  const targetTop =
    window.scrollY + anchorEl.getBoundingClientRect().top - topPad
  return Math.min(maxScroll, Math.max(0, targetTop))
}

export function useFocusedView({
  rootRef,
  views,
  anchors,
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
  const activeAnchorRef = useRef<FocusedAnchorId | null>(null)
  const overviewScrollRef = useRef(0)
  const focusPendingRef = useRef<FocusDestination | null>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const lastFocusedViewRef = useRef<FocusedViewId | null>(null)

  function hashToTarget(hash: string): {
    view: FocusedViewId | null
    anchor: FocusedAnchorId | null
  } {
    if (anchors) {
      for (const [anchorId, slot] of Object.entries(anchors) as [
        FocusedAnchorId,
        ViewAnchorRefs | undefined,
      ][]) {
        if (slot && hash === slot.hash) {
          return { view: slot.view, anchor: anchorId }
        }
      }
    }
    if (hash === views.experience.hash) {
      return { view: "experience", anchor: null }
    }
    if (hash === views.research.hash) {
      return { view: "research", anchor: null }
    }
    return { view: null, anchor: null }
  }

  function cancelTransition(active: ActiveTransition | null) {
    if (!active) return
    if (active.headingTimer !== null) {
      window.clearTimeout(active.headingTimer)
      active.headingTimer = null
    }
    active.animations.forEach((animation) => animation.cancel())
  }

  function setInstantView(
    targetView: FocusedViewId | null,
    targetAnchor: FocusedAnchorId | null = null
  ) {
    activeAnchorRef.current = targetAnchor
    focusPendingRef.current = targetAnchor
      ? { kind: "anchor", anchor: targetAnchor }
      : targetView
        ? { kind: "view", view: targetView }
        : { kind: "trigger" }
    if (targetView) lastFocusedViewRef.current = targetView
    onInstantView?.(targetView, targetAnchor)
    setState((previous) => ({
      activeView: targetView,
      busy: false,
      reveal: false,
      headingView: targetView,
      instantHeading: true,
      revision: previous.revision + 1,
    }))
  }

  async function changeView(
    targetView: FocusedViewId | null,
    instant = false,
    targetAnchor: FocusedAnchorId | null = null
  ) {
    const root = rootRef.current
    const active = transitionRef.current
    const currentView = active ? active.targetView : state.activeView
    const currentAnchor = active ? active.targetAnchor : activeAnchorRef.current

    if (
      !root ||
      (!instant && currentView === targetView && currentAnchor === targetAnchor)
    ) {
      return
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    // Already inside the same focused view, moving between top and an anchor.
    if (!active && currentView !== null && currentView === targetView) {
      activeAnchorRef.current = targetAnchor
      const anchorSlot = targetAnchor ? anchors?.[targetAnchor] : undefined
      const targetScroll = targetAnchor
        ? computeAnchorScroll(root, anchorSlot?.sectionRef.current ?? null)
        : 0
      window.scrollTo({
        top: targetScroll,
        behavior: instant || reducedMotion ? "instant" : "smooth",
      })
      const heading = targetAnchor
        ? anchorSlot?.headingRef.current
        : views[targetView].headingRef.current
      heading?.focus({ preventScroll: true })
      return
    }

    // Switching directly between two focused views or while a transition is running: snap cleanly.
    const isCrossView = currentView !== null && targetView !== null
    const risingView = targetView ?? currentView
    const section = risingView ? views[risingView].sectionRef.current : null
    if (!section) return

    if (targetView !== null && state.activeView === null && !active) {
      overviewScrollRef.current = window.scrollY
    }

    if (active || instant || isCrossView || reducedMotion) {
      transitionRef.current = null
      cancelTransition(active)
      flushSync(() => setInstantView(targetView, targetAnchor))
      const anchorEl = targetAnchor
        ? (anchors?.[targetAnchor]?.sectionRef.current ?? null)
        : null
      const scrollTarget =
        targetView !== null
          ? computeAnchorScroll(root, anchorEl)
          : overviewScrollRef.current
      window.scrollTo({ top: scrollTarget, behavior: "instant" })
      return
    }

    const opening = targetView !== null
    const openingToAnchor = opening && targetAnchor !== null
    const viewId = risingView!
    const otherView: FocusedViewId =
      viewId === "experience" ? "research" : "experience"

    if (opening) {
      lastFocusedViewRef.current = viewId
    }
    activeAnchorRef.current = targetAnchor

    const easing = getComputedStyle(root)
      .getPropertyValue("--ease-out-strong")
      .trim()
    const run: ActiveTransition = {
      targetView,
      targetAnchor,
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

    if (!opening) {
      const activeHeading = currentAnchor
        ? anchors?.[currentAnchor]?.headingRef.current
        : views[viewId].headingRef.current
      if (document.activeElement === activeHeading) {
        activeHeading?.blur()
      }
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
      opening
        ? openingToAnchor
          ? OPEN_ANCHOR_OUTGOING_MS
          : OPEN_OUTGOING_MS
        : CLOSE_OUTGOING_MS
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
      if (opening) onBeforeSwapToFocused?.(viewId, targetAnchor)
      setState((previous) => ({
        ...previous,
        activeView: targetView,
        // Remount expanded items already open when jumping straight to an anchor
        // so the target scroll offset is exact on the first frame.
        revision: openingToAnchor ? previous.revision + 1 : previous.revision,
      }))
    })
    const anchorSection = targetAnchor
      ? (anchors?.[targetAnchor]?.sectionRef.current ?? null)
      : null
    const scrollTarget = opening
      ? computeAnchorScroll(root, anchorSection)
      : overviewScrollRef.current
    window.scrollTo({ top: scrollTarget, behavior: "instant" })
    const after = section.getBoundingClientRect()
    const offset = Math.max(before.top, -before.height) - after.top
    const glideTime = opening
      ? openingToAnchor
        ? OPEN_ANCHOR_GLIDE_MS
        : OPEN_GLIDE_MS
      : CLOSE_GLIDE_MS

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
      ? openingToAnchor
        ? [
            ...play(
              root.querySelectorAll(`[data-home-back="${viewId}"]`),
              fadeIn,
              BACK_FADE_MS,
              Math.max(0, glideTime - BACK_FADE_MS)
            ),
            ...play(
              section.querySelectorAll('[data-open="true"]'),
              fadeIn,
              ANCHOR_DETAIL_FADE_MS,
              60
            ),
            ...(anchorSection
              ? play(
                  [anchorSection],
                  [
                    {
                      opacity: 0,
                      transform: `translateY(${ANCHOR_ENTER_OFFSET_PX}px)`,
                    },
                    { opacity: 1, transform: "none" },
                  ],
                  ANCHOR_ENTER_MS,
                  20
                )
              : []),
            ...Array.from(
              root.querySelectorAll(`[data-home-group="${viewId}"]`)
            )
              .filter((element) => element !== anchorSection)
              .flatMap((element, index) =>
                play(
                  [element],
                  [
                    {
                      opacity: 0,
                      transform: "translateY(var(--settle-distance))",
                    },
                    { opacity: 1, transform: "none" },
                  ],
                  220,
                  40 + index * 40
                )
              ),
          ]
        : [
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

    if (opening && !openingToAnchor) {
      await Promise.allSettled(glide.map((animation) => animation.finished))
      if (transitionRef.current !== run) return
      flushSync(() => {
        onRevealFocused?.(viewId)
        setState((previous) => ({ ...previous, reveal: true }))
      })
    }

    const details = openingToAnchor
      ? []
      : section.getAnimations({ subtree: true })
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
    focusPendingRef.current = targetAnchor
      ? { kind: "anchor", anchor: targetAnchor }
      : targetView
        ? { kind: "view", view: targetView }
        : { kind: "trigger" }
    setState((previous) => ({
      ...previous,
      busy: false,
      reveal: false,
      headingView: targetView,
      instantHeading: false,
    }))
  }

  function openView(
    targetView: FocusedViewId,
    triggerEl?: HTMLElement | null,
    targetAnchor: FocusedAnchorId | null = null
  ) {
    if (triggerEl) lastTriggerRef.current = triggerEl
    const hash = targetAnchor
      ? (anchors?.[targetAnchor]?.hash ?? views[targetView].hash)
      : views[targetView].hash
    window.history.pushState({ homeView: targetView }, "", hash)
    void changeView(targetView, false, targetAnchor)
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
    const { view, anchor } = hashToTarget(window.location.hash)
    if (view) void changeView(view, true, anchor)
  })

  const syncHistory = useEffectEvent(() => {
    if (window.location.pathname === "/") {
      const { view, anchor } = hashToTarget(window.location.hash)
      void changeView(view, false, anchor)
    }
  })

  const escape = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.key === "Escape" &&
      !event.defaultPrevented &&
      hashToTarget(window.location.hash).view !== null
    ) {
      event.preventDefault()
      closeView()
    }
  })

  const reduceMotion = useEffectEvent((event: MediaQueryListEvent) => {
    if (event.matches && transitionRef.current) {
      void changeView(
        transitionRef.current.targetView,
        true,
        transitionRef.current.targetAnchor
      )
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
      window.location.hash === "#projects" ||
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
      if (target.kind === "trigger") {
        const lastView = lastFocusedViewRef.current
        const fallback = lastView
          ? views[lastView].fallbackTriggerRef.current
          : null
        const destination =
          lastTriggerRef.current && lastTriggerRef.current.isConnected
            ? lastTriggerRef.current
            : fallback
        destination?.focus({ preventScroll: true })
      } else if (target.kind === "anchor") {
        anchors?.[target.anchor]?.headingRef.current?.focus({
          preventScroll: true,
        })
      } else {
        views[target.view].headingRef.current?.focus({ preventScroll: true })
      }
    }
  }, [anchors, state, views])

  return {
    ...state,
    openView,
    closeView,
  }
}
