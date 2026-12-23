/* Question bank — Quiz 2, 15 MCQs from Lecture 02 (Anatomy of the Lower Limb).
   Focus: muscles and clinical cases, weighted to hip and knee over ankle.
   Correct answers are spread evenly across A/B/C/D (A:4, B:4, C:4, D:3). */
window.EXAM_QUESTIONS_2 = [
  {
    id: 1,
    topic: "Case · Hip extension",
    stem: "A 62-year-old man lurches his trunk backwards at heel strike and pushes off his thighs to stand from a low chair. He has no pain and no neurological findings. Which muscle is weak, and what is the lurch doing?",
    options: [
      "Iliopsoas — the lurch compensates for a hip-flexion contracture",
      "Gluteus maximus — the backward lurch reduces the demand on the hip extensors",
      "Gluteus medius — the lurch compensates for pelvic drop on the swing side",
      "Tibialis anterior — the lurch compensates for a weak dorsiflexor"
    ],
    answer: 1,
    why: "This is gluteus maximus (posterior lurch) gait: leaning the trunk back keeps the ground-reaction force behind the hip, lowering the external hip-flexion moment. The same weakness shows in sit-to-stand and stair climbing."
  },
  {
    id: 2,
    topic: "Case · Hip abduction",
    stem: "A 34-year-old runner stands on her right leg. The left side of her pelvis drops and she leans her trunk to the right. She has no pain. Which muscle is failing the test?",
    options: [
      "Gluteus medius of the right hip",
      "Gluteus maximus of the right hip",
      "Adductor longus of the left hip",
      "Piriformis of the right hip"
    ],
    answer: 0,
    why: "In single-leg stance the gluteus medius stops the unsupported side of the pelvis from dropping. A drop on the swing side is the Trendelenburg sign, and the trunk lean toward the stance side lowers the hip-adduction moment."
  },
  {
    id: 3,
    topic: "Case · Groin pain",
    stem: "A footballer grabs the proximal medial thigh after a long kick. Resisted adduction reproduces his familiar pain and there is local tenderness. Which muscle is most commonly involved in sport-related adductor injury?",
    options: [
      "Adductor magnus",
      "Gracilis",
      "Adductor longus",
      "Pectineus"
    ],
    answer: 2,
    why: "Adductor longus is involved more often than adductor magnus in sport-related groin pain. Local tenderness with familiar pain on resisted adduction supports it, but the hip joint, iliopsoas, inguinal and pubic causes still need screening."
  },
  {
    id: 4,
    topic: "Case · Buttock pain",
    stem: "A 45-year-old has buttock-dominant pain that spreads into the posterior thigh. Sitting and hip flexion–adduction–internal rotation reproduce it. Straight-leg raise is negative, with no myotomal weakness or reflex change. Which reading fits the lecture?",
    options: [
      "Lumbar radiculopathy — the straight-leg raise is the confirmatory test",
      "Piriformis syndrome proved by tenderness over the buttock",
      "Hamstring strain referring pain into the buttock",
      "A deep gluteal source; the straight-leg raise screens neural mechanosensitivity, it is not a piriformis test"
    ],
    answer: 3,
    why: "Deep gluteal syndrome is buttock-dominant and provoked by sitting and flexion–adduction–internal rotation, usually without a root pattern. Lumbar radicular pain follows a root distribution with myotomal, reflex or dermatomal change."
  },
  {
    id: 5,
    topic: "Case · Hip flexor tightness",
    stem: "A 29-year-old office worker has an increased lumbar lordosis and an anterior pelvic tilt. Hip extension measures 0–8°. Which plan matches the lecture?",
    options: [
      "Confirm that hip extension is truly limited and which task it affects, then dose hip-flexor stretching and train trunk–pelvis control",
      "Stretch the iliopsoas hard, because the lordosis proves it is short",
      "Strengthen hip flexion, because an anterior tilt means the flexors are weak",
      "Leave the hip alone; the lordosis is a spinal problem only"
    ],
    answer: 0,
    why: "An increased lordosis does not prove a psoas problem. Measure hip extension, link it to a task, stretch only if extensibility is the real limit, then follow with control and strength in the new range."
  },
  {
    id: 6,
    topic: "Hip rotation",
    stem: "Which pairing of hip rotation with its main contributors is correct?",
    options: [
      "Internal rotation — gluteus maximus and the deep rotators",
      "External rotation — anterior fibres of gluteus medius and minimus with the TFL",
      "External rotation — gluteus maximus and the deep rotators (piriformis, obturators, gemelli, quadratus femoris)",
      "Internal rotation — adductor magnus alone, in every hip position"
    ],
    answer: 2,
    why: "External rotation is driven by gluteus maximus with the deep rotators. Internal rotation comes from the anterior gluteus medius and minimus plus the TFL, with an adductor contribution that changes with hip position."
  },
  {
    id: 7,
    topic: "Knee · Hamstrings",
    stem: "Which statement about the hamstrings at the knee is correct?",
    options: [
      "All three hamstrings produce tibial external rotation",
      "Contraction pulls the tibia posteriorly and can oppose anterior tibial translation, but it does not replace the ACL",
      "They are the main tibial internal rotators and the main knee extensors",
      "Their ischial attachment means hamstring tightness can be diagnosed from posture alone"
    ],
    answer: 1,
    why: "The hamstrings flex the knee and produce posterior tibial shear that helps resist anterior translation, so co-contraction supports dynamic stability. Biceps femoris rotates the tibia externally, semitendinosus and semimembranosus internally, and posture alone never proves tightness."
  },
  {
    id: 8,
    topic: "Case · Knee rotation",
    stem: "A cyclist has posterolateral knee pain. With the knee flexed, resisted tibial external rotation reproduces it. Which muscle is the primary driver of that movement?",
    options: [
      "Semitendinosus",
      "Semimembranosus",
      "Popliteus",
      "Biceps femoris"
    ],
    answer: 3,
    why: "Biceps femoris is the primary tibial external rotator at the knee. Semitendinosus and semimembranosus drive internal rotation, and tibial rotation is available mainly when the knee is flexed and unlocked."
  },
  {
    id: 9,
    topic: "Case · Patellofemoral pain",
    stem: "A 24-year-old has vague anterior knee pain climbing stairs. She asks whether her 'inner quad' is weak and whether taping it will fix the pain. Which answer fits the lecture?",
    options: [
      "Quadriceps strength matters, but isolated VMO weakness does not fully explain patellofemoral pain; tracking depends on the whole extensor mechanism, trochlear shape, soft tissues, alignment and load",
      "Yes — patellar tracking is decided by the vastus medialis alone",
      "No — the quadriceps has no role in patellofemoral pain",
      "The pain comes from the hamstrings, so stretch them and leave the quadriceps"
    ],
    answer: 0,
    why: "All four quadriceps converge on the patella and transmit force through the patellar tendon. Tracking is multi-factorial: trochlear shape, soft tissue, hip and knee alignment, load and task mechanics."
  },
  {
    id: 10,
    topic: "Knee · Degrees of freedom",
    stem: "A student says the knee gains its extra rotation because of hip flexion. What is the correction from the lecture?",
    options: [
      "The knee has three degrees of freedom, like the hip",
      "The extra rotation belongs to knee flexion: near full extension the joint locks and rotation is reduced",
      "Knee rotation happens mainly in full extension",
      "The knee rotates only in the frontal plane"
    ],
    answer: 1,
    why: "Flexion and extension dominate. Limited tibial rotation is available mainly when the knee is flexed and unlocked, and near full extension the joint becomes more mechanically locked."
  },
  {
    id: 11,
    topic: "Case · Ankle",
    stem: "A 41-year-old felt a snap at the back of the ankle pushing off at squash. He can still walk with a limp but cannot push off, and squeezing the calf does not move the foot. What is the correct action?",
    options: [
      "Start eccentric heel raises today and review in two weeks",
      "Reassure him — if he can walk, the tendon is intact",
      "Suspect acute Achilles rupture and refer urgently for assessment",
      "Treat it as an ankle sprain with ice and early mobilisation"
    ],
    answer: 2,
    why: "A snap, loss of push-off and an abnormal Thompson test point to acute rupture. Some patients can still walk and swelling can hide the gap, so the pain level alone is not reassuring: prompt medical assessment is needed."
  },
  {
    id: 12,
    topic: "Case · Dorsiflexion",
    stem: "A 58-year-old drags the toes of the right foot and lifts the knee high to clear the ground. Dorsiflexion is weak and the foot slaps down at heel strike. Which muscle is the primary dorsiflexor that has failed?",
    options: [
      "Tibialis anterior",
      "Gastrocnemius and soleus",
      "Tibialis posterior",
      "Fibularis longus and brevis"
    ],
    answer: 0,
    why: "Tibialis anterior is the primary dorsiflexor: it lowers the foot after heel strike and clears the toes during swing. Weakness gives foot drop with a high-stepping gait."
  },
  {
    id: 13,
    topic: "Ankle and foot muscles",
    stem: "Which statement about the ankle and foot is correct?",
    options: [
      "Inversion is produced mainly by fibularis longus and brevis",
      "Eversion is produced mainly by tibialis posterior and tibialis anterior",
      "The calf pump replaces the heart's action in the lower limb",
      "Inversion is produced mainly by tibialis posterior and tibialis anterior, eversion by fibularis longus and brevis, and the calf pump supports venous return without replacing the heart"
    ],
    answer: 3,
    why: "Inversion: tibialis posterior and tibialis anterior. Eversion: fibularis longus and brevis. Calf contraction compresses the deep veins and helps blood return against gravity, but it supports circulation, it does not replace the heart."
  },
  {
    id: 14,
    topic: "Muscle roles",
    stem: "Two students argue about one muscle. One says it is the primary mover of hip extension, the other says it only assists. Which statement matches the lecture?",
    options: [
      "Primary, secondary and accessory are permanent identities of a muscle",
      "They are functional labels: a muscle's contribution changes with joint angle, load, speed and open- versus closed-chain position",
      "A muscle that assists is always weaker than the primary mover",
      "Only the primary mover can be strengthened"
    ],
    answer: 1,
    why: "Primary, secondary and accessory describe a muscle's role in the tested position and task, not a fixed identity. Substitution is the compensation you observe when the intended muscle cannot do the job."
  },
  {
    id: 15,
    topic: "Clinical decision",
    stem: "A patient has limited hip extension and also cannot control the range she has. Which plan matches the lecture?",
    options: [
      "Stretch everything that feels tight and strengthen everything that feels weak",
      "Strengthen first and never stretch, because stretching weakens the muscle",
      "Gain the range first, then train control and strength inside the new range, and reassess the task",
      "Choose one intervention only; mobility and strength cannot be trained together"
    ],
    answer: 2,
    why: "When motion is limited and capacity is reduced the plan is both: own the range, gain motion, then control it. Confirm the impairment, dose the intervention and reassess the response."
  }
];
