import type { z } from "zod";
import { briefSchema, type Brief } from "../schemas/brief.js";
import { dossierSchema, type Dossier } from "../schemas/dossier.js";
import { plotSchema, type Plot } from "../schemas/plot.js";
import { scriptSchema, type Script } from "../schemas/script.js";
import { episodeSpecSchema, type EpisodeSpec } from "../schemas/spec.js";
import {
  addError,
  addWarning,
  emptyResult,
  type ValidationResult,
} from "./result.js";

const MIN_SEC = 8 * 60;
const MAX_SEC = 30 * 60;

function parseSchema<T>(
  schema: z.ZodType<T>,
  data: unknown,
  result: ValidationResult,
  label: string,
): T | undefined {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      addError(
        result,
        "schema",
        `${label}: ${issue.message}`,
        issue.path.join("."),
      );
    }
    return undefined;
  }
  return parsed.data;
}

function checkDurationRange(
  min: number,
  max: number,
  result: ValidationResult,
): void {
  if (min > max) {
    addError(result, "duration", "target_duration_min が target_duration_max を超えています");
  }
  if (min < 8 || max > 30) {
    addError(result, "duration", "目標尺は8分以上30分以下にしてください");
  }
}


interface MoveLike {
  speaker: string;
  move: string;
}

function checkConversationQuality(
  moves: MoveLike[],
  result: ValidationResult,
  options: { enforce: boolean; label: string },
): void {
  const questions = moves.filter((entry) =>
    entry.move === "wonder" || entry.move === "probe"
  ).length;
  const reactions = moves.filter((entry) => entry.move === "react").length;
  const contrasts = moves.filter((entry) => entry.move === "contrast").length;
  const callbacks = moves.filter((entry) => entry.move === "callback").length;
  const add = options.enforce ? addError : addWarning;

  if (questions < 2) {
    add(result, "conversation_questions", `${options.label}: 疑問や追问のムーブを2回以上入れてください`);
  }
  if (reactions < 1) {
    add(result, "conversation_reactions", `${options.label}: 反応のムーブを1回以上入れてください`);
  }
  if (contrasts < 1) {
    add(result, "conversation_contrast", `${options.label}: 比較のムーブを1回以上入れてください`);
  }
  if (callbacks < 1) {
    add(result, "conversation_callback", `${options.label}: 振り返りのムーブを1回以上入れてください`);
  }
  const asks = new Set(
    moves
      .filter((entry) => entry.move === "wonder" || entry.move === "probe")
      .map((entry) => entry.speaker),
  );
  if (!asks.has("host_a") || !asks.has("host_b")) {
    add(result, "conversation_both_hosts", `${options.label}: ホストAとBの両方が質問してください`);
  }
  let revealRun = 0;
  let maxRevealRun = 0;
  for (const entry of moves) {
    if (entry.move === "reveal") {
      revealRun += 1;
      maxRevealRun = Math.max(maxRevealRun, revealRun);
    } else {
      revealRun = 0;
    }
  }
  if (maxRevealRun >= 3) {
    add(result, "conversation_reveal_run", `${options.label}: 説明のムーブが3回以上連続しています`);
  }
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function validateBrief(data: unknown): ValidationResult {
  const result = emptyResult();
  const brief = parseSchema(
    briefSchema,
    data,
    result,
    "brief",
  );
  if (!brief) return result;
  checkDurationRange(brief.target_duration_min, brief.target_duration_max, result);
  if (brief.sub_questions.length < 3 || brief.sub_questions.length > 5) {
    addError(result, "sub_questions", "サブ質問は3件から5件にしてください");
  }
  if (!brief.core_question.trim()) {
    addError(result, "core_question", "核心の問いが空です");
  }
  return result;
}

export function validateDossier(data: unknown): ValidationResult {
  const result = emptyResult();
  const dossier = parseSchema(
    dossierSchema,
    data,
    result,
    "dossier",
  );
  if (!dossier) return result;

  const domains = new Set<string>();
  const sourceTypes = new Set<string>();
  for (const claim of dossier.claims) {
    domains.add(claim.domain.toLowerCase());
    sourceTypes.add(claim.source_type);
    if (claim.quote !== undefined && claim.quote.trim().length === 0) {
      addWarning(result, "quote", `claim ${claim.claim_id} の引用が空です`, claim.claim_id);
    }
    if (
      claim.confidence === "high" &&
      claim.supporting_urls.length + 1 < 2
    ) {
      addWarning(
        result,
        "supporting_sources",
        `重要な主張 ${claim.claim_id} は2つ以上の情報源で確認してください`,
        claim.claim_id,
      );
    }
    try {
      const host = new URL(claim.source_url).hostname.toLowerCase();
      if (!host.includes(claim.domain.toLowerCase())) {
        addWarning(
          result,
          "domain_mismatch",
          `claim ${claim.claim_id} のdomainとURLのホストが一致しません`,
          claim.claim_id,
        );
      }
    } catch {
      addError(result, "source_url", `claim ${claim.claim_id} のURLが不正です`, claim.claim_id);
    }
  }
  if (domains.size < 3) {
    addError(result, "domain_diversity", "情報源のドメインは3つ以上にしてください");
  }
  if (sourceTypes.size < 2) {
    addError(result, "source_type_diversity", "情報源の種類は2つ以上にしてください");
  }
  return result;
}

export function validatePlot(data: unknown, brief?: Brief): ValidationResult {
  const result = emptyResult();
  const plot = parseSchema(
    plotSchema,
    data,
    result,
    "plot",
  );
  if (!plot) return result;

  const sum = plot.beats.reduce((total, beat) => total + beat.duration_sec, 0);
  if (Math.abs(sum - plot.total_duration_sec) > 30) {
    addError(
      result,
      "plot_duration",
      `beatsの合計 ${sum} 秒と total_duration_sec ${plot.total_duration_sec} 秒が一致しません`,
    );
  }
  if (plot.total_duration_sec < MIN_SEC || plot.total_duration_sec > MAX_SEC) {
    addError(result, "plot_duration", "プロットは8分以上30分以下にしてください");
  }
  if (brief) {
    const covered = new Set(plot.covered_sub_questions);
    for (const question of brief.sub_questions) {
      if (!covered.has(question)) {
        addError(
          result,
          "sub_question_coverage",
          `サブ質問がプロットで扱われていません: ${question}`,
        );
      }
    }
  }
  const plotMoves = plot.beats.flatMap((beat) => {
    const moveTotal = beat.moves.reduce(
      (sum, move) => sum + move.estimated_duration_sec,
      0,
    );
    if (Math.abs(moveTotal - beat.duration_sec) > 30) {
      addError(
        result,
        "plot_move_duration",
        `${beat.beat_id}: movesの合計 ${moveTotal} 秒と duration_sec ${beat.duration_sec} 秒が一致しません`,
      );
    }
    return beat.moves.map((move) => ({ speaker: move.speaker, move: move.move }));
  });
  checkConversationQuality(plotMoves, result, {
    enforce: plot.beats.length >= 6,
    label: "plot",
  });
  return result;
}

export function validateScript(data: unknown, brief?: Brief): ValidationResult {
  const result = emptyResult();
  const script = parseSchema(
    scriptSchema,
    data,
    result,
    "script",
  );
  if (!script) return result;

  const total = script.utterances.reduce(
    (sum, utterance) => sum + utterance.estimated_duration_sec,
    0,
  );
  if (script.total_duration_sec !== undefined) {
    if (Math.abs(total - script.total_duration_sec) > 60) {
      addError(
        result,
        "script_duration",
        `発話の合計 ${total} 秒と total_duration_sec ${script.total_duration_sec} 秒が一致しません`,
      );
    }
  }
  if (total < MIN_SEC || total > MAX_SEC) {
    addError(result, "script_duration", "台本は8分以上30分以下にしてください");
  }

  const speakerCounts = new Map<string, number>();
  const duplicateTexts = new Map<string, number>();
  let expressionOccurrences = 0;
  for (const utterance of script.utterances) {
    speakerCounts.set(
      utterance.speaker,
      (speakerCounts.get(utterance.speaker) ?? 0) + 1,
    );
    duplicateTexts.set(
      utterance.text_en,
      (duplicateTexts.get(utterance.text_en) ?? 0) + 1,
    );
    for (const expression of utterance.target_expressions) {
      const matches = utterance.text_en
        .toLowerCase()
        .split(expression.toLowerCase()).length - 1;
      expressionOccurrences += Math.max(0, matches);
    }
  }
  const totalUtterances = script.utterances.length;
  for (const [speaker, count] of speakerCounts) {
    const share = count / totalUtterances;
    if (Math.abs(share - 0.5) > 0.2) {
      addError(
        result,
        "speaker_balance",
        `${speaker} の発話量が偏っています (${Math.round(share * 100)}%)`,
      );
    }
  }
  if (expressionOccurrences < 2) {
    addError(result, "target_expressions", "学習表現を2回以上使ってください");
  }
  for (const [text, count] of duplicateTexts) {
    if (count > 2) {
      addWarning(
        result,
        "repetition",
        `同じ英語の発話が${count}回あります: ${text.slice(0, 40)}`,
      );
    }
  }
  if (brief) {
    const covered = new Set(
      script.utterances.flatMap((utterance) => utterance.target_expressions),
    );
    for (const expression of brief.learning_expressions) {
      if (!covered.has(expression)) {
        addWarning(
          result,
          "learning_expression",
          `学習表現が台本で使われていません: ${expression}`,
        );
      }
    }
  }
  for (const utterance of script.utterances) {
    const words = countWords(utterance.text_en);
    if (words > 60) {
      addError(
        result,
        "utterance_length",
        `${utterance.utterance_id}: 1発話が60語を超えています (${words}語)`,
      );
    }
  }
  checkConversationQuality(
    script.utterances.map((utterance) => ({
      speaker: utterance.speaker,
      move: utterance.move,
    })),
    result,
    { enforce: script.utterances.length >= 8, label: "script" },
  );
  return result;
}

export function validateSpec(data: unknown, episodeId?: string): ValidationResult {
  const result = emptyResult();
  const spec = parseSchema(
    episodeSpecSchema,
    data,
    result,
    "spec",
  );
  if (!spec) return result;
  checkDurationRange(spec.target_duration_min, spec.target_duration_max, result);
  if (episodeId !== undefined && spec.episode_id !== episodeId) {
    addError(result, "episode_id", "Episode Specificationのepisode_idが一致しません");
  }
  return result;
}
