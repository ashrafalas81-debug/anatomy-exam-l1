/* Question bank — 15 MCQs from Lecture 01.
   Correct answers are spread evenly across A/B/C/D. */
window.EXAM_QUESTIONS = [
  {
    id: 1,
    topic: "Case · Muscle",
    stem: "A 25-year-old sprinter felt a sudden sharp pain in the posterior thigh during a sprint. Two days later there is bruising over the muscle belly, and passive stretching reproduces the pain. Which tissue is most likely injured?",
    options: [
      "Proximal hamstring tendon insertion (tendinopathy)",
      "Hamstring muscle belly (strain)",
      "Posterior cruciate ligament",
      "Sciatic nerve"
    ],
    answer: 1,
    why: "Explosive onset, pain in the muscle belly, bruising and pain on passive stretch are the classic muscle-injury pattern."
  },
  {
    id: 2,
    topic: "Case · Tendon",
    stem: "A 40-year-old runner has gradual pain just above the heel. It is worst on the first steps in the morning and eases after warm-up. What is the most appropriate first-line management?",
    options: [
      "Complete rest until the pain disappears",
      "Aggressive calf stretching several times a day",
      "Progressive eccentric loading with load management",
      "Immobilisation of the ankle for six weeks"
    ],
    answer: 2,
    why: "This is Achilles tendinopathy: total rest is the mistake, tendons need progressive controlled loading."
  },
  {
    id: 3,
    topic: "Case · Ligament",
    stem: "An 18-year-old footballer twists the ankle and presents with swelling around the joint and a feeling that the ankle 'gives way'. Which structure is injured and which finding fits it?",
    options: [
      "Ligament — sprain with joint instability",
      "Tendon — tendinitis with pinpoint insertion pain",
      "Muscle — strain with belly bruising",
      "Bone — stress fracture with night pain"
    ],
    answer: 0,
    why: "A twisting mechanism with joint swelling and 'giving way' points to a ligament sprain."
  },
  {
    id: 4,
    topic: "Case · Bone & Cartilage",
    stem: "A 65-year-old woman reports gradual deep knee pain that is worse with weight bearing, with crepitus and no history of trauma. Which statement about her pain is most consistent with the lecture?",
    options: [
      "Superficial and sharply localised to a muscle belly",
      "Burning and radiating along a dermatome",
      "Pinpoint at a tendon insertion and easing with warm-up",
      "Deep and dull, linked to load — typical of bone and cartilage"
    ],
    answer: 3,
    why: "Load-related deep, dull pain with crepitus and no trauma is the bone/cartilage (osteoarthritis) pattern."
  },
  {
    id: 5,
    topic: "Nerve",
    stem: "A patient describes burning and tingling with electric shocks running down the arm into the hand, worse with certain neck positions. Which structure is speaking?",
    options: ["Bone", "Nerve", "Tendon", "Ligament"],
    answer: 1,
    why: "Burning, tingling, electric sensation that radiates along a nerve path or dermatome is neural pain."
  },
  {
    id: 6,
    topic: "Bone",
    stem: "Which statement about bone structure is correct?",
    options: [
      "60–70% collagen with very little mineral content",
      "An avascular tissue that cannot remodel after injury",
      "60–70% mineral content (calcium salts, hydroxyapatite) with 20–30% collagen and living cells",
      "Built mainly from actin and myosin filaments"
    ],
    answer: 2,
    why: "Bone is 60–70% mineral and 20–30% collagen, with osteoblasts, osteoclasts and osteocytes, and it remodels."
  },
  {
    id: 7,
    topic: "Muscle",
    stem: "Which sequence correctly describes muscle structure from the largest to the smallest level?",
    options: [
      "Muscle → fiber → fascicle → sarcomere → myofibril",
      "Fascicle → muscle → myofibril → fiber → sarcomere",
      "Sarcomere → myofibril → fiber → fascicle → muscle",
      "Muscle → fascicle → fiber → myofibril → sarcomere"
    ],
    answer: 3,
    why: "Muscle → fascicle → fiber → myofibril → sarcomere (actin & myosin)."
  },
  {
    id: 8,
    topic: "Differentiation",
    stem: "Which pair of findings points to BONE rather than muscle?",
    options: [
      "Sharp tenderness on direct bony pressure with pain that may persist at rest",
      "Diffuse tenderness with pain that improves with rest",
      "Pain that appears only during active contraction",
      "Pain on passive stretch together with bruising"
    ],
    answer: 0,
    why: "Severe focal bony tenderness and rest pain are the bone signature; muscle pain is diffuse and eases with rest."
  },
  {
    id: 9,
    topic: "Ligament vs Tendon",
    stem: "Which statement correctly separates ligament from tendon?",
    options: [
      "Ligament connects muscle to bone; tendon connects bone to bone",
      "Ligament connects bone to bone and stabilises the joint; tendon connects muscle to bone and transmits force",
      "Both connect bone to bone, but the tendon has a richer blood supply",
      "Ligament transmits muscle force; tendon limits excessive joint movement"
    ],
    answer: 1,
    why: "Ligament = bone to bone, stability, sprain. Tendon = muscle to bone, force transmission, tendinopathy or tear."
  },
  {
    id: 10,
    topic: "Clinical clue",
    stem: "Morning stiffness that eases after warm-up, together with pinpoint pain at the attachment, is the classic clue for:",
    options: ["Ligament", "Bone", "Tendon", "Nerve"],
    answer: 2,
    why: "Insertion pain with morning stiffness that warms up is the tendon clue."
  },
  {
    id: 11,
    topic: "Mistake prevention",
    stem: "A student treats an acute hamstring tear with aggressive stretching in the first week. Which principle from the lecture does this violate?",
    options: [
      "Avoid overstretching an acute muscle tear",
      "Tendons should be rested completely until pain-free",
      "Unstable ligaments should be loaded immediately",
      "Bone pain always requires surgery"
    ],
    answer: 0,
    why: "The lecture warns against overstretching an acute muscle tear; early controlled loading is the safe route."
  },
  {
    id: 12,
    topic: "Red flags",
    stem: "Which set of findings should raise a fracture red flag before you start loading the patient?",
    options: [
      "Morning stiffness, warm-up improvement, pinpoint insertion pain",
      "Joint swelling after twisting with a giving-way sensation",
      "Burning pain radiating along a dermatome",
      "Rest pain, inability to bear weight, severe focal bony tenderness"
    ],
    answer: 3,
    why: "Rest pain, inability to bear weight and severe focal bony tenderness are the fracture red flags."
  },
  {
    id: 13,
    topic: "Case · Post-gym",
    stem: "A gym member reports soreness spread across the muscle belly that started the day after a heavy session and eases with light movement. What is the most likely explanation?",
    options: [
      "Achilles tendinopathy",
      "Ankle ligament sprain",
      "Delayed onset muscle soreness (DOMS) or muscle strain",
      "Nerve root compression"
    ],
    answer: 2,
    why: "Soreness spread over the belly after heavy load, easing with movement, is muscle (DOMS or strain)."
  },
  {
    id: 14,
    topic: "Case · Tendon",
    stem: "A 52-year-old office worker has pinpoint pain at the lateral epicondyle, worse with resisted wrist extension and stiff in the morning. Which tissue is involved and which finding supports it?",
    options: [
      "Tendon — resisted wrist extension reproduces the insertion pain",
      "Ligament — a valgus stress test reproduces the pain",
      "Bone — direct pressure over the olecranon is sharply tender",
      "Nerve — burning pain radiates in a dermatomal pattern"
    ],
    answer: 0,
    why: "Resisted wrist extension reproducing pain at the extensor origin is the tendon (extensor tendinopathy) pattern."
  },
  {
    id: 15,
    topic: "Case · Red flag decision",
    stem: "A 55-year-old man fell on an outstretched hand yesterday. He now has severe wrist pain, cannot bear weight on it, and is sharply tender exactly over the distal radius. He asks you to start a stretching programme today. What is the correct first step?",
    options: [
      "Start progressive loading, because tendons need load",
      "Recognise the fracture red flags and refer before loading",
      "Treat it as a ligament sprain and start proprioception work",
      "Reassure him and prescribe complete rest for two weeks"
    ],
    answer: 1,
    why: "Rest pain, inability to bear weight and severe focal bony tenderness are fracture red flags: refer before loading."
  }
];
