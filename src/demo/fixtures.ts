import type { Brief } from "../schemas/brief.js";
import type { Dossier } from "../schemas/dossier.js";
import type { Plot } from "../schemas/plot.js";
import type { Script } from "../schemas/script.js";

export function makeBrief(): Brief {
  return {
    schema_version: 1,
    brief_id: "brief_test",
    core_question: "Why do onions make people cry?",
    scope_in: ["the chemistry of onion tears", "why the reaction evolved"],
    scope_out: ["onion recipes", "other vegetables"],
    sub_questions: [
      "What chemical is released when an onion is cut?",
      "How does the eye react to that chemical?",
      "Why might the plant produce it?",
    ],
    expected_surprise: "The tear gas is a defense mechanism.",
    target_duration_min: 8,
    target_duration_max: 15,
    learning_expressions: ["release", "compound"],
    cultural_notes: [],
  };
}

export function makeDossier(): Dossier {
  return {
    schema_version: 1,
    dossier_id: "dossier_test",
    research_plan: { "What chemical is released?": ["onion lachrymatory factor"] },
    claims: [
      {
        claim_id: "c1",
        text: "Cutting an onion releases a volatile compound.",
        source_url: "https://en.wikipedia.org/wiki/Onion",
        domain: "en.wikipedia.org",
        source_type: "wikipedia",
        quote: "Onions release a compound when cut.",
        supporting_urls: ["https://www.example.edu/onion-tears"],
        confidence: "high",
      },
      {
        claim_id: "c2",
        text: "The compound irritates nerve endings in the eye.",
        source_url: "https://www.example.edu/onion-tears",
        domain: "example.edu",
        source_type: "academic",
        quote: "The compound irritates the cornea.",
        confidence: "high",
        supporting_urls: ["https://www.example.gov/onion"],
      },
      {
        claim_id: "c3",
        text: "The reaction is a defense mechanism.",
        source_url: "https://www.example.gov/onion",
        domain: "example.gov",
        source_type: "government",
        quote: "The plant uses the compound for defense.",
        supporting_urls: [],
        confidence: "medium",
      },
    ],
    examples: ["A cut onion releases more of the compound than a whole onion."],
    numbers: [{ value: 1, unit: "compound" }],
    counterpoints: [],
    uncertainties: ["The exact evolutionary benefit is still debated."],
    cultural_notes: [],
  };
}

export function makePlot(brief: Brief): Plot {
  const beats = [
    {
      beat_id: "b1",
      purpose: "intro" as const,
      claim_ids: [],
      target_expressions: [],
      duration_sec: 120,
      moves: [
        {
          move_id: "m1",
          speaker: "host_a" as const,
          move: "open" as const,
          goal: "身近な疑問を提示する",
          expected_response: "相手が理由を考える",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 60,
        },
        {
          move_id: "m2",
          speaker: "host_b" as const,
          move: "wonder" as const,
          goal: "素朴な疑問を出す",
          expected_response: "Aが仮説を出す",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 60,
        },
      ],
    },
    {
      beat_id: "b2",
      purpose: "background" as const,
      claim_ids: ["c1"],
      target_expressions: ["release"],
      duration_sec: 180,
      moves: [
        {
          move_id: "m3",
          speaker: "host_b" as const,
          move: "reveal" as const,
          goal: "化合物の正体を説明する",
          expected_response: "Aが反応する",
          claim_ids: ["c1"],
          target_expressions: ["release"],
          estimated_duration_sec: 90,
        },
        {
          move_id: "m4",
          speaker: "host_a" as const,
          move: "probe" as const,
          goal: "なぜ目が反応するのか深掘りする",
          expected_response: "Bが仕組みを説明する",
          claim_ids: ["c2"],
          target_expressions: [],
          estimated_duration_sec: 90,
        },
      ],
    },
    {
      beat_id: "b3",
      purpose: "example" as const,
      claim_ids: ["c2"],
      target_expressions: ["compound"],
      duration_sec: 180,
      moves: [
        {
          move_id: "m5",
          speaker: "host_b" as const,
          move: "reveal" as const,
          goal: "目への刺激を説明する",
          expected_response: "Aが驚く",
          claim_ids: ["c2"],
          target_expressions: ["compound"],
          estimated_duration_sec: 90,
        },
        {
          move_id: "m6",
          speaker: "host_a" as const,
          move: "react" as const,
          goal: "意外さを表現する",
          expected_response: "Bが補足する",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 90,
        },
      ],
    },
    {
      beat_id: "b4",
      purpose: "surprise" as const,
      claim_ids: ["c3"],
      target_expressions: ["release"],
      duration_sec: 120,
      moves: [
        {
          move_id: "m7",
          speaker: "host_b" as const,
          move: "contrast" as const,
          goal: "防御機構という見方を示す",
          expected_response: "Aが別の見方を出す",
          claim_ids: ["c3"],
          target_expressions: ["release"],
          estimated_duration_sec: 60,
        },
        {
          move_id: "m8",
          speaker: "host_a" as const,
          move: "react" as const,
          goal: "納得と驚きを示す",
          expected_response: "Bがまとめる",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 60,
        },
      ],
    },
    {
      beat_id: "b5",
      purpose: "summary" as const,
      claim_ids: [],
      target_expressions: [],
      duration_sec: 120,
      moves: [
        {
          move_id: "m9",
          speaker: "host_a" as const,
          move: "callback" as const,
          goal: "最初の疑問に戻る",
          expected_response: "Bが結論を出す",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 60,
        },
        {
          move_id: "m10",
          speaker: "host_b" as const,
          move: "close" as const,
          goal: "短くまとめる",
          expected_response: "会話を閉じる",
          claim_ids: [],
          target_expressions: [],
          estimated_duration_sec: 60,
        },
      ],
    },
  ];
  return {
    schema_version: 1,
    plot_id: "plot_test",
    conversation_structure_id: "question-answer",
    language: "ja",
    covered_sub_questions: brief.sub_questions,
    beats,
    total_duration_sec: beats.reduce((sum, beat) => sum + beat.duration_sec, 0),
  };
}

export function makeScript(brief: Brief): Script {
  const utterances = [
    {
      utterance_id: "u1",
      speaker: "host_a" as const,
      text_en: "Why do onions release a compound when we cut them?",
      text_ja: "なぜ玉ねぎは切ると化合物を放出するのでしょうか。",
      function: "question" as const,
      move: "open" as const,
      target_expressions: ["release", "compound"],
      estimated_duration_sec: 150,
    },
    {
      utterance_id: "u2",
      speaker: "host_b" as const,
      text_en: "The onion releases a compound that irritates the eye.",
      text_ja: "玉ねぎは目を刺激する化合物を放出します。",
      function: "explanation" as const,
      move: "reveal" as const,
      target_expressions: ["release", "compound"],
      estimated_duration_sec: 150,
    },
    {
      utterance_id: "u3",
      speaker: "host_a" as const,
      text_en: "So the compound is a defense mechanism?",
      text_ja: "では、その化合物は防御機構なのですか。",
      function: "question" as const,
      move: "react" as const,
      target_expressions: ["compound"],
      estimated_duration_sec: 150,
    },
    {
      utterance_id: "u4",
      speaker: "host_b" as const,
      text_en: "Yes, the plant releases it to protect itself.",
      text_ja: "はい、植物は身を守るためにそれを放出します。",
      function: "summary" as const,
      move: "close" as const,
      target_expressions: ["release"],
      estimated_duration_sec: 150,
    },
  ];
  return {
    schema_version: 1,
    script_id: "script_test",
    language_profile_id: "b1",
    utterances,
    total_duration_sec: utterances.reduce(
      (sum, utterance) => sum + utterance.estimated_duration_sec,
      0,
    ),
  };
}
