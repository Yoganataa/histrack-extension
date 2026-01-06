import React, { useMemo } from 'react';
import type { ScheduleState, Anime, DayName, ScheduleAnime } from '../../domain/models';
import { Icons } from '../ui/Icons';
import { EmptyState } from '../ui/EmptyState';

interface Props {
  schedule: ScheduleState | null;

  collection: Record<string, Anime>;

  searchQuery: string;

  openUrl: (url: string) => void;
}

const ORDERED_DAYS: DayName[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
  'Random',
];

export const ScheduleList: React.FC<Props> = ({ schedule, collection, searchQuery, openUrl }) => {
  const todayName = useMemo(() => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[new Date().getDay()];
  }, []);

  const filteredData = useMemo(() => {
    if (!schedule || !schedule.days) return [];

    const result: { day: DayName; list: ScheduleAnime[] }[] = [];

    ORDERED_DAYS.forEach((day) => {
      const rawList = schedule.days[day];
      if (!rawList) return;

      const filteredList = rawList.filter((anime) =>
        anime.title.toLowerCase().includes(searchQuery.toLowerCase())
      );

      if (filteredList.length > 0) {
        result.push({ day, list: filteredList });
      }
    });

    return result;
  }, [schedule, searchQuery]);

  if (!schedule) {
    return <EmptyState message="Memuat jadwal..." icon={Icons.Refresh} />;
  }

  if (filteredData.length === 0) {
    return (
      <EmptyState
        message={searchQuery ? 'Tidak ada anime ditemukan di jadwal.' : 'Data jadwal kosong.'}
        icon={Icons.Schedule}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-4 animate-fadeIn">
      {}
      <div className="flex items-center justify-center gap-1.5 text-[10px] text-textSecondary opacity-70">
        <Icons.Refresh size={10} />
        <span>Diperbarui: {new Date(schedule.lastSyncedAt).toLocaleString()}</span>
      </div>

      {filteredData.map(({ day, list }) => {
        const isToday = day.toLowerCase() === todayName.toLowerCase();

        return (
          <div
            key={day}
            className={`rounded-xl border overflow-hidden transition-all ${
              isToday
                ? 'border-primary/50 bg-primary/5 ring-1 ring-primary/20'
                : 'border-border bg-card'
            }`}
          >
            {}
            <div
              className={`px-4 py-2 text-sm font-bold flex justify-between items-center ${
                isToday ? 'bg-primary text-white' : 'bg-white/5 text-textPrimary'
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span className="text-[10px] font-extrabold bg-white text-primary px-2 py-0.5 rounded-full shadow-sm">
                  HARI INI
                </span>
              )}
            </div>

            {}
            <div className="divide-y divide-border/50">
              {list.map((anime, i) => {
                const inCollection = !!collection[anime.slug];

                return (
                  <div
                    key={`${day}-${i}`}
                    onClick={() => openUrl(anime.url)}
                    className={`p-3 flex items-center justify-between cursor-pointer transition group ${
                      inCollection ? 'hover:bg-primary/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`text-sm transition-colors line-clamp-1 mr-2 ${
                        inCollection
                          ? 'text-primary font-bold'
                          : 'text-textSecondary group-hover:text-textPrimary'
                      }`}
                    >
                      {anime.title}
                    </span>

                    {}
                    {inCollection && (
                      <div
                        className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded bg-primary/10"
                        title="Ada di koleksi kamu"
                      >
                        <span className="text-[10px] text-primary font-bold">Mengikuti</span>
                        <Icons.Check size={12} className="text-primary" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
