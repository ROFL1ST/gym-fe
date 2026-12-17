// shortcut: fetches free-exercise-db catalog from GitHub at runtime; bundle a local subset if offline demo is required.

const CATALOG_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const IMAGE_BASE_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

interface RawExerciseRecord {
  id: string;
  name: string;
  equipment?: string | null;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  images?: string[];
}

export interface ExerciseMediaMatch {
  matchedName: string;
  images: [string, string];
}

let catalogPromise: Promise<RawExerciseRecord[]> | null = null;
const matchCache = new Map<string, ExerciseMediaMatch | null>();

function getCatalog(): Promise<RawExerciseRecord[]> {
  if (!catalogPromise) {
    catalogPromise = fetch(CATALOG_URL)
      .then((res) => (res.ok ? (res.json() as Promise<RawExerciseRecord[]>) : []))
      .catch(() => []);
  }
  return catalogPromise;
}

function targetToPrimaryMuscles(target: string, muscleGroup: string): string[] | null {
  const t = target.trim().toLowerCase();
  const mg = muscleGroup.trim().toLowerCase();

  if (t.includes('quad')) return ['quadriceps'];
  if (t.includes('hamstring')) return ['hamstrings'];
  if (t.includes('glute')) return ['glutes'];
  if (t.includes('calv') || t.includes('calf')) return ['calves'];
  if (t.includes('lat')) return ['lats'];
  if (t.includes('upper back') || t.includes('middle back') || t.includes('trap')) return ['middle back', 'lats', 'traps'];
  if (t.includes('lower back')) return ['lower back'];
  if (t.includes('pectoral') || t.includes('chest') || mg === 'chest') return ['chest'];
  if (t.includes('bicep') || t.includes('brachialis') || mg === 'biceps') return ['biceps'];
  if (t.includes('tricep') || mg === 'triceps') return ['triceps'];
  if (t.includes('delt') || t.includes('shoulder') || mg === 'shoulders') return ['shoulders'];
  if (t.includes('abs') || t.includes('core') || t.includes('oblique') || mg === 'abs') return ['abdominals'];
  if (mg === 'legs') return ['quadriceps', 'hamstrings', 'glutes', 'calves'];
  if (mg === 'back') return ['lats', 'middle back', 'lower back'];
  return null;
}

function normalizeEquipment(eq: string): string {
  const e = eq.trim().toLowerCase();
  if (!e || e === 'body weight' || e === 'bodyweight') return 'body only';
  if (e === 'leverage machine' || e === 'smith machine') return 'machine';
  if (e === 'band' || e === 'resistance_band') return 'bands';
  if (e === 'kettlebell') return 'kettlebells';
  if (e === 'pull_up_bar') return 'body only';
  return e;
}

const NOISE_TOKENS = new Set(['lever', 'standard', 'hold', 'cross', 'over', 'medium', 'grip', 'two', 'arm']);

function tokenize(text: string, dropBenchWithSquat = false): string[] {
  let normalized = text
    .toLowerCase()
    .replace(/push-ups?|pushups?/g, 'pushup')
    .replace(/pull-ups?|pullups?/g, 'pullup')
    .replace(/chin-ups?|chinups?/g, 'chinup')
    .replace(/ez\s+barbell/g, 'ez bar')
    .replace(/overhead\s+press/g, 'shoulder press')
    .replace(/lateral\s+pulldown/g, 'lat pulldown')
    .replace(/weighted\s+crunch/g, 'crunch')
    .replace(/body\s*weight/g, 'bodyweight');

  if (dropBenchWithSquat && normalized.includes('squat')) {
    normalized = normalized.replace(/\bbench\b/g, ' ');
  }

  return normalized
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && !NOISE_TOKENS.has(tok));
}

function scoreCandidate(
  queryTokens: string[],
  normEq: string,
  candidate: RawExerciseRecord,
): number {
  const candTokens = tokenize(candidate.name);
  if (candTokens.length === 0 || queryTokens.length === 0) return 0;

  const candSet = new Set(candTokens);
  const querySet = new Set(queryTokens);

  let intersection = 0;
  for (const tok of querySet) {
    if (candSet.has(tok)) intersection += 1;
  }

  if (intersection === 0) return 0;

  const union = new Set([...querySet, ...candSet]).size;
  const jaccard = intersection / union;
  const coverage = intersection / querySet.size;
  let score = 0.55 * coverage + 0.45 * jaccard;

  const candEq = (candidate.equipment || '').toLowerCase();
  if (normEq && candEq && (candEq === normEq || candEq.includes(normEq) || normEq.includes(candEq))) {
    score += 0.15;
  }

  // Slight preference for direct concise exercise names when coverage ties
  if (candTokens.length <= queryTokens.length + 1) {
    score += 0.03;
  }

  return score;
}

export async function findExerciseMedia(
  name: string,
  muscleGroup: string,
  target: string,
  equipment: string,
): Promise<ExerciseMediaMatch | null> {
  const cacheKey = `${name}|${muscleGroup}|${target}|${equipment}`.toLowerCase();
  if (matchCache.has(cacheKey)) {
    return matchCache.get(cacheKey) ?? null;
  }

  const catalog = await getCatalog();
  if (catalog.length === 0) return null;

  const allowedMuscles = targetToPrimaryMuscles(target, muscleGroup);
  const candidates = catalog.filter((ex) => {
    if (!ex.images || ex.images.length < 2) return false;
    if (!allowedMuscles) return true;
    const primaries = (ex.primaryMuscles ?? []).map((m) => m.toLowerCase());
    return primaries.some((m) => allowedMuscles.includes(m));
  });

  const queryTokens = tokenize(name, true);
  const normEq = normalizeEquipment(equipment);

  let best: RawExerciseRecord | null = null;
  let bestScore = 0;

  for (const cand of candidates) {
    const score = scoreCandidate(queryTokens, normEq, cand);
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }

  const result: ExerciseMediaMatch | null =
    best && bestScore >= 0.4 && best.images && best.images.length >= 2
      ? {
          matchedName: best.name,
          images: [`${IMAGE_BASE_URL}${best.images[0]}`, `${IMAGE_BASE_URL}${best.images[1]}`],
        }
      : null;

  matchCache.set(cacheKey, result);
  return result;
}
