# Plan: Delivery Return Logic — Feature Update
**วันที่วางแผน:** 13 Jul 2026  
**อ้างอิง:** Optimized Delivery Return Logic and UI Specifications.md, requirement qty delivery rev.01.pdf  
**สถานะ:** รอ Approve → เริ่ม Implement

---

## เป้าหมาย

ปรับระบบ DR/DO ให้รองรับประเภท **"รับคืน"** แยกจาก **"ส่งงาน"** อย่างถูกต้อง  
ครอบคลุม: UI columns, input logic, auto-calc, validation, delivery status, DR aggregate

---

## แนวทางที่เลือก — Reuse `vehicle_reject` (ไม่เพิ่ม DB column)

### Mapping field ตาม `delivery_type_id` (จาก `tb_dr_head`)

| | `vehicle_quantity` | `vehicle_reject` | `vehicle_reject_remark` |
|---|---|---|---|
| **ส่งงาน** | DR Requested (Qty) — default | Reject (Qty) — user input | Remark |
| **รับคืน** | DR Requested (Qty) — default | **Remaining (Qty)** — auto-calc จาก DR Requested – Actual | Remark |

> **หมายเหตุ:** `vehicle_reject` สำหรับรับคืน = จำนวนที่ **ยังไม่ได้รับคืน** (Remaining)
> ตัวอย่าง: DR รับคืน 500 ชิ้น รับคืนครบ → `vehicle_quantity=500, vehicle_reject=0`

### สูตร Auto-calc (สูตร DB เดียวกันทั้งคู่ ต่างแค่ label และที่มาของ vehicle_reject)
```
ส่งงาน:  Actual (Auto)        = vehicle_quantity – vehicle_reject   [vehicle_reject = Reject ที่ user กรอก]
รับคืน:  Actual returned (Auto) = vehicle_quantity – vehicle_reject   [vehicle_reject = Remaining ที่ system คำนวณ]
```

### Input flow เปรียบเทียบ
| | User กรอก | System คำนวณ | เก็บใน DB |
|---|---|---|---|
| ส่งงาน | Reject (Qty) | Actual = qty – reject | vehicle_reject = Reject |
| รับคืน | Actual (Qty) | Remaining = qty – actual | vehicle_reject = **Remaining** |

### ทำไมถึงเลือกแนวนี้
- ไม่ต้องแก้ DB schema — ไม่กระทบ report เดิมและระบบอื่นที่ใช้ vehicle_quantity/vehicle_reject
- ส่งงาน flow ไม่เปลี่ยนเลย 100%
- สูตร `Actual = vehicle_quantity – vehicle_reject` ใช้ได้ทั้ง 2 ประเภท
- ต้องการแค่ `delivery_type_id` เพื่อแยก label และ input field

---

## Feature List

| # | Feature | ไฟล์ | สถานะ |
|---|---------|------|-------|
| F1 | Rename column: จำนวนส่ง (Pcs) → DR Requested (Qty) | do_manage.ejs | ⬜ |
| F2 | เพิ่มคอลัมน์ Actual (Qty) — auto-calc | do_manage.ejs + js | ⬜ |
| F3 | Conditional column: ส่งงาน → Reject (Qty) / รับคืน → Remaining (Qty) | do_manage.ejs + js | ⬜ |
| F4 | Rename column: สาเหตุที่ไม่รับ → Remark | do_manage.ejs | ⬜ |
| F5 | Auto-calc ส่งงาน: Actual = Requested – Reject | do_manage.js | ⬜ |
| F6 | Auto-calc รับคืน: Remaining = Requested – Actual → store เป็น vehicle_reject | do_manage.js | ⬜ |
| F7 | Validation รับคืน: Actual ≤ Requested, ≥ 0, popup แจ้งเตือน | do_manage.js | ⬜ |
| F8 | Remark required: vehicle_reject > 0 (ทั้ง 2 ประเภท — Reject > 0 / Remaining > 0) | do_manage.js | ⬜ |
| F9 | Delivery Status รับคืน: Complete (vehicle_reject=0) / Partial (vehicle_reject>0) | delivery.models.js | ⬜ |
| F10 | Rename Balance → ยอดรอเปิด DR (logic เดิม) | dr_manage.ejs | ⬜ |
| F11 | เพิ่ม ยอดจัดส่งสำเร็จ = SUM(ส่งงาน Actual) – SUM(รับคืน Actual) | dr_manage.ejs + js + models.js | ⬜ |
| F12 | DO Reject column รับคืน: แสดง vehicle_reject (= Remaining) | do_order.ejs + models.js | ⬜ |
| F13 | Tooltips: DR Requested / Actual / Reject / Remaining | do_manage.ejs | ⬜ |

---

## ไฟล์ที่ต้องแก้

### Backend — `api-mi3`
| ไฟล์ | จุดที่แก้ |
|------|----------|
| `modules/delivery/delivery.models.js` | (1) getManageDO: เพิ่ม delivery_type_id ใน SELECT จาก tb_dr_head |
| | (2) ยอดจัดส่งสำเร็จ: query ใหม่ aggregate แยกตาม type |
| | (3) DO Reject: เพิ่ม CASE WHEN delivery_type_id แยกสูตรรับคืน |
| | (4) Delivery Status: เพิ่ม logic รับคืน Complete/Partial |
| `modules/delivery/delivery.controllers.js` | อาจต้อง pass delivery_type_id กลับใน getManageDO response |

### Frontend — `mi3`
| ไฟล์ | จุดที่แก้ |
|------|----------|
| `public/projects/delivery/do/do_manage.ejs` | F1, F2, F3, F4, F13 — column headers + tooltips |
| `public/projects/delivery/js/do/do_manage.js` | F2, F3, F5, F6, F7, F8 — render/calc/validate แยก type |
| `public/projects/delivery/dr/dr_manage.ejs` | F10, F11 — rename Balance, เพิ่ม ยอดจัดส่งสำเร็จ |
| `public/projects/delivery/js/dr/dr_manage.js` | F11 — fetch + render ยอดจัดส่งสำเร็จ |
| `public/projects/delivery/do/do_order.ejs` | F12 — DO Reject column แสดงตาม type |

### Database
- **ไม่มี migration** — ใช้ field เดิมทั้งหมด

---

## Business Rules สรุป

### Confirm DO — ประเภทส่งงาน (เดิม ไม่เปลี่ยน)
- User กรอก: Reject (Qty)
- Auto: Actual = DR Requested – Reject
- Remark required: Reject > 0
- Validation: Reject ≤ DR Requested

### Confirm DO — ประเภทรับคืน (ใหม่)
- User กรอก: Actual (Qty) = จำนวนที่รับคืนจริง
- Auto (frontend): Remaining = DR Requested – Actual → แสดงใน column Remaining
- **DB stores:** `vehicle_reject` = Remaining (ไม่ใช่ Actual)
- Remark required: Remaining > 0 (= vehicle_reject > 0)
- Validation: 0 ≤ Actual ≤ DR Requested
- Error popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"

> **ตัวอย่าง:** DR รับคืน 500, User กรอก Actual = 500
> → Remaining = 0 → DB: `vehicle_quantity=500, vehicle_reject=0`
> → Actual returned (query time) = vehicle_quantity – vehicle_reject = 500 ✓

### Delivery Status — รับคืน
| เงื่อนไข | DB (vehicle_reject) | สถานะ |
|---------|---------------------|-------|
| รับคืนครบ (Actual = Requested) | vehicle_reject = 0 | Complete |
| รับคืนบางส่วน (Actual < Requested) | vehicle_reject > 0 | Partial |
| Actual > Requested | ❌ ไม่อนุญาต + Popup (F7 บล็อกก่อน) | — |

### ยอดจัดส่งสำเร็จ (ระดับ DR)
```
สูตรเดียวกันทั้ง 2 ประเภท: Actual = vehicle_quantity – vehicle_reject

ยอดจัดส่งสำเร็จ
  = SUM(vehicle_quantity – vehicle_reject ของทุก DO ประเภทส่งงาน, do_status > 3)
  – SUM(vehicle_quantity – vehicle_reject ของทุก DO ประเภทรับคืน, do_status > 3)
```

### DO Reject column (รายการ DO)
```
ส่งงาน:  DO Reject = vehicle_reject            (= Reject qty ที่ปฏิเสธ)
รับคืน:  DO Reject = vehicle_reject            (= Remaining = ยังไม่ได้รับคืน)
```
> ทั้ง 2 ประเภทแสดง `vehicle_reject` เหมือนกัน — ต่างแค่ label ใน column header

---

## ระยะเวลา (Implement ด้วยกัน)

| Phase | งาน | เวลา |
|-------|-----|------|
| P1 | Backend: models.js (3–4 จุด) + controllers.js | ~1–2 ชั่วโมง |
| P2 | Frontend: do_manage.ejs (columns + tooltips) | ~30 นาที |
| P3 | Frontend: do_manage.js (render/calc/validate) | ~1.5–2 ชั่วโมง |
| P4 | Frontend: dr_manage.ejs + js | ~30 นาที |
| P5 | Frontend: do_order.ejs | ~30 นาที |
| **รวม Coding** | | **~4–5 ชั่วโมง** |
| P6 | Dev Test — ทดสอบ flow ทั้ง 2 ประเภท + edge cases | ~1 วัน |
| P7 | UAT + fix | ~1 วัน |
| **รวมทั้งหมด** | | **~2–3 วัน** |

---

## ข้อควรระวังก่อน Production

1. **ตรวจ DR รับคืนที่ Confirm ไปแล้ว** — ถ้ามี DO เก่าของประเภทรับคืนในระบบ ให้เช็คว่า vehicle_reject เก็บค่าอะไรอยู่ก่อน deploy
2. **ส่งงาน flow ต้องไม่เปลี่ยน** — test ส่งงานก่อนเสมอ เพื่อ confirm ว่า backward compatible
3. **Test aggregate ยอดจัดส่งสำเร็จ** กับ DR ที่มี DO หลายใบ ทั้งส่งงานและรับคืนใน DR เดียวกัน
4. **Backup query** ก่อนแก้ไฟล์ delivery.models.js เพราะไฟล์ใหญ่ (4,215 บรรทัด)
