export const COMMON_TYPOS: Record<string, string> = {
  // General typos
  teh: "the",
  taht: "that",
  recieve: "receive",
  recieving: "receiving",
  receit: "receipt",
  eamil: "email",
  eamils: "emails",
  emial: "email",
  emials: "emails",
  appologise: "apologize",
  appologising: "apologizing",
  appologizing: "apologizing",
  apologise: "apologize",
  apologising: "apologizing",
  receipe: "recipe",
  receipes: "recipes",
  recept: "recipe",
  grammer: "grammar",
  gramar: "grammar",
  seperate: "separate",
  seperated: "separated",
  seperating: "separating",
  untill: "until",
  unorignal: "unoriginal",
  becuse: "because",
  becasue: "because",
  definately: "definitely",
  definatly: "definitely",
  goverment: "government",
  enviroment: "environment",
  neccessary: "necessary",
  necesary: "necessary",
  wierd: "weird",
  beleive: "believe",
  accomodate: "accommodate",
  embaras: "embarrass",
  govermental: "governmental",
  enviromental: "environmental",
  sucessful: "successful",
  sucess: "success",
  succesful: "successful",
  writting: "writing",
  writen: "written",
  writed: "wrote",
  correctly: "correctly",
  optimise: "optimize",
  optimising: "optimizing",
  customise: "customize",
  customising: "customizing",
  analise: "analyze",
  analising: "analyzing",
  recommending: "recommending",
  recomend: "recommend",
  recomending: "recommending",
  refactorr: "refactor",
  exlpain: "explain",
  exlplain: "explain",
  descibe: "describe",
  furutistic: "futuristic",
  cyberpunc: "cyberpunk",
  shampo: "shampoo",
  biodegradble: "biodegradable",
  biodegradabl: "biodegradable",
  quickssort: "quicksort",
  quicksrt: "quicksort",
  lasagnae: "lasagna",
  lasagn: "lasagna",
  italien: "italian",
  automattically: "automatically",
  automaticly: "automatically",
  conection: "connection",
  conections: "connections",
  conect: "connect",
  compilng: "compiling",
  compilar: "compiler",
  sandboxx: "sandbox",
  emulateed: "emulated",
  preamblee: "preamble",
  apllogize: "apologize",
  frendly: "friendly",
  creatve: "creative",
  tecnical: "technical",
  profeesional: "professional",
  profesional: "professional",
  profesionalism: "professionalism",
  intergrity: "integrity",
};

/**
 * Scans a given text and returns a list of detected typos with their suggestions.
 */
export function scanForTypos(text: string): { word: string; suggestion: string }[] {
  if (!text) return [];
  
  // Strip punctuation and split by whitespace
  const words = text.toLowerCase().replace(/[[\](),.:;?!"']/g, " ").split(/\s+/);
  const found: { word: string; suggestion: string }[] = [];
  const seen = new Set<string>();

  for (const rawWord of words) {
    if (!rawWord || seen.has(rawWord)) continue;
    
    if (COMMON_TYPOS[rawWord]) {
      found.push({ word: rawWord, suggestion: COMMON_TYPOS[rawWord] });
      seen.add(rawWord);
    }
  }

  return found;
}

/**
 * Performs local correction of known typos in the text, preserving casing as much as possible.
 */
export function localAutocorrect(text: string): string {
  if (!text) return "";
  
  let result = text;
  
  // We want to match whole words and replace them. We can iterate through the typo entries.
  // We use word boundaries to avoid replacing parts of other words (e.g. "teh" inside "tech").
  const sortedTypos = Object.entries(COMMON_TYPOS).sort((a, b) => b[0].length - a[0].length);
  
  for (const [typo, correction] of sortedTypos) {
    // Standard case-insensitive boundary regex
    const regex = new RegExp(`\\b${typo}\\b`, "gi");
    
    result = result.replace(regex, (match) => {
      // Check original casing structure
      if (match === match.toUpperCase()) {
        return correction.toUpperCase();
      }
      if (match[0] === match[0].toUpperCase()) {
        return correction[0].toUpperCase() + correction.slice(1);
      }
      return correction;
    });
  }
  
  return result;
}
