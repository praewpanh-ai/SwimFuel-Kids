import React, { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { AgeBand } from '../data/nutritionEngine';
import { AGE_STAGE_GUIDES, DAILY_SWIMMER_CHECKLIST } from '../data/swimmerGuides';

interface AgeGuidesAndChecklistSectionProps {
  activeAgeBand: AgeBand;
}

const CHECKLIST_STORAGE_KEY = 'swimfuel_daily_checklist_v1';

export const AgeGuidesAndChecklistSection: React.FC<AgeGuidesAndChecklistSectionProps> = ({
  activeAgeBand,
}) => {
  const [selectedBand, setSelectedBand] = useState<AgeBand>(activeAgeBand);
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSelectedBand(activeAgeBand);
  }, [activeAgeBand]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetChecklist = () => setCheckedIds([]);

  const currentGuide =
    AGE_STAGE_GUIDES.find((g) => g.band === selectedBand) ?? AGE_STAGE_GUIDES[1];
  const completedCount = checkedIds.length;
  const totalCount = DAILY_SWIMMER_CHECKLIST.length;

  return (
    <section id="age-guide" className="py-10 sm:py-16 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Developmental Age Guide (7 cols) */}
          <div className="lg:col-span-7 border border-slate-200 rounded-2xl p-5 sm:p-8 bg-slate-50/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1">
                  คู่มือช่วงวัย 5–12 ปี
                </p>
                <h2 className="text-lg sm:text-2xl font-semibold text-slate-900">
                  โภชนาการตามพัฒนาการ
                </h2>
              </div>

              <div className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-slate-100 rounded-xl w-full sm:w-auto shrink-0">
                {AGE_STAGE_GUIDES.map((guide) => (
                  <button
                    key={guide.band}
                    type="button"
                    onClick={() => setSelectedBand(guide.band)}
                    className={`min-h-[44px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      selectedBand === guide.band
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {guide.band} ปี
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="pb-4 border-b border-slate-200">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                    {currentGuide.title}
                  </h3>
                  <span className="font-mono text-xs sm:text-sm font-medium text-sky-700 tabular-nums">
                    {currentGuide.energyRange}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {currentGuide.stomachNote}
                </p>
              </div>

              <ul className="space-y-2.5">
                {currentGuide.keyFocus.map((point, index) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5 tabular-nums shrink-0">
                      0{index + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-1">
                  ทริคผู้ปกครอง
                </p>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {currentGuide.parentTip}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Daily Poolside Checklist (5 cols) */}
          <div className="lg:col-span-5 border border-slate-200 rounded-2xl p-5 sm:p-8 bg-white">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1">
                  เช็กลิสต์ประจำวัน
                </p>
                <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                  5 นิสัยกินดีก่อน-หลังลงสระ
                </h3>
              </div>
              <button
                type="button"
                onClick={resetChecklist}
                className="min-h-[44px] inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                รีเซ็ต
              </button>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5 tabular-nums">
                <span>ทำสำเร็จวันนี้</span>
                <span className="font-mono font-semibold text-slate-900">
                  {completedCount} / {totalCount} ข้อ
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-200"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {DAILY_SWIMMER_CHECKLIST.map((item) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCheck(item.id)}
                    aria-pressed={isChecked}
                    className="w-full min-h-[56px] py-3 flex items-start gap-3 text-left group cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 group-hover:border-sky-600'
                      }`}
                    >
                      {isChecked && <Check className="w-4 h-4" aria-hidden="true" />}
                    </span>
                    <span className="flex-1">
                      <span
                        className={`block text-sm font-medium transition-colors ${
                          isChecked ? 'text-slate-400 line-through' : 'text-slate-800'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {item.timing}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
