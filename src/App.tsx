/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Droplets,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react';
import {
  calculateNutritionPlan,
  PRACTICE_TIME_META,
  SwimmerProfile,
  TRAINING_LEVEL_META,
} from './data/nutritionEngine';
import { SafeImage } from './components/SafeImage';
import { FoodAnalyzer } from './components/FoodAnalyzer';
import { NutritionPlanner } from './components/NutritionPlanner';
import { MealTimelineSection } from './components/MealTimelineSection';
import { HydrationAndSwapsSection } from './components/HydrationAndSwapsSection';
import { AgeGuidesAndChecklistSection } from './components/AgeGuidesAndChecklistSection';

type MobileTab = 'scan' | 'meals' | 'plan' | 'guide';

const DEFAULT_PROFILE: SwimmerProfile = {
  id: 'default-swimmer',
  name: 'น้องต้นน้ำ',
  age: 9,
  sex: 'boy',
  weightKg: 29,
  trainingLevel: 'club',
  practiceTime: 'afternoon',
  goalFocus: 'balanced',
};

const PROFILES_STORAGE_KEY = 'swimfuel_saved_profiles_v1';

export default function App() {
  const [profile, setProfile] = useState<SwimmerProfile>(DEFAULT_PROFILE);
  const [mobileTab, setMobileTab] = useState<MobileTab>('scan');
  const [savedProfiles, setSavedProfiles] = useState<SwimmerProfile[]>(() => {
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SwimmerProfile[]) : [];
    } catch {
      return [];
    }
  });
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(savedProfiles));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedProfiles]);

  const plan = useMemo(() => calculateNutritionPlan(profile), [profile]);

  const handleUpdateProfile = (patch: Partial<SwimmerProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveProfile = () => {
    const cleanName = profile.name.trim() || `นักว่ายน้ำ ${profile.age} ปี`;
    const newId =
      profile.id === 'default-swimmer'
        ? `swimmer-${Date.now()}`
        : profile.id;
    const entry: SwimmerProfile = { ...profile, id: newId, name: cleanName };

    setProfile(entry);
    setSavedProfiles((prev) => {
      const exists = prev.some((p) => p.id === entry.id);
      if (exists) {
        return prev.map((p) => (p.id === entry.id ? entry : p));
      }
      return [entry, ...prev].slice(0, 6);
    });

    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  const handleSelectSavedProfile = (saved: SwimmerProfile) => {
    setProfile(saved);
  };

  const handleDeleteSavedProfile = (id: string) => {
    setSavedProfiles((prev) => prev.filter((p) => p.id === id));
    if (profile.id === id) {
      setProfile(DEFAULT_PROFILE);
    }
  };

  const handleResetProfile = () => {
    setProfile({ ...DEFAULT_PROFILE, id: `swimmer-${Date.now()}` });
  };

  const goToScan = () => {
    setMobileTab('scan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('scan')?.scrollIntoView({ behavior: 'smooth' });
  };

  const switchMobileTab = (tab: MobileTab) => {
    setMobileTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract (non-sticky on mobile so bottom bar stays within 15% sticky cap) */}
      <header className="md:sticky md:top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            SwimFuel Kids
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#scan"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              สแกนอาหาร
            </a>
            <a
              href="#calculator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              คำนวณโภชนาการ
            </a>
            <a
              href="#meals"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              ตารางมื้ออาหาร
            </a>
            <a
              href="#hydration"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              น้ำและคู่มือ
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={goToScan}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-700 rounded-xl hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ถ่ายรูปวิเคราะห์
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Compact Visual Swimmer Strip (Mobile-First Quick Glance) */}
        <section className="md:hidden bg-white border-b border-slate-200 px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src="/src/assets/images/hero_junior_swimmer_1797237248830.jpg"
                alt="นักว่ายน้ำเยาวชน"
                className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {profile.name || 'นักว่ายน้ำ'} · {profile.age} ปี ({profile.weightKg} กก.)
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {TRAINING_LEVEL_META[profile.trainingLevel].label} ·{' '}
                  {PRACTICE_TIME_META[profile.practiceTime].label}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchMobileTab('plan')}
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              ปรับข้อมูล
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
            <div>
              <p className="text-[11px] text-slate-500">พลังงาน/วัน</p>
              <p className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                {plan.dailyCalories.toLocaleString('th-TH')} kcal
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">คาร์บ / โปรตีน</p>
              <p className="text-sm font-bold font-mono text-slate-900 tabular-nums">
                {plan.carbsGrams} / {plan.proteinGrams} ก.
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">น้ำริมสระ</p>
              <p className="text-sm font-bold font-mono text-sky-700 tabular-nums">
                {plan.duringSwimWaterMl} มล.
              </p>
            </div>
          </div>
        </section>

        {/* Desktop Hero Section (Hidden on small mobile to bring camera/Q&A directly above the fold) */}
        <section className="hidden md:block py-10 lg:py-14 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-sm font-medium text-sky-700 mb-2">
                  โภชนาการนักกีฬาว่ายน้ำเด็ก 5–12 ปี · สื่อสารด้วยภาพเข้าใจง่าย
                </p>
                <h1 className="text-3xl lg:text-5xl font-semibold text-slate-900 leading-[1.18] tracking-tight text-balance mb-4">
                  ถ่ายภาพอาหาร เช็กให้ชัวร์ก่อนลงสระ
                </h1>
                <p className="text-base text-slate-600 leading-relaxed mb-6 max-w-xl">
                  วิเคราะห์ส่วนประกอบอาหาร ความเหมาะสมตามวัย พร้อมคำแนะนำสั้นๆ
                  และแผนมื้ออาหารกับปริมาณน้ำดื่มริมสระเฉพาะตัว
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={goToScan}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-sky-700 rounded-xl hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    ถ่ายภาพ / ถามโภชนาการ
                  </button>
                  <a
                    href="#calculator"
                    className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    ปรับข้อมูลนักว่ายน้ำ
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[260px]">
                <SafeImage
                  src="/src/assets/images/hero_junior_swimmer_1797237248830.jpg"
                  alt="เด็กนักกีฬาว่ายน้ำวัยประถมยิ้มแย้มริมสระว่ายน้ำกลางแจ้ง"
                  className="w-full h-72 lg:h-full object-cover"
                />
              </div>
            </div>

            {/* Full-width 4-Column Live Summary Strip below Hero Split */}
            <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs text-slate-500 mb-1">โปรไฟล์ที่กำลังคำนวณ</p>
                <p className="text-lg font-semibold text-slate-900 truncate">
                  {profile.name || 'นักว่ายน้ำ'} · {profile.age} ปี ({profile.weightKg} กก.)
                </p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  {TRAINING_LEVEL_META[profile.trainingLevel].label} ·{' '}
                  {PRACTICE_TIME_META[profile.practiceTime].label}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">พลังงานแนะนำต่อวัน</p>
                <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.dailyCalories.toLocaleString('th-TH')} kcal
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  เผาผลาญในสระ ~{plan.swimBurnCalories} kcal
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">คาร์บและโปรตีนเป้าหมาย</p>
                <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.carbsGrams} / {plan.proteinGrams} ก.
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  คาร์บ {plan.carbsPct}% · โปรตีน {plan.proteinPct}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">น้ำดื่มระหว่างซ้อมริมสระ</p>
                <p className="text-2xl font-semibold text-sky-700 font-mono tabular-nums">
                  {plan.duringSwimWaterMl} มล.
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  รวมทั้งวัน {(plan.totalWaterMl / 1000).toFixed(1)} ลิตร
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tab 1 (Mobile) / Primary Tool (Desktop): Camera Food Analyzer & Question Box */}
        <div className={mobileTab === 'scan' ? 'block' : 'hidden md:block'}>
          <FoodAnalyzer profile={profile} />
        </div>

        {/* Tab 3 (Mobile) / Calculator (Desktop): Nutrition Planner */}
        <div className={mobileTab === 'plan' ? 'block' : 'hidden md:block'}>
          <NutritionPlanner
            profile={profile}
            plan={plan}
            savedProfiles={savedProfiles}
            justSaved={justSaved}
            onUpdateProfile={handleUpdateProfile}
            onSaveProfile={handleSaveProfile}
            onSelectSavedProfile={handleSelectSavedProfile}
            onDeleteSavedProfile={handleDeleteSavedProfile}
            onResetProfile={handleResetProfile}
          />
        </div>

        {/* Tab 2 (Mobile) / Meals (Desktop): Meal Timeline */}
        <div className={mobileTab === 'meals' ? 'block' : 'hidden md:block'}>
          <MealTimelineSection
            plan={plan}
            practiceTime={profile.practiceTime}
            age={profile.age}
          />
        </div>

        {/* Tab 4 (Mobile) / Hydration & Guides (Desktop) */}
        <div className={mobileTab === 'guide' ? 'block' : 'hidden md:block'}>
          <HydrationAndSwapsSection
            plan={plan}
            age={profile.age}
            weightKg={profile.weightKg}
          />
          <AgeGuidesAndChecklistSection activeAgeBand={plan.ageBand} />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-slate-500">
          <p className="leading-relaxed max-w-2xl">
            SwimFuel Kids ให้คำแนะนำโภชนาการเบื้องต้นสำหรับนักกีฬาว่ายน้ำเด็ก 5–12 ปี
            หากเด็กมีโรคประจำตัวหรือภาวะแพ้อาหาร ควรปรึกษากุมารแพทย์หรือนักกำหนดอาหารวิชาชีพ
          </p>
          <p className="whitespace-nowrap shrink-0 text-slate-400">
            SwimFuel Kids · แนวทางโภชนาการนักว่ายน้ำเยาวชน
          </p>
        </div>
      </footer>

      {/* Fixed Bottom Thumb-Zone Tab Bar (Mobile Only - 64px height, <= 10% viewport height) */}
      <nav
        aria-label="เมนูหลักบนมือถือ"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          <button
            type="button"
            onClick={() => switchMobileTab('scan')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'scan' ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">สแกน & ถาม</span>
          </button>

          <button
            type="button"
            onClick={() => switchMobileTab('meals')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'meals' ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">ตารางมื้อ</span>
          </button>

          <button
            type="button"
            onClick={() => switchMobileTab('plan')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'plan' ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">เป้าหมาย</span>
          </button>

          <button
            type="button"
            onClick={() => switchMobileTab('guide')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              mobileTab === 'guide' ? 'text-sky-700' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-semibold whitespace-nowrap">น้ำ & คู่มือ</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
