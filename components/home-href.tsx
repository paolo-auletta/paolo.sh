"use client"

import Link from "next/link"
import { useSyncExternalStore, type ComponentProps } from "react"

/** Back links follow the last homepage visited, including across reloads. */
let home = "/"
let readStoredHome = false
const listeners = new Set<() => void>()
/** Navigation is the only writer, so every Back link agrees. */
export function rememberHome(path: string) {
  if (path !== "/" && path !== "/fun") return
  readStoredHome = true
  home = path
  try {
    sessionStorage.setItem("home-href", home)
  } catch {}
  listeners.forEach((listener) => listener())
}
/** Read storage once; the server snapshot keeps hydration on the plain homepage. */
function snapshot() {
  if (!readStoredHome) {
    readStoredHome = true
    try {
      home = sessionStorage.getItem("home-href") === "/fun" ? "/fun" : "/"
    } catch {}
  }
  return home
}
/** Notify mounted links when navigation records a different homepage. */
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
/** Share the destination while keeping the first hydrated render stable. */
export function useHomeHref() {
  return useSyncExternalStore(subscribe, snapshot, () => "/")
}
/** Keep Back links ordinary anchors with the remembered destination. */
export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  return <Link {...props} href={useHomeHref()} />
}
