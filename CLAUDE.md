# CLAUDE.md — api-mi3 (Backend)

## Project Overview

REST API backend สำหรับระบบจัดการโรงงาน/โลจิสติกส์ MI3
รันบน **port 3070** (dev) และ **4070** (production)
คู่กับ frontend: `D:\NodeServer\mi3` (port 3080 / 4080)

---

## Commands

```bash
npm run dev          # Development — nodemon, NODE_ENV=development
npm run monitor      # Production monitoring — nodemon, NODE_ENV=production
npm run production   # Production — PM2 cluster (pm2 start index.js)
npm test             # Jest — modules/delivery/__tests__/ (43 tests, ~0.4s)
```

---

## Architecture

```
index.js                  ← Entry point: middleware, route registration, error handler
config/
  default.json            ← PORT=3070, BASE_URL, FRONTEND_URL
  connection.js           ← MSSQL config (host: 192.168.5.19, db: "mi")
  email.js                ← Office365 SMTP (smtp.office365.com:25)
  production.json         ← Production overrides
modules/<name>/
  index.js                ← Express Router (route definitions)
  <name>.controllers.js   ← Request handlers (req/res)
  <name>.models.js        ← DB queries (Sequelize / raw SQL)
  <name>.services.js      ← Business logic, data transformation
  __tests__/              ← Jest unit tests (delivery module only)
permission/
  authentication.js       ← Token expiry check → 401
  permission.js           ← INSERT/UPDATE/DELETE guards
includes/
  handle.error.js         ← catchError() wrapper, global error middleware
logs/
  logs.txt                ← Error log (timestamp + stack trace)
scratch/
  generate-testcase.js    ← สร้างไฟล์ testcase-delivery-return.xlsx (XLSX)
  generate-report.js      ← สร้างรายงาน Word report-delivery-return.docx (docx)
```

### Data Flow

```
Request
  → authentication middleware (token check)
  → Router (modules/<name>/index.js)
  → Controller (controllers.js)
  → Model (models.js)  ←→  Services (services.js)
  → Response
```

---

## Route Map

| Mount Path   | Module       | หน้าที่หลัก                              |
|--------------|--------------|------------------------------------------|
| `/user`      | user         | login, project list, user master         |
| `/delivery`  | delivery     | DR/DO, vehicle, fuel, costing, tracking  |
| `/timesheet` | timesheet    | เวลาทำงาน, QC checklist, PDF export      |
| `/scheduler` | scheduler    | แผนการผลิต, machine/labor capacity       |
| `/pl`        | pl           | Pallet management, image upload          |
| `/masterplans`| masterplans | data sync, timesheet validation          |
| `/upload`    | upload       | Excel import, file attachment            |
| `/email`     | email        | ส่งอีเมล Office365                       |

---

## Module Convention (ทำตามนี้เสมอ)

แต่ละ feature ต้องมี 4 ไฟล์:
- `index.js` — Router เท่านั้น ไม่มี business logic
- `*.controllers.js` — รับ req/res, ไม่ทำ DB query โดยตรง
- `*.models.js` — ทำ DB query เท่านั้น
- `*.services.js` — helper/transform functions

Route handler ทุกตัวต้องครอบด้วย `catchError()`:
```js
const { catchError } = require('../../includes/handle.error')
router.get('/path', catchError(controller.myHandler))
```

---

## Tech Stack

| Package       | Version   | ใช้ทำอะไร                    |
|---------------|-----------|-------------------------------|
| express       | ^4.18.2   | HTTP framework                |
| sequelize     | ^6.20.1   | ORM สำหรับ MSSQL              |
| tedious       | ^14.5.0   | MSSQL driver                  |
| multer        | ^1.4.5    | รับไฟล์ upload                |
| xlsx          | ^0.18.5   | อ่าน/เขียน Excel             |
| puppeteer     | ^24.15.0  | Generate PDF                  |
| nodemailer    | ^6.9.16   | ส่งอีเมล                      |
| moment        | ^2.29.4   | จัดการวันเวลา                  |
| config        | ^3.3.7    | Environment config             |
| md5           | ^2.3.0    | Hash password                  |
| axios         | ^1.2.6    | HTTP client (ใช้ใน services)  |
| docx          | ^9.7.1    | สร้างไฟล์ Word (.docx)        |
| numeral       | ^2.0.6    | Format ตัวเลข                 |
| cors          | ^2.8.5    | CORS middleware                |

**devDependencies**
| Package       | Version   | ใช้ทำอะไร                    |
|---------------|-----------|-------------------------------|
| jest          | ^30.4.2   | Unit test runner               |

---

## Infrastructure

- **Database**: MSSQL บน `192.168.5.19`, db name `"mi"`, user `timesheet_mi2`
- **Connection pool**: max 5 connections
- **File storage**: Network share `//192.168.5.40/www/planning/`
- **Email**: `mi-mail-robot@sirivatana.onmicrosoft.com` via Office365

ต้องอยู่ใน local network หรือต่อ VPN เพื่อเข้าถึง DB และ file share

---

## Delivery Module — Domain Model (สำคัญ)

### ประเภท DR/DO

| ฟิลด์              | ค่า | ความหมาย          |
|--------------------|-----|--------------------|
| `delivery_type_id` | 1   | ส่งงาน             |
| `delivery_type_id` | 2   | รับคืน             |
| `delivery_type_id` | 3   | Outsource          |
| `commercial_type`  | 1   | สินค้า (Finish Goods) |
| `commercial_type`  | 2   | ไม่ใช่สินค้า       |

**Scope guard รับคืนสินค้า**: `delivery_type_id === 2 && commercial_type === 1`
— พฤติกรรมใหม่ทั้งหมดอยู่ภายใต้เงื่อนไขนี้เท่านั้น

### do_status

| ค่า | ความหมาย                      |
|-----|-------------------------------|
| 3   | Planned (ยังไม่ Confirm)       |
| 4   | Complete (ส่ง/รับคืนครบ)      |
| 5   | Partial — ส่งงาน (Reject > 0) |
| 6   | Partial — รับคืนสินค้า (Remaining > 0) |

สถานะ DO อัพเดทที่ frontend (`do_manage.js`):
- ส่งงาน: `do_status + 1` (Complete=4 หรือ Partial=5)
- รับคืนสินค้า: `do_status + 3` เสมอ → 3+3=6 (Partial) หรือ overwrite เป็น 4 (Complete)

### vehicle_reject — dual meaning

| delivery_type_id | ความหมาย vehicle_reject          |
|------------------|----------------------------------|
| 1 (ส่งงาน)       | จำนวนที่ลูกค้าปฏิเสธ (Reject)   |
| 2 (รับคืน)       | จำนวนคงเหลือ = DR Requested – Actual Returned |

### Services ที่เพิ่มใน delivery.services.js

```js
DELIVERY_TYPE          // { SEND: 1, RETURN: 2, OUTSOURCE: 3 }
calcActualQty()        // vehicle_quantity - vehicle_reject
calcRemainingToStore() // requested - actual (for return goods)
validateReturnActual() // actual < 0 || actual > requested → invalid
isRemarkRequired()     // vehicle_reject > 0
getReturnDeliveryStatus() // vehicle_reject === 0 → 'Complete' else 'Partial'
calcNetDelivered()     // SUM(send actual) – SUM(return actual), do_status > 3, ct=1
calcDOReject()         // คืนค่า vehicle_reject (ทั้ง 2 ประเภท)
```

### Balance (ยอดรอเปิด DR) — getDetailJobModel

```sql
balance = WI.qty1
        - ISNULL(dr_request.dr_quantity, 0)   -- DR ส่งงาน
        + ISNULL(dr_return.dr_quantity, 0)    -- DR รับคืน
        + ISNULL(do_send_rej.do_reject, 0)    -- Reject ที่ยังไม่ส่งจริง (กลับเข้า pool)
        - ISNULL(do_return_rem.do_reject, 0)  -- Remaining รับคืนที่ไม่ได้รับคืนจริง
```

`do_send_rej` และ `do_return_rem` คือ OUTER APPLY subquery รวม `vehicle_reject` จาก `tb_do_vehicle` เฉพาะ `do_status > 3`

### Jest Tests

ไฟล์: `modules/delivery/__tests__/delivery-return.test.js`
- 43 test cases ครอบคลุม F1–F13 ของ delivery.services.js
- Run: `npm test`
- ทดสอบ pure functions ใน services เท่านั้น — ไม่มี DB mock

---

## ข้อควรระวัง (Critical)

### ห้ามแตะ / ระวังมาก
- **`config/connection.js`** — อย่าเปลี่ยน credentials หรือ host โดยไม่แจ้งทีม
- **`permission/authentication.js`** — เปลี่ยนผิดทำให้ทุก endpoint พัง
- **`includes/handle.error.js`** — error handling กลาง ถ้าแก้ผิดจะ swallow errors
- **`modules/delivery/`** — module ใหญ่สุด (300+ routes) แก้ระวังเรื่อง side effect

### ข้อสังเกตสำคัญ
- `permission.js` มี `if(!true)` — **permission check ถูก disable ทั้งหมดอยู่** อย่าเปิดโดยไม่ทดสอบก่อน
- Credentials อยู่ใน `config/` แบบ plain text (ไม่ใช้ .env) — อย่า commit ไฟล์ config ที่มี credentials จริงขึ้น public repo
- `delivery` module ใช้ dynamic route logic ผ่าน query parameter — อ่าน `index.js` ของ module ให้ครบก่อนแก้
- Puppeteer ใน `timesheet` module ใช้ RAM สูง — ระวัง memory leak ถ้าสร้าง browser instance ไม่ปิด

### Style
- ไม่มี linter/formatter — ใช้ indent 4 spaces ตาม codebase เดิม
- Comments ในโค้ดบางส่วนเป็นภาษาไทย — เป็นเรื่องปกติ
- ไม่มี TypeScript — pure JavaScript (CommonJS `require/module.exports`)