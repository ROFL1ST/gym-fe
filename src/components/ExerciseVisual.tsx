import { useEffect, useState } from 'react';
import { findExerciseMedia, type ExerciseMediaMatch } from '../lib/exerciseMedia';
import { MuscleMap } from './MuscleMap';

interface ExerciseVisualProps {
  name: string;
  muscleGroup: string;
  target: string;
  equipment: string;
  size?: 'sm' | 'md';
}

function formatEquipmentBadge(eq: string): string {
  const lower = eq.trim().toLowerCase();
  if (!lower || lower === 'body weight' || lower === 'bodyweight') return 'Bodyweight';
  if (lower === 'pull_up_bar') return 'Pull-up Bar';
  if (lower === 'band' || lower === 'resistance_band') return 'Band';
  return eq
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function ExerciseVisual({ name, muscleGroup, target, equipment, size = 'md' }: ExerciseVisualProps) {
  const [match, setMatch] = useState<ExerciseMediaMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  const badge = formatEquipmentBadge(equipment);
  const heightClass = size === 'sm' ? 'h-32' : 'h-40';
  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} proper form`)}`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setImgFailed(false);

    findExerciseMedia(name, muscleGroup, target, equipment).then((res) => {
      if (!active) return;
      setMatch(res);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [name, muscleGroup, target, equipment]);

  const showPhotos = Boolean(match && !imgFailed);

  return (
    <div className="w-full border border-[#2E2920] bg-[#0B0B0B]">
      <div className={`relative w-full ${heightClass} overflow-hidden flex items-center justify-center`}>
        {showPhotos && match ? (
          <div className="grid grid-cols-2 w-full h-full divide-x divide-[#2E2920]">
            <div className="relative h-full overflow-hidden">
              <img
                src={match.images[0]}
                alt={`Posisi awal ${name} (${match.matchedName})`}
                width={320}
                height={214}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
              <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#0B0B0B]/85 text-[#FFC24A] border border-[#3D362B]">
                1. Awal
              </span>
            </div>
            <div className="relative h-full overflow-hidden">
              <img
                src={match.images[1]}
                alt={`Posisi puncak ${name} (${match.matchedName})`}
                width={320}
                height={214}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
              <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold bg-[#0B0B0B]/85 text-[#FFC24A] border border-[#3D362B]">
                2. Puncak
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 py-2">
            <MuscleMap activeMuscles={[target, muscleGroup]} compact />
            <span className="text-[11px] text-[#B5AA96] capitalize">
              {loading ? 'Memuat foto gerakan...' : `Peta otot: ${target}`}
            </span>
          </div>
        )}
      </div>

      <div className="bg-[#151412] border-t border-[#2E2920] px-3 py-1.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#F4EFE2]">{badge}</span>
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[32px] inline-flex items-center text-[11px] font-bold text-[#FFC24A] hover:underline"
          aria-label={`Cari video form ${name} di YouTube`}
        >
          Video Form (YouTube)
        </a>
      </div>
    </div>
  );
}
