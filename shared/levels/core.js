// ---------------------------------------------------------
// ด่านแกนหลัก (id 1-8) — เขียน checks เองทีละข้อ
// ด่านใหม่ในไฟล์อื่นของโฟลเดอร์นี้ปล่อยให้ระบบสร้าง checks จากเฉลย (template) อัตโนมัติ
// ชนิด check ที่รองรับดู shared/checker.js
// ---------------------------------------------------------
if (typeof require !== 'undefined') require('./_helpers.js');
(function (H) {
WF.levels.core = [
  {
    id: 1,
    shortName: 'ด่าน 1: พื้นฐาน',
    checks: [
      { type: 'block', block: 'trigger_form' },
      { type: 'block', block: 'action_sheets' },
      { type: 'block', block: 'action_line' },
      { type: 'link', from: 'trigger_form', to: 'action_sheets' },
      { type: 'link', from: 'action_sheets', to: 'action_line' },
      { type: 'vars', block: 'action_sheets', field: 'columns', vars: ['{{customer_name}}', '{{phone}}'] },
      { type: 'vars', block: 'action_line', field: 'messageTemplate', vars: ['{{customer_name}}'] },
      ...H.COMMON_CHECKS
    ],
    badge: 'ด่านที่ 1 • พื้นฐานการส่งต่อตัวแปร',
    title: 'รับฟอร์มจองคิว → บันทึกลงตาราง Spreadsheet → ส่งข้อความแจ้งเตือน',
    desc: 'ฝึกเชื่อมโยงตัวแปรข้อมูลลูกค้าจากแบบฟอร์ม เพื่อนำไปจัดเก็บลงในคอลัมน์ของตารางข้อมูล และนำไปประกอบในข้อความแจ้งเตือนอัตโนมัติ',
    hint: '💡 <b>คำแนะนำด่าน 1:</b><br>1. ในบล็อก <b>Spreadsheet</b> กำหนดคอลัมน์สำหรับจัดเก็บข้อมูลลูกค้า เช่น ชื่อ เบอร์ติดต่อ และบริการ<br>2. ในบล็อก <b>ส่งข้อความแจ้งเตือน</b> เรียบเรียงข้อความโดยนำตัวแปรข้อมูลที่ได้จากฟอร์มมาใช้อ้างอิง เพื่อแจ้งรายละเอียดคิวใหม่ให้ทีมงาน',
    template: {
      nodes: [
        { id: 1, type: 'trigger_form', x: 80, y: 180, config: { formName: 'ฟอร์มจองคิวลูกค้าใหม่', triggerEvent: 'on_submit' } },
        { id: 2, type: 'action_sheets', x: 430, y: 180, config: { operation: 'append_row', sheetName: 'ตารางจองคิว', columns: '{{customer_name}}, {{phone}}, {{service_type}}' } },
        { id: 3, type: 'action_line', x: 780, y: 180, config: { target: 'admin_group', messageTemplate: '🔔 มีคิวจองใหม่!\nชื่อ: {{customer_name}}\nเบอร์: {{phone}}\nบริการ: {{service_type}}' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'out', toNode: 3, toPort: 'in' }
      ]
    }
  },
  {
    id: 2,
    shortName: 'ด่าน 2: เงื่อนไข IF',
    checks: [
      { type: 'block', block: 'trigger_form' },
      { type: 'block', block: 'logic_if' },
      { type: 'block', block: 'action_sheets', min: 2 },
      { type: 'link', from: 'trigger_form', to: 'logic_if' },
      { type: 'link', from: 'logic_if', port: 'true', to: 'action_sheets' },
      { type: 'link', from: 'logic_if', port: 'false', to: 'action_sheets' },
      { type: 'vars', block: 'logic_if', field: 'leftValue', vars: ['{{amount}}'] },
      { type: 'value', block: 'logic_if', field: 'operator', oneOf: ['>='] },
      { type: 'value', block: 'logic_if', field: 'rightValue', oneOf: ['1000', '1,000'] },
      { type: 'distinct', block: 'action_sheets', field: 'sheetName' },
      { type: 'link', from: 'action_sheets', to: 'action_line', label: 'ต่อสายจาก [Spreadsheet] ➔ [ส่งข้อความแจ้งเตือน] เพื่อแจ้งเตือน' },
      ...H.COMMON_CHECKS
    ],
    badge: 'ด่านที่ 2 • เช็คเงื่อนไขตัวแปร (IF / Else)',
    title: 'คัดกรองยอดโอน: ลูกค้า VIP (>= 1,000 บาท) vs ลูกค้าทั่วไป',
    desc: 'ฝึกกำหนดเงื่อนไขเพื่อคัดกรองยอดชำระเงิน โดยแยกสายการบันทึกข้อมูลลูกค้า VIP กับลูกค้าทั่วไป พร้อมส่งข้อความแจ้งเตือนกรณีพิเศษ',
    hint: '💡 <b>คำแนะนำด่าน 2:</b><br>1. ใช้บล็อก <b>เงื่อนไข IF</b> เปรียบเทียบตัวแปรยอดเงินกับเกณฑ์ 1,000 บาท<br>2. แยกสาย True และ False เพื่อบันทึกลงตารางคนละแผ่นงานตามระดับลูกค้า<br>3. เชื่อมต่อบล็อกแจ้งเตือนต่อจากสายที่ยอดถึงเกณฑ์ เพื่อแจ้งเตือนทีมงาน',
    template: {
      nodes: [
        { id: 1, type: 'trigger_form', x: 60, y: 200, config: { formName: 'ฟอร์มแจ้งโอนเงินลูกค้า', triggerEvent: 'on_submit' } },
        { id: 2, type: 'logic_if', x: 390, y: 200, config: { leftValue: '{{amount}}', operator: '>=', rightValue: '1000' } },
        { id: 3, type: 'action_sheets', x: 720, y: 80, config: { operation: 'append_row', sheetName: 'รายชื่อลูกค้า VIP', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 4, type: 'action_sheets', x: 720, y: 320, config: { operation: 'append_row', sheetName: 'รายชื่อลูกค้าทั่วไป', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 5, type: 'action_line', x: 1060, y: 80, config: { target: 'vip_team', messageTemplate: '🌟 ลูกค้า VIP ยอดโอนสูง!\nคุณ {{customer_name}} ({{phone}}) โอนยอด {{amount}} บาท' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'true', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'false', toNode: 4, toPort: 'in' },
        { fromNode: 3, fromPort: 'out', toNode: 5, toPort: 'in' }
      ]
    }
  },
  {
    id: 3,
    shortName: 'ด่าน 3: ตั้งเวลาสรุปยอด',
    checks: [
      { type: 'block', block: 'trigger_schedule' },
      { type: 'block', block: 'action_sheets' },
      { type: 'block', block: 'data_formatter' },
      { type: 'block', block: 'action_line' },
      { type: 'link', from: 'trigger_schedule', to: 'action_sheets' },
      { type: 'link', from: 'action_sheets', to: 'data_formatter' },
      { type: 'link', from: 'data_formatter', to: 'action_line' },
      { type: 'value', block: 'action_sheets', field: 'operation', oneOf: ['read_rows'], label: 'Spreadsheet ใช้โหมด "ดึงข้อมูลหลายแถว (Get Many Rows)"' },
      { type: 'vars', block: 'action_sheets', field: 'columns', vars: ['{{current_date}}'] },
      { type: 'vars', block: 'data_formatter', field: 'template', vars: ['{{sheet_rows}}'] },
      { type: 'vars', block: 'action_line', field: 'messageTemplate', vars: ['{{formatted_text}}'] },
      ...H.COMMON_CHECKS
    ],
    badge: 'ด่านที่ 3 • ตั้งเวลาดึงตารางมาสรุปรายวัน (Schedule & Summary)',
    title: 'ทุกเช้า 08:00 น. ดึงคิวงานประจำวันจากตารางข้อมูลมาสรุปและส่งแจ้งเตือน',
    desc: 'ฝึกดึงข้อมูลตามวันที่ปัจจุบันจากตารางข้อมูล แล้วนำรายการที่ได้มาจัดรูปแบบสรุปข้อความ ก่อนส่งแจ้งเตือนไปยังกลุ่มทีมงาน',
    hint: '💡 <b>คำแนะนำด่าน 3 (การไหลของข้อมูล):</b><br>1. บล็อก <b>ตั้งเวลา</b> ส่งต่อวันที่ปัจจุบัน<br>2. บล็อก <b>ตารางข้อมูล (Spreadsheet)</b> เลือกโหมดดึงข้อมูลหลายแถวตามวันที่ เพื่อนำรายการข้อมูลออกมาใช้งาน<br>3. บล็อก <b>จัดรูปแบบข้อความ</b> นำรายการแถวที่ได้มาเรียบเรียงให้อ่านง่าย<br>4. บล็อก <b>แจ้งเตือน</b> ส่งข้อความสรุปผลลัพธ์ไปยังช่องทางของทีม',
    template: {
      nodes: [
        { id: 1, type: 'trigger_schedule', x: 70, y: 190, config: { frequency: 'daily', time: '08:00' } },
        { id: 2, type: 'action_sheets', x: 380, y: 190, config: { operation: 'read_rows', sheetName: 'ตารางคิวงาน', columns: 'ดึงเฉพาะแถวที่ตรงกับวันที่ {{current_date}}' } },
        { id: 3, type: 'data_formatter', x: 700, y: 190, config: { formatMode: 'summary_text', template: '📅 สรุปคิวงานประจำวันที่ {{current_date}}:\n{{sheet_rows}}' } },
        { id: 4, type: 'action_line', x: 1020, y: 190, config: { target: 'admin_group', messageTemplate: 'อรุณสวัสดิ์ทีมงาน!\n{{formatted_text}}' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'out', toNode: 3, toPort: 'in' },
        { fromNode: 3, fromPort: 'out', toNode: 4, toPort: 'in' }
      ]
    }
  },
  {
    id: 4,
    shortName: 'ด่าน 4: ผสาน AI Agent',
    checks: [
      { type: 'block', block: 'trigger_chat' },
      { type: 'block', block: 'ai_agent' },
      { type: 'block', block: 'logic_if' },
      { type: 'block', block: 'action_line', min: 2 },
      { type: 'link', from: 'trigger_chat', to: 'ai_agent' },
      { type: 'link', from: 'ai_agent', to: 'logic_if' },
      { type: 'link', from: 'logic_if', port: 'true', to: 'action_line' },
      { type: 'link', from: 'logic_if', port: 'false', to: 'action_line' },
      { type: 'vars', block: 'ai_agent', field: 'prompt', vars: ['{{message_text}}'] },
      { type: 'vars', block: 'logic_if', field: 'leftValue', vars: ['{{ai_result}}'] },
      { type: 'value', block: 'logic_if', field: 'operator', oneOf: ['contains'] },
      { type: 'value', block: 'logic_if', field: 'rightValue', oneOf: ['ด่วน'] },
      ...H.COMMON_CHECKS
    ],
    badge: 'ด่านที่ 4 • ส่งข้อความให้ AI วิเคราะห์แล้วแยกสายการทำงาน',
    title: 'ลูกค้าทักข้อความ → AI วิเคราะห์ความเร่งด่วน → ตรวจสอบเงื่อนไขแยกสายงาน',
    desc: 'ฝึกส่งเนื้อหาข้อความเข้าไปในคำสั่ง Prompt ของ AI แล้วนำผลการวิเคราะห์ไปตรวจสอบเงื่อนไข เพื่อจำแนกระดับความเร่งด่วนในการตอบรับหรือส่งต่อ',
    hint: '💡 <b>คำแนะนำด่าน 4:</b><br>1. บล็อกรับข้อความจะส่งต่อชื่อผู้ส่งและเนื้อหาข้อความเข้ามาในระบบ<br>2. บล็อก <b>AI วิเคราะห์</b> ต้องระบุเนื้อหาข้อความลงใน Prompt เพื่อให้ AI นำไปประเมินผล<br>3. บล็อก <b>เงื่อนไข IF</b> ตรวจสอบผลลัพธ์จาก AI เพื่อคัดกรองคำสำคัญ เช่น ข้อความเร่งด่วน<br>4. บล็อก <b>ส่งข้อความแจ้งเตือน</b> แยกส่งตามผลการประเมินเพื่อจัดการได้อย่างรวดเร็ว',
    template: {
      nodes: [
        { id: 1, type: 'trigger_chat', x: 50, y: 200, config: { channel: 'LINE Official Account', eventType: 'text_message' } },
        { id: 2, type: 'ai_agent', x: 350, y: 200, config: { taskType: 'sentiment_triage', prompt: 'อ่านข้อความ "{{message_text}}" ของคุณ {{user_name}} แล้วประเมินว่าเป็นเคสด่วนหรือไม่ และร่างคำตอบสุภาพไว้ด้วย' } },
        { id: 3, type: 'logic_if', x: 660, y: 200, config: { leftValue: '{{ai_result}}', operator: 'contains', rightValue: 'ด่วน' } },
        { id: 4, type: 'action_line', x: 990, y: 90, config: { target: 'vip_team', messageTemplate: '🚨 เคสด่วน! ลูกค้า: {{user_name}}\nข้อความ: "{{message_text}}"\nผลจาก AI: {{ai_result}}' } },
        { id: 5, type: 'action_line', x: 990, y: 310, config: { target: 'reply_customer', messageTemplate: 'สวัสดีครับคุณ {{user_name}}\n{{ai_reply}}' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'out', toNode: 3, toPort: 'in' },
        { fromNode: 3, fromPort: 'true', toNode: 4, toPort: 'in' },
        { fromNode: 3, fromPort: 'false', toNode: 5, toPort: 'in' }
      ]
    }
  },
  {
    id: 5,
    shortName: 'ด่าน 5: Free Sandbox',
    mode: 'sandbox',
    checks: [
      { type: 'block', block: 'trigger_*' },
      { type: 'minBlocks', min: 3 },
      ...H.COMMON_CHECKS
    ],
    badge: 'ด่านที่ 5 • สนามทดลองอิสระ (Free Sandbox)',
    title: 'ออกแบบระบบ Automation ของคุณเอง พร้อมตัวช่วยเติมตัวแปร',
    desc: 'ต่อบล็อกได้อิสระตามไอเดียธุรกิจของคุณ แล้วกดปุ่ม "🎯 ตรวจการใช้ตัวแปร" ด้านบนเพื่อเช็คความถูกต้องได้เลย!',
    hint: '💡 <b>คำแนะนำ:</b> เมื่อวางบล็อกบนกระดาน สามารถคลิกที่บล็อกเพื่อกำหนดตัวแปร หรือกดปุ่มแนะนำตัวแปรในแถบตั้งค่าได้',
    template: {
      nodes: [
        { id: 1, type: 'trigger_webhook', x: 80, y: 220, config: { sourceSystem: 'ระบบจองห้องพักออนไลน์', method: 'POST' } },
        { id: 2, type: 'logic_switch', x: 400, y: 220, config: { switchField: '{{payment_status}}', caseA: 'โอนเงินสำเร็จ', caseB: 'รอชำระเงิน', caseC: 'ยกเลิกรายการ' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' }
      ]
    }
  },
  {
    id: 6,
    shortName: 'ด่าน 6: เติมช่องว่าง',
    mode: 'fill',
    badge: 'ด่านที่ 6 • เติมตัวแปรให้ครบถ้วนตามบริบท (Fill in the blanks)',
    title: 'ออเดอร์จากเว็บ → แยกตามสถานะชำระเงิน → แจ้งแต่ละช่องทาง',
    desc: 'Flow มีการเชื่อมโยงเส้นทางไว้แล้ว ให้เลือกกำหนดตัวแปรให้สอดคล้องกับแต่ละขั้นตอน แล้วกดจำลองการทำงานเพื่อตรวจสอบความสมบูรณ์',
    hint: '💡 <b>คำแนะนำด่าน 6:</b><br>1. ในบล็อก <b>Switch</b> เลือกตัวแปรสถานะที่ต้องการใช้คัดแยกสาขาการทำงาน<br>2. ในบล็อก <b>การแจ้งเตือนและอีเมล</b> ในแต่ละสาขา นำข้อมูลคำสั่งซื้อและชื่อผู้รับมาประกอบข้อความให้ครบถ้วน',
    checks: [
      { type: 'vars', block: 'logic_switch', field: 'switchField', vars: ['{{payment_status}}'] },
      { type: 'vars', block: 'action_email', field: 'body', vars: ['{{customer_name}}', '{{order_id}}'] },
      { type: 'vars', block: 'action_line', field: 'messageTemplate', vars: ['{{order_id}}'] },
      { type: 'vars', block: 'action_telegram', field: 'message', vars: ['{{order_id}}'] },
      ...H.COMMON_CHECKS
    ],
    start: {
      nodes: [
        { id: 1, type: 'trigger_webhook', x: 60, y: 200, config: { sourceSystem: 'เว็บร้านค้าออนไลน์', method: 'POST' } },
        { id: 2, type: 'logic_switch', x: 380, y: 200, config: { switchField: '', caseA: 'โอนเงินสำเร็จ', caseB: 'รอชำระเงิน', caseC: 'ยกเลิกรายการ' } },
        { id: 3, type: 'action_email', x: 740, y: 60, config: { toEmail: 'customer@example.com', subject: 'ยืนยันออเดอร์', body: '' } },
        { id: 4, type: 'action_line', x: 740, y: 260, config: { target: 'admin_group', messageTemplate: '' } },
        { id: 5, type: 'action_telegram', x: 740, y: 450, config: { platform: 'Telegram Bot', chatId: 'ห้องออเดอร์ยกเลิก', message: '' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_a', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_b', toNode: 4, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_c', toNode: 5, toPort: 'in' }
      ]
    },
    template: {
      nodes: [
        { id: 1, type: 'trigger_webhook', x: 60, y: 200, config: { sourceSystem: 'เว็บร้านค้าออนไลน์', method: 'POST' } },
        { id: 2, type: 'logic_switch', x: 380, y: 200, config: { switchField: '{{payment_status}}', caseA: 'โอนเงินสำเร็จ', caseB: 'รอชำระเงิน', caseC: 'ยกเลิกรายการ' } },
        { id: 3, type: 'action_email', x: 740, y: 60, config: { toEmail: 'customer@example.com', subject: 'ยืนยันออเดอร์', body: 'คุณ {{customer_name}} ออเดอร์ {{order_id}} ชำระเงินแล้ว' } },
        { id: 4, type: 'action_line', x: 740, y: 260, config: { target: 'admin_group', messageTemplate: 'ออเดอร์ {{order_id}} ยังรอชำระเงิน' } },
        { id: 5, type: 'action_telegram', x: 740, y: 450, config: { platform: 'Telegram Bot', chatId: 'ห้องออเดอร์ยกเลิก', message: 'ออเดอร์ {{order_id}} ถูกยกเลิก' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_a', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_b', toNode: 4, toPort: 'in' },
        { fromNode: 2, fromPort: 'route_c', toNode: 5, toPort: 'in' }
      ]
    }
  },
  {
    id: 7,
    shortName: 'ด่าน 7: หาจุดผิด',
    mode: 'debug',
    badge: 'ด่านที่ 7 • หาจุดผิดใน Flow (Debug)',
    title: 'ตรวจสอบและแก้ไขจุดบกพร่องใน Flow การจำแนกข้อมูล',
    desc: 'Flow นี้มีความผิดพลาดในการเลือกใช้ตัวแปร การตั้งชื่อตารางข้อมูล และการเชื่อมต่อสายงาน ใช้ระบบจำลองการทำงานเพื่อค้นหาสาเหตุและปรับแก้ให้ถูกต้อง',
    hint: '💡 <b>แนวทางหาจุดผิด:</b><br>1. กด <b>▶ จำลองการทำงาน</b> เพื่อสังเกตจุดที่มีคำเตือนหรือข้อผิดพลาด<br>2. ตรวจสอบว่าตัวแปรที่นำมาเทียบในเงื่อนไขมาจากต้นทางจริงหรือไม่<br>3. ตรวจสอบชื่อตารางบันทึกข้อมูลในแต่ละสายไม่ให้ซ้ำซ้อนกัน<br>4. ตรวจสอบความต่อเนื่องของเส้นเชื่อมและตัวแปรที่ใช้ส่งข้อความแจ้งเตือน',
    checks: [
      { type: 'vars', block: 'logic_if', field: 'leftValue', vars: ['{{amount}}'] },
      { type: 'distinct', block: 'action_sheets', field: 'sheetName' },
      { type: 'link', from: 'action_sheets', to: 'action_line', label: 'ต่อสายจาก [Spreadsheet] ➔ [ส่งข้อความแจ้งเตือน]' },
      { type: 'vars', block: 'action_line', field: 'messageTemplate', vars: ['{{customer_name}}'] },
      ...H.COMMON_CHECKS
    ],
    start: {
      nodes: [
        { id: 1, type: 'trigger_form', x: 60, y: 200, config: { formName: 'ฟอร์มแจ้งโอนเงิน', triggerEvent: 'on_submit' } },
        { id: 2, type: 'logic_if', x: 390, y: 200, config: { leftValue: '{{ai_result}}', operator: '>=', rightValue: '1000' } },
        { id: 3, type: 'action_sheets', x: 740, y: 80, config: { operation: 'append_row', sheetName: 'ลูกค้า', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 4, type: 'action_sheets', x: 740, y: 330, config: { operation: 'append_row', sheetName: 'ลูกค้า', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 5, type: 'action_line', x: 1090, y: 80, config: { target: 'vip_team', messageTemplate: 'ลูกค้า VIP คุณ {{user_name}} โอน {{amount}} บาท' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'true', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'false', toNode: 4, toPort: 'in' }
      ]
    },
    template: {
      nodes: [
        { id: 1, type: 'trigger_form', x: 60, y: 200, config: { formName: 'ฟอร์มแจ้งโอนเงิน', triggerEvent: 'on_submit' } },
        { id: 2, type: 'logic_if', x: 390, y: 200, config: { leftValue: '{{amount}}', operator: '>=', rightValue: '1000' } },
        { id: 3, type: 'action_sheets', x: 740, y: 80, config: { operation: 'append_row', sheetName: 'ลูกค้า VIP', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 4, type: 'action_sheets', x: 740, y: 330, config: { operation: 'append_row', sheetName: 'ลูกค้าทั่วไป', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 5, type: 'action_line', x: 1090, y: 80, config: { target: 'vip_team', messageTemplate: 'ลูกค้า VIP คุณ {{customer_name}} โอน {{amount}} บาท' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'true', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'false', toNode: 4, toPort: 'in' },
        { fromNode: 3, fromPort: 'out', toNode: 5, toPort: 'in' }
      ]
    }
  },
  {
    id: 8,
    shortName: 'ด่าน 8: ทายผลลัพธ์',
    mode: 'predict',
    badge: 'ด่านที่ 8 • ทายผลลัพธ์ก่อนรัน (Predict)',
    title: 'ดู Flow แล้วทายว่าระบบจะทำอะไรกับข้อมูลชุดนี้',
    desc: 'Flow ทำงานสมบูรณ์แล้ว ให้วิเคราะห์เงื่อนไขในแต่ละบล็อก แล้วคาดการณ์ว่าข้อมูลตัวอย่างแต่ละชุดจะบันทึกลงตารางใดและส่งแจ้งเตือนถึงใคร',
    hint: '💡 <b>วิธีวิเคราะห์:</b> พิจารณาเงื่อนไขในบล็อก IF โดยเปรียบเทียบค่าจากข้อมูลทดสอบกับเกณฑ์ที่ตั้งไว้ แล้วไล่ดูว่าข้อมูลจะไหลไปตามสายใด และสิ้นสุดที่การแจ้งเตือนใด',
    checks: [],
    start: {
      nodes: [
        { id: 1, type: 'trigger_form', x: 60, y: 200, config: { formName: 'ฟอร์มแจ้งโอนเงินลูกค้า', triggerEvent: 'on_submit' } },
        { id: 2, type: 'logic_if', x: 390, y: 200, config: { leftValue: '{{amount}}', operator: '>=', rightValue: '1000' } },
        { id: 3, type: 'action_sheets', x: 720, y: 80, config: { operation: 'append_row', sheetName: 'รายชื่อลูกค้า VIP', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 4, type: 'action_sheets', x: 720, y: 320, config: { operation: 'append_row', sheetName: 'รายชื่อลูกค้าทั่วไป', columns: '{{customer_name}}, {{phone}}, {{amount}}' } },
        { id: 5, type: 'action_line', x: 1060, y: 80, config: { target: 'vip_team', messageTemplate: '🌟 ลูกค้า VIP คุณ {{customer_name}} โอน {{amount}} บาท' } }
      ],
      connections: [
        { fromNode: 1, fromPort: 'out', toNode: 2, toPort: 'in' },
        { fromNode: 2, fromPort: 'true', toNode: 3, toPort: 'in' },
        { fromNode: 2, fromPort: 'false', toNode: 4, toPort: 'in' },
        { fromNode: 3, fromPort: 'out', toNode: 5, toPort: 'in' }
      ]
    },
    // คำตอบที่ถูกคำนวณจากตัวจำลอง (simulator) เทียบกับ outcome ของแต่ละตัวเลือก — ไม่ต้องเขียนเฉลยแยก
    questions: [
      {
        text: 'ลูกค้าโอน 2,500 บาท ระบบจะทำอะไร?',
        overrides: { amount: '2500' },
        options: [
          { label: 'บันทึกตาราง "รายชื่อลูกค้า VIP" และส่งแจ้งเตือนถึงทีม VIP', outcome: { sheets: ['รายชื่อลูกค้า VIP'], messages: ['vip_team'] } },
          { label: 'บันทึกตาราง "รายชื่อลูกค้าทั่วไป" อย่างเดียว ไม่ส่งแจ้งเตือน', outcome: { sheets: ['รายชื่อลูกค้าทั่วไป'], messages: [] } },
          { label: 'บันทึกทั้ง 2 ตาราง และส่งแจ้งเตือนถึงทีม VIP', outcome: { sheets: ['รายชื่อลูกค้า VIP', 'รายชื่อลูกค้าทั่วไป'], messages: ['vip_team'] } }
        ],
        explain: '2,500 >= 1,000 เป็นจริง จึงไปสาย True → ตาราง VIP → แจ้งเตือนทีม VIP'
      },
      {
        text: 'ลูกค้าโอน 300 บาท ระบบจะทำอะไร?',
        overrides: { amount: '300' },
        options: [
          { label: 'บันทึกตาราง "รายชื่อลูกค้า VIP" และส่งแจ้งเตือนถึงทีม VIP', outcome: { sheets: ['รายชื่อลูกค้า VIP'], messages: ['vip_team'] } },
          { label: 'บันทึกตาราง "รายชื่อลูกค้าทั่วไป" อย่างเดียว ไม่ส่งแจ้งเตือน', outcome: { sheets: ['รายชื่อลูกค้าทั่วไป'], messages: [] } },
          { label: 'ไม่ทำอะไรเลย', outcome: { sheets: [], messages: [] } }
        ],
        explain: '300 >= 1,000 เป็นเท็จ จึงไปสาย False → ตารางทั่วไป และสายนี้ไม่ได้ต่อไปที่การแจ้งเตือน'
      },
      {
        text: 'ถ้าลูกค้าโอนพอดี 1,000 บาท ระบบจะทำอะไร? (สังเกตเครื่องหมาย >=)',
        overrides: { amount: '1000' },
        options: [
          { label: 'บันทึกตาราง "รายชื่อลูกค้า VIP" และส่งแจ้งเตือนถึงทีม VIP', outcome: { sheets: ['รายชื่อลูกค้า VIP'], messages: ['vip_team'] } },
          { label: 'บันทึกชีต "รายชื่อลูกค้าทั่วไป" อย่างเดียว ไม่ส่ง LINE', outcome: { sheets: ['รายชื่อลูกค้าทั่วไป'], messages: [] } }
        ],
        explain: '>= หมายถึงมากกว่าหรือ "เท่ากับ" 1,000 ก็ผ่าน จึงเป็น VIP'
      }
    ]
  }
];
})(WF.helpers);
