/**
 * Six stages of one real building, in order. Same project and same
 * disclosure as src/content/site-visits.ts: the Nile University Senate
 * Building, from the principal's earlier career, not a client project.
 */
export const buildRecord = [
  {
    stage: "Excavation",
    question: "Did they dig to the depth on the drawings?",
    src: "/assets/film/shot-23.jpg",
    alt: "Excavated site with formwork boxes set out on the blinding",
    position: "35% center",
  },
  {
    stage: "Foundation slab",
    question: "Was the concrete poured to line and level?",
    src: "/assets/site-visits/foundation-pour-2.jpg",
    alt: "Foundation slab poured to line along the excavation",
    position: "40% center",
  },
  {
    stage: "Foundation steel",
    question: "Is the steel right, before concrete hides it for good?",
    src: "/assets/film/shot-25.jpg",
    alt: "Workers across a wide foundation reinforcement mat",
    position: "center",
  },
  {
    stage: "Floor steel",
    question: "Are the pipes in before the floor is poured over them?",
    src: "/assets/site-videos/rebar-mat-poster.jpg",
    alt: "Floor slab reinforcement tied over formwork with conduit laid in place",
    position: "center 60%",
  },
  {
    stage: "Walls and frame",
    question: "Does the frame match what you were invoiced for?",
    src: "/assets/film/shot-31.jpg",
    alt: "Three-storey concrete frame with block walls rising behind scaffold",
    position: "40% center",
  },
  {
    stage: "Envelope",
    question: "Is the building in the photo really yours, today?",
    src: "/assets/site-visits/exterior-progress-1.jpg",
    alt: "Full building elevation in safety netting, stamped 11:32:26, Thursday 18 December 2025, Nile University of Nigeria",
    position: "left bottom",
  },
] as const;
