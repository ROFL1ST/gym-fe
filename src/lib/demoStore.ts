import type {
  ActivityLevel,
  DailyMealPlan,
  DailyMeals,
  Gender,
  LocationMode,
  MealPlanItem,
  MealSlot,
  ProgressSummary,
  UserProfile,
  WeightLog,
  WorkoutDayExercise,
  WorkoutScheduleDay,
} from '../types/app';

const STORAGE_KEY = 'smartgym_demo_v1';

interface DemoCatalogDish extends Omit<MealPlanItem, 'multiplier' | 'is_completed'> {
  slot: MealSlot;
  tags: string[];
}

interface DemoState {
  profile: UserProfile;
  mealPlans: Record<string, DailyMealPlan>;
  schedules: WorkoutScheduleDay[];
  weightLogs: WeightLog[];
}

function wibDateOffset(deltaDays: number): string {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000);
  now.setUTCDate(now.getUTCDate() + deltaDays);
  return now.toISOString().slice(0, 10);
}

const DEMO_FOODS: DemoCatalogDish[] = [
  // Breakfast
  {
    food_id: 'demo-b1',
    slot: 'breakfast',
    name: 'Oatmeal Pisang & Telur Rebus',
    portion_label: '1 mangkuk + 2 telur (~280g)',
    calories: 420,
    protein_g: 22,
    carbs_g: 56,
    fat_g: 11,
    ingredients: ['rolled oats', 'pisang ambon', 'telur ayam', 'kayu manis'],
    prep_note: 'Seduh oat dengan air panas, sajikan bersama irisan pisang dan telur rebus.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Oatmeal.jpg/330px-Oatmeal.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-b2',
    slot: 'breakfast',
    name: 'Roti Gandum Telur Orak-arik & Tomat',
    portion_label: '2 lembar roti + 2 telur (~220g)',
    calories: 390,
    protein_g: 21,
    carbs_g: 44,
    fat_g: 14,
    ingredients: ['roti gandum', 'telur ayam', 'tomat segar', 'lada hitam'],
    prep_note: 'Masak telur orak-arik di teflon anti lengket dengan sedikit minyak.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Scrambed_eggs.jpg/330px-Scrambed_eggs.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-b3',
    slot: 'breakfast',
    name: 'Bubur Ayam Kampung Tanpa Kerupuk',
    portion_label: '1 mangkuk (~350g)',
    calories: 430,
    protein_g: 24,
    carbs_g: 58,
    fat_g: 10,
    ingredients: ['beras', 'dada ayam suwir', 'seledri', 'bawang goreng'],
    prep_note: 'Tambah porsi ayam suwir, batasi kecap dan minyak bawang.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Bubur_ayam_chicken_porridge.JPG/330px-Bubur_ayam_chicken_porridge.JPG',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-b4',
    slot: 'breakfast',
    name: 'Tempe Mendoan Panggang & Telur Dadar',
    portion_label: '1 porsi (~220g)',
    calories: 360,
    protein_g: 23,
    carbs_g: 24,
    fat_g: 18,
    ingredients: ['tempe', 'telur ayam', 'daun bawang', 'ketumbar'],
    prep_note: 'Panggang tempe di airfryer atau teflon agar rendah minyak.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Mendoan.jpg/330px-Mendoan.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_nuts', 'no_dairy', 'low_carb'],
  },
  {
    food_id: 'demo-b5',
    slot: 'breakfast',
    name: 'Nasi Goreng Merah Ayam & Timun',
    portion_label: '1 piring (~300g)',
    calories: 540,
    protein_g: 26,
    carbs_g: 68,
    fat_g: 17,
    ingredients: ['beras merah', 'dada ayam', 'telur', 'timun'],
    prep_note: 'Gunakan beras merah dan 1 sdt minyak untuk tumisan.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Nasi_Goreng_Kampung_%2811967588375%29.jpg/330px-Nasi_Goreng_Kampung_%2811967588375%29.jpg',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  // Lunch
  {
    food_id: 'demo-l1',
    slot: 'lunch',
    name: 'Nasi Merah, Dada Ayam Panggang & Tumis Brokoli',
    portion_label: '1 porsi (~380g)',
    calories: 560,
    protein_g: 44,
    carbs_g: 62,
    fat_g: 13,
    ingredients: ['beras merah', 'dada ayam', 'brokoli', 'bawang putih', 'kecap manis'],
    prep_note: 'Panggang ayam dengan bumbu bawang putih ketumbar, tumis brokoli sebentar.',
    image_url: 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-l2',
    slot: 'lunch',
    name: 'Nasi Putih, Ikan Kembung Bakar & Sayur Asem',
    portion_label: '1 porsi (~400g)',
    calories: 550,
    protein_g: 36,
    carbs_g: 66,
    fat_g: 14,
    ingredients: ['nasi putih', 'ikan kembung', 'labu siam', 'kacang panjang'],
    prep_note: 'Ikan kembung kaya omega-3 lokal yang terjangkau.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Sayur_asem_vegetable_soup.jpg/330px-Sayur_asem_vegetable_soup.jpg',
    tags: ['halal', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-l3',
    slot: 'lunch',
    name: 'Gado-Gado Sayur, Tahu, Tempe & Telur Rebus',
    portion_label: '1 porsi (~370g)',
    calories: 520,
    protein_g: 24,
    carbs_g: 54,
    fat_g: 22,
    ingredients: ['kangkung', 'tauge', 'tahu', 'tempe', 'telur rebus', 'bumbu kacang'],
    prep_note: 'Minta bumbu kacang dipisah agar takaran kalori lebih terkontrol.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Gado_gado.jpg/330px-Gado_gado.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_dairy'],
  },
  {
    food_id: 'demo-l4',
    slot: 'lunch',
    name: 'Nasi Putih, Soto Ayam Lamongan Tanpa Kulit',
    portion_label: '1 mangkuk + nasi (~420g)',
    calories: 510,
    protein_g: 34,
    carbs_g: 64,
    fat_g: 12,
    ingredients: ['nasi putih', 'dada ayam', 'soun', 'kol', 'telur rebus'],
    prep_note: 'Sisihkan kulit ayam dan koya berlebih untuk menjaga asupan lemak.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Soto_ayam.JPG/330px-Soto_ayam.JPG',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-l5',
    slot: 'lunch',
    name: 'Salad Ayam Panggang, Alpukat & Telur Rebus',
    portion_label: '1 mangkuk besar (~320g)',
    calories: 430,
    protein_g: 38,
    carbs_g: 15,
    fat_g: 24,
    ingredients: ['dada ayam', 'telur rebus', 'alpukat', 'selada romaine', 'tomat ceri'],
    prep_note: 'Pilihan makan siang rendah karbohidrat namun tetap tinggi protein.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Cobb_salad%2C_15_October_2010.jpg/330px-Cobb_salad%2C_15_October_2010.jpg',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy', 'low_carb'],
  },
  // Dinner
  {
    food_id: 'demo-d1',
    slot: 'dinner',
    name: 'Dada Ayam Rebus Bumbu Kecap, Tempe & Sayur Bening',
    portion_label: '1 porsi (~360g)',
    calories: 430,
    protein_g: 41,
    carbs_g: 36,
    fat_g: 12,
    ingredients: ['dada ayam', 'tempe', 'bayam', 'jagung manis', 'bawang merah'],
    prep_note: 'Makan malam ringan namun tinggi protein untuk pemulihan otot.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Sayur_bening_bayam_jagung.JPG/330px-Sayur_bening_bayam_jagung.JPG',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-d2',
    slot: 'dinner',
    name: 'Pepes Tahu Jamur & Ubi Rebus',
    portion_label: '1 porsi (~330g)',
    calories: 390,
    protein_g: 20,
    carbs_g: 52,
    fat_g: 11,
    ingredients: ['tahu putih', 'jamur tiram', 'ubi jalar', 'daun kemangi'],
    prep_note: 'Kukus pepes tahu jamur dengan kemangi agar harum tanpa minyak.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Tahu_isi_goreng_plus_cabe_rawit.jpg/330px-Tahu_isi_goreng_plus_cabe_rawit.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-d3',
    slot: 'dinner',
    name: 'Ikan Nila Bakar, Lalapan & Sambal Tomat',
    portion_label: '1 porsi + nasi sedikit (~340g)',
    calories: 410,
    protein_g: 37,
    carbs_g: 32,
    fat_g: 13,
    ingredients: ['ikan nila', 'nasi putih setengah', 'timun', 'kol', 'tomat'],
    prep_note: 'Gunakan sambal tomat segar sebagai pengganti sambal goreng minyak.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Gurame_bakar_kecap_1.JPG/330px-Gurame_bakar_kecap_1.JPG',
    tags: ['halal', 'no_nuts', 'no_dairy'],
  },
  {
    food_id: 'demo-d4',
    slot: 'dinner',
    name: 'Omelet Putih Telur Jamur & Salad Timun',
    portion_label: '1 piring (~280g)',
    calories: 320,
    protein_g: 28,
    carbs_g: 14,
    fat_g: 16,
    ingredients: ['putih telur', 'telur utuh', 'jamur kancing', 'timun', 'tomat'],
    prep_note: 'Ideal untuk mode defisit kalori atau makan malam larut.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/FoodOmelete.jpg/330px-FoodOmelete.jpg',
    tags: ['halal', 'vegetarian', 'no_seafood', 'no_nuts', 'no_dairy', 'low_carb'],
  },
  {
    food_id: 'demo-d5',
    slot: 'dinner',
    name: 'Sate Dada Ayam Bumbu Kecap & Lontong Setengah',
    portion_label: '10 tusuk + lontong (~310g)',
    calories: 480,
    protein_g: 36,
    carbs_g: 48,
    fat_g: 14,
    ingredients: ['dada ayam', 'lontong', 'kecap manis', 'bawang merah', 'tomat'],
    prep_note: 'Gunakan sambal kecap bawang merah alih-alih bumbu kacang berat.',
    image_url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Sate_ayam-1.JPG/330px-Sate_ayam-1.JPG',
    tags: ['halal', 'no_seafood', 'no_nuts', 'no_dairy'],
  },
];

const HOME_POOL: Record<string, Array<{ name: string; target: string; muscle_group: string; equipment: string }>> = {
  legs: [
    { name: 'dumbbell goblet squat', target: 'quads', muscle_group: 'legs', equipment: 'dumbbell' },
    { name: 'dumbbell romanian deadlift', target: 'hamstrings', muscle_group: 'legs', equipment: 'dumbbell' },
    { name: 'kettlebell goblet squat', target: 'quads', muscle_group: 'legs', equipment: 'kettlebell' },
    { name: 'band squat to press', target: 'quads', muscle_group: 'legs', equipment: 'band' },
    { name: 'bulgarian split squat', target: 'quads', muscle_group: 'legs', equipment: 'body weight' },
    { name: 'glute bridge', target: 'glutes', muscle_group: 'legs', equipment: 'body weight' },
    { name: 'reverse lunge', target: 'quads', muscle_group: 'legs', equipment: 'body weight' },
    { name: 'single leg calf raise', target: 'calves', muscle_group: 'legs', equipment: 'body weight' },
  ],
  abs: [
    { name: 'plank hold', target: 'abs', muscle_group: 'abs', equipment: 'body weight' },
    { name: 'bicycle crunch', target: 'abs', muscle_group: 'abs', equipment: 'body weight' },
    { name: 'lying leg raise', target: 'lower abs', muscle_group: 'abs', equipment: 'body weight' },
    { name: 'dead bug', target: 'core', muscle_group: 'abs', equipment: 'body weight' },
  ],
  back: [
    { name: 'pull-up', target: 'lats', muscle_group: 'back', equipment: 'pull_up_bar' },
    { name: 'dumbbell bent over row', target: 'upper back', muscle_group: 'back', equipment: 'dumbbell' },
    { name: 'band seated row', target: 'upper back', muscle_group: 'back', equipment: 'band' },
    { name: 'superman hold', target: 'lower back', muscle_group: 'back', equipment: 'body weight' },
    { name: 'bird dog', target: 'lower back', muscle_group: 'back', equipment: 'body weight' },
  ],
  biceps: [
    { name: 'dumbbell bicep curl', target: 'biceps', muscle_group: 'biceps', equipment: 'dumbbell' },
    { name: 'dumbbell hammer curl', target: 'brachialis', muscle_group: 'biceps', equipment: 'dumbbell' },
    { name: 'band bicep curl', target: 'biceps', muscle_group: 'biceps', equipment: 'band' },
    { name: 'isometric towel curl', target: 'biceps', muscle_group: 'biceps', equipment: 'body weight' },
  ],
  chest: [
    { name: 'dumbbell floor press', target: 'pectorals', muscle_group: 'chest', equipment: 'dumbbell' },
    { name: 'standard push-up', target: 'pectorals', muscle_group: 'chest', equipment: 'body weight' },
    { name: 'incline push-up', target: 'lower chest', muscle_group: 'chest', equipment: 'body weight' },
    { name: 'wide push-up', target: 'pectorals', muscle_group: 'chest', equipment: 'body weight' },
  ],
  triceps: [
    { name: 'dumbbell overhead triceps extension', target: 'triceps', muscle_group: 'triceps', equipment: 'dumbbell' },
    { name: 'diamond push-up', target: 'triceps', muscle_group: 'triceps', equipment: 'body weight' },
    { name: 'chair triceps dip', target: 'triceps', muscle_group: 'triceps', equipment: 'body weight' },
  ],
  shoulders: [
    { name: 'dumbbell shoulder press', target: 'delts', muscle_group: 'shoulders', equipment: 'dumbbell' },
    { name: 'dumbbell lateral raise', target: 'side delts', muscle_group: 'shoulders', equipment: 'dumbbell' },
    { name: 'pike push-up', target: 'delts', muscle_group: 'shoulders', equipment: 'body weight' },
  ],
  cardio: [
    { name: 'jumping jack', target: 'cardiovascular', muscle_group: 'cardio', equipment: 'body weight' },
    { name: 'mountain climber', target: 'core', muscle_group: 'cardio', equipment: 'body weight' },
    { name: 'burpee', target: 'full body', muscle_group: 'cardio', equipment: 'body weight' },
  ],
};

function adaptExercises(
  raw: WorkoutScheduleDay['raw_exercises'],
  mode: LocationMode,
  homeEquipments: string[],
  existing: WorkoutDayExercise[] = [],
): WorkoutDayExercise[] {
  const prevDone = new Map(existing.map((e) => [e.name.toLowerCase(), e.is_completed]));
  const prevWeight = new Map(existing.map((e) => [e.name.toLowerCase(), e.actual_weight_kg]));

  if (mode === 'gym') {
    return raw.map((ex) => {
      const savedWeight = prevWeight.get(ex.name.toLowerCase());
      return {
        ...ex,
        is_completed: prevDone.get(ex.name.toLowerCase()) ?? false,
        ...(savedWeight !== undefined ? { actual_weight_kg: savedWeight } : {}),
      };
    });
  }

  const owned = new Set(['body weight', 'bodyweight']);
  homeEquipments.forEach((eq) => {
    if (eq === 'resistance_band') owned.add('band');
    else if (eq === 'mat') owned.add('body weight');
    else owned.add(eq);
  });

  const used = new Set<string>();
  return raw.map((ex, idx) => {
    const isCompleted = existing[idx]?.is_completed ?? prevDone.get(ex.name.toLowerCase()) ?? false;
    const eqLower = ex.equipment.toLowerCase();
    if (owned.has(eqLower)) {
      used.add(ex.name.toLowerCase());
      const savedWeight = prevWeight.get(ex.name.toLowerCase());
      return {
        ...ex,
        is_completed: isCompleted,
        ...(savedWeight !== undefined ? { actual_weight_kg: savedWeight } : {}),
      };
    }
    const pool = HOME_POOL[ex.muscle_group.toLowerCase()] ?? HOME_POOL.cardio;
    const allowed = pool.filter((p) => owned.has(p.equipment));
    const sorted = [...allowed].sort((a, b) => (a.equipment === 'body weight' ? 1 : 0) - (b.equipment === 'body weight' ? 1 : 0));
    const picked = sorted.find((c) => !used.has(c.name.toLowerCase())) ?? sorted[0];
    used.add(picked.name.toLowerCase());
    const savedWeight = prevWeight.get(picked.name.toLowerCase());
    return {
      ...ex,
      name: picked.name,
      target: picked.target,
      muscle_group: picked.muscle_group,
      equipment: picked.equipment,
      is_completed: isCompleted,
      adapted_from: ex.name,
      ...(savedWeight !== undefined ? { actual_weight_kg: savedWeight } : {}),
    };
  });
}

function buildMealItem(dish: DemoCatalogDish, targetSlotCalories: number, isCompleted = false): MealPlanItem {
  const multipliers = [0.75, 1, 1.25, 1.5];
  let best = 1;
  let minDiff = Infinity;
  for (const m of multipliers) {
    const d = Math.abs(dish.calories * m - targetSlotCalories);
    if (d < minDiff) {
      minDiff = d;
      best = m;
    }
  }
  return {
    food_id: dish.food_id,
    name: dish.name,
    portion_label: best === 1 ? dish.portion_label : `${best}x (${dish.portion_label})`,
    multiplier: best,
    calories: Math.round(dish.calories * best),
    protein_g: Math.round(dish.protein_g * best),
    carbs_g: Math.round(dish.carbs_g * best),
    fat_g: Math.round(dish.fat_g * best),
    ingredients: dish.ingredients,
    prep_note: dish.prep_note,
    image_url: dish.image_url ?? null,
    is_completed: isCompleted,
  };
}

function pickDemoDish(slot: MealSlot, prefs: string[], excludeId?: string): DemoCatalogDish {
  const slotList = DEMO_FOODS.filter((d) => d.slot === slot);
  const filtered = slotList.filter((d) => prefs.every((p) => d.tags.includes(p)));
  const pool = filtered.length > 0 ? filtered : slotList;
  const nonExcluded = pool.filter((d) => d.food_id !== excludeId);
  const finalPool = nonExcluded.length > 0 ? nonExcluded : pool;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

function createSeededDemoState(): DemoState {
  const today = wibDateOffset(0);
  const profile: UserProfile = {
    user_id: 'demo-user',
    full_name: 'Raka Pratama',
    age: 22,
    gender: 'male',
    weight_kg: 72.8,
    height_cm: 173,
    fitness_level: 'medium',
    fitness_goal: 'lose',
    activity_level: 'moderate',
    dietary_preferences: ['halal'],
    home_equipments: ['dumbbell', 'mat'],
    nutrition_prediction: {
      prediction: 'Defisit (Fat Loss)',
      class_index: 0,
      probabilities: {
        'Defisit (Fat Loss)': 0.78,
        Maintenance: 0.18,
        'Surplus (Bulking)': 0.04,
      },
      warnings: [],
      source: 'live',
    },
    daily_calorie_target: 1850,
    protein_target_g: 131,
    carbs_target_g: 215,
    fat_target_g: 51,
  };

  const rawWeek: Array<{
    offset: number;
    title: string;
    focus_muscle: string | null;
    status: 'pending' | 'completed' | 'rest';
    exercises: WorkoutScheduleDay['raw_exercises'];
  }> = [
    {
      offset: -3,
      title: 'Chest + Triceps',
      focus_muscle: 'chest,triceps',
      status: 'completed',
      exercises: [
        { name: 'barbell bench press', target: 'pectorals', muscle_group: 'chest', equipment: 'barbell', sets: 3, reps: 10, rest_seconds: 90, progression_note: 'Jaga bahu tetap turun dan stabil.' },
        { name: 'cable triceps pushdown', target: 'triceps', muscle_group: 'triceps', equipment: 'cable', sets: 3, reps: 12, rest_seconds: 75, progression_note: 'Kunci siku di samping tubuh.' },
      ],
    },
    {
      offset: -2,
      title: 'Back + Biceps',
      focus_muscle: 'back,biceps',
      status: 'completed',
      exercises: [
        { name: 'cable cross-over lateral pulldown', target: 'lats', muscle_group: 'back', equipment: 'cable', sets: 4, reps: 8, rest_seconds: 105, progression_note: 'Tarik ke dada atas dengan kontrol.' },
        { name: 'ez barbell curl', target: 'biceps', muscle_group: 'biceps', equipment: 'barbell', sets: 3, reps: 10, rest_seconds: 75, progression_note: 'Hindari ayunan pinggang.' },
      ],
    },
    {
      offset: -1,
      title: 'Pemulihan Aktif (Rest Day)',
      focus_muscle: null,
      status: 'rest',
      exercises: [],
    },
    {
      offset: 0,
      title: 'Legs + Abs',
      focus_muscle: 'legs,abs',
      status: 'pending',
      exercises: [
        { name: 'barbell bench front squat', target: 'quads', muscle_group: 'legs', equipment: 'barbell', sets: 3, reps: 9, rest_seconds: 93, progression_note: 'Sesi pertama: mulai dari beban yang terasa pas, repetisi terakhir berat tetapi form tetap terjaga.' },
        { name: 'lever seated leg curl', target: 'hamstrings', muscle_group: 'legs', equipment: 'leverage machine', sets: 3, reps: 8, rest_seconds: 104, progression_note: 'Turunkan beban perlahan selama 2 detik.' },
        { name: 'barbell romanian deadlift', target: 'hamstrings', muscle_group: 'legs', equipment: 'barbell', sets: 3, reps: 10, rest_seconds: 90, progression_note: 'Dorong pinggul ke belakang sambil jaga punggung netral.' },
        { name: 'weighted crunch', target: 'abs', muscle_group: 'abs', equipment: 'body weight', sets: 3, reps: 15, rest_seconds: 60, progression_note: 'Hembuskan napas di puncak kontraksi.' },
        { name: 'plank hold', target: 'core', muscle_group: 'abs', equipment: 'body weight', sets: 3, reps: 45, rest_seconds: 60, progression_note: 'Tahan 45 detik per set dengan pinggul sejajar.' },
      ],
    },
    {
      offset: 1,
      title: 'Shoulders + Abs',
      focus_muscle: 'shoulders,abs',
      status: 'pending',
      exercises: [
        { name: 'barbell overhead press', target: 'delts', muscle_group: 'shoulders', equipment: 'barbell', sets: 4, reps: 8, rest_seconds: 95, progression_note: 'Kencangkan core sebelum mendorong beban ke atas.' },
        { name: 'cable lateral raise', target: 'side delts', muscle_group: 'shoulders', equipment: 'cable', sets: 3, reps: 12, rest_seconds: 65, progression_note: 'Angkat sejajar bahu tanpa mengayun.' },
        { name: 'lying leg raise', target: 'lower abs', muscle_group: 'abs', equipment: 'body weight', sets: 3, reps: 12, rest_seconds: 60, progression_note: 'Tempelkan punggung bawah ke matras.' },
      ],
    },
    {
      offset: 2,
      title: 'Full Body Conditioning',
      focus_muscle: 'cardio,legs,chest',
      status: 'pending',
      exercises: [
        { name: 'smith machine squat', target: 'quads', muscle_group: 'legs', equipment: 'leverage machine', sets: 3, reps: 12, rest_seconds: 75, progression_note: 'Ritme stabil dengan istirahat singkat.' },
        { name: 'standard push-up', target: 'pectorals', muscle_group: 'chest', equipment: 'body weight', sets: 3, reps: 12, rest_seconds: 60, progression_note: 'Dada menyentuh hampir ke lantai.' },
        { name: 'mountain climber', target: 'core', muscle_group: 'cardio', equipment: 'body weight', sets: 3, reps: 30, rest_seconds: 45, progression_note: 'Jaga tempo cepat dan stabil.' },
      ],
    },
    {
      offset: 3,
      title: 'Pemulihan Aktif (Rest Day)',
      focus_muscle: null,
      status: 'rest',
      exercises: [],
    },
  ];

  const weekStart = wibDateOffset(-3);
  const schedules: WorkoutScheduleDay[] = rawWeek.map((day) => {
    const adapted = adaptExercises(day.exercises, 'home', profile.home_equipments);
    const finalized = day.status === 'completed' ? adapted.map((e) => ({ ...e, is_completed: true })) : adapted;
    return {
      id: `demo-day-${day.offset}`,
      week_start: weekStart,
      date: wibDateOffset(day.offset),
      title: day.title,
      focus_muscle: day.focus_muscle,
      status: day.status,
      location_mode: 'home',
      raw_exercises: day.exercises,
      exercises: finalized,
    };
  });

  const todayMeals: DailyMeals = {
    breakfast: buildMealItem(DEMO_FOODS[0], 500, true),
    lunch: buildMealItem(DEMO_FOODS[5], 740, false),
    dinner: buildMealItem(DEMO_FOODS[10], 610, false),
  };

  const mealPlans: Record<string, DailyMealPlan> = {
    [today]: {
      id: `demo-meal-${today}`,
      user_id: 'demo-user',
      plan_date: today,
      nutrition_mode: 'Defisit (Fat Loss)',
      target_calories: 1850,
      total_calories: todayMeals.breakfast.calories + todayMeals.lunch.calories + todayMeals.dinner.calories,
      meals: todayMeals,
    },
  };

  // Seed 14 realistic weight logs
  const weights = [74.5, 74.4, 74.2, 74.1, 73.9, 73.8, 73.7, 73.5, 73.4, 73.3, 73.1, 73.0, 72.9, 72.8];
  const weightLogs: WeightLog[] = weights.map((w, idx) => ({
    id: `demo-w-${idx}`,
    logged_date: wibDateOffset(idx - 13),
    weight_kg: w,
  }));

  return { profile, mealPlans, schedules, weightLogs };
}

function backfillMealImages(state: DemoState): DemoState {
  const byId = new Map(DEMO_FOODS.map((f) => [f.food_id, f.image_url ?? null]));
  for (const plan of Object.values(state.mealPlans || {})) {
    for (const slot of ['breakfast', 'lunch', 'dinner'] as const) {
      const item = plan.meals?.[slot];
      if (item && !item.image_url) {
        const found = byId.get(item.food_id);
        if (found) item.image_url = found;
      }
    }
  }
  return state;
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return backfillMealImages(JSON.parse(raw) as DemoState);
    }
  } catch {
    // ignore storage errors
  }
  const seeded = createSeededDemoState();
  saveState(seeded);
  return seeded;
}

function saveState(state: DemoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export const demoStore = {
  reset(): void {
    const seeded = createSeededDemoState();
    saveState(seeded);
  },

  getProfile(): UserProfile {
    return loadState().profile;
  },

  saveProfile(input: {
    full_name: string;
    age: number;
    gender: Gender;
    weight_kg: number;
    height_cm: number;
    fitness_level: UserProfile['fitness_level'];
    fitness_goal?: UserProfile['fitness_goal'];
    activity_level: ActivityLevel;
    dietary_preferences: string[];
    home_equipments: string[];
  }): UserProfile {
    const state = loadState();
    const bmr = Math.round(10 * input.weight_kg + 6.25 * input.height_cm - 5 * input.age + (input.gender === 'male' ? 5 : -161));
    const mult: Record<ActivityLevel, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };
    const tdee = Math.round(bmr * mult[input.activity_level]);
    const goal = input.fitness_goal ?? state.profile.fitness_goal;
    const calories = goal === 'lose' ? Math.max(1300, tdee - 450) : goal === 'gain' ? tdee + 350 : tdee;
    const protein = Math.round(input.weight_kg * (goal === 'lose' ? 1.8 : 1.6));
    const fat = Math.round((calories * 0.25) / 9);
    const carbs = Math.round(Math.max(200, calories - protein * 4 - fat * 9) / 4);

    state.profile = {
      ...state.profile,
      ...input,
      fitness_goal: goal,
      daily_calorie_target: calories,
      protein_target_g: protein,
      carbs_target_g: carbs,
      fat_target_g: fat,
      nutrition_prediction: {
        prediction: goal === 'lose' ? 'Defisit (Fat Loss)' : goal === 'gain' ? 'Surplus (Bulking)' : 'Maintenance',
        class_index: goal === 'lose' ? 0 : goal === 'gain' ? 2 : 1,
        probabilities:
          goal === 'lose'
            ? { 'Defisit (Fat Loss)': 0.78, Maintenance: 0.18, 'Surplus (Bulking)': 0.04 }
            : goal === 'gain'
              ? { 'Defisit (Fat Loss)': 0.05, Maintenance: 0.2, 'Surplus (Bulking)': 0.75 }
              : { 'Defisit (Fat Loss)': 0.12, Maintenance: 0.76, 'Surplus (Bulking)': 0.12 },
        warnings: [],
        source: 'live',
      },
    };
    state.schedules = state.schedules.map((day) => ({
      ...day,
      exercises: adaptExercises(day.raw_exercises, day.location_mode, state.profile.home_equipments, day.exercises),
    }));
    const today = wibDateOffset(0);
    if (state.mealPlans[today]) {
      const existingMeals = state.mealPlans[today].meals;
      const mergedMeals: DailyMeals = {
        breakfast: existingMeals.breakfast.is_completed
          ? existingMeals.breakfast
          : buildMealItem(pickDemoDish('breakfast', input.dietary_preferences), Math.round(calories * 0.27)),
        lunch: existingMeals.lunch.is_completed
          ? existingMeals.lunch
          : buildMealItem(pickDemoDish('lunch', input.dietary_preferences), Math.round(calories * 0.4)),
        dinner: existingMeals.dinner.is_completed
          ? existingMeals.dinner
          : buildMealItem(pickDemoDish('dinner', input.dietary_preferences), Math.round(calories * 0.33)),
      };
      state.mealPlans[today] = {
        ...state.mealPlans[today],
        target_calories: calories,
        total_calories: mergedMeals.breakfast.calories + mergedMeals.lunch.calories + mergedMeals.dinner.calories,
        meals: mergedMeals,
        nutrition_mode: state.profile.nutrition_prediction?.prediction ?? 'Maintenance',
      };
    }
    saveState(state);
    return state.profile;
  },

  getMeals(date = wibDateOffset(0)): DailyMealPlan {
    const state = loadState();
    if (state.mealPlans[date]) {
      return state.mealPlans[date];
    }
    return this.generateMeals(date);
  },

  generateMeals(date = wibDateOffset(0)): DailyMealPlan {
    const state = loadState();
    const prev = state.mealPlans[date]?.meals;
    const prefs = state.profile.dietary_preferences;
    const target = state.profile.daily_calorie_target;
    const meals: DailyMeals = {
      breakfast: buildMealItem(pickDemoDish('breakfast', prefs, prev?.breakfast.food_id), Math.round(target * 0.27)),
      lunch: buildMealItem(pickDemoDish('lunch', prefs, prev?.lunch.food_id), Math.round(target * 0.4)),
      dinner: buildMealItem(pickDemoDish('dinner', prefs, prev?.dinner.food_id), Math.round(target * 0.33)),
    };
    const plan: DailyMealPlan = {
      id: `demo-meal-${date}`,
      user_id: 'demo-user',
      plan_date: date,
      nutrition_mode: state.profile.nutrition_prediction?.prediction ?? 'Maintenance',
      target_calories: target,
      total_calories: meals.breakfast.calories + meals.lunch.calories + meals.dinner.calories,
      meals,
    };
    state.mealPlans[date] = plan;
    saveState(state);
    return plan;
  },

  swapMealSlot(planId: string, slot: MealSlot): DailyMealPlan {
    const state = loadState();
    const entry = Object.entries(state.mealPlans).find(([, p]) => p.id === planId);
    const plan = entry?.[1] ?? this.getMeals();
    const nextDish = pickDemoDish(slot, state.profile.dietary_preferences, plan.meals[slot].food_id);
    const share = slot === 'breakfast' ? 0.27 : slot === 'lunch' ? 0.4 : 0.33;
    const nextMeals: DailyMeals = {
      ...plan.meals,
      [slot]: buildMealItem(nextDish, Math.round(plan.target_calories * share), false),
    };
    const updated: DailyMealPlan = {
      ...plan,
      meals: nextMeals,
      total_calories: nextMeals.breakfast.calories + nextMeals.lunch.calories + nextMeals.dinner.calories,
    };
    state.mealPlans[updated.plan_date] = updated;
    saveState(state);
    return updated;
  },

  toggleMealSlot(planId: string, slot: MealSlot, isCompleted: boolean): DailyMealPlan {
    const state = loadState();
    const entry = Object.entries(state.mealPlans).find(([, p]) => p.id === planId);
    const plan = entry?.[1] ?? this.getMeals();
    const updated: DailyMealPlan = {
      ...plan,
      meals: {
        ...plan.meals,
        [slot]: { ...plan.meals[slot], is_completed: isCompleted },
      },
    };
    state.mealPlans[updated.plan_date] = updated;
    saveState(state);
    return updated;
  },

  getWorkoutWeek(): { week_start: string; days: WorkoutScheduleDay[] } {
    const state = loadState();
    return { week_start: state.schedules[0]?.week_start ?? wibDateOffset(0), days: state.schedules };
  },

  generateWorkoutWeek(locationMode: LocationMode = 'home'): { week_start: string; days: WorkoutScheduleDay[] } {
    const state = loadState();
    state.schedules = state.schedules.map((day) => ({
      ...day,
      location_mode: locationMode,
      status: day.raw_exercises.length === 0 ? 'rest' : 'pending',
      exercises: adaptExercises(day.raw_exercises, locationMode, state.profile.home_equipments),
    }));
    saveState(state);
    return { week_start: state.schedules[0]?.week_start ?? wibDateOffset(0), days: state.schedules };
  },

  switchDayMode(dayId: string, mode: LocationMode): WorkoutScheduleDay {
    const state = loadState();
    state.schedules = state.schedules.map((day) =>
      day.id === dayId
        ? {
            ...day,
            location_mode: mode,
            exercises: adaptExercises(day.raw_exercises, mode, state.profile.home_equipments, day.exercises),
          }
        : day,
    );
    saveState(state);
    return state.schedules.find((d) => d.id === dayId)!;
  },

  toggleExercise(dayId: string, exerciseIndex: number, isCompleted: boolean): WorkoutScheduleDay {
    const state = loadState();
    state.schedules = state.schedules.map((day) => {
      if (day.id !== dayId) return day;
      const nextEx = [...day.exercises];
      if (nextEx[exerciseIndex]) {
        nextEx[exerciseIndex] = { ...nextEx[exerciseIndex], is_completed: isCompleted };
      }
      return { ...day, exercises: nextEx };
    });
    saveState(state);
    return state.schedules.find((d) => d.id === dayId)!;
  },

  logExerciseWeight(dayId: string, exerciseIndex: number, actualWeightKg: number | null): WorkoutScheduleDay {
    const state = loadState();
    state.schedules = state.schedules.map((day) => {
      if (day.id !== dayId) return day;
      const nextEx = [...day.exercises];
      if (nextEx[exerciseIndex]) {
        nextEx[exerciseIndex] = { ...nextEx[exerciseIndex], actual_weight_kg: actualWeightKg };
      }
      return { ...day, exercises: nextEx };
    });
    saveState(state);
    return state.schedules.find((d) => d.id === dayId)!;
  },

  completeWorkoutDay(dayId: string): WorkoutScheduleDay {
    const state = loadState();
    state.schedules = state.schedules.map((day) =>
      day.id === dayId
        ? {
            ...day,
            status: 'completed',
            exercises: day.exercises.map((e) => ({ ...e, is_completed: true })),
          }
        : day,
    );
    saveState(state);
    return state.schedules.find((d) => d.id === dayId)!;
  },

  getProgressSummary(): ProgressSummary {
    const state = loadState();
    const today = wibDateOffset(0);
    const schedByDate = new Map(state.schedules.map((s) => [s.date, s]));
    const adherence_7d = Array.from({ length: 7 }, (_, i) => {
      const date = wibDateOffset(i - 6);
      const sched = schedByDate.get(date);
      const mealPlan = state.mealPlans[date];
      let mealsCompleted = 0;
      let caloriesCompleted = 0;
      if (mealPlan) {
        const slots = [mealPlan.meals.breakfast, mealPlan.meals.lunch, mealPlan.meals.dinner];
        mealsCompleted = slots.filter((s) => s.is_completed).length;
        caloriesCompleted = slots.filter((s) => s.is_completed).reduce((sum, s) => sum + s.calories, 0);
      } else if (date < today) {
        // Simulated historical check-ins for the 6 days prior to today in Demo Mode
        mealsCompleted = i % 3 === 0 ? 2 : 3;
        caloriesCompleted = mealsCompleted === 3 ? state.profile.daily_calorie_target : 1320;
      }

      const exercises = sched?.exercises ?? [];
      return {
        date,
        meals_completed: mealsCompleted,
        meals_total: 3,
        calories_completed: caloriesCompleted,
        target_calories: state.profile.daily_calorie_target,
        workout_status: sched?.status ?? null,
        exercises_completed: exercises.filter((e) => e.is_completed).length,
        exercises_total: exercises.length,
      };
    });

    let streak = 0;
    for (let i = adherence_7d.length - 1; i >= 0; i--) {
      const d = adherence_7d[i];
      if (d.meals_completed > 0 || d.workout_status === 'completed' || d.workout_status === 'rest') {
        streak += 1;
      } else if (i < adherence_7d.length - 1) {
        break;
      }
    }

    return {
      today: adherence_7d[adherence_7d.length - 1],
      streak_days: streak,
      adherence_7d,
      weight_logs: state.weightLogs,
    };
  },

  logWeight(weightKg: number, loggedDate = wibDateOffset(0)): WeightLog {
    const state = loadState();
    const existingIdx = state.weightLogs.findIndex((w) => w.logged_date === loggedDate);
    const entry: WeightLog = { id: `demo-w-${loggedDate}`, logged_date: loggedDate, weight_kg: weightKg };
    if (existingIdx >= 0) {
      state.weightLogs[existingIdx] = entry;
    } else {
      state.weightLogs = [...state.weightLogs, entry].sort((a, b) => a.logged_date.localeCompare(b.logged_date));
    }
    state.profile.weight_kg = weightKg;
    saveState(state);
    return entry;
  },
};
