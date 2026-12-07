# Workflow Automation Lab

## Workflow Lab UI

The approved light UI uses local vector icons, the 3D workflow illustration and 16 individually downloadable chibi PNGs. Open **n8n Tech Crew** on Home to view the characters. The practice workspace shows lesson requirements, a docked inspector on large screens and actual simulation results below the canvas; mobile keeps drawers and the block settings sheet. Results reset when the flow changes.

Local development and verification:

```bash
npm ci
npm run dev
npm test
npm run test:ui
```

The dev server listens only on `127.0.0.1:5173`; browser tests start and stop their own server on `127.0.0.1:5187`. If Chromium is not installed, run `npx playwright install chromium`. `npm test` runs the local suites without connecting to Supabase. The existing `node tests/phase7_supabase.test.js` is an optional live-environment check and requires configured cloud connectivity; it is excluded from the default local run. Artwork credits and icon regeneration instructions are in `frontend/assets/README.md`.

## โครงสร้าง

```
shared/                 ข้อมูล + ตรรกะที่ไม่แตะหน้าเว็บ (ใช้ซ้ำฝั่ง backend ได้ด้วย require())
  variables.js          คำอธิบายตัวแปร {{...}}
  blocks.js             BLOCK_CATALOG — ชนิดบล็อกทั้งหมด
  levels.js             รวมด่านทั้งหมดเป็น LEVELS + TRACKS (5 สาย, 30 ด่าน)
  levels/               ไฟล์ด่านแยกตามสาย: core, basics, conditions, data, ai, cases (+ _helpers.js)
  checker.js            checkFlow / deriveChecks / checkPrediction — ระบบตรวจคำตอบ
  simulator.js          simulateFlow — จำลองการทำงานของ flow (ปุ่ม ▶)
frontend/
  index.html            หน้าใช้งาน
  css/app.css
  js/api/storage.js     Api — ตัวกลางอ่าน/เขียนข้อมูล (ตอนนี้ใช้ localStorage)
  js/app.js             state + โหลด/บันทึกด่าน
  js/engine/            กระดาน: viewport, palette, canvas, interaction (ลาก/ต่อสาย)
  js/ui/                inspector (แผงขวา), modals (ตรวจ/ส่งออก/คำใบ้)
```

## วิธีเปิด

ดับเบิลคลิก `frontend/index.html` ได้เลย (ใช้ `<script>` แบบธรรมดา ไม่ใช่ ES module จึงโหลดจาก `file://` ได้) โหมดฝึก/Studio ทำงานครบ แต่ **AI Coach และ API Server ใช้ไม่ได้เมื่อเปิดแบบ `file://`** (backend ปฏิเสธ Origin ที่ไม่อยู่ในรายการ — เพื่อความปลอดภัย) ถ้าจะใช้ส่วนนั้นให้เปิดผ่าน local server:

```bash
python -m http.server 5173
```

แล้วเข้า http://localhost:5173/frontend/

## เพิ่มด่านใหม่

1. เพิ่ม object ด่านในไฟล์ของสายที่เกี่ยวข้อง `shared/levels/<สาย>.js` (ใช้ `node(...)` / `link(...)` ช่วยวางบล็อกและต่อสาย ดูตัวอย่างใน `basics.js`) ใส่ `template` (เฉลย) — ระบบจะ**สร้าง checks จากเฉลยให้เอง** ถ้าต้องการข้อตรวจเพิ่มใส่ `extraChecks` หรือเขียน `checks` ทั้งหมดเอง (ชนิด check ดูหัวไฟล์ `shared/checker.js`)
2. เพิ่ม id ของด่านใน `TRACKS` ที่ `shared/levels.js`
3. เพิ่ม `<script>` ของไฟล์ใหม่ (ถ้าสร้างไฟล์สายใหม่) ใน `frontend/index.html`
4. รัน `node tests/levels.test.js` — ต้องผ่านทั้งหมด (เฉลยต้องผ่าน, โจทย์เริ่มต้นต้องไม่ผ่าน, เฉลยรันจำลองแล้วไม่มีคำเตือน)

## AI Coach (ทางเลือก)

หลังส่งตรวจแล้วยังไม่ผ่าน จะมีปุ่ม "🧑‍🏫 ขอคำแนะนำจาก AI" โค้ชจะดู flow + ผลตรวจ แล้วให้คำใบ้ (ยิ่งส่งตรวจหลายครั้ง คำใบ้ยิ่งชัด) ถ้าไม่เปิด backend ปุ่มนี้จะแจ้งให้ใช้คำใบ้ปกติ ส่วนอื่นของแอปทำงานเหมือนเดิม

```
backend/
  server.py             Starlette: GET /health, POST /coach (ผูก 127.0.0.1:8787)
  coach.py              สร้าง prompt + เรียกโมเดล (เลือกผู้ให้บริการอัตโนมัติ) ตอบเป็น schema CoachReply
  test_backend.py       ทดสอบโดยไม่เรียกโมเดลจริง
.env                    ค่าตั้งค่าและ API key (ถูก gitignore) — ดูรูปแบบใน .env.example
```

**ผู้ให้บริการ AI** เลือกอัตโนมัติ: (1) มี API key → เรียก API ที่เข้ากันได้กับ OpenAI (Thirx) (2) ไม่มี key แต่ล็อกอิน Google + ตั้ง project → Vertex AI ผ่าน Google Antigravity SDK

**ตั้งค่า (ใช้ API key)** — คัดลอก `.env.example` เป็น `.env` ที่รากโปรเจกต์ แล้วใส่คีย์ของคุณ (ไฟล์นี้ถูก gitignore อย่า commit):

```
THIRX_API_KEY=ใส่คีย์ของคุณ
THIRX_BASE_URL=https://ai.thirx.com/v1
THIRX_MODEL=Qwen3.8-27B-free
```

ใช้ชื่อตัวแปร `OPENAI_API_KEY` / `OPENAI_BASE_URL` แทนได้ ตัวแปรหนึ่งตัวอ่านจากไฟล์ `.env` ที่รากโปรเจกต์ หรือ `backend/.env` หรือ environment ของเครื่อง `THIRX_BASE_URL` ต้องเป็น `https://` (ยกเว้น localhost) เพื่อไม่ให้ส่งคีย์แบบไม่เข้ารหัส

**ติดตั้ง (ครั้งแรก)** — สร้าง venv และติดตั้งจากไฟล์ wheel ของ Antigravity SDK ในเครื่อง (ใช้เฉพาะเส้นทาง Vertex แต่ backend นำเข้าไว้เสมอ):

```bash
python -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install --no-index --find-links "C:\WORK\Google Antigravity SDK\wheels" google-antigravity
```

**เปิด backend**

```bash
backend/.venv/Scripts/python.exe -m uvicorn server:app --app-dir backend --host 127.0.0.1 --port 8787
```

ตรวจสถานะ: `GET http://127.0.0.1:8787/health` → `ai: true` และ `provider: "openai"` เมื่อพร้อม ถ้าไม่พร้อมจะมี `reason` = `no_api_key` หรือ `no_project` (ไม่แสดงค่าคีย์)

**ทางเลือกสำรอง: Google Login (Vertex AI Standard Mode)** — ไม่ต้องมี key แต่ต้องติดตั้ง [Google Cloud CLI](https://cloud.google.com/sdk/docs/install), ผูก billing กับ project, เปิด Vertex AI API แล้วรัน `gcloud auth application-default login` และตั้ง `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_LOCATION` ใน `.env`

**ทดสอบ**

```bash
cd backend
.venv/Scripts/python.exe -m unittest test_backend -v
```

**ความปลอดภัยและข้อมูลส่วนตัว**
- API key อยู่ฝั่ง backend เท่านั้น ไม่ถูกส่งไปหน้าเว็บ ไม่ถูกบันทึกลง log และไม่แสดงใน `/health` (มีเทสต์ยืนยัน)
- เส้นทาง API key เรียกโมเดลแบบแชทธรรมดา **ไม่มี tool ใดๆ** ส่วนเส้นทาง Vertex จำกัด agent ให้มี tool เดียวคือ `finish` (ปิดไฟล์/คำสั่ง/เว็บ/subagent) เพราะข้อความใน flow มาจากผู้เรียน
- ข้อมูลของผู้เรียนถูกห่อด้วยแท็กและสั่งให้ถือเป็น "ข้อมูล" ไม่ใช่คำสั่ง, จำกัดขนาดอินพุตและจำนวนงานพร้อมกัน, และ backend ไม่ส่งรายละเอียด error ภายในออกไป
- **ข้อมูล flow และผลตรวจของผู้เรียนจะถูกส่งไปยังผู้ให้บริการ AI** (`ai.thirx.com` ตามค่าเริ่มต้น) เมื่อกดปุ่มขอคำแนะนำ ควรแจ้งผู้เรียนและอย่าให้ใส่ข้อมูลส่วนตัวจริงในโจทย์ฝึก

## API Server (Node + SQLite) — บัญชีผู้ใช้ ความคืบหน้า แชร์ลิงก์ แดชบอร์ดผู้สอน (ทางเลือก)

ไม่ต้องติดตั้งแพ็กเกจเพิ่ม (ใช้ `node:sqlite` ของ Node 22+; ทดสอบกับ v24) ผูกที่ `127.0.0.1:8788` เท่านั้น และไฟล์ฐานข้อมูล `backend/workflow_lab.db` ถูก gitignore:

```bash
node backend/api_server.js
```

เปิดหน้าเว็บผ่าน `http://localhost:5173/frontend/` (เปิดแบบ `file://` จะใช้ API Server และ AI Coach ไม่ได้ เพราะ backend รับเฉพาะ Origin ที่อนุญาต; ถ้าจำเป็นจริงๆ ตั้ง `ALLOWED_ORIGINS=null` เองโดยรับความเสี่ยง) แล้วกดป้ายสถานะด้านบนเพื่อเข้าสู่ระบบ

เซิร์ฟเวอร์อ่านค่าจากไฟล์ `.env` ที่รากโปรเจกต์ (และ `backend/.env`) ให้อัตโนมัติตอนสั่ง `node backend/api_server.js` — ตัวแปรที่ตั้งไว้ใน environment ของเครื่องจะมาก่อนค่าใน `.env` และ `DB_PATH` แบบ relative อิงจากรากโปรเจกต์ (เทสต์ไม่อ่าน `.env`)

| ตัวแปร (environment) | ความหมาย |
|---|---|
| `TEACHER_SIGNUP_CODE` | รหัสที่ผู้สมัครต้องกรอกเพื่อเป็น "ผู้สอน" — ไม่ตั้ง = สมัครผู้สอนเองไม่ได้ (นักเรียนสมัครได้ปกติ) |
| `ALLOWED_ORIGINS` | Origin ของหน้าเว็บที่อนุญาต คั่นด้วยจุลภาค (ค่าเริ่มต้น `http://localhost:5173,http://127.0.0.1:5173`) |
| `SEED_DEMO_USERS=0` / `NODE_ENV=production` | ไม่สร้างบัญชีตัวอย่าง `teacher/teacher123` และ `student/student123` (**ต้องปิดเมื่อใช้งานจริง**) |
| `API_PORT`, `DB_PATH`, `COACH_URL` | พอร์ต / ตำแหน่งไฟล์ฐานข้อมูล / ที่อยู่ AI Coach backend |

ข้อควรรู้: การ "ซ่อนเฉลย" ที่ API ยังไม่ปกป้องเฉลยของ 30 ด่านหลัก เพราะหน้าเว็บโหลดไฟล์ด่านเป็น static (ดู `docs/ROADMAP.md` หัวข้อ 5b) และผู้ใช้ที่ไม่ล็อกอินใช้ข้อมูลร่วมกันในบัญชี `guest`

ชุดทดสอบ: `node tests/phase5b_backend_api.test.js` และ `node tests/phase5b_security.test.js`

## Supabase (ล็อกอินด้วยอีเมลจริง) — ทางเลือก

โหมดคลาวด์: ผู้เรียน **สมัครด้วยอีเมลจริง → กดลิงก์ยืนยันในอีเมล → เข้าสู่ระบบ** และรีเซ็ตรหัสผ่านทางอีเมลได้ (โหมดเครื่อง Local ไม่ต้องล็อกอินและยังใช้ได้เหมือนเดิม)

1. รัน migration ตามลำดับใน `supabase/migrations/` บนโปรเจกต์ Supabase ของคุณ (SQL Editor หรือ `supabase db push`) — ไฟล์ `20261022000000_fix_auth_rls.sql` แก้ช่องโหว่สิทธิ์/RLS ของไฟล์แรก **ต้องรันก่อนเปิดใช้งานจริง**
2. ตั้งรหัสสมัครผู้สอน (ไม่เก็บใน git): ดูคำสั่งท้ายไฟล์ migration ที่สอง
3. ตั้งค่า Auth ใน Dashboard: Site URL / Redirect URLs, Confirm email = เปิด, Custom SMTP, Email Templates (รายละเอียดใน `docs/ROADMAP.md` หัวข้อ 7.0)
4. ใส่ URL และ **publishable key** (เปิดเผยได้) ใน `frontend/js/api/supabase-config.js` — **ห้ามใส่ secret / service role key** ในโฟลเดอร์ `frontend/` เด็ดขาด
5. เปิดหน้าเว็บ → กดป้ายสถานะด้านบนขวา → เลือก "โหมด Supabase"

ทดสอบ (ไม่ต่อเครือข่าย ไม่สร้างบัญชีจริง):

```bash
node tests/supabase_auth_client.test.js          # ตรรกะล็อกอินฝั่งหน้าเว็บ (client จำลอง)
cd supabase/tests && npm install && cd ../..    # ครั้งแรกเท่านั้น (ใช้ PGlite = Postgres ในโปรเซส)
node supabase/tests/rls.test.js                  # migration + RLS บน Postgres จริง
```

## ต่อ backend ภายหลัง

เขียน object ที่มีเมธอดเดียวกับ `LocalApi` ใน `frontend/js/api/storage.js` (`getLevels`, `loadFlow`, `saveFlow`, `checkLevel`, `getProgress`) ที่เรียก `fetch()` แทน แล้วเปลี่ยน `const Api = ...` บรรทัดสุดท้าย ส่วน UI ไม่ต้องแก้
