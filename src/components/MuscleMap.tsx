interface MuscleMapProps {
  activeMuscles: string[];
  compact?: boolean;
  onSelectGroup?: (group: string) => void;
}

function normalizeActiveSet(rawList: string[]): Set<string> {
  const set = new Set<string>();
  for (const raw of rawList) {
    for (const part of raw.toLowerCase().split(/[,+/|]+/)) {
      const token = part.trim();
      if (!token) continue;
      set.add(token);
      if (token === 'legs') {
        set.add('quads');
        set.add('hamstrings');
        set.add('glutes');
        set.add('calves');
      }
      if (token === 'back') {
        set.add('lats');
        set.add('upper back');
        set.add('lower back');
      }
      if (token === 'core') set.add('abs');
      if (token === 'pectorals') set.add('chest');
      if (token === 'delts' || token === 'side delts' || token === 'rear delts') set.add('shoulders');
      if (token === 'lower abs' || token === 'obliques') set.add('abs');
      if (token === 'brachialis') set.add('biceps');
      if (token === 'cardio' || token === 'full body' || token === 'cardiovascular') {
        set.add('quads');
        set.add('chest');
        set.add('abs');
      }
    }
  }
  return set;
}

export function MuscleMap({ activeMuscles, compact = false, onSelectGroup }: MuscleMapProps) {
  const active = normalizeActiveSet(activeMuscles);

  const fillFor = (keys: string[]) =>
    keys.some((k) => active.has(k)) ? '#FFC24A' : '#26231D';

  const strokeFor = (keys: string[]) =>
    keys.some((k) => active.has(k)) ? '#FFD55A' : '#3D362B';

  const interactiveStyle = onSelectGroup ? 'cursor-pointer transition-colors' : '';

  return (
    <div className="flex items-center justify-center gap-3">
      {/* Front View */}
      <svg
        viewBox="0 0 120 230"
        className={compact ? 'w-20 h-36' : 'w-28 h-52'}
        role="img"
        aria-label="Peta otot tampak depan"
      >
        {/* Base Silhouette */}
        <circle cx="60" cy="22" r="12" fill="#1B1915" stroke="#3D362B" strokeWidth="1.2" />
        <path
          d="M42 40 L78 40 L86 58 L95 104 L88 106 L80 68 L76 116 L82 172 L77 216 L66 216 L63 166 L60 130 L57 166 L54 216 L43 216 L38 172 L44 116 L40 68 L32 106 L25 104 L34 58 Z"
          fill="#1B1915"
          stroke="#3D362B"
          strokeWidth="1.2"
        />

        {/* Shoulders (Front) */}
        <g onClick={() => onSelectGroup?.('shoulders')} className={interactiveStyle}>
          <path d="M36 44 L47 42 L45 57 L34 56 Z" fill={fillFor(['shoulders'])} stroke={strokeFor(['shoulders'])} strokeWidth="1" />
          <path d="M84 44 L73 42 L75 57 L86 56 Z" fill={fillFor(['shoulders'])} stroke={strokeFor(['shoulders'])} strokeWidth="1" />
        </g>

        {/* Chest */}
        <g onClick={() => onSelectGroup?.('chest')} className={interactiveStyle}>
          <path d="M47 44 L59 46 L59 68 L44 65 Z" fill={fillFor(['chest'])} stroke={strokeFor(['chest'])} strokeWidth="1" />
          <path d="M73 44 L61 46 L61 68 L76 65 Z" fill={fillFor(['chest'])} stroke={strokeFor(['chest'])} strokeWidth="1" />
        </g>

        {/* Biceps */}
        <g onClick={() => onSelectGroup?.('biceps')} className={interactiveStyle}>
          <path d="M34 58 L41 60 L37 84 L30 82 Z" fill={fillFor(['biceps'])} stroke={strokeFor(['biceps'])} strokeWidth="1" />
          <path d="M86 58 L79 60 L83 84 L90 82 Z" fill={fillFor(['biceps'])} stroke={strokeFor(['biceps'])} strokeWidth="1" />
        </g>

        {/* Abs / Core */}
        <g onClick={() => onSelectGroup?.('abs')} className={interactiveStyle}>
          <rect x="49" y="70" width="10" height="10" rx="1" fill={fillFor(['abs'])} stroke={strokeFor(['abs'])} strokeWidth="0.9" />
          <rect x="61" y="70" width="10" height="10" rx="1" fill={fillFor(['abs'])} stroke={strokeFor(['abs'])} strokeWidth="0.9" />
          <rect x="49" y="82" width="10" height="10" rx="1" fill={fillFor(['abs'])} stroke={strokeFor(['abs'])} strokeWidth="0.9" />
          <rect x="61" y="82" width="10" height="10" rx="1" fill={fillFor(['abs'])} stroke={strokeFor(['abs'])} strokeWidth="0.9" />
          <rect x="50" y="94" width="20" height="13" rx="1" fill={fillFor(['abs'])} stroke={strokeFor(['abs'])} strokeWidth="0.9" />
        </g>

        {/* Quads */}
        <g onClick={() => onSelectGroup?.('legs')} className={interactiveStyle}>
          <path d="M43 118 L57 120 L55 162 L41 160 Z" fill={fillFor(['quads', 'legs'])} stroke={strokeFor(['quads', 'legs'])} strokeWidth="1" />
          <path d="M77 118 L63 120 L65 162 L79 160 Z" fill={fillFor(['quads', 'legs'])} stroke={strokeFor(['quads', 'legs'])} strokeWidth="1" />
        </g>

        <text x="60" y="227" textAnchor="middle" fill="#B5AA96" fontSize="8" fontWeight="600">
          DEPAN
        </text>
      </svg>

      {/* Back View */}
      <svg
        viewBox="0 0 120 230"
        className={compact ? 'w-20 h-36' : 'w-28 h-52'}
        role="img"
        aria-label="Peta otot tampak belakang"
      >
        <circle cx="60" cy="22" r="12" fill="#1B1915" stroke="#3D362B" strokeWidth="1.2" />
        <path
          d="M42 40 L78 40 L86 58 L95 104 L88 106 L80 68 L76 116 L82 172 L77 216 L66 216 L63 166 L60 130 L57 166 L54 216 L43 216 L38 172 L44 116 L40 68 L32 106 L25 104 L34 58 Z"
          fill="#1B1915"
          stroke="#3D362B"
          strokeWidth="1.2"
        />

        {/* Back / Lats */}
        <g onClick={() => onSelectGroup?.('back')} className={interactiveStyle}>
          <path d="M44 43 L60 45 L58 84 L44 74 Z" fill={fillFor(['back', 'lats', 'upper back'])} stroke={strokeFor(['back', 'lats', 'upper back'])} strokeWidth="1" />
          <path d="M76 43 L60 45 L62 84 L76 74 Z" fill={fillFor(['back', 'lats', 'upper back'])} stroke={strokeFor(['back', 'lats', 'upper back'])} strokeWidth="1" />
          <rect x="49" y="85" width="22" height="16" fill={fillFor(['back', 'lower back'])} stroke={strokeFor(['back', 'lower back'])} strokeWidth="1" />
        </g>

        {/* Triceps */}
        <g onClick={() => onSelectGroup?.('triceps')} className={interactiveStyle}>
          <path d="M34 58 L41 60 L37 84 L30 82 Z" fill={fillFor(['triceps'])} stroke={strokeFor(['triceps'])} strokeWidth="1" />
          <path d="M86 58 L79 60 L83 84 L90 82 Z" fill={fillFor(['triceps'])} stroke={strokeFor(['triceps'])} strokeWidth="1" />
        </g>

        {/* Glutes */}
        <g onClick={() => onSelectGroup?.('legs')} className={interactiveStyle}>
          <path d="M43 105 L59 105 L58 126 L42 124 Z" fill={fillFor(['glutes', 'legs'])} stroke={strokeFor(['glutes', 'legs'])} strokeWidth="1" />
          <path d="M77 105 L61 105 L62 126 L78 124 Z" fill={fillFor(['glutes', 'legs'])} stroke={strokeFor(['glutes', 'legs'])} strokeWidth="1" />
        </g>

        {/* Hamstrings */}
        <g onClick={() => onSelectGroup?.('legs')} className={interactiveStyle}>
          <path d="M43 128 L57 128 L55 164 L41 162 Z" fill={fillFor(['hamstrings', 'legs'])} stroke={strokeFor(['hamstrings', 'legs'])} strokeWidth="1" />
          <path d="M77 128 L63 128 L65 164 L79 162 Z" fill={fillFor(['hamstrings', 'legs'])} stroke={strokeFor(['hamstrings', 'legs'])} strokeWidth="1" />
        </g>

        {/* Calves */}
        <g onClick={() => onSelectGroup?.('legs')} className={interactiveStyle}>
          <path d="M42 170 L54 170 L52 204 L43 204 Z" fill={fillFor(['calves', 'legs'])} stroke={strokeFor(['calves', 'legs'])} strokeWidth="1" />
          <path d="M78 170 L66 170 L68 204 L77 204 Z" fill={fillFor(['calves', 'legs'])} stroke={strokeFor(['calves', 'legs'])} strokeWidth="1" />
        </g>

        <text x="60" y="227" textAnchor="middle" fill="#B5AA96" fontSize="8" fontWeight="600">
          BELAKANG
        </text>
      </svg>
    </div>
  );
}
