/** One paper, as the serious homepage and the research page list it. */
export type Paper = {
  title: string
  /** In the paper's order. `ME` marks the one to set in bold. */
  authors: string[]
  status: string
  /** One plain sentence on what the paper finds. */
  summary: string
}

/** How Paolo's name is written in author lists. */
export const ME = "P. Auletta"

/** Newest first. */
export const PAPERS: Paper[] = [
  {
    title:
      "Beyond the First Token? What Sparse-Autoencoder Interventions Actually Repair in RAG",
    authors: ["P. Auletta", "S. Greenhalgh", "A. Canonico", "C. M. Giannetti"],
    status: "Preprint",
    summary:
      "Sparse-autoencoder edits that rescue RAG answers from misleading documents act mostly on the first answer token: forcing that token alone works about as well, on Gemma-2, Gemma-3 and Qwen2.5.",
  },
  {
    title: "A Scaling Law for Fine Detail in Segmentation Learning",
    authors: [
      "L. Caputi",
      "S. Copetti",
      "P. Auletta",
      "A. Procopio",
      "R. Bertamini",
      "M. Geraci",
      "T. Ullman",
    ],
    status: "Preprint",
    summary:
      "Segmentation masks start as oversized blurs of the truth and sharpen as a power law in training steps; across three SegFormer sizes, one scaling law in compute.",
  },
]
