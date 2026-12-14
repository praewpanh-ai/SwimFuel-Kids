import React, { useState } from 'react';
import { NutritionPlan, PRACTICE_TIME_META, PracticeTime } from '../data/nutritionEngine';
import { SafeImage } from './SafeImage';

interface MealTimelineSectionProps {
  plan: NutritionPlan;
  practiceTime: PracticeTime;
  age: number;
}

const ROLE_LABELS: Record<'pre' | 'during' | 'post' | 'main', { text: string; tone: string }> = {
  pre: { text: 'ก่อนลงสระ', tone: 'text-amber-700' },
  during: { text: 'ระหว่างซ้อม', tone: 'text-sky-700' },
  post: { text: 'ฟื้นฟูหลังซ้อม', tone: 'text-emerald-700' },
  main: { text: 'มื้อหลักประจำวัน', tone: 'text-slate-600' },
};

export const MealTimelineSection: React.FC<MealTimelineSectionProps> = ({
  plan,
  practiceTime,
  age,
}) => {
  const [prepStyle, setPrepStyle] = useState<'home' | 'quick'>('home');

  return (
    <section id="meals" className="py-10 sm:py-16 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1">
              ตารางมื้ออาหารตามเวลาซ้อม
            </p>
            <h2 className="text-xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              {PRACTICE_TIME_META[practiceTime].label} (วัย {age} ปี)
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex items-center p-1 bg-slate-100 rounded-xl w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setPrepStyle('home')}
              className={`min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                prepStyle === 'home'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ทำเองที่บ้าน
            </button>
            <button
              type="button"
              onClick={() => setPrepStyle('quick')}
              className={`min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                prepStyle === 'quick'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              สะดวกรวดเร็ว
            </button>
          </div>
        </div>

        {/* Visual Showcase Pair: Pre-Swim vs Post-Swim */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex flex-col">
            <div className="aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-slate-100">
              <SafeImage
                src="/src/assets/images/meal_preswim_energy_1797237248491.jpg"
                alt="ตัวอย่างอาหารว่างก่อนว่ายน้ำสำหรับเด็ก กล้วยหอม ขนมปังโฮลวีทน้ำผึ้ง และมันหวานนึ่ง"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium text-amber-700 mb-0.5">
                ก่อนลงสระ 30–60 นาที · ย่อยง่าย ไม่จุก
              </p>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                กล้วยหอม · ขนมปังน้ำผึ้ง · มันหวานนึ่ง
              </h3>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex flex-col">
            <div className="aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-slate-100">
              <SafeImage
                src="/src/assets/images/meal_postswim_recovery_1797237250137.jpg"
                alt="ตัวอย่างอาหารฟื้นฟูหลังว่ายน้ำ ข้าวสวย อกไก่ย่าง ไข่ต้ม ผักนึ่ง และนมสด"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium text-emerald-700 mb-0.5">
                หลังขึ้นสระ 0–45 นาที · คาร์บ 3 : โปรตีน 1
              </p>
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                ข้าวสวย · อกไก่ / ไข่ต้ม · นมจืด
              </h3>
            </div>
          </div>
        </div>

        {/* 5-Slot Structured Timeline */}
        <div className="border border-slate-200 rounded-2xl divide-y divide-slate-200 bg-white">
          {plan.mealTimeline.map((slot) => {
            const roleMeta = ROLE_LABELS[slot.role];
            const menuText = prepStyle === 'home' ? slot.optionHome : slot.optionQuick;
            return (
              <div
                key={slot.id}
                className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-6 items-start"
              >
                <div className="lg:col-span-3 flex items-center justify-between lg:block">
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {slot.timeWindow}
                  </p>
                  <p className={`text-xs font-medium lg:mt-1 ${roleMeta.tone}`}>
                    {roleMeta.text}
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-1">
                  <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    {menuText}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500">{slot.portionNote}</p>
                </div>

                <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between gap-2 text-xs text-slate-600 tabular-nums pt-1 lg:pt-0">
                  {slot.targetCarbsG > 0 || slot.targetProteinG > 0 ? (
                    <>
                      <span>
                        คาร์บ <strong className="font-mono text-slate-900">{slot.targetCarbsG} ก.</strong>
                      </span>
                      <span>
                        โปรตีน <strong className="font-mono text-slate-900">{slot.targetProteinG} ก.</strong>
                      </span>
                    </>
                  ) : (
                    <span className="text-sky-700 font-medium">จิบน้ำเปล่าสม่ำเสมอ</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
