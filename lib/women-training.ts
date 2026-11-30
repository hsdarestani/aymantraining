import {prisma} from "./db";
import {dateFromKey} from "./cycle-contract";

const guidanceLabels = {
  REST: "Du hast heute Ruhe gewählt. Deine geplante Einheit bleibt verfügbar.",
  EASIER: "Du hast eine leichtere Einheit gewählt. Passe das Tempo bei Bedarf an.",
  LOW_ENERGY: "Du hast heute wenig Energie eingetragen. Wenn du trainierst, wähle ein Tempo, das sich gut anfühlt.",
  AS_PLANNED: "Du hast heute Training wie geplant gewählt.",
};

export async function womenTrainingContext(userId: string, date: string, energy: number | null, journalEnabled: boolean) {
  const entry = journalEnabled ? await prisma.cycleJournalEntry.findFirst({
    where: {userId, date: dateFromKey(date), privacy: {enabled: true}},
    select: {energy: true, planChoice: true},
  }) : null;

  // Use only the member's check-in or stated preference for suggestions.
  // An estimated cycle day alone is never used to prescribe training intensity.
  const choice = entry?.planChoice;
  const lowEnergy = (energy !== null && energy <= 3) || (entry?.energy != null && entry.energy <= 3);
  const guidance = choice === "REST" || choice === "EASIER" ? choice
    : lowEnergy ? "LOW_ENERGY" : choice === "AS_PLANNED" ? choice : null;

  return {guidance: guidance ? guidanceLabels[guidance] : null, journalEnergy: entry?.energy ?? null};
}
