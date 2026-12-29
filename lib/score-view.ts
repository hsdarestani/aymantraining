import type {ScoreSnapshot} from "@prisma/client";

export const SCORE_PILLARS = [
  "strength", "endurance", "athleticism", "mobility", "recovery", "fuel", "consistency",
] as const;
export type ScorePillar = typeof SCORE_PILLARS[number];

export type ScoreQuality = {
  status: "MISSING" | "PRELIMINARY" | "COMPLETE";
  completeness: number;
  missingPillars: ScorePillar[];
  comparableHistory: boolean;
  projectionAllowed: boolean;
  projectionPolicy: "UNAPPROVED" | "APPROVED";
  reason: string;
};

/**
 * Score quality is deliberately separate from the score value. A missing
 * pillar is absent evidence, never a zero-performance result. A trend is only
 * exposed when two dated snapshots share enough measured pillars to compare.
 */
export function scoreQuality(score: Pick<ScoreSnapshot, "completeness" | ScorePillar> | null, history: Array<Pick<ScoreSnapshot, "date" | "completeness" | ScorePillar>> = []): ScoreQuality {
  const completeness = Math.max(0, Math.min(100, score?.completeness ?? 0));
  const missingPillars = SCORE_PILLARS.filter(pillar => score?.[pillar] == null);
  const dated = history.filter(item => item.completeness > 0);
  let sharedPillars = 0;
  if (dated.length >= 2) {
    const first = dated[0];
    const last = dated[dated.length - 1];
    sharedPillars = SCORE_PILLARS.filter(pillar => first[pillar] != null && last[pillar] != null).length;
  }
  const comparableHistory = dated.length >= 2 && dated[0].date.toISOString().slice(0,10)!==dated[dated.length-1].date.toISOString().slice(0,10) && sharedPillars >= 2;
  // The brief requires sufficient, comparable evidence but does not define a
  // numeric threshold or an approved projection policy. Keep projections off
  // until the product owner explicitly configures that policy in release.
  const projectionPolicy = process.env.BD_SCORE_PROJECTION_POLICY === "approved" ? "APPROVED" : "UNAPPROVED";
  const projectionAllowed = projectionPolicy === "APPROVED" && comparableHistory;
  const status = !score || completeness <= 0 ? "MISSING" : completeness < 100 ? "PRELIMINARY" : "COMPLETE";
  const reason = status === "MISSING"
    ? "Für einen BD Score fehlen noch Messdaten."
    : status === "PRELIMINARY"
      ? `${missingPillars.length} Leistungsbereiche sind noch nicht erfasst.`
      : "Alle Leistungsbereiche sind erfasst.";
  return {status, completeness, missingPillars, comparableHistory, projectionAllowed, projectionPolicy, reason};
}

// Keep the legacy `level` response key for older native clients, but it may
// contain only a confirmed Journey stage, never a threshold-based BD Score band.
export function scoreView(score:ScoreSnapshot|null,details:boolean,confirmedLevel:string|null=null){
  if(!score||score.completeness<=0)return null;
  const level=confirmedLevel;
  return details?{...score,level}:{id:score.id,date:score.date,total:score.total,completeness:score.completeness,level};
}
