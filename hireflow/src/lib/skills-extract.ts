/** Lightweight skill hints from resume text (keyword overlap for hybrid scoring). */
const KEYWORDS = [
  "typescript",
  "javascript",
  "python",
  "java",
  "react",
  "next.js",
  "node",
  "nodejs",
  "sql",
  "postgresql",
  "mysql",
  "mongodb",
  "redis",
  "docker",
  "kubernetes",
  "aws",
  "azure",
  "gcp",
  "graphql",
  "rest",
  "api",
  "git",
  "ci/cd",
  "terraform",
  "linux",
  "agile",
  "machine learning",
  "nlp",
  "tensorflow",
  "pytorch",
  "pandas",
  "numpy",
  "spark",
  "kafka",
  "go",
  "rust",
  "c++",
  "csharp",
  ".net",
  "spring",
  "django",
  "flask",
  "fastapi",
  "prisma",
  "tailwind",
  "figma",
];

export function extractSkillHints(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const k of KEYWORDS) {
    if (lower.includes(k)) found.add(k);
  }
  return [...found].slice(0, 40);
}

export function skillOverlapBoost(resumeSkills: string[], jobText: string): number {
  if (resumeSkills.length === 0) return 0;
  const j = jobText.toLowerCase();
  let hits = 0;
  for (const s of resumeSkills) {
    if (j.includes(s)) hits += 1;
  }
  return Math.min(0.15, (hits / Math.max(8, resumeSkills.length)) * 0.15);
}
