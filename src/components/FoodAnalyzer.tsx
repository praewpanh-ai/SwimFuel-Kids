import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Droplets,
  Egg,
  ImagePlus,
  Leaf,
  Loader2,
  Send,
  Trash2,
  Utensils,
  Wheat,
  XCircle,
} from 'lucide-react';
import { SwimmerProfile } from '../data/nutritionEngine';
import { SafeImage } from './SafeImage';

export type MealContext = 'pre' | 'post' | 'main';

export interface AnalyzedIngredient {
  name: string;
  category: 'carb' | 'protein' | 'veg_fruit' | 'fat_sugar';
  amountShort: string;
}

export interface FoodAnalysisResult {
  id: string;
  createdAt: number;
  imagePreview?: string;
  questionAsked?: string;
  mealContext: MealContext;
  dishName: string;
  suitability: 'suitable' | 'caution' | 'avoid';
  suitabilityLabel: string;
  verdictShort: string;
  bestTiming: string;
  estimatedKcal: number;
  macroLevels: {
    carbs: 'สูง' | 'ปานกลาง' | 'ต่ำ';
    protein: 'สูง' | 'ปานกลาง' | 'ต่ำ';
    fat: 'สูง' | 'ปานกลาง' | 'ต่ำ';
  };
  ingredients: AnalyzedIngredient[];
  shortTips: string[];
  answer: string;
}

interface FoodAnalyzerProps {
  profile: SwimmerProfile;
}

const HISTORY_STORAGE_KEY = 'swimfuel_food_scans_v1';

const CONTEXT_OPTIONS: { id: MealContext; label: string; shortHint: string }[] = [
  { id: 'pre', label: 'ก่อนซ้อม', shortHint: '30–60 นาทีก่อนลงน้ำ' },
  { id: 'post', label: 'หลังซ้อม', shortHint: 'ฟื้นฟูภายใน 45 นาที' },
  { id: 'main', label: 'มื้อหลัก', shortHint: 'เช้า / กลางวัน / เย็น' },
];

const QUICK_QUESTIONS = [
  'หมูปิ้งข้าวเหนียวก่อนซ้อมดีไหม?',
  'หลังซ้อมดื่มนมช็อกโกแลตได้ไหม?',
  'วันแข่งกินอะไรไม่จุกท้อง?',
];

const SAMPLE_MEALS = [
  {
    id: 'sample-pre',
    label: 'ตัวอย่าง: มื้อก่อนซ้อม',
    src: '/src/assets/images/meal_preswim_energy_1797237248491.jpg',
    context: 'pre' as MealContext,
    question: 'จานนี้กินก่อนลงสระ 45 นาทีเหมาะไหม?',
  },
  {
    id: 'sample-post',
    label: 'ตัวอย่าง: มื้อหลังซ้อม',
    src: '/src/assets/images/meal_postswim_recovery_1797237250137.jpg',
    context: 'post' as MealContext,
    question: 'จานนี้ช่วยฟื้นฟูหลังซ้อมได้ดีไหม?',
  },
];

async function resizeImageFileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ base64: String(reader.result), mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ base64: dataUrl, mimeType: 'image/jpeg' });
      };
      img.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('ไม่สามารถเปิดไฟล์รูปภาพได้'));
    reader.readAsDataURL(file);
  });
}

async function urlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({ base64: String(reader.result), mimeType: blob.type || 'image/jpeg' });
    };
    reader.onerror = () => reject(new Error('ไม่สามารถโหลดภาพตัวอย่างได้'));
    reader.readAsDataURL(blob);
  });
}

function getLevelPercent(level: 'สูง' | 'ปานกลาง' | 'ต่ำ'): number {
  if (level === 'สูง') return 88;
  if (level === 'ปานกลาง') return 56;
  return 26;
}

function getSuitabilityStyle(suitability: FoodAnalysisResult['suitability']) {
  if (suitability === 'suitable') {
    return {
      container: 'bg-emerald-50/80 border-emerald-200',
      text: 'text-emerald-800',
      subtext: 'text-emerald-700',
      Icon: CheckCircle2,
      iconColor: 'text-emerald-600',
    };
  }
  if (suitability === 'caution') {
    return {
      container: 'bg-amber-50/80 border-amber-200',
      text: 'text-amber-900',
      subtext: 'text-amber-800',
      Icon: AlertTriangle,
      iconColor: 'text-amber-600',
    };
  }
  return {
    container: 'bg-rose-50/80 border-rose-200',
    text: 'text-rose-900',
    subtext: 'text-rose-800',
    Icon: XCircle,
    iconColor: 'text-rose-600',
  };
}

function getIngredientIcon(category: AnalyzedIngredient['category']) {
  switch (category) {
    case 'carb':
      return { Icon: Wheat, color: 'text-amber-600 bg-amber-50', label: 'พลังงาน' };
    case 'protein':
      return { Icon: Egg, color: 'text-emerald-600 bg-emerald-50', label: 'โปรตีน' };
    case 'veg_fruit':
      return { Icon: Leaf, color: 'text-sky-600 bg-sky-50', label: 'วิตามิน' };
    case 'fat_sugar':
      return { Icon: Droplets, color: 'text-rose-600 bg-rose-50', label: 'ไขมัน/หวาน' };
  }
}

export const FoodAnalyzer: React.FC<FoodAnalyzerProps> = ({ profile }) => {
  const [mealContext, setMealContext] = useState<MealContext>('pre');
  const [imageData, setImageData] = useState<{ base64: string; mimeType: string } | null>(null);
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<FoodAnalysisResult | null>(null);
  const [history, setHistory] = useState<FoodAnalysisResult[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FoodAnalysisResult[]) : [];
    } catch {
      return [];
    }
  });

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      // Store up to 4 recent entries without bloated base64 previews
      const compact = history.slice(0, 4).map((item) => ({ ...item, imagePreview: undefined }));
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const runAnalysis = async (params: {
    img?: { base64: string; mimeType: string } | null;
    q?: string;
    ctx?: MealContext;
  }) => {
    const activeImg = params.img !== undefined ? params.img : imageData;
    const activeQuestion = (params.q !== undefined ? params.q : question).trim();
    const activeCtx = params.ctx ?? mealContext;

    if (!activeImg && !activeQuestion) {
      setErrorMsg('กรุณาถ่ายภาพ เลือกรูปอาหาร หรือพิมพ์คำถามสั้นๆ');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: activeImg?.base64,
          mimeType: activeImg?.mimeType,
          question: activeQuestion,
          mealContext: activeCtx,
          swimmer: {
            name: profile.name,
            age: profile.age,
            weightKg: profile.weightKg,
            trainingLevel: profile.trainingLevel,
            practiceTime: profile.practiceTime,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถวิเคราะห์อาหารได้');
      }

      const entry: FoodAnalysisResult = {
        id: `scan-${Date.now()}`,
        createdAt: Date.now(),
        imagePreview: activeImg?.base64,
        questionAsked: activeQuestion || undefined,
        mealContext: activeCtx,
        dishName: data.dishName || 'ผลการวิเคราะห์',
        suitability: data.suitability || 'caution',
        suitabilityLabel: data.suitabilityLabel || 'ตรวจสอบเพิ่มเติม',
        verdictShort: data.verdictShort || '',
        bestTiming: data.bestTiming || '',
        estimatedKcal: Number(data.estimatedKcal) || 0,
        macroLevels: data.macroLevels || { carbs: 'ปานกลาง', protein: 'ปานกลาง', fat: 'ปานกลาง' },
        ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
        shortTips: Array.isArray(data.shortTips) ? data.shortTips : [],
        answer: data.answer || '',
      };

      setResult(entry);
      setHistory((prev) => [entry, ...prev].slice(0, 4));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setErrorMsg(null);
      const resized = await resizeImageFileToBase64(file);
      setImageData(resized);
      await runAnalysis({ img: resized });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถเปิดรูปภาพได้');
    }
  };

  const handleTrySample = async (sample: (typeof SAMPLE_MEALS)[number]) => {
    try {
      setErrorMsg(null);
      setMealContext(sample.context);
      setQuestion(sample.question);
      const encoded = await urlToBase64(sample.src);
      setImageData(encoded);
      await runAnalysis({ img: encoded, q: sample.question, ctx: sample.context });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถโหลดตัวอย่างได้');
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis({});
  };

  const handleQuickQuestion = (qText: string) => {
    setQuestion(qText);
    runAnalysis({ q: qText });
  };

  const clearImage = () => {
    setImageData(null);
  };

  const activeStyle = result ? getSuitabilityStyle(result.suitability) : null;

  return (
    <section id="scan" className="py-6 sm:py-10 lg:py-12 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs sm:text-sm font-medium text-sky-700">
              เช็กอาหารทันใจริมสระ · สำหรับ {profile.name || 'น้อง'} ({profile.age} ปี)
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight text-balance">
              ถ่ายภาพอาหาร หรือถามสั้นๆ เพื่อตรวจความเหมาะสม
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Camera + Question Control (5 cols on desktop, top on mobile) */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
            {/* Step 1: Select Timing */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                1. เลือกช่วงเวลาที่จะกิน
              </p>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                {CONTEXT_OPTIONS.map((opt) => {
                  const active = mealContext === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMealContext(opt.id)}
                      className={`min-h-[44px] px-2 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-sky-800 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                {CONTEXT_OPTIONS.find((o) => o.id === mealContext)?.shortHint}
              </p>
            </div>

            {/* Step 2: Camera & Photo Box */}
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                2. ถ่ายภาพอาหาร หรือเลือกรูป
              </p>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelected}
                className="hidden"
                aria-label="ถ่ายภาพอาหารด้วยกล้อง"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelected}
                className="hidden"
                aria-label="เลือกรูปภาพอาหารจากคลังภาพ"
              />

              {imageData ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={imageData.base64}
                    alt="ภาพอาหารที่เลือกสำหรับวิเคราะห์"
                    className="w-full h-52 sm:h-56 object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="min-h-[44px] px-3.5 py-2 bg-white/95 text-slate-900 text-xs font-semibold rounded-xl flex items-center gap-1.5 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-sky-700" aria-hidden="true" />
                      ถ่ายใหม่
                    </button>
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="ลบรูปภาพ"
                      className="min-h-[44px] min-w-[44px] px-3 py-2 bg-black/55 text-white text-xs font-medium rounded-xl flex items-center justify-center gap-1 hover:bg-black/75 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="min-h-[104px] p-4 rounded-2xl bg-sky-700 text-white hover:bg-sky-800 active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-7 h-7" aria-hidden="true" />
                    <span className="text-sm font-semibold whitespace-nowrap">ถ่ายภาพอาหาร</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="min-h-[104px] p-4 rounded-2xl bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200/70 active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="w-7 h-7 text-sky-700" aria-hidden="true" />
                    <span className="text-sm font-semibold whitespace-nowrap">เลือกรูปภาพ</span>
                  </button>
                </div>
              )}

              {/* 1-Tap Visual Samples */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {SAMPLE_MEALS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleTrySample(sample)}
                    disabled={isLoading}
                    className="min-h-[48px] p-1.5 pr-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center gap-2.5 text-left cursor-pointer disabled:opacity-60"
                  >
                    <SafeImage
                      src={sample.src}
                      alt={sample.label}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <span className="text-xs font-medium text-slate-700 leading-tight line-clamp-2">
                      {sample.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Ask Question Input */}
            <form onSubmit={handleSubmitForm} className="pt-2 border-t border-slate-100 space-y-3">
              <label htmlFor="food-question-input" className="block text-xs font-medium text-slate-500">
                3. พิมพ์คำถามเพิ่มเติม (หรือถามอย่างเดียวโดยไม่ใส่รูป)
              </label>
              <div className="flex items-stretch gap-2">
                <input
                  id="food-question-input"
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="เช่น จานนี้กินก่อนซ้อมได้ไหม?"
                  className="flex-1 min-h-[46px] px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 focus:bg-white transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoading || (!imageData && !question.trim())}
                  className="min-h-[46px] px-4 py-2.5 bg-sky-700 text-white text-sm font-semibold rounded-xl hover:bg-sky-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{imageData ? 'วิเคราะห์' : 'ถาม'}</span>
                </button>
              </div>

              {/* 1-Tap Starter Questions */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleQuickQuestion(q)}
                    className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-sky-50 hover:text-sky-800 rounded-lg transition-colors text-left cursor-pointer disabled:opacity-60"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </form>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs sm:text-sm text-rose-800 flex items-start gap-2.5"
              >
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Right Column: Visual Analysis Output Stage (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6">
            {isLoading ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-9 h-9 text-sky-700 animate-spin" aria-hidden="true" />
                <p className="text-base font-semibold text-slate-900">
                  กำลังวิเคราะห์ส่วนประกอบอาหาร...
                </p>
                <p className="text-xs text-slate-500">
                  เทียบกับแผนโภชนาการวัย {profile.age} ปี ({profile.weightKg} กก.)
                </p>
              </div>
            ) : result && activeStyle ? (
              <div className="space-y-5">
                {/* 1. Visual Verdict Card */}
                <div className={`p-4 sm:p-5 rounded-2xl border ${activeStyle.container}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <activeStyle.Icon
                        className={`w-7 h-7 shrink-0 mt-0.5 ${activeStyle.iconColor}`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className={`text-xs font-semibold ${activeStyle.subtext}`}>
                          {result.suitabilityLabel} · {result.bestTiming}
                        </p>
                        <h3 className={`text-xl font-bold mt-0.5 ${activeStyle.text}`}>
                          {result.dishName}
                        </h3>
                        <p className="text-sm font-medium text-slate-800 mt-1">
                          {result.verdictShort}
                        </p>
                      </div>
                    </div>

                    {result.estimatedKcal > 0 && (
                      <div className="text-right shrink-0">
                        <span className="block text-xl font-bold font-mono text-slate-900 tabular-nums">
                          ~{result.estimatedKcal}
                        </span>
                        <span className="text-[11px] text-slate-500">kcal</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Visual Macro Meters (3 horizontal bars, minimal text) */}
                <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">คาร์บ</span>
                      <span className="font-semibold text-amber-700">{result.macroLevels.carbs}</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${getLevelPercent(result.macroLevels.carbs)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">โปรตีน</span>
                      <span className="font-semibold text-emerald-700">{result.macroLevels.protein}</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${getLevelPercent(result.macroLevels.protein)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">ไขมัน</span>
                      <span className="font-semibold text-sky-700">{result.macroLevels.fat}</span>
                    </div>
                    <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-600 rounded-full transition-all duration-300"
                        style={{ width: `${getLevelPercent(result.macroLevels.fat)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Visual Ingredients Breakdown */}
                {result.ingredients.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2.5">
                      ส่วนประกอบที่ตรวจพบ ({result.ingredients.length} อย่าง)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {result.ingredients.map((ing, idx) => {
                        const meta = getIngredientIcon(ing.category);
                        return (
                          <div
                            key={`${ing.name}-${idx}`}
                            className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 bg-slate-50/70"
                          >
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}
                            >
                              <meta.Icon className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {ing.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {meta.label} · {ing.amountShort}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Ultra-Short Tips + Direct Answer */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  {result.answer && (
                    <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100">
                      <p className="text-xs font-semibold text-sky-800 mb-1">คำตอบสั้นๆ</p>
                      <p className="text-sm text-slate-800 leading-relaxed">{result.answer}</p>
                    </div>
                  )}

                  {result.shortTips.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">คำแนะนำทันที</p>
                      <ul className="space-y-1.5">
                        {result.shortTips.map((tip, i) => (
                          <li
                            key={`${tip}-${i}`}
                            className="flex items-start gap-2.5 text-sm text-slate-800"
                          >
                            <span className="font-mono text-xs font-bold text-sky-700 mt-0.5 tabular-nums shrink-0">
                              0{i + 1}.
                            </span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Clean Empty Visual Preview State */
              <div className="py-8 sm:py-12 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700">
                  <Utensils className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="max-w-sm space-y-1.5">
                  <h3 className="text-lg font-semibold text-slate-900">
                    พร้อมตรวจจานอาหารของ{profile.name || 'น้อง'}
                  </h3>
                  <p className="text-sm text-slate-500">
                    กดถ่ายรูปอาหาร หรือแตะภาพตัวอย่างด้านบนเพื่อดูส่วนประกอบและคำแนะนำสั้นๆ
                  </p>
                </div>

                {/* Visual 3-Icon Guide */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-md pt-4 border-t border-slate-100">
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" aria-hidden="true" />
                    <p className="text-xs font-medium text-slate-700">บอกความเหมาะสม</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <Wheat className="w-5 h-5 text-amber-600 mx-auto mb-1" aria-hidden="true" />
                    <p className="text-xs font-medium text-slate-700">แยกส่วนประกอบ</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 text-center">
                    <Droplets className="w-5 h-5 text-sky-600 mx-auto mb-1" aria-hidden="true" />
                    <p className="text-xs font-medium text-slate-700">แนะวิธีปรับทันที</p>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Scan History Switcher */}
            {history.length > 1 && (
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">รายการล่าสุด</p>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {history.map((item) => {
                    const isSelected = result?.id === item.id;
                    const itemStyle = getSuitabilityStyle(item.suitability);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setResult(item)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors shrink-0 flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'border-sky-600 bg-sky-50/70 text-slate-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <itemStyle.Icon
                          className={`w-4 h-4 shrink-0 ${itemStyle.iconColor}`}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium max-w-[140px] truncate">
                          {item.dishName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
