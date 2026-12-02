import { pageMetadata } from "@/lib/metadata"
/** The playful homepage keeps its own address when shared. */
export const metadata = pageMetadata({
  title: "Have some fun",
  description: "A little sky, a seaplane, and a Giant after dark.",
  path: "/fun",
})
/** Keep the scene free to fill the viewport inside the shared site layout. */
export default function FunLayout({ children }: { children: React.ReactNode }) {
  return children
}
