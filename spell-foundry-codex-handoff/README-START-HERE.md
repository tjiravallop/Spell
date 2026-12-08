# Spell Foundry — Codex handoff V0.20.1

เริ่มที่ไฟล์นี้หลังแตก ZIP ทั้งหมด แล้วเปิดโฟลเดอร์รากนี้ใน Codex ให้ Codex อ่าน `AGENTS.md` ก่อน

## เปิด Lab
เปิด `lab/OPEN-LAB.html` ด้วย Chrome หรือ Edge โดยตรง ไม่ต้องติดตั้ง npm หรือเปิด server และห้ามย้ายโฟลเดอร์ `lab/references/` ออกไป ถ้าเปิดไม่ได้ให้ตรวจ browser console และรายงาน error จริง

## แก้โค้ด / Build
- `lab/overrides/` : 189 โมดูลแยก ID (ค่า null เป็นช่องรอวาดใหม่ ไม่ใช่งานเสร็จ)
- `lab/reference-registry.json` : manifest จับคู่ภาพกับ ID และ revision
- `lab/references/` : ภาพต้นฉบับ 16 ภาพสำหรับ 12 ID ใช้ตรวจเทียบเท่านั้น
- `lab/override-api.js`, `vfx-engine.js`, `element-materials.js`, `lab-ui.js`, `template.html` : API, engine, palette, UI และ template กลาง
- `lab/build.py` : Build Guard และ standalone แบบฝังภาพเพื่อเปรียบเทียบ
- `lab/build_offline.py` : ใช้ Build Guard เดิมแล้วสร้าง HTML เบาที่โหลดภาพเปรียบเทียบจาก references/ ภายนอก
- `game-source-readonly/` : ไฟล์เกมที่ได้รับ 7 ไฟล์ ใช้อ้างอิงเท่านั้น (ไม่ใช่เกมเต็ม)
- `docs/` : Master Prompt เดิม, reference analysis และภาพผล render เก่า
- `archive-readonly/` : V0.19 ก่อนเพิ่ม Registry และ V0.20.1 Lite สำรอง ไม่ใช่ฐานที่ต้องแก้

ต้องใช้ Python 3.9+ สำหรับการ build (standard library เท่านั้น) เปิด terminal ใน `lab/` แล้วตรวจ build baseline:

```sh
python build_offline.py --review-state review-state.initial.json --output OPEN-LAB.rebuilt.html
```

ถ้ามี Approval หรือ active review จริงจากเบราว์เซอร์ ให้ Export review state JSON จาก Lab แล้วใช้ไฟล์นั้นแทน `review-state.initial.json` เสมอ อย่าใช้ไฟล์เริ่มต้นเพื่อล้างสิทธิ์/สถานะเดิม ไม่มี Approval export จริงจากผู้ใช้ใน ZIP นี้

ตัว build จะสร้าง HTML และ `.registry.json` คู่กัน หลังตรวจผลและ diff ของ ID ที่อนุญาตแล้วจึงใช้ manifest ใหม่เป็น canonical ของรอบถัดไป เก็บ manifest เก่าไว้สำหรับ rollback และอย่าข้าม guard

## สถานะ
ระบบ Registry พร้อมใช้งานเป็นฐานพัฒนาต่อ แต่ artwork ทั้งหมดยังเป็น Draft; ไม่ได้แก้ VFX เพิ่มในแพ็กนี้ มีเรฟครบ Shot และ Spear ของ 6 ธาตุหลักเท่านั้น ที่เหลือ 177 ID ไม่มีเรฟ ห้ามยืมเรฟข้าม ID

ตรวจ build แบบไม่มีการแก้ artwork และตรวจ SHA/จำนวนโมดูลแล้วผ่านในแพ็กนี้ ไม่ได้รันทดสอบ browser ใหม่หรือทดสอบเกมจริง ดู `HANDOFF-VALIDATION.json` สำหรับผลแพ็กปัจจุบัน และ `lab/test-results.json` สำหรับผลการทดสอบเก่า

## ข้อความสำหรับเริ่มงานใน Codex
อ่าน AGENTS.md และ README-START-HERE.md ก่อน ตรวจ baseline V0.20.1 และระบบ Reference Registry/Approval Lock แล้วรายงานสถานะพร้อมไฟล์ที่ต้องแก้ ห้ามเริ่มเปลี่ยน VFX จนกว่าฉันจะเลือก ID ให้ทำ เมื่อเลือกแล้วแก้เฉพาะ ID นั้น วาดจาก JavaScript Canvas 2D ตาม reference ต้นฉบับ ห้ามใช้ sprite sheet ใน runtime ทดสอบและส่งภาพเทียบผลจริง แล้วรอ Approval ก่อนทำ ID ถัดไป ห้ามแตะ Production หรือ Combat Logic
