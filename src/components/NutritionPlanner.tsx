import React from 'react';
import { Bookmark, Check, RotateCcw, Trash2 } from 'lucide-react';
import {
  GOAL_FOCUS_META,
  GoalFocus,
  NutritionPlan,
  PRACTICE_TIME_META,
  PracticeTime,
  REFERENCE_WEIGHT_BY_AGE,
  Sex,
  SwimmerProfile,
  TRAINING_LEVEL_META,
  TrainingLevel,
} from '../data/nutritionEngine';

interface NutritionPlannerProps {
  profile: SwimmerProfile;
  plan: NutritionPlan;
  savedProfiles: SwimmerProfile[];
  justSaved: boolean;
  onUpdateProfile: (patch: Partial<SwimmerProfile>) => void;
  onSaveProfile: () => void;
  onSelectSavedProfile: (saved: SwimmerProfile) => void;
  onDeleteSavedProfile: (id: string) => void;
  onResetProfile: () => void;
}

export const NutritionPlanner: React.FC<NutritionPlannerProps> = ({
  profile,
  plan,
  savedProfiles,
  justSaved,
  onUpdateProfile,
  onSaveProfile,
  onSelectSavedProfile,
  onDeleteSavedProfile,
  onResetProfile,
}) => {
  const ages = [5, 6, 7, 8, 9, 10, 11, 12];

  const handleAgeChange = (newAge: number) => {
    const suggestedWeight = REFERENCE_WEIGHT_BY_AGE[newAge] ?? profile.weightKg;
    onUpdateProfile({ age: newAge, weightKg: suggestedWeight });
  };

  // SVG Donut chart geometry (r = 54, circumference = 2 * PI * 54 ≈ 339.29)
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const carbLen = (plan.carbsPct / 100) * circumference;
  const proteinLen = (plan.proteinPct / 100) * circumference;
  const fatLen = (plan.fatPct / 100) * circumference;

  const carbOffset = 0;
  const proteinOffset = -carbLen;
  const fatOffset = -(carbLen + proteinLen);

  return (
    <section id="calculator" className="py-10 sm:py-16 border-t border-slate-200 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-xs sm:text-sm font-medium text-sky-700 mb-1">
              โปรไฟล์และเป้าหมายพลังงาน
            </p>
            <h2 className="text-xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
              ปรับข้อมูลนักว่ายน้ำ (อายุ {profile.age} ปี · {profile.weightKg} กก.)
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onResetProfile}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              คืนค่าเริ่มต้น
            </button>
            <button
              type="button"
              onClick={onSaveProfile}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-sky-700 rounded-xl hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {justSaved ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  บันทึกแผนแล้ว
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  บันทึกโปรไฟล์
                </>
              )}
            </button>
          </div>
        </div>

        {/* Saved Profiles Bar (when saved profiles exist) */}
        {savedProfiles.length > 0 && (
          <div className="mb-6 bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-medium text-slate-700">
                โปรไฟล์ที่บันทึก ({savedProfiles.length})
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {savedProfiles.map((item) => {
                  const isActive = item.id === profile.id;
                  return (
                    <div
                      key={item.id}
                      className={`inline-flex items-center rounded-xl border text-xs sm:text-sm transition-colors ${
                        isActive
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSavedProfile(item)}
                        className="min-h-[44px] px-3 py-1.5 font-medium whitespace-nowrap cursor-pointer"
                      >
                        {item.name || 'นักว่ายน้ำ'} · {item.age} ปี ({item.weightKg} กก.)
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedProfile(item.id)}
                        aria-label={`ลบโปรไฟล์ ${item.name}`}
                        className="min-h-[44px] min-w-[40px] pr-2 pl-1 py-1.5 text-slate-400 hover:text-rose-600 transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Two-Zone Interactive Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Control Deck (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <label htmlFor="swimmer-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                ชื่อเล่นของน้อง
              </label>
              <input
                id="swimmer-name"
                type="text"
                maxLength={24}
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                placeholder="เช่น น้องต้นน้ำ"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white transition-colors"
              />
            </div>

            {/* Sex + Age */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="age-range" className="text-sm font-medium text-slate-800">
                  อายุของนักกีฬา
                </label>
                <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                  {profile.age} ปี
                </span>
              </div>
              <input
                id="age-range"
                type="range"
                min={5}
                max={12}
                step={1}
                value={profile.age}
                onChange={(e) => handleAgeChange(Number(e.target.value))}
                className="w-full accent-sky-700 cursor-pointer"
              />
              <div className="grid grid-cols-8 gap-1 mt-2">
                {ages.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => handleAgeChange(a)}
                    className={`min-h-[44px] text-xs font-mono font-medium rounded-lg transition-colors cursor-pointer ${
                      profile.age === a
                        ? 'bg-sky-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            {/* Weight + Sex */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="weight-range" className="text-sm font-medium text-slate-800">
                    น้ำหนักตัว
                  </label>
                  <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                    {profile.weightKg} กก.
                  </span>
                </div>
                <input
                  id="weight-range"
                  type="range"
                  min={16}
                  max={55}
                  step={1}
                  value={profile.weightKg}
                  onChange={(e) => onUpdateProfile({ weightKg: Number(e.target.value) })}
                  className="w-full accent-sky-700 cursor-pointer"
                />
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  เกณฑ์วัย {profile.age} ปี: ~{REFERENCE_WEIGHT_BY_AGE[profile.age]} กก.
                </p>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-800 mb-2">เพศ</span>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(['boy', 'girl'] as Sex[]).map((sexVal) => (
                    <button
                      key={sexVal}
                      type="button"
                      onClick={() => onUpdateProfile({ sex: sexVal })}
                      className={`min-h-[44px] py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        profile.sex === sexVal
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sexVal === 'boy' ? 'เด็กชาย' : 'เด็กหญิง'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Training Intensity */}
            <div className="pt-2 border-t border-slate-100">
              <span className="block text-sm font-medium text-slate-800 mb-2">
                ระดับการฝึกซ้อม
              </span>
              <div className="space-y-1.5">
                {(Object.keys(TRAINING_LEVEL_META) as TrainingLevel[]).map((level) => {
                  const meta = TRAINING_LEVEL_META[level];
                  const active = profile.trainingLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onUpdateProfile({ trainingLevel: level })}
                      className={`w-full min-h-[46px] flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-sky-600 bg-sky-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-sm font-medium">{meta.label}</span>
                      <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {meta.durationLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Practice Time */}
            <div className="pt-2 border-t border-slate-100">
              <span className="block text-sm font-medium text-slate-800 mb-2">
                ช่วงเวลาลงสระหลัก
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(Object.keys(PRACTICE_TIME_META) as PracticeTime[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onUpdateProfile({ practiceTime: t })}
                    className={`min-h-[44px] px-2 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                      profile.practiceTime === t
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {PRACTICE_TIME_META[t].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Goal Focus */}
            <div className="pt-2 border-t border-slate-100">
              <span className="block text-sm font-medium text-slate-800 mb-2">
                เป้าหมายโภชนาการเสริม
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {(Object.keys(GOAL_FOCUS_META) as GoalFocus[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onUpdateProfile({ goalFocus: g })}
                    className={`min-h-[44px] px-2 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                      profile.goalFocus === g
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {GOAL_FOCUS_META[g].label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {GOAL_FOCUS_META[profile.goalFocus].hint}
              </p>
            </div>
          </div>

          {/* Interactive Stage (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
            {/* Top summary line */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  {profile.name || 'นักกีฬาว่ายน้ำ'} · อายุ {profile.age} ปี · น้ำหนัก{' '}
                  {profile.weightKg} กก. · {TRAINING_LEVEL_META[profile.trainingLevel].label}
                </p>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-4xl font-semibold text-slate-900 font-display tabular-nums">
                    {plan.dailyCalories.toLocaleString('th-TH')}
                  </span>
                  <span className="text-base font-medium text-slate-600">
                    กิโลแคลอรี / วัน
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-500">พลังงานที่ใช้เฉพาะในสระ</p>
                <p className="text-lg font-semibold text-sky-700 font-mono tabular-nums">
                  +{plan.swimBurnCalories.toLocaleString('th-TH')} kcal
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  สำหรับซ้อม {plan.sessionMinutes} นาที
                </p>
              </div>
            </div>

            {/* Macro Distribution Stage: SVG Ring + Breakdown Table */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center py-2">
                <div className="relative w-40 h-40">
                  <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="16"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="16"
                      strokeDasharray={`${carbLen} ${circumference}`}
                      strokeDashoffset={carbOffset}
                      className="transition-all duration-200"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="16"
                      strokeDasharray={`${proteinLen} ${circumference}`}
                      strokeDashoffset={proteinOffset}
                      className="transition-all duration-200"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="16"
                      strokeDasharray={`${fatLen} ${circumference}`}
                      strokeDashoffset={fatOffset}
                      className="transition-all duration-200"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs text-slate-500">สัดส่วนพลังงาน</span>
                    <span className="text-base font-semibold text-slate-900 tabular-nums">
                      {plan.carbsPct}:{plan.proteinPct}:{plan.fatPct}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2 text-center">
                  คาร์บ : โปรตีน : ไขมันดี (% พลังงาน)
                </p>
              </div>

              <div className="md:col-span-7 divide-y divide-slate-100">
                <div className="py-3 first:pt-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900">
                      คาร์โบไฮเดรต (พลังงานหลักในสระ)
                    </span>
                    <span className="font-mono text-sm font-semibold text-amber-700 tabular-nums">
                      {plan.carbsGrams} กรัม ({plan.carbsPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-amber-600 transition-all duration-200"
                      style={{ width: `${plan.carbsPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {plan.carbsPerKg} กรัม / กก. · เทียบเท่าข้าวสวยสุก ~
                    {Math.max(2, Math.round(plan.carbsGrams / 45))} ทัพพีรวมขนมปังและผลไม้ตลอดวัน
                  </p>
                </div>

                <div className="py-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900">
                      โปรตีน (สร้างกล้ามเนื้อและการเจริญเติบโต)
                    </span>
                    <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                      {plan.proteinGrams} กรัม ({plan.proteinPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-200"
                      style={{ width: `${plan.proteinPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {plan.proteinPerKg} กรัม / กก. · เทียบเท่าไข่ 2 ฟอง + เนื้อสัตว์สุก ~
                    {Math.round(plan.proteinGrams * 2.6)} กรัม + นม 2 กล่อง
                  </p>
                </div>

                <div className="py-3 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-900">
                      ไขมันดี (พัฒนาสมองและฮอร์โมนวัยเด็ก)
                    </span>
                    <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                      {plan.fatGrams} กรัม ({plan.fatPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-1.5">
                    <div
                      className="h-full bg-sky-600 transition-all duration-200"
                      style={{ width: `${plan.fatPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">
                    จากปลาทะเล ไข่แดง ถั่วบด อะโวคาโด และน้ำมันปรุงอาหารในมื้อปกติ
                  </p>
                </div>
              </div>
            </div>

            {/* Key Micronutrients + Hydration Snapshot */}
            <div className="pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">น้ำดื่มรวมทั้งวัน</p>
                <p className="text-xl font-semibold text-sky-700 font-mono tabular-nums">
                  {(plan.totalWaterMl / 1000).toFixed(1)} ลิตร
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {plan.totalWaterMl.toLocaleString('th-TH')} มล.
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">แคลเซียม (กระดูก)</p>
                <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.calciumMg.toLocaleString('th-TH')} มก.
                </p>
                <p className="text-xs text-slate-500">นมจืด / เต้าหู้ / ปลาเล็ก</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">ธาตุเหล็ก (ออกซิเจน)</p>
                <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.ironMg} มก.
                </p>
                <p className="text-xs text-slate-500">เนื้อแดง / ไข่แดง / ผักเขียว</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">วิตามินดี (สระในร่ม)</p>
                <p className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {plan.vitaminDIu} IU
                </p>
                <p className="text-xs text-slate-500">รับแดดเช้า 15 นาที / ปลา</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
