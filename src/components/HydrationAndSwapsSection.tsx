import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Droplets } from 'lucide-react';
import { NutritionPlan } from '../data/nutritionEngine';
import { FOOD_COMPARISONS, SnackScenario } from '../data/swimmerGuides';
import { SafeImage } from './SafeImage';

interface HydrationAndSwapsSectionProps {
  plan: NutritionPlan;
  age: number;
  weightKg: number;
}

const SCENARIO_TABS: { id: SnackScenario; label: string }[] = [
  { id: 'pre', label: 'ก่อนซ้อม 30–60 นาที' },
  { id: 'post', label: 'หลังซ้อมทันที' },
  { id: 'meet', label: 'วันแข่งขัน' },
];

export const HydrationAndSwapsSection: React.FC<HydrationAndSwapsSectionProps> = ({
  plan,
  age,
  weightKg,
}) => {
  const [scenario, setScenario] = useState<SnackScenario>('pre');
  const filteredComparisons = FOOD_COMPARISONS.filter((item) => item.scenario === scenario);

  const sipVolume = age <= 7 ? 75 : 100;
  const sipCount = Math.max(2, Math.min(8, Math.round(plan.duringSwimWaterMl / sipVolume)));

  return (
    <section id="hydration" className="py-10 sm:py-16 border-t border-slate-200 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        {/* Hydration Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-white">
            <SafeImage
              src="/src/assets/images/hydration_poolside_bottle_1797237249793.jpg"
              alt="ขวดน้ำสำหรับเด็กและผลไม้สดแตงโมและส้มริมสระว่ายน้ำ"
              className="w-full h-56 sm:h-72 lg:h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1.5">
                แผนจิบน้ำข้างขอบสระ · วัย {age} ปี ({weightKg} กก.)
              </p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight text-balance mb-2">
                อยู่ในน้ำเย็นก็เสียเหงื่อได้ จิบตามรอบทุก 15–20 นาที
              </h2>
            </div>

            {/* 3-Phase Hydration Steps */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="p-3 rounded-xl bg-slate-50">
                <p className="text-[11px] sm:text-xs text-slate-500 mb-1">ก่อนลงสระ</p>
                <p className="text-lg sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.preSwimWaterMl} มล.
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">1 แก้วเล็ก</p>
              </div>
              <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100">
                <p className="text-[11px] sm:text-xs text-sky-700 font-medium mb-1">ระหว่างซ้อม</p>
                <p className="text-lg sm:text-2xl font-semibold text-sky-700 font-mono tabular-nums">
                  {plan.duringSwimWaterMl} มล.
                </p>
                <p className="text-[11px] text-sky-800 mt-0.5 tabular-nums">
                  จิบ {sipCount} รอบ
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <p className="text-[11px] sm:text-xs text-slate-500 mb-1">หลังขึ้นสระ</p>
                <p className="text-lg sm:text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.postSwimWaterMl} มล.
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">น้ำ / นมจืด</p>
              </div>
            </div>

            {/* Visual Sip Counter Graphic */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                <span className="font-medium">จังหวะจิบน้ำริมสระ ({plan.sessionMinutes} นาที)</span>
                <span className="font-mono font-semibold text-sky-700 tabular-nums">
                  ครั้งละ ~{sipVolume} มล.
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5" aria-hidden="true">
                {Array.from({ length: sipCount }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-7 rounded-lg bg-sky-600/15 border border-sky-300 flex items-center justify-center"
                  >
                    <Droplets className="w-3.5 h-3.5 text-sky-700" />
                  </div>
                ))}
              </div>
            </div>

            {/* Electrolyte Dual-Coded Advisory */}
            <div className="pt-3 border-t border-slate-100 flex items-start gap-3">
              <Droplets
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  plan.needsElectrolyte ? 'text-amber-600' : 'text-sky-700'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {plan.needsElectrolyte
                    ? 'ซ้อมเกิน 60 นาที: เสริมผลไม้ฉ่ำน้ำหรือเกลือแร่เด็กเจือจางได้'
                    : 'ซ้อมไม่เกิน 45 นาที: น้ำเปล่าสะอาดเพียงพอ'}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{plan.electrolyteNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Food Swaps Comparison */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1">
                คู่มือเลือกของว่างริมสระ
              </p>
              <h3 className="text-lg sm:text-2xl font-semibold text-slate-900">
                เลือกกิน vs ควรเลี่ยง
              </h3>
            </div>

            <div className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
              {SCENARIO_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScenario(tab.id)}
                  className={`min-h-[44px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                    scenario === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {filteredComparisons.map((item) => (
              <div
                key={item.id}
                className="py-5 grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-emerald-700 mb-1">
                      แนะนำให้เลือก
                    </p>
                    <p className="text-base font-semibold text-slate-900">
                      {item.recommended}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      {item.recommendedDetail}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-amber-700 mb-1">
                      ควรหลีกเลี่ยงในช่วงนี้
                    </p>
                    <p className="text-base font-semibold text-slate-900">
                      {item.avoid}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      {item.avoidReason}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
