export type Sex = 'boy' | 'girl';
export type TrainingLevel = 'learn' | 'club' | 'meet';
export type PracticeTime = 'morning' | 'afternoon' | 'weekend';
export type GoalFocus = 'balanced' | 'stamina' | 'recovery';
export type AgeBand = '5-7' | '8-10' | '11-12';

export interface SwimmerProfile {
  id: string;
  name: string;
  age: number; // 5 - 12
  sex: Sex;
  weightKg: number; // 16 - 55
  trainingLevel: TrainingLevel;
  practiceTime: PracticeTime;
  goalFocus: GoalFocus;
}

export interface NutritionPlan {
  ageBand: AgeBand;
  dailyCalories: number;
  swimBurnCalories: number;
  carbsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  carbsPct: number;
  proteinPct: number;
  fatPct: number;
  carbsPerKg: number;
  proteinPerKg: number;
  calciumMg: number;
  ironMg: number;
  vitaminDIu: number;
  totalWaterMl: number;
  preSwimWaterMl: number;
  duringSwimWaterMl: number;
  postSwimWaterMl: number;
  electrolyteNote: string;
  needsElectrolyte: boolean;
  sessionMinutes: number;
  mealTimeline: MealSlot[];
}

export interface MealSlot {
  id: string;
  timeWindow: string;
  phaseLabel: string;
  role: 'pre' | 'during' | 'post' | 'main';
  targetCarbsG: number;
  targetProteinG: number;
  portionNote: string;
  optionHome: string;
  optionQuick: string;
  whyItMatters: string;
}

export const REFERENCE_WEIGHT_BY_AGE: Record<number, number> = {
  5: 18,
  6: 20,
  7: 23,
  8: 26,
  9: 29,
  10: 33,
  11: 37,
  12: 42,
};

export const TRAINING_LEVEL_META: Record<
  TrainingLevel,
  { label: string; durationLabel: string; minutes: number; met: number; carbFactor: number; proteinFactor: number }
> = {
  learn: {
    label: 'ฝึกทักษะพื้นฐาน',
    durationLabel: '30–45 นาที / วัน',
    minutes: 40,
    met: 5.2,
    carbFactor: 5.0,
    proteinFactor: 1.15,
  },
  club: {
    label: 'นักกีฬาชมรม',
    durationLabel: '60–90 นาที / วัน',
    minutes: 75,
    met: 6.8,
    carbFactor: 6.0,
    proteinFactor: 1.3,
  },
  meet: {
    label: 'เตรียมแข่ง / ซ้อมหนัก',
    durationLabel: '90–120 นาที / วัน',
    minutes: 105,
    met: 8.0,
    carbFactor: 7.0,
    proteinFactor: 1.45,
  },
};

export const PRACTICE_TIME_META: Record<PracticeTime, { label: string; window: string }> = {
  morning: { label: 'ซ้อมรอบเช้า', window: '06:00–07:30 น.' },
  afternoon: { label: 'ซ้อมหลังเลิกเรียน', window: '16:30–18:00 น.' },
  weekend: { label: 'ซ้อมวันหยุด / แข่งขัน', window: '08:30–10:30 น.' },
};

export const GOAL_FOCUS_META: Record<GoalFocus, { label: string; hint: string }> = {
  balanced: { label: 'เติบโตสมวัย', hint: 'เน้นสารอาหารครบ 5 หมู่และความสูง' },
  stamina: { label: 'อึดตลอดการซ้อม', hint: 'เพิ่มคาร์โบไฮเดรตสะสมไม่หมดแรงกลางสระ' },
  recovery: { label: 'ฟื้นฟูกล้ามเนื้อไว', hint: 'เสริมโปรตีนและแร่ธาตุหลังซ้อม' },
};

export function getAgeBand(age: number): AgeBand {
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  return '11-12';
}

export function calculateNutritionPlan(profile: SwimmerProfile): NutritionPlan {
  const age = Math.min(12, Math.max(5, Math.round(profile.age)));
  const weightKg = Math.min(60, Math.max(14, profile.weightKg));
  const ageBand = getAgeBand(age);
  const trainMeta = TRAINING_LEVEL_META[profile.trainingLevel];

  // Pediatric baseline EER (moderately active school-age child before swim training)
  // Calibrated to Thai DRI & IOM pediatric formulas for 5-12 year olds
  const baseBmr =
    profile.sex === 'boy'
      ? 22.7 * weightKg + 495
      : 22.5 * weightKg + 499;
  const schoolDayMultiplier = age <= 7 ? 1.42 : age <= 10 ? 1.46 : 1.5;
  const baselineDaily = baseBmr * schoolDayMultiplier;

  // Swim training expenditure: kcal = MET * weight(kg) * hours (pediatric adjustment 0.92)
  const swimHours = trainMeta.minutes / 60;
  const swimBurnCalories = Math.round((trainMeta.met * weightKg * swimHours * 0.92) / 10) * 10;

  let totalEnergy = baselineDaily + swimBurnCalories;
  if (profile.goalFocus === 'stamina') totalEnergy += 75;
  const dailyCalories = Math.round(totalEnergy / 10) * 10;

  // Macro calculation based on g/kg body weight for youth swimmers
  let carbsPerKg = trainMeta.carbFactor;
  let proteinPerKg = trainMeta.proteinFactor;

  if (profile.goalFocus === 'stamina') carbsPerKg += 0.5;
  if (profile.goalFocus === 'recovery') proteinPerKg += 0.15;

  // Cap macros sensibly within caloric budget
  let carbsGrams = Math.round(weightKg * carbsPerKg);
  let proteinGrams = Math.round(weightKg * proteinPerKg);

  // Ensure fat remains at least 24% of calories for pediatric brain & hormone health
  const minFatCals = dailyCalories * 0.25;
  const maxCarbProtCals = dailyCalories - minFatCals;
  const rawCarbProtCals = carbsGrams * 4 + proteinGrams * 4;

  if (rawCarbProtCals > maxCarbProtCals) {
    const scale = maxCarbProtCals / rawCarbProtCals;
    carbsGrams = Math.round(carbsGrams * scale);
    proteinGrams = Math.round(proteinGrams * scale);
  }

  const fatCals = Math.max(minFatCals, dailyCalories - (carbsGrams * 4 + proteinGrams * 4));
  const fatGrams = Math.round(fatCals / 9);

  const actualTotalCals = carbsGrams * 4 + proteinGrams * 4 + fatGrams * 9;
  const carbsPct = Math.round(((carbsGrams * 4) / actualTotalCals) * 100);
  const proteinPct = Math.round(((proteinGrams * 4) / actualTotalCals) * 100);
  const fatPct = Math.max(1, 100 - carbsPct - proteinPct);

  // Micronutrients (Thai DRI / AAP pediatric sports guidance)
  const calciumMg = age <= 8 ? 800 : 1100;
  const ironMg = age <= 8 ? 8 : profile.sex === 'girl' && age >= 11 ? 12 : 10;
  const vitaminDIu = 600;

  // Hydration: baseline fluid + pool session fluid
  const baseWaterPerKg = age <= 7 ? 52 : age <= 10 ? 48 : 44;
  const baseWaterMl = Math.round((weightKg * baseWaterPerKg) / 50) * 50;
  const preSwimWaterMl = age <= 7 ? 150 : 200;
  const duringSwimWaterMl =
    profile.trainingLevel === 'learn'
      ? 200
      : profile.trainingLevel === 'club'
      ? Math.round((weightKg * 12) / 50) * 50
      : Math.round((weightKg * 16) / 50) * 50;
  const postSwimWaterMl =
    profile.trainingLevel === 'learn' ? 200 : profile.trainingLevel === 'club' ? 300 : 400;

  const totalWaterMl = Math.min(3200, baseWaterMl + duringSwimWaterMl + Math.round(postSwimWaterMl * 0.5));
  const needsElectrolyte = profile.trainingLevel !== 'learn';
  const electrolyteNote = needsElectrolyte
    ? 'ซ้อมต่อเนื่องเกิน 60 นาที ควรเสริมผลไม้ฉ่ำน้ำหรือเกลือแร่เจือจางสำหรับเด็กหลังซ้อม 1 แก้วเล็ก'
    : 'ซ้อมไม่เกิน 45 นาที น้ำเปล่าสะอาดเพียงพอ ไม่จำเป็นต้องดื่มเครื่องดื่มเกลือแร่ที่มีน้ำตาลสูง';

  const mealTimeline = buildMealTimeline(
    profile,
    ageBand,
    carbsGrams,
    proteinGrams,
    preSwimWaterMl,
    duringSwimWaterMl,
    postSwimWaterMl
  );

  return {
    ageBand,
    dailyCalories,
    swimBurnCalories,
    carbsGrams,
    proteinGrams,
    fatGrams,
    carbsPct,
    proteinPct,
    fatPct,
    carbsPerKg: Number((carbsGrams / weightKg).toFixed(1)),
    proteinPerKg: Number((proteinGrams / weightKg).toFixed(1)),
    calciumMg,
    ironMg,
    vitaminDIu,
    totalWaterMl,
    preSwimWaterMl,
    duringSwimWaterMl,
    postSwimWaterMl,
    electrolyteNote,
    needsElectrolyte,
    sessionMinutes: trainMeta.minutes,
    mealTimeline,
  };
}

function buildMealTimeline(
  profile: SwimmerProfile,
  ageBand: AgeBand,
  carbsGrams: number,
  proteinGrams: number,
  preWater: number,
  duringWater: number,
  postWater: number
): MealSlot[] {
  const portionScale =
    ageBand === '5-7'
      ? 'ปริมาณพอดีเด็กเล็ก (1 จานเล็ก / 1 ชิ้นพอดีมือ)'
      : ageBand === '8-10'
      ? 'ปริมาณวัยประถมกลาง (1 จานมาตรฐาน + ผลไม้ 1 ส่วน)'
      : 'ปริมาณวัยเริ่มโต (1 จานพูนพอเหมาะ + เพิ่มกับข้าวโปรตีน)';

  const preCarbs = Math.round(carbsGrams * 0.14);
  const postCarbs = Math.round(carbsGrams * 0.24);
  const postProtein = Math.round(proteinGrams * 0.28);
  const mainCarbs = Math.round(carbsGrams * 0.28);
  const mainProtein = Math.round(proteinGrams * 0.32);

  if (profile.practiceTime === 'morning') {
    return [
      {
        id: 'pre-morning',
        timeWindow: '05:15 – 05:30 น.',
        phaseLabel: 'เติมพลังก่อนลงสระ 30–45 นาที',
        role: 'pre',
        targetCarbsG: preCarbs,
        targetProteinG: 4,
        portionNote: `${portionScale} · จิบน้ำเปล่า ${preWater} มล.`,
        optionHome: 'ข้าวต้มหมูสับถ้วยเล็ก (เน้นข้าว) หรือมันหวานญี่ปุ่นนึ่ง 3–4 ชิ้น',
        optionQuick: 'กล้วยหอม 1 ลูก + ขนมปังโฮลวีททาน้ำผึ้ง 1 แผ่น',
        whyItMatters: 'ช่วงเช้าไกลโคเจนในตับต่ำ การกินคาร์บย่อยง่ายช่วยให้มีแรงเตะขาและไม่หน้ามืด',
      },
      {
        id: 'during-morning',
        timeWindow: '06:00 – 07:30 น.',
        phaseLabel: 'ระหว่างซ้อมข้างขอบสระ',
        role: 'during',
        targetCarbsG: profile.trainingLevel === 'meet' ? 15 : 0,
        targetProteinG: 0,
        portionNote: `ตั้งขวดน้ำขอบสระ ${duringWater} มล. จิบทุก 15–20 นาที`,
        optionHome: 'น้ำเปล่าเย็นกำลังดี แบ่งจิบครั้งละ 2–3 อึกทุกช่วงพักเซต',
        optionQuick:
          profile.trainingLevel === 'meet'
            ? 'น้ำเปล่า + ส้มสดหรือแตงโมชิ้นเล็กช่วงพักครึ่ง'
            : 'น้ำเปล่าสะอาดล้วน ไม่ต้องผสมน้ำหวาน',
        whyItMatters: 'อยู่ในน้ำเย็นเด็กจะไม่รู้ตัวว่าเสียเหงื่อ การจิบตามเวลาช่วยป้องกันตะคริวและอ่อนล้า',
      },
      {
        id: 'post-morning',
        timeWindow: '07:45 – 08:15 น.',
        phaseLabel: 'มื้อเช้าหลักฟื้นฟูหลังขึ้นสระ',
        role: 'post',
        targetCarbsG: postCarbs,
        targetProteinG: postProtein,
        portionNote: `${portionScale} · ดื่มน้ำเพิ่ม ${postWater} มล.`,
        optionHome: 'ข้าวสวย + ไข่เจียวหมูสับ/อกไก่ย่าง + บรอกโคลีผัด + นมจืด 1 กล่อง',
        optionQuick: 'แซนด์วิชไข่ต้มทูน่า + นมรสจืด/นมถั่วเหลืองเสริมแคลเซียม + ผลไม้',
        whyItMatters: 'หน้าต่างทองคำ 30–45 นาทีหลังซ้อม ช่วยซ่อมแซมกล้ามเนื้อและเติมพลังงานก่อนไปเรียน',
      },
      {
        id: 'lunch-morning',
        timeWindow: '12:00 – 12:30 น.',
        phaseLabel: 'มื้อกลางวันเสริมความแข็งแรง',
        role: 'main',
        targetCarbsG: mainCarbs,
        targetProteinG: mainProtein,
        portionNote: 'เน้นผักใบเขียว แคลเซียม และธาตุเหล็กสำหรับวัยเรียน',
        optionHome: 'ข้าวกล้อง/ข้าวขาว + ปลากะพงทอด/นึ่งซีอิ๊ว + ผักรวม',
        optionQuick: 'ก๋วยเตี๋ยวลูกชิ้นปลาหมูสับไม่มัน + ผลไม้สดตามฤดูกาล',
        whyItMatters: 'รักษาความสมดุลพลังงานตลอดวันเรียน ป้องกันอาการง่วงซึมช่วงบ่าย',
      },
      {
        id: 'dinner-morning',
        timeWindow: '18:00 – 19:00 น.',
        phaseLabel: 'มื้อเย็นและการเติบโตช่วงหลับ',
        role: 'main',
        targetCarbsG: Math.round(carbsGrams * 0.24),
        targetProteinG: Math.round(proteinGrams * 0.28),
        portionNote: 'มื้อย่อยสบายท้อง ก่อนเข้านอนอย่างน้อย 2 ชั่วโมง',
        optionHome: 'แกงจืดเต้าหู้ไข่หมูสับ + ข้าวสวย + ผัดผักบุ้ง/คะน้าอ่อน',
        optionQuick: 'ข้าวหน้าปลาแซลมอน/ไก่เทอริยากิ + โยเกิร์ตรสธรรมชาติ 1 ถ้วยก่อนนอน',
        whyItMatters: 'โปรตีนและแคลเซียมมื้อเย็นทำงานร่วมกับ Growth Hormone ขณะนอนหลับ',
      },
    ];
  }

  if (profile.practiceTime === 'afternoon') {
    return [
      {
        id: 'breakfast-afternoon',
        timeWindow: '07:00 – 07:30 น.',
        phaseLabel: 'มื้อเช้าเตรียมพร้อมวัยเรียน',
        role: 'main',
        targetCarbsG: mainCarbs,
        targetProteinG: mainProtein,
        portionNote: `${portionScale} · เติมโปรตีนและธัญพืชเต็มเมล็ด`,
        optionHome: 'ข้าวสวย + ไข่ต้ม 1–2 ฟอง + หมูปิ้งไม่ติดมัน + นมจืด 1 แก้ว',
        optionQuick: 'ขนมปังโฮลวีทไข่คนชีส + นมจืด + ส้มหรือแอปเปิล',
        whyItMatters: 'สร้างฐานพลังงานและสมาธิในห้องเรียน ก่อนเข้าสู่ตารางซ้อมช่วงเย็น',
      },
      {
        id: 'lunch-afternoon',
        timeWindow: '12:00 – 12:30 น.',
        phaseLabel: 'มื้อกลางวันสะสมไกลโคเจน',
        role: 'main',
        targetCarbsG: mainCarbs,
        targetProteinG: mainProtein,
        portionNote: 'จานสมดุล ข้าว 1 ส่วน : เนื้อสัตว์ไม่ติดมัน 1 ส่วน : ผักผลไม้ 1 ส่วน',
        optionHome: 'ข้าวผัดไก่ใส่ไข่และแครอท + แกงจืดผักกาดขาว',
        optionQuick: 'บะหมี่หมูแดงเกี๊ยวกุ้ง + แตงโม/ฝรั่ง 1 ถุง',
        whyItMatters: 'เป็นแหล่งพลังงานหลักที่สะสมไว้ในกล้ามเนื้อสำหรับใช้ว่ายน้ำช่วงเย็น',
      },
      {
        id: 'pre-afternoon',
        timeWindow: '15:30 – 15:45 น.',
        phaseLabel: 'รองท้องหลังเลิกเรียน (ก่อนซ้อม 45 นาที)',
        role: 'pre',
        targetCarbsG: preCarbs,
        targetProteinG: 5,
        portionNote: `ย่อยง่าย ไขมันต่ำ ไม่จุกเวลาลงน้ำ · จิบน้ำ ${preWater} มล.`,
        optionHome: 'ซาลาเปาหมูสับ/ไส้ถั่วดำ 1 ลูก หรือข้าวเหนียวกล้วยปิ้ง',
        optionQuick: 'กล้วยหอม 1 ลูก + แครกเกอร์ธัญพืช 3–4 แผ่น (เลี่ยงของทอด/ชานม)',
        whyItMatters: 'ลดอาการหิวโหยและหมดแรงช่วงครึ่งหลังของการซ้อมเย็น',
      },
      {
        id: 'during-afternoon',
        timeWindow: '16:30 – 18:00 น.',
        phaseLabel: 'ระหว่างซ้อมข้างขอบสระ',
        role: 'during',
        targetCarbsG: profile.trainingLevel === 'meet' ? 15 : 0,
        targetProteinG: 0,
        portionNote: `วางขวดน้ำริมสระ ${duringWater} มล. จิบทุก 15–20 นาที`,
        optionHome: 'น้ำเปล่าเย็นสดชื่น จิบทุกครั้งที่จบเซตตามโค้ชสั่ง',
        optionQuick:
          profile.trainingLevel === 'meet'
            ? 'น้ำเปล่า + เกลือแร่เด็กเจือจางหรือน้ำมะพร้าวสดครึ่งแก้วหลังซ้อมครึ่งทาง'
            : 'น้ำเปล่าสะอาดเท่านั้น',
        whyItMatters: 'การฝึกหลังเลิกเรียนเด็กมักขาดน้ำสะสมมาจากโรงเรียน ต้องชดเชยอย่างสม่ำเสมอ',
      },
      {
        id: 'post-afternoon',
        timeWindow: '18:15 – 19:00 น.',
        phaseLabel: 'ฟื้นฟูทันทีและมื้อเย็นหลังซ้อม',
        role: 'post',
        targetCarbsG: postCarbs,
        targetProteinG: postProtein,
        portionNote: `${portionScale} · จิบน้ำฟื้นฟู ${postWater} มล.`,
        optionHome: 'ข้าวสวย + อกไก่ย่าง/ปลาทูแกะ + ไข่ลวก + บรอกโคลีและข้าวโพด + นมจืด',
        optionQuick: 'หลังขึ้นสระทันที: นมช็อกโกแลตหวานน้อย 1 กล่อง · ถึงบ้านกินข้าวกับกับข้าวไม่มัน',
        whyItMatters: 'ช่วยให้กล้ามเนื้อฟื้นตัวเต็มที่ก่อนนอน ลดอาการปวดเมื่อยในเช้าวันถัดไป',
      },
    ];
  }

  // Weekend / Competition day
  return [
    {
      id: 'pre-weekend',
      timeWindow: '07:00 – 07:30 น.',
      phaseLabel: 'มื้อเช้าวันซ้อม/แข่งขัน (ก่อนลงสระ 60–90 นาที)',
      role: 'pre',
      targetCarbsG: Math.round(carbsGrams * 0.22),
      targetProteinG: Math.round(proteinGrams * 0.2),
      portionNote: `${portionScale} · หลีกเลี่ยงอาหารรสจัดและไขมันสูง · จิบน้ำ ${preWater} มล.`,
      optionHome: 'ข้าวสวย + ไข่ตุ๋นเนื้อนุ่ม + อกไก่ฉีก + กล้วยน้ำว้า 1 ลูก',
      optionQuick: 'ขนมปังโฮลวีท 2 แผ่นทาแยมผลไม้/เนยถั่วบาง ๆ + นมจืดหรือโยเกิร์ต',
      whyItMatters: 'เวลา 60–90 นาทีเพียงพอให้กระเพาะย่อยมื้อเช้าเป็นพลังงานพร้อมสปรินต์ในสระ',
    },
    {
      id: 'between-heats',
      timeWindow: '09:00 – 11:00 น.',
      phaseLabel: 'ระหว่างรอบซ้อมยาว / ระหว่างฮีตแข่งขัน',
      role: 'during',
      targetCarbsG: 20,
      targetProteinG: 0,
      portionNote: `จิบน้ำ ${duringWater} มล. + อาหารว่างคำเล็กทุก 60–75 นาที`,
      optionHome: 'แตงโมหั่นเต๋า ส้ม หรือองุ่นไร้เมล็ดแช่เย็น + น้ำเปล่า',
      optionQuick: 'ขนมปังลูกเกด 1 แผ่น หรือซีเรียลบาร์ไขมันต่ำ (แบ่งกินทีละน้อย)',
      whyItMatters: 'รักษาระดับน้ำตาลในเลือดให้สม่ำเสมอระหว่างรอลงแข่งรอบถัดไปโดยไม่หนักท้อง',
    },
    {
      id: 'post-weekend',
      timeWindow: '11:30 – 12:15 น.',
      phaseLabel: 'ฟื้นฟูด่วนหลังจบรอบซ้อม/แข่งขัน',
      role: 'post',
      targetCarbsG: postCarbs,
      targetProteinG: postProtein,
      portionNote: `ภายใน 30–45 นาทีหลังขึ้นสระ · ชดเชยน้ำ ${postWater} มล.`,
      optionHome: 'ข้าวสวย + ไก่ย่าง/ปลาอบ + ไข่ต้ม + ผักต้มหลากสี + นมจืด 1 แก้ว',
      optionQuick: 'ข้าวกล่องอกไก่ไข่ต้ม + นมรสจืดหรือนมช็อกโกแลตหวานน้อย + ผลไม้สด',
      whyItMatters: 'เติมทั้งไกลโคเจนที่ถูกใช้ไปเต็มที่และโปรตีนสำหรับซ่อมแซมใยกล้ามเนื้อ',
    },
    {
      id: 'afternoon-weekend',
      timeWindow: '15:00 – 15:30 น.',
      phaseLabel: 'ของว่างบ่ายเติมวิตามินและแคลเซียม',
      role: 'main',
      targetCarbsG: Math.round(carbsGrams * 0.14),
      targetProteinG: Math.round(proteinGrams * 0.14),
      portionNote: 'เน้นผลไม้วิตามินซีสูงและนม/โยเกิร์ต',
      optionHome: 'โยเกิร์ตรสธรรมชาติใส่ผลไม้สดและข้าวโอ๊ตกรอบ',
      optionQuick: 'นมจืด 1 กล่อง + ซาลาเปาไส้หมูแดง 1 ลูก',
      whyItMatters: 'วิตามินซีช่วยดูดซึมธาตุเหล็กและเสริมภูมิคุ้มกันหลังออกกำลังกายหนัก',
    },
    {
      id: 'dinner-weekend',
      timeWindow: '18:00 – 18:45 น.',
      phaseLabel: 'มื้อเย็นพักฟื้นร่างกาย',
      role: 'main',
      targetCarbsG: Math.round(carbsGrams * 0.24),
      targetProteinG: Math.round(proteinGrams * 0.28),
      portionNote: 'เพิ่มไขมันดีโอเมก้า-3 จากปลาทะเลเพื่อลดการอักเสบของกล้ามเนื้อ',
      optionHome: 'ข้าวกล้องผสมข้าวขาว + ปลาแซลมอน/ปลาทูย่าง + ต้มจืดตำลึงหมูสับ',
      optionQuick: 'ข้าวต้มปลาทรงเครื่องใส่ขิงอ่อนและผักชี',
      whyItMatters: 'โอเมก้า-3 และโปรตีนคุณภาพสูงช่วยให้เด็กหลับสนิทและตื่นมาสดชื่น',
    },
  ];
}
