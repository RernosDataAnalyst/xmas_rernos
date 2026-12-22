# RERNOS Christmas Contest 2026

Next.js + Tailwind และ Go ใน RernosApiV2 ใช้ PostgreSQL เดิม แยกรอบซ้อม practice กับงานจริง 2026

## ตั้งค่า

1. ใช้ Node 24 และ npm ci ใน rernos-xmas บน Vercel ใช้ Next.js จาก root พร้อม npm run build ได้เลย เว็บใช้ RernosAPI production เป็นค่าเริ่มต้น เปลี่ยนได้ด้วย NEXT_PUBLIC_API_URL (HTTPS origin ไม่มี / ท้าย)
2. ตรวจเป้าหมายฐานข้อมูลและสำรองก่อนใช้ RernosApiV2/db/migrations/20261222_xmas.sql หนึ่งครั้ง ตรวจ xmas.events ต้องมีสองแถวสถานะ closed
3. ตั้ง XMAS_ORIGIN ให้ตรงกับ origin เว็บ รวม scheme และ port หากมี ตั้ง XMAS_ADMIN และ XMAS_JUDGE ฝั่ง Go ด้วยค่าสุ่ม hex คนละค่า เช่น openssl rand -hex 32 ตั้ง XMAS_NAMES_B64 สำหรับรายชื่อกรรมการเรียงตามลำดับด้วย Base64 ของ JSON array UTF-8 ฝั่ง Go เท่านั้น ห้ามนำเข้า NEXT_PUBLIC หรือเก็บใน git
4. ใช้ API replica เดียวสำหรับการส่งผลทันที เปิด WebSocket upgrade ที่ /api/xmas/{event}/live แต่ละ instance แจ้งเฉพาะคนที่เชื่อมอยู่กับตัวเอง มีการอ่านซ้ำทุก 20 วินาที
5. ผู้จัดเปิด /?admin#<XMAS_ADMIN> และ /?practice&admin#<XMAS_ADMIN> บนเว็บตามลำดับ ดาวน์โหลด QR Live Score สำหรับโปสเตอร์ และ QR Judge เฉพาะกรรมการ เก็บลิงก์ผู้จัดไว้เป็นความลับ คนที่มี QR Judge เลือกชื่อใดก็ได้ เปลี่ยนค่าสุ่มหากหลุดและออก QR ใหม่
6. ตรวจชื่อทั้ง 10 ทีมและ 4 คนใน app/page.tsx ก่อนเปิดงาน ห้ามสลับลำดับหลังเริ่มรับคะแนน เพราะใช้ลำดับเป็น ID เกณฑ์คะแนนอยู่ในหน้าเดียวกันและตรวจเพดานซ้ำใน Go กับ SQL
7. ซ้อมก่อน สแกนจากมือถือจริงคนละเครื่อง ทดสอบปลดล็อก ส่งใหม่ ดูผลที่ /?practice&tv และส่งออก Excel เริ่มรอบซ้อมใหม่จะล้างใบคะแนนรอบซ้อม เก็บ audit และไม่ล้าง draft ในเครื่องกรรมการ
8. งานจริงเปิดรับคะแนนจากหน้าผู้จัด ดูที่ / หรือ /?tv ยืนยันประกาศผลได้เมื่อครบ 40 ใบเท่านั้น หลังประกาศจะล็อกถาวร คะแนนรวมเท่ากันดู 5 Open ถ้ายังเท่ากันได้อันดับร่วม
9. ปิดระบบโดยถอนตัวแปร XMAS_ORIGIN แล้ว restart API เก็บข้อมูลไว้ ไม่ต้องลบ schema

## Local

เว็บใช้ API http://127.0.0.1:8197 ถ้าไม่ได้ตั้ง NEXT_PUBLIC_API_URL ใช้ XMAS_ORIGIN=http://localhost:3097 และ npm run dev -- -p 3097 กับฐานแยก อย่าใช้ QR localhost ในงานจริง
