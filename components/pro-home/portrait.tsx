import Image from "next/image"

import styles from "./pro-home.module.css"

export function Portrait({
  sizes = "(min-width: 640px) 112px, 88px",
}: {
  sizes?: string
}) {
  return (
    <div className={styles.portrait}>
      <Image
        src="/paolo-portrait.jpeg"
        alt="Portrait of Paolo Auletta"
        fill
        sizes={sizes}
        priority
        className="object-cover"
      />
    </div>
  )
}
