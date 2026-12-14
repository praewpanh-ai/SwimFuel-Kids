import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface AnalyzeFoodBody {
  imageBase64?: string;
  mimeType?: string;
  question?: string;
  mealContext?: 'pre' | 'post' | 'main';
  swimmer?: {
    name?: string;
    age?: number;
    weightKg?: number;
    trainingLevel?: string;
    practiceTime?: string;
  };
}

const CONTEXT_LABELS: Record<'pre' | 'post' | 'main', string> = {
  pre: 'ก่อนลงสระ 30-60 นาที (ต้องการคาร์บย่อยง่าย ไขมันต่ำ ไม่จุกท้อง)',
  post: 'หลังขึ้นสระ 0-45 นาที (ต้องการคาร์บ + โปรตีนฟื้นฟูกล้ามเนื้อ)',
  main: 'มื้อหลักประจำวัน (ต้องการสารอาหารครบ 5 หมู่และแคลเซียมสำหรับวัยเติบโต)',
};

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dishName: {
      type: Type.STRING,
      description: 'ชื่ออาหารหรือหัวข้อคำตอบสั้นๆ ไม่เกิน 5 คำ',
    },
    suitability: {
      type: Type.STRING,
      enum: ['suitable', 'caution', 'avoid'],
      description: 'ระดับความเหมาะสม: suitable=เหมาะสม, caution=กินได้แต่ปรับเล็กน้อย, avoid=ควรเลี่ยงช่วงนี้',
    },
    suitabilityLabel: {
      type: Type.STRING,
      description: 'ป้ายสถานะสั้นๆ เช่น เหมาะสมมาก / กินได้ (ปรับนิดหน่อย) / ควรเลี่ยงช่วงนี้',
    },
    verdictShort: {
      type: Type.STRING,
      description: 'คำตัดสินสรุปสั้น 1 บรรทัด ไม่เกิน 12 คำ',
    },
    bestTiming: {
      type: Type.STRING,
      description: 'ช่วงเวลาที่เหมาะที่สุด เช่น ก่อนซ้อม 45 นาที / หลังซ้อม / มื้อกลางวัน',
    },
    estimatedKcal: {
      type: Type.INTEGER,
      description: 'พลังงานโดยประมาณเป็นกิโลแคลอรี (ใส่ 0 หากเป็นคำถามทั่วไปที่ไม่ใช่อาหาร)',
    },
    macroLevels: {
      type: Type.OBJECT,
      properties: {
        carbs: { type: Type.STRING, enum: ['สูง', 'ปานกลาง', 'ต่ำ'] },
        protein: { type: Type.STRING, enum: ['สูง', 'ปานกลาง', 'ต่ำ'] },
        fat: { type: Type.STRING, enum: ['สูง', 'ปานกลาง', 'ต่ำ'] },
      },
      required: ['carbs', 'protein', 'fat'],
    },
    ingredients: {
      type: Type.ARRAY,
      description: 'รายการส่วนประกอบหลักที่พบในภาพหรือในเมนู (สูงสุด 6 รายการ หากไม่มีให้คืน array ว่าง)',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'ชื่อวัตถุดิบสั้นๆ' },
          category: {
            type: Type.STRING,
            enum: ['carb', 'protein', 'veg_fruit', 'fat_sugar'],
            description: 'หมวดหมู่สารอาหารหลักของส่วนประกอบนี้',
          },
          amountShort: { type: Type.STRING, description: 'ปริมาณหรือบทบาทสั้นๆ เช่น 1 ทัพพี / ย่อยง่าย / น้ำมันสูง' },
        },
        required: ['name', 'category', 'amountShort'],
      },
    },
    shortTips: {
      type: Type.ARRAY,
      description: 'คำแนะนำสั้นกระชับ 2-3 ข้อ ข้อละไม่เกิน 10 คำ',
      items: { type: Type.STRING },
    },
    answer: {
      type: Type.STRING,
      description: 'คำตอบตรงประเด็นต่อคำถามของผู้ปกครอง 1-2 ประโยคสั้นๆ อ่านง่ายบนมือถือ',
    },
  },
  required: [
    'dishName',
    'suitability',
    'suitabilityLabel',
    'verdictShort',
    'bestTiming',
    'estimatedKcal',
    'macroLevels',
    'ingredients',
    'shortTips',
    'answer',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/analyze-food', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาตรวจสอบที่เมนู Settings > Secrets',
        });
      }

      const body = (req.body || {}) as AnalyzeFoodBody;
      const question = (body.question || '').trim();
      const imageBase64 = body.imageBase64?.trim();
      const mimeType = body.mimeType || 'image/jpeg';
      const mealContext = body.mealContext || 'pre';

      if (!imageBase64 && !question) {
        return res.status(400).json({
          error: 'กรุณาถ่ายภาพอาหาร เลือกรูปภาพ หรือพิมพ์คำถามอย่างน้อย 1 อย่าง',
        });
      }

      const swimmer = body.swimmer || {};
      const age = swimmer.age ?? 9;
      const weightKg = swimmer.weightKg ?? 29;
      const level = swimmer.trainingLevel ?? 'club';
      const practiceTime = swimmer.practiceTime ?? 'afternoon';

      const contextText = CONTEXT_LABELS[mealContext] || CONTEXT_LABELS.pre;

      const userPrompt = [
        `ข้อมูลนักว่ายน้ำ: อายุ ${age} ปี, น้ำหนัก ${weightKg} กก., ระดับซ้อม ${level}, รอบซ้อม ${practiceTime}`,
        `ช่วงเวลาที่ต้องการประเมิน: ${contextText}`,
        imageBase64
          ? 'วิเคราะห์อาหารในภาพนี้: ระบุส่วนประกอบหลัก ประเมินความเหมาะสมสำหรับนักว่ายน้ำเด็กในช่วงเวลาที่เลือก และให้คำแนะนำสั้นกระชับ'
          : 'ตอบคำถามด้านโภชนาการนักว่ายน้ำเด็กต่อไปนี้แบบกระชับและแยกส่วนประกอบ/สารอาหารให้เข้าใจง่าย',
        question ? `คำถามเพิ่มเติมจากผู้ปกครอง: "${question}"` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const parts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.includes(',')
          ? imageBase64.split(',')[1]
          : imageBase64;
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }

      parts.push({ text: userPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'คุณคือนักโภชนาการกีฬาเด็กสำหรับนักว่ายน้ำอายุ 5-12 ปี ตอบเป็นภาษาไทยที่สั้น กระชับ อ่านจบใน 5 วินาทีบนหน้าจอมือถือ หลีกเลี่ยงย่อหน้ายาวๆ เน้นแยกส่วนประกอบอาหาร ความเหมาะสม (เหมาะสม/ปรับเล็กน้อย/ควรเลี่ยง) และคำแนะนำเชิงปฏิบัติทันทีที่ผู้ปกครองทำตามได้จริง หากภาพไม่ใช่อาหารให้แจ้งอย่างสุภาพในช่อง dishName และ verdictShort โดยกำหนด suitability เป็น caution',
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text || '{}').trim();
      const parsed = JSON.parse(rawText);

      return res.json(parsed);
    } catch (error: unknown) {
      console.error('Analyze food error:', error);
      const errMsg =
        error instanceof Error ? error.message : 'ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้';
      return res.status(500).json({
        error: `เกิดข้อผิดพลาดในการวิเคราะห์: ${errMsg}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SwimFuel Kids server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
