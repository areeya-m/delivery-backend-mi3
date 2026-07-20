# Plan: Delivery Return Logic — Feature Update
**วันที่วางแผน:** 13 Jul 2026  
**อ้างอิง:** Optimized Delivery Return Logic and UI Specifications.md, requirement qty delivery rev.01.pdf  
**สถานะ:** ✅ Implement เสร็จแล้ว (rev.03 — sync กับ code จริง 20 Jul 2026)

---

## เป้าหมาย

ปรับระบบ DR/DO ให้รองรับประเภท **"รับคืน"** แยกจาก **"ส่งงาน"** อย่างถูกต้อง  
ครอบคลุม: UI columns, input logic, auto-calc, validation, delivery status, DR aggregate

> **ขอบเขต:** Logic ใหม่ทั้งหมดใช้เฉพาะ **`delivery_type_id = 2 AND commercial_type = 1`** (รับคืนสินค้า) เท่านั้น  
> รับคืนที่เป็น `commercial_type = 2` (ไม่ใช่สินค้า) ให้ทำงานแบบเดิมทุกอย่าง

---

## แนวทางที่เลือก — Reuse `vehicle_reject` (ไม่เพิ่ม DB column)

### Mapping field ตาม `delivery_type_id` + `commercial_type` (จาก `tb_dr_head`)

| เงื่อนไข | `vehicle_quantity` | `vehicle_reject` | `vehicle_reject_remark` |
|---|---|---|---|
| **ส่งงาน** (ทุก commercial_type) | จำนวนส่ง (Qty) — default | Reject (Qty) — user input | Remark |
| **รับคืน + commercial_type = 1** (สินค้า) | จำนวนรับคืน (Qty) — default | **จำนวนคงเหลือ (Qty)** — auto-calc จาก DR Requested – Actual | Remark |
| **รับคืน + commercial_type = 2** (ไม่ใช่สินค้า) | ทำงานแบบเดิม (เหมือนส่งงาน) | Reject (Qty) — user input | Remark |

> **Label ใน UI** (do_manage.ejs): default เป็น Thai ปรับ dynamically โดย JS ตาม `isReturnGoods`  
> `th_assigned_col`: "จำนวนส่ง (Qty)" / "จำนวนรับคืน (Qty)"  
> `th_actual_col`:   "จำนวนส่งจริง (Qty)" / "จำนวนรับคืนจริง (Qty)"  
> `th_reject_col`:   "Reject (Qty)" / "จำนวนคงเหลือ (Qty)"

> **หมายเหตุ:** `vehicle_reject` สำหรับรับคืนสินค้า = จำนวนที่ **ยังไม่ได้รับคืน** (Remaining)
> ตัวอย่าง: DR รับคืนสินค้า 500 ชิ้น รับคืนครบ → `vehicle_quantity=500, vehicle_reject=0`

### สูตร Auto-calc
```
ส่งงาน (ทุก type):          Actual (Auto)          = vehicle_quantity – vehicle_reject   [vehicle_reject = Reject ที่ user กรอก]
รับคืน + commercial_type=1: Actual returned (Auto)  = vehicle_quantity – vehicle_reject   [vehicle_reject = Remaining ที่ system คำนวณ]
รับคืน + commercial_type=2: Actual (Auto)           = vehicle_quantity – vehicle_reject   [ทำงานเหมือนส่งงาน]
```

### Input flow เปรียบเทียบ
| เงื่อนไข | User กรอก | System คำนวณ | เก็บใน DB |
|---|---|---|---|
| ส่งงาน | Reject (Qty) | Actual = qty – reject | vehicle_reject = Reject |
| รับคืน + commercial_type = 1 | Actual (Qty) | Remaining = qty – actual | vehicle_reject = **Remaining** |
| รับคืน + commercial_type = 2 | Reject (Qty) — แบบเดิม | Actual = qty – reject | vehicle_reject = Reject |

### ทำไมถึงเลือกแนวนี้
- ไม่ต้องแก้ DB schema — ไม่กระทบ report เดิมและระบบอื่นที่ใช้ vehicle_quantity/vehicle_reject
- ส่งงาน flow และรับคืนไม่ใช่สินค้า ไม่เปลี่ยนเลย 100%
- สูตร `Actual = vehicle_quantity – vehicle_reject` ใช้ได้ทุกกรณี
- ต้องการแค่ `delivery_type_id` + `commercial_type` เพื่อแยก label และ input field

---

## Feature List

| # | Feature | ไฟล์ | สถานะ |
|---|---------|------|-------|
| F1 | Column label dynamic ตาม type: "จำนวนส่ง (Qty)" / "จำนวนรับคืน (Qty)" | do_manage.ejs + js | ✅ |
| F2 | เพิ่มคอลัมน์ auto-calc: "จำนวนส่งจริง (Qty)" / "จำนวนรับคืนจริง (Qty)" | do_manage.ejs + js | ✅ |
| F3 | Conditional label: ส่งงาน → "Reject (Qty)" / รับคืน **สินค้า** → "จำนวนคงเหลือ (Qty)" / รับคืน **ไม่ใช่สินค้า** → "Reject (Qty)" | do_manage.ejs + js | ✅ |
| F4 | Rename column: สาเหตุที่ไม่รับ → Remark | do_manage.ejs | ✅ |
| F5 | Auto-calc: Actual = vehicle_quantity – vehicle_reject (สูตรเดียวกันทั้ง 2 ประเภท) | do_manage.js | ✅ |
| F6 | Auto-calc รับคืน **สินค้า** เท่านั้น: Remaining = vehicle_quantity – actual → store เป็น vehicle_reject | do_manage.js | ✅ |
| F7 | Validation รับคืน **สินค้า**: Actual ≤ Requested, ≥ 0 → popup "จำนวนที่กรอกต้องไม่เกินจำนวน DR Requested" | do_manage.js | ✅ |
| F7+ | กดบันทึกโดยไม่กรอก Actual → popup "กรอกจำนวนรับคืนจริง (Actual)" | do_manage.js | ✅ |
| F8 | Remark required: vehicle_reject > 0 — ส่งงาน: "กรอกสาเหตุการ Reject" / รับคืนสินค้า: "กรอกสาเหตุที่รับคืนไม่ครบ" | do_manage.js | ✅ |
| F9 | Delivery Status รับคืน **สินค้า**: do_status 4=Complete / do_status 6=Partial (ต่างจาก SEND ที่ใช้ do_status 5) | do_manage.js (frontend-only) | ✅ |
| F10 | Rename Balance → ยอดรอเปิด DR | dr_main.ejs | ✅ |
| F11 | ยอดจัดส่งสำเร็จ: SEND actual – RETURN actual(ct=1) แต่ถ้า RETURN count_do=0 ใช้ dr_quantity | dr_main.ejs + js (frontend-only) | ✅ |
| F12 | DO Reject column — แสดง vehicle_reject ทุกกรณี (Reject หรือ Remaining ขึ้นกับ type) | do_order.ejs (column ค่าเดิม) | ✅ |
| F13 | Tooltips ใน do_manage.ejs สำหรับ column headers | do_manage.ejs | ✅ |

---

## ไฟล์ที่ต้องแก้

### Backend — `api-mi3`
| ไฟล์ | จุดที่แก้ |
|------|----------|
| `modules/delivery/delivery.models.js` | (1) getManageDO: เพิ่ม delivery_type_id + commercial_type ใน SELECT จาก tb_dr_head |
| | (2) ยอดจัดส่งสำเร็จ: query ใหม่ aggregate เฉพาะ commercial_type = 1 แยกตาม delivery_type_id |
| | (3) DO Reject: CASE WHEN delivery_type_id = 2 AND commercial_type = 1 แยกสูตรรับคืนสินค้า |
| | (4) Delivery Status: logic รับคืนสินค้า (delivery_type_id = 2 AND commercial_type = 1) เท่านั้น |
| `modules/delivery/delivery.controllers.js` | อาจต้อง pass delivery_type_id + commercial_type กลับใน getManageDO response |

### Frontend — `mi3`
| ไฟล์ | จุดที่แก้ |
|------|----------|
| `public/projects/delivery/do/do_manage.ejs` | F1, F2, F3, F4, F13 — column headers + tooltips |
| `public/projects/delivery/js/do/do_manage.js` | F2, F3, F5, F6, F7, F8 — render/calc/validate แยก type |
| `public/projects/delivery/dr/dr_main.ejs` | F10, F11 — rename Balance, เพิ่ม ยอดจัดส่งสำเร็จ |
| `public/projects/delivery/js/dr/dr_main.js` | F11 — fetch + render ยอดจัดส่งสำเร็จ |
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

### Confirm DO — รับคืน สินค้า (`delivery_type_id = 2 AND commercial_type = 1`) ใหม่
- User กรอก: Actual (Qty) = จำนวนที่รับคืนจริง
- Auto (frontend): Remaining = DR Requested – Actual → แสดงใน column Remaining
- **DB stores:** `vehicle_reject` = Remaining (ไม่ใช่ Actual)
- Remark required: Remaining > 0 (= vehicle_reject > 0)
- Validation: 0 ≤ Actual ≤ DR Requested
- Error popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"

> **ตัวอย่าง:** DR รับคืนสินค้า 500, User กรอก Actual = 500
> → Remaining = 0 → DB: `vehicle_quantity=500, vehicle_reject=0`
> → Actual returned (query time) = vehicle_quantity – vehicle_reject = 500 ✓

### Confirm DO — รับคืน ไม่ใช่สินค้า (`delivery_type_id = 2 AND commercial_type = 2`) ทำงานแบบเดิม
- User กรอก: Reject (Qty) — เหมือนส่งงาน
- Auto (frontend): Actual = DR Requested – Reject
- **DB stores:** `vehicle_reject` = Reject (เหมือนเดิม)
- Remark required: Reject > 0
- Validation: Reject ≤ DR Requested

### Delivery Status — do_status values
| ประเภท | เงื่อนไข | do_status | หมายเหตุ |
|--------|---------|-----------|----------|
| ส่งงาน | Reject = 0 | 4 = Complete | global_do_status + 1 |
| ส่งงาน | Reject > 0 | 5 = Partial | global_do_status + 2 |
| รับคืนสินค้า | Remaining = 0 | 4 = Complete | global_do_status + 1 |
| รับคืนสินค้า | Remaining > 0 | **6 = Partial** | global_do_status + 3 (ต่างจาก SEND) |
| รับคืนสินค้า | Actual > Requested | ❌ | F7 บล็อกก่อน — popup แล้ว reset |

> รับคืน **ไม่ใช่สินค้า**: ใช้ logic do_status แบบเดิม (เหมือนส่งงาน → 4 หรือ 5)

### ยอดจัดส่งสำเร็จ (ระดับ Job — แสดงใน header ของ dr_main)
```javascript
// dr_main.js — render_data() — คำนวณจาก data.detail (DR level)
let net_delivery = 0
data.detail.forEach(dr => {
    if (dr.commercial_type !== 1) return                          // skip non-goods
    const actual = (dr.total_delivery || 0) - (dr.total_reject || 0)
    if (dr.delivery_type_id === 1)
        net_delivery += actual                                    // SEND: บวก actual ที่ confirm แล้ว
    else if (dr.delivery_type_id === 2 && dr.count_do > 0)
        net_delivery -= actual                                    // RETURN มี DO: ลบ actual ที่ confirm
    else if (dr.delivery_type_id === 2 && dr.count_do === 0)
        net_delivery -= dr.dr_quantity                           // RETURN ยังไม่มี DO: ลบ DR qty ทันที
})
```

โดย `total_delivery = SUM(vehicle_quantity)`, `total_reject = SUM(vehicle_reject)` เฉพาะ `do_status > 3`

**กรณีพิเศษ `count_do === 0`:** เปิด DR รับคืนแต่ยังไม่ได้สร้าง DO → ลด ยอดจัดส่งสำเร็จ ทันทีเท่ากับ dr_quantity  
**เมื่อ DO ถูก Confirm:** เปลี่ยนมาใช้ actual จริง (อาจน้อยกว่า dr_quantity ถ้ารับคืนไม่ครบ)

หมายเหตุ:
  - ส่งงาน commercial_type = 2 ไม่นับ
  - รับคืน commercial_type = 2 ไม่หัก

### ยอดรอเปิด DR (backend — getDetailJobModel)
```
ยอดรอเปิด DR = ยอดงาน
             - SUM(DR_send_qty, ct=1)
             + SUM(DR_return_qty, ct=1)
             + SUM(vehicle_reject ของ DO ส่งงาน ct=1, do_status > 3)    ← ของที่ลูกค้าปฏิเสธ คืนสู่ pool
             - SUM(vehicle_reject ของ DO รับคืน ct=1, do_status > 3)    ← ของที่รับไม่คืนจริง ตัดทิ้ง

พฤติกรรม:
  - เปิด DR ส่งงาน → ยอดรอเปิดลดลง
  - เปิด DR รับคืน → ยอดรอเปิดเพิ่มขึ้น
  - Confirm DO ส่งงาน มี Reject > 0 → ยอดรอเปิดเพิ่มขึ้น (ของถูกปฏิเสธกลับมา)
  - Confirm DO รับคืน มี Remaining > 0 → ยอดรอเปิดลดลง (รับคืนไม่ครบ ของสูญหาย)

หมายเหตุ: แก้ไขใน getDetailJobModel — เพิ่ม do_send_rej + do_return_rem subqueries
```

### DO Reject column (รายการ DO)
```
ส่งงาน:                            DO Reject = vehicle_reject   (= Reject qty ที่ปฏิเสธ)
รับคืน + commercial_type = 1:      DO Reject = vehicle_reject   (= Remaining = ยังไม่ได้รับคืน)
รับคืน + commercial_type = 2:      DO Reject = vehicle_reject   (= Reject qty — แบบเดิม)
```
> ทุกกรณีแสดง `vehicle_reject` ค่าเดิม — ต่างแค่ label ใน column header (F3)

---

## P1 Checklist — Backend (delivery.models.js)

### การเปลี่ยนแปลง
- [x] `getDRModel` ส่ง `dr.*` (รวม `delivery_type_id`, `commercial_type`) + `total_delivery`, `total_reject`, `count_do` มาอยู่แล้ว
- [x] `getManageDO` ส่ง `global_delivery` + `global_commercial` ผ่าน response อยู่แล้ว
- [x] `vehicle_reject` field เดิมรองรับ Remaining ได้โดยไม่ต้องเพิ่ม column
- [x] **`getDetailJobModel` — เพิ่ม 2 subqueries สำหรับ balance formula ใหม่:**
  ```sql
  -- balance ใหม่ = (WI - DR_send + DR_return) + do_send_rej - do_return_rem
  OUTER APPLY (SELECT SUM(vehicle_reject) FROM do_vehicle JOIN do_head JOIN dr_head
               WHERE delivery_type_id IN (1,3) AND commercial_type=1 AND do_status>3) do_send_rej
  OUTER APPLY (SELECT SUM(vehicle_reject) FROM do_vehicle JOIN do_head JOIN dr_head
               WHERE delivery_type_id=2 AND commercial_type=1 AND do_status>3) do_return_rem
  ```
  - `do_send_rej`: Reject จาก DO ส่งงาน (ของถูกปฏิเสธ → กลับสู่ pool, +ยอดรอเปิด)
  - `do_return_rem`: Remaining จาก DO รับคืน (ของรับไม่คืนจริง → ตัดทิ้ง, -ยอดรอเปิด)

> **สรุป:** Backend แก้ 1 จุด — `getDetailJobModel` balance formula

---

## P2 Checklist — do_manage.ejs (F1, F2, F3, F4, F13)

### การเปลี่ยนแปลง
- [x] **F1** `do_manage.ejs` thead `#tb_do_vehicle`: Static default = `"จำนวนส่ง (Qty)"` (id=`th_assigned_col`)  
  JS เปลี่ยนเป็น `"จำนวนรับคืน (Qty)"` เมื่อ `isReturnGoods`
- [x] **F2** เพิ่ม `<th>` ใหม่: default = `"จำนวนส่งจริง (Qty)"` (id=`th_actual_col`, class=`hidden-planned`)  
  JS เปลี่ยนเป็น `"จำนวนรับคืนจริง (Qty)"` เมื่อ `isReturnGoods`
- [x] **F3** `<th>` default = `"Reject (Qty)"` (id=`th_reject_col`, class=`hidden-planned`)  
  JS เปลี่ยนเป็น `"จำนวนคงเหลือ (Qty)"` เมื่อ `isReturnGoods`
- [x] **F4** เปลี่ยน label Remark column
- [x] **F13** Tooltips ใน do_manage.ejs

### Test Cases

| TC | สถานการณ์ | ผลที่คาดหวัง | สถานะ |
|----|-----------|-------------|-------|
| TC-P2-01 | เปิดหน้า do_manage (ส่งงาน) | thead แสดง "จำนวนส่ง (Qty)" | ⬜ |
| TC-P2-02 | เปิดหน้า do_manage (รับคืนสินค้า) | thead แสดง "จำนวนรับคืน (Qty)" | ⬜ |
| TC-P2-03 | Hover เมาส์ที่ column Qty | Tooltip แสดงตาม type | ⬜ |
| TC-P2-04 | เปิดหน้า do_manage (Planned mode) | column Actual / Reject / Remark ซ่อนอยู่ (class hidden-planned) | ⬜ |
| TC-P2-05 | เปิดหน้า do_manage (ส่งงาน, Confirmed mode) | column Actual แสดง label "จำนวนส่งจริง (Qty)" | ⬜ |
| TC-P2-06 | เปิดหน้า do_manage (รับคืนสินค้า, Confirmed mode) | column Actual แสดง "จำนวนรับคืนจริง (Qty)" | ⬜ |
| TC-P2-07 | เปิดหน้า do_manage (ส่งงาน, Confirmed mode) | column Reject แสดง label "Reject (Qty)" | ⬜ |
| TC-P2-08 | เปิดหน้า do_manage (รับคืนสินค้า, Confirmed mode) | column Reject แสดง "จำนวนคงเหลือ (Qty)" | ⬜ |
| TC-P2-09 | เปิดหน้า do_manage (รับคืนไม่ใช่สินค้า, Confirmed mode) | column Reject แสดง "Reject (Qty)" (เหมือนส่งงาน) | ⬜ |

---

## P3 Checklist — do_manage.js (F2, F3, F5, F6, F7, F8, F9)

### การเปลี่ยนแปลง
- [x] **Event handlers**: เพิ่ม 3 handler สำหรับ `.vehicle-actual` (keypress number, keyup comma format, keyup calculate)
- [x] **F3 + F2 label**: `render_data()` — `isReturnGoods` guard อัพเดท `th_actual_col` + `th_reject_col` text/title
- [x] **F2 render**: `render_vehicle()` — เพิ่ม `<td class="hidden-planned"><input class="vehicle-actual ..."></td>` ระหว่าง vehicle-quantity กับ vehicle-reject
- [x] **F5 auto-calc display**: `render_vehicle()` forEach — คำนวณ `actual_val = vehicle_quantity – vehicle_reject` แสดงใน `.vehicle-actual`
- [x] **F9 Confirm state**: `click_btn_confirm()` — 3-way branch: รับคืนสินค้า / ส่งงาน(non-laos) / อื่นๆ
- [x] **F6 + F5 calc on input**: `calculate_vehicle_reject()` — เพิ่มคำนวณ `actual_display = vq – reject` อัพเดท `.vehicle-actual`
- [x] **F6 + F7**: `calculate_vehicle_actual()` ใหม่ — guard `isReturnGoods`, validate actual ≤ qty, คำนวณ remaining → `.vehicle-reject`, อัพเดท status

### Test Cases

| TC | สถานการณ์ | ผลที่คาดหวัง | สถานะ |
|----|-----------|-------------|-------|
| TC-P3-01 | เปิด DO ส่งงาน (Confirmed) — มี vehicle_reject อยู่แล้ว | column Actual แสดงค่า = vehicle_quantity – vehicle_reject | ⬜ |
| TC-P3-02 | เปิด DO รับคืนสินค้า (Confirmed) — มี vehicle_reject อยู่แล้ว | column Actual แสดงค่า = vehicle_quantity – vehicle_reject | ⬜ |
| TC-P3-03 | DO ส่งงาน: แก้ไข Reject → ระบุตัวเลข | Actual อัพเดทอัตโนมัติ = DR Requested – Reject | ⬜ |
| TC-P3-04 | DO รับคืนสินค้า: กด Confirm | vehicle-actual ว่าง, vehicle-reject = vehicle_quantity, remark unlock, do_status → 6 (Partial) | ⬜ |
| TC-P3-05 | DO รับคืนสินค้า: กรอก Actual = DR Requested | Remaining = 0, remark ล็อก, do_status → 4 (Complete) | ⬜ |
| TC-P3-06 | DO รับคืนสินค้า: กรอก Actual < DR Requested | Remaining > 0, remark unlock, do_status → 6 (Partial) | ⬜ |
| TC-P3-07 | DO รับคืนสินค้า: กรอก Actual > DR Requested | Popup "จำนวนที่กรอกต้องไม่เกินจำนวน DR Requested", reset vehicle-actual | ⬜ |
| TC-P3-08 | DO รับคืนสินค้า: กรอก Actual = 0 | Remaining = vehicle_quantity, remark unlock, do_status → 6 (Partial) | ⬜ |
| TC-P3-09 | DO รับคืนไม่ใช่สินค้า: กด Confirm | พฤติกรรมเหมือนส่งงาน — vehicle-reject editable, Actual = qty – reject | ⬜ |
| TC-P3-10 | DO ส่งงาน Laos: กด Confirm | vehicle-reject ล็อก readonly (logic เดิม) | ⬜ |
| TC-P3-11 | DO รับคืนสินค้า: หลาย truck บาง truck Remaining > 0 | do_status → 6 (Partial) เพราะ total_remaining > 0 | ⬜ |
| TC-P3-12 | DO รับคืนสินค้า: ทุก truck Remaining = 0 | do_status → 4 (Complete) | ⬜ |
| TC-P3-13 | DO ส่งงาน: ตรวจ backward compatibility | Reject/Actual/Remark ทำงานเหมือนเดิม, Partial → do_status 5 | ⬜ |
| TC-P3-14 | DO รับคืนสินค้า: กดบันทึกโดยไม่กรอก Actual (ปล่อยว่าง) | Popup "กรอกจำนวนรับคืนจริง (Actual)", ไม่บันทึก | ⬜ |
| TC-P3-15 | DO รับคืนสินค้า: กรอก Actual = 0 แล้วกดบันทึก | บันทึกได้ปกติ (0 = ยืนยันว่ารับคืนไม่สำเร็จ) | ⬜ |
| TC-P3-16 | DO ส่งงาน: กดบันทึกโดยไม่กรอก Actual | ไม่มี popup (validate_vehicle_actual ไม่ทำงานกับ ส่งงาน) | ⬜ |

---

## P5 Checklist — do_order.ejs (F12)

### การเปลี่ยนแปลง
- [x] **F12** `do_order.ejs` thead: เพิ่ม tooltip `title="Reject Qty / Remaining (รับคืนสินค้า)"` ที่คอลัมน์ "DO Reject"

> **หมายเหตุ:** ไม่ต้องแก้ logic หรือ models — column แสดง `vehicle_reject` อยู่แล้ว  
> สำหรับรับคืนสินค้า: `vehicle_reject` = Remaining (ถูกต้อง ไม่ต้องแปลงค่า)

### Test Cases

| TC | สถานการณ์ | ผลที่คาดหวัง | สถานะ |
|----|-----------|-------------|-------|
| TC-P5-01 | เปิดหน้า do_order (DO ส่งงาน) | Hover "DO Reject" → tooltip "Reject Qty / Remaining (รับคืนสินค้า)" | ⬜ |
| TC-P5-02 | เปิดหน้า do_order (DO รับคืนสินค้า, Confirmed) | คอลัมน์ DO Reject แสดงค่า Remaining (= vehicle_quantity – actual_returned) | ⬜ |
| TC-P5-03 | DO รับคืนสินค้า รับคืนครบ | DO Reject = 0 | ⬜ |
| TC-P5-04 | DO รับคืนสินค้า รับคืนบางส่วน (Actual=300, Requested=500) | DO Reject = 200 (= Remaining) | ⬜ |
| TC-P5-05 | DO ส่งงาน มี Reject | DO Reject = ค่าที่ user กรอก (ไม่เปลี่ยน) | ⬜ |

---

## P4 Checklist — dr_main.ejs + js (F10, F11)

### การเปลี่ยนแปลง
- [x] **F10** `dr_main.ejs` line 58: เปลี่ยน label `Balance :` → `ยอดรอเปิด DR :`
- [x] **F11** `dr_main.ejs`: เพิ่ม row ใหม่ label `ยอดจัดส่งสำเร็จ :` + `<span name="net_delivery">`
- [x] **F11** `dr_main.js` `render_data()`: คำนวณ `net_delivery` จาก `data.detail` ก่อน loop render ตาราง

> **หมายเหตุ implementation:** คำนวณฝั่ง frontend ล้วนๆ ไม่ต้องแก้ backend  
> เพราะ `getDRModel` ส่ง `dr.*` (รวม `delivery_type_id`, `commercial_type`) + `total_delivery`, `total_reject` ต่อ DR มาอยู่แล้ว

### Test Cases

| TC | สถานการณ์ | ผลที่คาดหวัง | สถานะ |
|----|-----------|-------------|-------|
| TC-P4-01 | เปิดหน้า dr_main ของ Job ใดก็ได้ | Label "Balance" หายไป → ขึ้น "ยอดรอเปิด DR" แทน | ⬜ |
| TC-P4-02 | เปิดหน้า dr_main ของ Job ใดก็ได้ | แสดง row "ยอดจัดส่งสำเร็จ" ใหม่ในส่วน header | ⬜ |
| TC-P4-03 | DR ส่งงาน Confirm แล้ว | ยอดจัดส่งสำเร็จ += (total_delivery – total_reject) | ⬜ |
| TC-P4-04 | DR รับคืนสินค้า (ct=1) Confirm แล้ว (count_do > 0) | ยอดจัดส่งสำเร็จ -= actual returned ที่ confirm แล้ว | ⬜ |
| TC-P4-04b | DR รับคืนสินค้า (ct=1) ยังไม่มี DO (count_do = 0) | ยอดจัดส่งสำเร็จ -= dr_quantity ทันที (ยังไม่รอ Confirm) | ⬜ |
| TC-P4-05 | DR รับคืน **ไม่ใช่สินค้า** (commercial_type=2) | ยอดจัดส่งสำเร็จ ไม่หัก (ข้ามโดย `if ct !== 1 return`) | ⬜ |
| TC-P4-06 | DO do_status ≤ 3 ยังไม่ Confirm | total_delivery/total_reject = 0 สำหรับ DR นั้น → ไม่นับ | ⬜ |
| TC-P4-07 | Job ยังไม่มี DO Confirm เลย, ไม่มี DR รับคืน | ยอดจัดส่งสำเร็จ = 0 | ⬜ |
| TC-P4-08 | ยอดรอเปิด DR (backend balance) | หลัง Confirm DO ส่งงาน Reject > 0: balance เพิ่มขึ้น (ของกลับสู่ pool) | ⬜ |
| TC-P4-09 | ยอดรอเปิด DR หลัง Confirm DO รับคืนแบบ Partial | balance ลดลง = DR qty – actual (Remaining ถูกตัดทิ้ง) | ⬜ |

---

## ระยะเวลา (Implement ด้วยกัน)

| Phase | งาน | เวลา |
|-------|-----|------|
| P1 | Backend: models.js (3–4 จุด) + controllers.js | ~1–2 ชั่วโมง |
| P2 | Frontend: do_manage.ejs (columns + tooltips) | ~30 นาที |
| P3 | Frontend: do_manage.js (render/calc/validate) | ~1.5–2 ชั่วโมง |
| P4 | Frontend: dr_main.ejs + js | ~30 นาที |
| P5 | Frontend: do_order.ejs | ~30 นาที |
| **รวม Coding** | | **~4–5 ชั่วโมง** |
| P6 | Dev Test — ทดสอบ flow ทั้ง 2 ประเภท + edge cases | ~1 วัน |
| P7 | UAT + fix | ~1 วัน |
| **รวมทั้งหมด** | | **~2–3 วัน** |

---

## ข้อควรระวังก่อน Production

1. **ตรวจ DR รับคืนที่ Confirm ไปแล้ว** — ถ้ามี DO เก่าของประเภทรับคืนสินค้าในระบบ ให้เช็คว่า vehicle_reject เก็บค่าอะไรอยู่ก่อน deploy
2. **ส่งงาน + รับคืนไม่ใช่สินค้า ต้องไม่เปลี่ยน** — test ทั้ง 2 กรณีก่อนเสมอ เพื่อ confirm backward compatible
3. **Test aggregate ยอดจัดส่งสำเร็จ** — ทดสอบ DR ที่มี DO หลายใบ ทั้งส่งงาน + รับคืนสินค้า + รับคืนไม่ใช่สินค้า ผสมกัน (รับคืนไม่ใช่สินค้าต้องไม่ถูกหัก)
4. **ตรวจ condition `commercial_type`** ทุกจุดที่แก้ — อย่าใช้แค่ `delivery_type_id = 2` โดดๆ
5. **Backup query** ก่อนแก้ไฟล์ delivery.models.js เพราะไฟล์ใหญ่ (4,215 บรรทัด)
