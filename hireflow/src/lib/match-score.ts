import { dotProduct, embedText } from "@/lib/embeddings";
import { extractSkillHints, skillOverlapBoost } from "@/lib/skills-extract";

function jaccardWords(a: string, b: string): number {
  const wa = new Set(
    a
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
  const wb = new Set(
    b
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
  if (wa.size === 0 || wb.size === 0) return 0;
  let inter = 0;
  for (const x of wa) if (wb.has(x)) inter += 1;
  return inter / (wa.size + wb.size - inter);
}

export async function computeMatchScore(resumeText: string, jobDescription: string) {
  const resumeSkills = extractSkillHints(resumeText);
  const boost = skillOverlapBoost(resumeSkills, jobDescription);

  let semantic = 0;
  try {
    const [er, ej] = await Promise.all([embedText(resumeText), embedText(jobDescription)]);
    semantic = dotProduct(er, ej);
  } catch {
    semantic = jaccardWords(resumeText, jobDescription);
  }

  const combined = Math.min(1, Math.max(0, semantic * 0.85 + boost));
  const pct = Math.round(combined * 100);

  const summary = [
    `Semantic similarity (MiniLM-style, local): ~${Math.round(semantic * 100)}%.`,
    resumeSkills.length
      ? `Skill overlap boost: +${Math.round(boost * 100)} pts (capped).`
      : "No keyword skills list extracted; upload a clearer resume for hybrid scoring.",
    `Combined estimate: ${pct}%.`,
  ].join(" ");

  return { score: combined, percent: pct, summary, resumeSkills, semanticRaw: semantic, boost };
}
