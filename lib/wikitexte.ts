const LANGUAGE_NAMES: Record<string, string> = {
  sw: "Kiswahili",
  en: "English",
  ha: "Hausa",
  yo: "Yorùbá",
  wo: "Wolof",
  ln: "Lingala",
  lg: "Luganda",
  ig: "Igbo",
  zu: "Zulu",
  xh: "Xhosa",
  am: "Amharique",
  fr: "Français",
};

const CATEGORY_LABELS: Record<string, string> = {
  pronunciation: "prononciation",
  definition: "définition",
  article_stub: "ébauche d'article",
};

export interface ContributionLike {
  language_code: string;
  title: string;
  author: string;
  category: string;
  created_at: string;
}

export function languageName(code: string): string {
  return LANGUAGE_NAMES[code] || code;
}

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] || category;
}

export function exportFileName(data: { language_code: string; title: string; author: string }, ext: string): string {
  const code = data.language_code.toUpperCase();
  const title = data.title.trim().replace(/\s+/g, "_");
  const author = data.author.trim().replace(/\s+/g, "_");
  return `${code}-${title}-${author}.${ext}`;
}

export function generateWikitexte(c: ContributionLike): string {
  const lang = languageName(c.language_code);
  const cat = categoryLabel(c.category);
  const date = new Date(c.created_at).toISOString().split("T")[0];
  const safeAuthor = c.author.replace(/\[/g, "").replace(/\]/g, "");
  const desc = `{{${c.language_code}|${c.title}}}`;

  const lines = [
    "{{Information",
    `|description=${desc}`,
    `|date=${date}`,
    "|source=faite par soi-même",
    `|author=[[Utilisateur:${safeAuthor}|${safeAuthor}]]`,
    "|license=CC-BY-SA-4.0",
    "}}",
    "{{self|cc-by-sa-4.0}}",
    `[[Catégorie:${cat} en ${lang}]]`,
  ];
  return lines.join("\n");
}
