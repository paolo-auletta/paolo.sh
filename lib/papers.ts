/** One paper, as the serious homepage and the research page list it. */
export type Paper = {
  title: string
  /** In the paper's order. `ME` marks the one to set in bold. */
  authors: string[]
  status: string
  /** What the paper finds, in plain words: no figures or model names. */
  summary: string
}

/** How Paolo's name is written in author lists. */
export const ME = "P. Auletta"

/** Newest first. */
export const PAPERS: Paper[] = [
  {
    title:
      "A Few Attention Heads Carry Both Copied Errors and Their Correction in RAG",
    authors: ["A. Canonico", "S. Greenhalgh", "P. Auletta", "C. M. Giannetti"],
    status: "Under review",
    summary:
      "When a language model answers from documents, one misleading passage can be enough to make it copy a wrong answer. We found that the mistake and its correction largely run through the same small part of the model: the few components that read the answer from the text. Fixing the error mostly means turning their attention back to the right passage.",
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
    status: "Under review",
    summary:
      "Segmentation masks start as oversized blurs of the truth and sharpen as a power law in training steps; across three SegFormer sizes, one scaling law in compute.",
  },
]
