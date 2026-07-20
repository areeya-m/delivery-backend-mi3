'use strict'

/**
 * สร้างไฟล์ Excel Test Case สำหรับ Delivery Return feature (F5–F12)
 * รันด้วย: node scratch/generate-testcase.js
 */

const XLSX = require('xlsx')
const path = require('path')

// ─── ข้อมูล Test Cases ───────────────────────────────────────────────────────
// DB storage สำหรับ vehicle_reject:
//   ส่งงาน: vehicle_reject = Reject qty (user input)
//   รับคืน: vehicle_reject = Remaining (system คำนวณ = DR Requested – Actual)
//
// Actual = vehicle_quantity – vehicle_reject (สูตรเดียวกันทั้ง 2 ประเภท)
// ตัวอย่างหลัก: รับคืน 500 ครบ → vehicle_quantity=500, vehicle_reject=0

const testCases = [
    // ── F5 ──────────────────────────────────────────────────────────────────
    {
        id: 'F5-01', feature: 'F5', feature_name: 'Auto-calc Actual (ส่งงาน)',
        scenario: 'ส่งงาน — Reject < Requested',
        precondition: 'DO ประเภทส่งงาน (delivery_type_id=1)',
        input: 'vehicle_quantity=100, vehicle_reject=10',
        expected: 'แสดง Actual = 90 (auto-calc, read-only)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-03',
    },
    {
        id: 'F5-02', feature: 'F5', feature_name: 'Auto-calc Actual (ส่งงาน)',
        scenario: 'ส่งงาน — Reject = 0 (ส่งครบ)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_quantity=50, vehicle_reject=0',
        expected: 'แสดง Actual = 50',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-03',
    },
    {
        id: 'F5-03', feature: 'F5', feature_name: 'Auto-calc Actual (ส่งงาน)',
        scenario: 'ส่งงาน — Reject = Requested (ปฏิเสธทั้งหมด)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_quantity=30, vehicle_reject=30',
        expected: 'แสดง Actual = 0',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-03',
    },
    {
        id: 'F5-04', feature: 'F5', feature_name: 'Auto-calc Actual (รับคืน)',
        scenario: 'รับคืนครบทั้งหมด → vehicle_reject=0',
        precondition: 'DO ประเภทรับคืน (delivery_type_id=2)\nDB: vehicle_quantity=500, vehicle_reject=0',
        input: 'vehicle_quantity=500, vehicle_reject=0 (Remaining=0)',
        expected: 'แสดง Actual returned = 500\n(500 – 0 = 500)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-01',
    },
    {
        id: 'F5-05', feature: 'F5', feature_name: 'Auto-calc Actual (รับคืน)',
        scenario: 'รับคืนบางส่วน → vehicle_reject = Remaining',
        precondition: 'DO ประเภทรับคืน\nDB: vehicle_quantity=100, vehicle_reject=30',
        input: 'vehicle_quantity=100, vehicle_reject=30 (Remaining=30)',
        expected: 'แสดง Actual returned = 70\n(100 – 30 = 70)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-02',
    },

    // ── F6 ──────────────────────────────────────────────────────────────────
    {
        id: 'F6-01', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=500 (รับคืนครบ)',
        precondition: 'DO ประเภทรับคืน, DR Requested=500',
        input: 'User กรอก Actual = 500',
        expected: 'Frontend คำนวณ Remaining = 0\nDB stores: vehicle_reject = 0',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-05',
    },
    {
        id: 'F6-02', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=70 (รับคืนบางส่วน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 70',
        expected: 'Frontend คำนวณ Remaining = 30\nDB stores: vehicle_reject = 30',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-06',
    },
    {
        id: 'F6-03', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=0 (ยังไม่รับคืน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 0',
        expected: 'Frontend คำนวณ Remaining = 100\nDB stores: vehicle_reject = 100',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-08',
    },

    // ── F7 ──────────────────────────────────────────────────────────────────
    {
        id: 'F7-01', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual ถูกต้อง (ในช่วง)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 70',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '', plan_ref: '',
    },
    {
        id: 'F7-02', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual = 0 (ยังไม่รับคืน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 0',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-08',
    },
    {
        id: 'F7-03', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual = Requested (รับคืนครบ)',
        precondition: 'DO ประเภทรับคืน, DR Requested=500',
        input: 'User กรอก Actual = 500',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-05',
    },
    {
        id: 'F7-04', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual > Requested — Error',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 101',
        expected: 'แสดง popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"\nไม่บันทึก',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-07',
    },
    {
        id: 'F7-05', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual ติดลบ — Error',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = -1',
        expected: 'แสดง popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"\nไม่บันทึก',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-07',
    },

    // ── F8 ──────────────────────────────────────────────────────────────────
    {
        id: 'F8-01', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'ส่งงาน — Reject > 0 บังคับ Remark',
        precondition: 'DO ประเภทส่งงาน, vehicle_reject=5',
        input: 'vehicle_reject = 5, Remark = ว่าง',
        expected: 'บล็อกไม่ให้บันทึก / แสดง error บังคับกรอก Remark',
        actual: '', result: '', tester: '', test_date: '', plan_ref: '',
    },
    {
        id: 'F8-02', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'ส่งงาน — Reject = 0 ไม่บังคับ Remark',
        precondition: 'DO ประเภทส่งงาน, vehicle_reject=0',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ',
        actual: '', result: '', tester: '', test_date: '', plan_ref: '',
    },
    {
        id: 'F8-03', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'รับคืน — Remaining > 0 (รับไม่ครบ) บังคับ Remark',
        precondition: 'DO ประเภทรับคืน, User กรอก Actual=70/100\n→ Remaining=30 → vehicle_reject=30',
        input: 'vehicle_reject = 30 (Remaining), Remark = ว่าง',
        expected: 'บล็อกไม่ให้บันทึก / แสดง error บังคับกรอก Remark',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-06',
    },
    {
        id: 'F8-04', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'รับคืน — Remaining = 0 (รับครบ) ไม่บังคับ Remark',
        precondition: 'DO ประเภทรับคืน, User กรอก Actual=500/500\n→ Remaining=0 → vehicle_reject=0',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-05',
    },

    // ── F9 ──────────────────────────────────────────────────────────────────
    {
        id: 'F9-01', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'รับคืนครบ → vehicle_reject=0 → Complete',
        precondition: 'DO ประเภทรับคืน, Confirm แล้ว',
        input: 'vehicle_quantity=500, vehicle_reject=0',
        expected: 'do_status = Complete',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-05, TC-P3-12',
    },
    {
        id: 'F9-02', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'รับคืนบางส่วน → vehicle_reject>0 → Partial',
        precondition: 'DO ประเภทรับคืน, Confirm แล้ว',
        input: 'vehicle_quantity=100, vehicle_reject=30 (Remaining=30)',
        expected: 'do_status = Partial',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-06, TC-P3-11',
    },
    {
        id: 'F9-03', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'ยังไม่รับคืนเลย → vehicle_reject=Requested → Partial',
        precondition: 'DO ประเภทรับคืน, Actual=0',
        input: 'vehicle_quantity=100, vehicle_reject=100',
        expected: 'do_status = Partial',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-08',
    },
    {
        id: 'F9-04', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'Actual > Requested → ถูกบล็อกโดย F7 ก่อน Confirm',
        precondition: 'DO ประเภทรับคืน',
        input: 'User กรอก Actual=101, Requested=100',
        expected: 'ไม่สามารถ Confirm ได้ — F7 แสดง popup ก่อน',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-07',
    },

    // ── F11 (Actual = vehicle_quantity – vehicle_reject ใช้ทั้ง 2 ประเภท) ────
    {
        id: 'F11-01', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'ส่งงานสินค้าเดียว ไม่มีรับคืน',
        precondition: 'DR มี DO ส่งงาน ct=1, 1 ใบ Confirm แล้ว',
        input: 'DO#1 ส่งงาน: vehicle_quantity=100, vehicle_reject=10',
        expected: 'ยอดจัดส่งสำเร็จ = 90\n(Actual = 100–10 = 90)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-03',
    },
    {
        id: 'F11-02', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'ส่งงานสินค้า 2 ใบ',
        precondition: 'DR มี DO ส่งงาน ct=1, 2 ใบ Confirm แล้ว',
        input: 'DO#1: vehicle_quantity=100, reject=10\nDO#2: vehicle_quantity=50, reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 140\n(100–10)+(50–0) = 90+50 = 140',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-03',
    },
    {
        id: 'F11-03', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'รับคืนสินค้าครบ — หักด้วย Actual ของ DO รับคืน',
        precondition: 'DR มี DO ส่งงาน + DO รับคืนสินค้า ct=1 Confirm แล้ว',
        input: 'ส่งงาน: vehicle_quantity=200, reject=0\nรับคืนสินค้า: vehicle_quantity=50, vehicle_reject=0, commercial_type=1',
        expected: 'ยอดจัดส่งสำเร็จ = 150\nActual_send=200, Actual_return=50 → 200–50 = 150',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-04',
    },
    {
        id: 'F11-04', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'รับคืนสินค้าบางส่วน (vehicle_reject > 0) — หักด้วย Actual ของ DO รับคืน',
        precondition: 'DR มี DO ส่งงาน + DO รับคืนสินค้า Partial Confirm แล้ว',
        input: 'ส่งงาน: vehicle_quantity=100, reject=0\nรับคืนสินค้า: vehicle_quantity=50, vehicle_reject=20 (Remaining=20), commercial_type=1',
        expected: 'ยอดจัดส่งสำเร็จ = 70\nActual_send=100, Actual_return=50–20=30 → 100–30 = 70',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-04',
    },
    {
        id: 'F11-05', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'DO รับคืนสินค้าหลายใบ',
        precondition: 'DR มี DO ส่งงาน 2 ใบ + DO รับคืนสินค้า 2 ใบ Confirm แล้ว',
        input: 'ส่งงาน: (qty=100,rej=5) + (qty=80,rej=0)\nรับคืนสินค้า: (qty=50,rej=20) + (qty=30,rej=10)',
        expected: 'ยอดจัดส่งสำเร็จ = 125\n(95+80) – (30+20) = 175–50 = 125',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-04',
    },
    {
        id: 'F11-06', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'DO รับคืน do_status ≤ 3 ไม่นับในยอด',
        precondition: 'DR มี DO ส่งงาน Confirm + DO รับคืนยังไม่ Confirm',
        input: 'ส่งงาน do_status=4: vehicle_qty=100\nรับคืน do_status=2: vehicle_qty=50',
        expected: 'ยอดจัดส่งสำเร็จ = 100\n(ไม่หักรับคืนที่ยังไม่ Confirm)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-06',
    },
    {
        id: 'F11-07', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'รับคืน commercial_type=2 (ไม่ใช่สินค้า) — ไม่หักออกจากยอด',
        precondition: 'DR มี DO ส่งงานสินค้า + DO รับคืน commercial_type=2 Confirm แล้ว',
        input: 'ส่งงาน ct=1: vehicle_qty=200\nรับคืนไม่ใช่สินค้า ct=2: vehicle_qty=50',
        expected: 'ยอดจัดส่งสำเร็จ = 200\n(ไม่หักรับคืนไม่ใช่สินค้า)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-05',
    },
    {
        id: 'F11-08', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'ส่งงาน commercial_type=2 (ไม่ใช่สินค้า) — ไม่นับในยอด',
        precondition: 'DR มี DO ส่งงานสินค้า + DO ส่งงานไม่ใช่สินค้า Confirm แล้ว',
        input: 'ส่งงาน ct=1: vehicle_qty=200\nส่งงาน ct=2: vehicle_qty=100',
        expected: 'ยอดจัดส่งสำเร็จ = 200\n(ไม่นับส่งงานไม่ใช่สินค้า)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-05',
    },

    // ── F12 ─────────────────────────────────────────────────────────────────
    {
        id: 'F12-01', feature: 'F12', feature_name: 'DO Reject column',
        scenario: 'ส่งงาน — แสดง vehicle_reject (Reject qty)',
        precondition: 'รายการ DO ประเภทส่งงานในหน้า do_order',
        input: 'vehicle_quantity=100, vehicle_reject=10, delivery_type_id=1',
        expected: 'DO Reject column แสดง: 10',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F12-02', feature: 'F12', feature_name: 'DO Reject column',
        scenario: 'ส่งงาน — Reject = 0',
        precondition: 'รายการ DO ประเภทส่งงาน',
        input: 'vehicle_quantity=100, vehicle_reject=0, delivery_type_id=1',
        expected: 'DO Reject column แสดง: 0',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F12-03', feature: 'F12', feature_name: 'DO Reject column',
        scenario: 'รับคืน — แสดง vehicle_reject (= Remaining)',
        precondition: 'รายการ DO ประเภทรับคืน\nDB: vehicle_reject=20 (Remaining=ยังไม่รับคืน 20 ชิ้น)',
        input: 'vehicle_quantity=50, vehicle_reject=20, delivery_type_id=2',
        expected: 'DO Reject column แสดง: 20 (Remaining)',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F12-04', feature: 'F12', feature_name: 'DO Reject column',
        scenario: 'รับคืนครบ → vehicle_reject=0 → แสดง 0',
        precondition: 'รายการ DO ประเภทรับคืน, รับคืนครบ\nDB: vehicle_quantity=500, vehicle_reject=0',
        input: 'vehicle_quantity=500, vehicle_reject=0, delivery_type_id=2',
        expected: 'DO Reject column แสดง: 0',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── Regression ───────────────────────────────────────────────────────────
    {
        id: 'REG-01', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'Confirm DO ส่งงาน — flow เดิมทำงานปกติ',
        precondition: 'DO ประเภทส่งงาน ก่อนและหลัง deploy',
        input: 'กรอก Reject (Qty) ปกติ, ไม่กรอก Actual',
        expected: 'Actual คำนวณ = Requested – Reject\nบันทึกได้ปกติ ไม่มี error ใหม่',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-13',
    },
    {
        id: 'REG-02', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'Reject = 0 ไม่บังคับ Remark (พฤติกรรมเดิม)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P3-13',
    },
    {
        id: 'REG-03', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DO Reject column ส่งงาน ยังแสดงค่าเดิม',
        precondition: 'รายการ DO ส่งงานในหน้า do_order',
        input: 'vehicle_reject = 15, delivery_type_id = 1',
        expected: 'DO Reject column แสดง: 15 (ไม่เปลี่ยน)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P5-05',
    },
    {
        id: 'REG-04', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DO รับคืน do_status ≤ 3 ไม่กระทบยอดส่งงาน',
        precondition: 'DR มี DO ส่งงาน Confirm + DO รับคืนยังไม่ Confirm',
        input: 'ส่งงาน Confirm qty=100\nรับคืน do_status=2 qty=50, vehicle_reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 100\n(ไม่หักรับคืนที่ยังไม่ Confirm)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-06',
    },
    {
        id: 'REG-05', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DR ที่มีแต่ ส่งงาน — ยอดจัดส่งสำเร็จไม่เปลี่ยน',
        precondition: 'DR ที่ไม่มี DO รับคืนเลย',
        input: 'DO ส่งงาน Confirm: qty=200, reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 200 (เหมือนเดิม)',
        actual: '', result: '', tester: '', test_date: '', plan_ref: 'TC-P4-03',
    },
]

// ─── สร้าง Workbook ──────────────────────────────────────────────────────────

const wb = XLSX.utils.book_new()

// ── Sheet 1: Test Cases ──────────────────────────────────────────────────────

const headers = [
    'Test Case ID', 'Feature', 'Feature Name',
    'Test Scenario', 'Precondition', 'Input / ข้อมูลทดสอบ',
    'Expected Result', 'Actual Result', 'Pass / Fail',
    'Tester', 'Test Date', 'Plan TC Ref', 'Remark',
]

const rows = testCases.map(tc => [
    tc.id, tc.feature, tc.feature_name,
    tc.scenario, tc.precondition, tc.input,
    tc.expected, tc.actual, tc.result,
    tc.tester, tc.test_date, tc.plan_ref || '', '',
])

const ws = XLSX.utils.aoa_to_sheet([headers, ...rows])

ws['!cols'] = [
    { wch: 10 },  // Test Case ID
    { wch: 12 },  // Feature
    { wch: 30 },  // Feature Name
    { wch: 42 },  // Test Scenario
    { wch: 46 },  // Precondition
    { wch: 52 },  // Input
    { wch: 52 },  // Expected Result
    { wch: 36 },  // Actual Result
    { wch: 12 },  // Pass / Fail
    { wch: 14 },  // Tester
    { wch: 12 },  // Test Date
    { wch: 20 },  // Plan TC Ref
    { wch: 24 },  // Remark
]

ws['!freeze'] = { xSplit: 0, ySplit: 1 }

XLSX.utils.book_append_sheet(wb, ws, 'Test Cases (Unit)')

// ── Sheet 2: Manual UI Tests ─────────────────────────────────────────────────

const manualTests = [
    // ── P2: do_manage.ejs column headers (label เป็น Thai, dynamic per type) ─
    { id: 'TC-P2-01', phase: 'P2', feature: 'F1', scenario: 'เปิดหน้า do_manage (ส่งงาน)', input: '-', expected: 'th_assigned_col แสดง "จำนวนส่ง (Qty)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-02', phase: 'P2', feature: 'F1', scenario: 'เปิดหน้า do_manage (รับคืนสินค้า)', input: '-', expected: 'th_assigned_col แสดง "จำนวนรับคืน (Qty)" (JS เปลี่ยนให้)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-03', phase: 'P2', feature: 'F13', scenario: 'Hover เมาส์ที่ column headers', input: '-', expected: 'Tooltip ตาม type แสดงถูกต้อง', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-04', phase: 'P2', feature: 'F2,F3', scenario: 'เปิดหน้า do_manage (Planned mode)', input: '-', expected: 'column Actual / Reject / Remark ซ่อนอยู่ (class hidden-planned)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-05', phase: 'P2', feature: 'F2', scenario: 'เปิดหน้า do_manage (ส่งงาน, Confirmed mode)', input: '-', expected: 'th_actual_col แสดง "จำนวนส่งจริง (Qty)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-06', phase: 'P2', feature: 'F2,F3', scenario: 'เปิดหน้า do_manage (รับคืนสินค้า, Confirmed)', input: '-', expected: 'th_actual_col แสดง "จำนวนรับคืนจริง (Qty)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-07', phase: 'P2', feature: 'F3', scenario: 'เปิดหน้า do_manage (ส่งงาน, Confirmed)', input: '-', expected: 'th_reject_col แสดง "Reject (Qty)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-08', phase: 'P2', feature: 'F3', scenario: 'เปิดหน้า do_manage (รับคืนสินค้า, Confirmed)', input: '-', expected: 'th_reject_col แสดง "จำนวนคงเหลือ (Qty)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P2-09', phase: 'P2', feature: 'F3', scenario: 'เปิดหน้า do_manage (รับคืนไม่ใช่สินค้า, Confirmed)', input: '-', expected: 'th_reject_col แสดง "Reject (Qty)" (เหมือนส่งงาน)', actual: '', result: '', tester: '', test_date: '' },

    // ── P3: do_manage.js behavior ────────────────────────────────────────────
    { id: 'TC-P3-01', phase: 'P3', feature: 'F5', scenario: 'เปิด DO รับคืนสินค้า (Confirmed) — vehicle_reject=0', input: 'vehicle_quantity=500, vehicle_reject=0', expected: 'จำนวนรับคืนจริง = 500 (500–0)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-02', phase: 'P3', feature: 'F5', scenario: 'เปิด DO ส่งงาน (Confirmed) — มี vehicle_reject', input: 'vehicle_quantity=100, vehicle_reject=10', expected: 'จำนวนส่งจริง = 90 (100–10)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-03', phase: 'P3', feature: 'F5', scenario: 'DO ส่งงาน: แก้ไข Reject → ระบุตัวเลข', input: 'กรอก Reject = 20, Requested = 100', expected: 'จำนวนส่งจริง อัพเดทอัตโนมัติ = 80', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-04', phase: 'P3', feature: 'F9', scenario: 'DO รับคืนสินค้า: กด Confirm', input: '-', expected: 'จำนวนรับคืนจริง ว่าง, จำนวนคงเหลือ = vehicle_quantity, remark unlock, do_status → 6', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-05', phase: 'P3', feature: 'F6,F9', scenario: 'DO รับคืนสินค้า: กรอก Actual = DR Requested', input: 'Actual = 500, Requested = 500', expected: 'จำนวนคงเหลือ = 0, remark ล็อก, do_status → 4 (Complete)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-06', phase: 'P3', feature: 'F6,F8,F9', scenario: 'DO รับคืนสินค้า: กรอก Actual < DR Requested', input: 'Actual = 300, Requested = 500', expected: 'จำนวนคงเหลือ = 200, remark unlock, do_status → 6 (Partial), บังคับกรอก "กรอกสาเหตุที่รับคืนไม่ครบ"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-07', phase: 'P3', feature: 'F7', scenario: 'DO รับคืนสินค้า: กรอก Actual > DR Requested', input: 'Actual = 501, Requested = 500', expected: 'Popup "จำนวนที่กรอกต้องไม่เกินจำนวน DR Requested", reset Actual', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-08', phase: 'P3', feature: 'F6,F9', scenario: 'DO รับคืนสินค้า: กรอก Actual = 0', input: 'Actual = 0, Requested = 100', expected: 'จำนวนคงเหลือ = 100, remark unlock, do_status → 6 (Partial)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-09', phase: 'P3', feature: 'F9', scenario: 'DO รับคืนไม่ใช่สินค้า: กด Confirm', input: '-', expected: 'พฤติกรรมเหมือนส่งงาน — vehicle-reject editable, Actual = qty – reject', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-10', phase: 'P3', feature: 'F9', scenario: 'DO ส่งงาน Laos: กด Confirm', input: '-', expected: 'vehicle-reject ล็อก readonly (logic เดิม)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-11', phase: 'P3', feature: 'F9', scenario: 'DO รับคืนสินค้า: หลาย truck บาง truck Remaining > 0', input: 'truck#1 Remaining=0, truck#2 Remaining=50', expected: 'do_status → 6 (Partial)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-12', phase: 'P3', feature: 'F9', scenario: 'DO รับคืนสินค้า: ทุก truck Remaining = 0', input: 'truck#1 Remaining=0, truck#2 Remaining=0', expected: 'do_status → 4 (Complete)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-13', phase: 'P3', feature: '-', scenario: 'DO ส่งงาน: ตรวจ backward compatibility', input: 'Reject/Actual/Remark ทำงานปกติ', expected: 'ไม่มีการเปลี่ยนแปลง, Partial → do_status 5 (ต่างจากรับคืน)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-14', phase: 'P3', feature: 'F7+', scenario: 'DO รับคืนสินค้า: กดบันทึกโดยไม่กรอก Actual (ปล่อยว่าง)', input: 'vehicle-actual = "" (ว่าง)', expected: 'Popup "กรอกจำนวนรับคืนจริง (Actual)"\nไม่บันทึก', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-15', phase: 'P3', feature: 'F7+', scenario: 'DO รับคืนสินค้า: กรอก Actual = 0 แล้วกดบันทึก', input: 'vehicle-actual = "0"', expected: 'บันทึกได้ปกติ (0 = ยืนยันว่ารับคืนไม่สำเร็จ)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P3-16', phase: 'P3', feature: '-', scenario: 'DO ส่งงาน: กดบันทึกโดยไม่กรอก Actual', input: 'vehicle-actual ว่าง (readonly)', expected: 'ไม่มี popup (validate_vehicle_actual ไม่ทำงานกับส่งงาน)', actual: '', result: '', tester: '', test_date: '' },

    // ── P4: dr_main.ejs + js ─────────────────────────────────────────────────
    { id: 'TC-P4-01', phase: 'P4', feature: 'F10', scenario: 'เปิดหน้า dr_main ของ Job ใดก็ได้', input: '-', expected: 'Label "Balance" หายไป → ขึ้น "ยอดรอเปิด DR" แทน', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-02', phase: 'P4', feature: 'F11', scenario: 'เปิดหน้า dr_main ของ Job ใดก็ได้', input: '-', expected: 'แสดง row "ยอดจัดส่งสำเร็จ" ใหม่ในส่วน header', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-03', phase: 'P4', feature: 'F11', scenario: 'Job ที่มีแค่ DR ส่งงานสินค้า (ct=1), DO Confirm แล้ว', input: '-', expected: 'ยอดจัดส่งสำเร็จ = SUM(total_delivery – total_reject) ของทุก DR ส่งงาน ct=1', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-04', phase: 'P4', feature: 'F11', scenario: 'DR รับคืนสินค้า (ct=1) ยังไม่มี DO (count_do=0)', input: '-', expected: 'ยอดจัดส่งสำเร็จ -= dr_quantity ทันที (ไม่รอ Confirm)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-04b', phase: 'P4', feature: 'F11', scenario: 'DR รับคืนสินค้า (ct=1) มี DO Confirm แล้ว (count_do>0)', input: '-', expected: 'ยอดจัดส่งสำเร็จ -= actual returned (total_delivery – total_reject)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-05', phase: 'P4', feature: 'F11', scenario: 'Job ที่มี DR รับคืนไม่ใช่สินค้า (ct=2)', input: '-', expected: 'ยอดจัดส่งสำเร็จ ไม่หัก DR รับคืนไม่ใช่สินค้า (= ยอดส่งงาน เท่านั้น)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-06', phase: 'P4', feature: 'F11', scenario: 'Job ที่มี DO ยัง do_status ≤ 3', input: '-', expected: 'DO เหล่านั้นไม่ถูกนับ (total_delivery/reject = 0)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-07', phase: 'P4', feature: 'F11', scenario: 'Job ที่ยังไม่มี DO Confirm เลย', input: '-', expected: 'ยอดจัดส่งสำเร็จ = 0', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P4-08', phase: 'P4', feature: 'F10', scenario: 'ตรวจ ยอดรอเปิด DR', input: '-', expected: 'ค่าเท่าเดิมกับ Balance เดิม — logic ไม่เปลี่ยน', actual: '', result: '', tester: '', test_date: '' },

    // ── P5: do_order.ejs ─────────────────────────────────────────────────────
    { id: 'TC-P5-01', phase: 'P5', feature: 'F12', scenario: 'เปิดหน้า do_order (DO ส่งงาน)', input: '-', expected: 'Hover "DO Reject" → tooltip "Reject Qty / Remaining (รับคืนสินค้า)"', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P5-02', phase: 'P5', feature: 'F12', scenario: 'เปิดหน้า do_order (DO รับคืนสินค้า, Confirmed)', input: 'Actual=300, Requested=500', expected: 'คอลัมน์ DO Reject แสดงค่า 200 (Remaining)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P5-03', phase: 'P5', feature: 'F12', scenario: 'DO รับคืนสินค้า รับคืนครบ', input: 'Actual=500, Requested=500', expected: 'DO Reject = 0', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P5-04', phase: 'P5', feature: 'F12', scenario: 'DO รับคืนสินค้า รับคืนบางส่วน', input: 'Actual=300, Requested=500', expected: 'DO Reject = 200 (= Remaining)', actual: '', result: '', tester: '', test_date: '' },
    { id: 'TC-P5-05', phase: 'P5', feature: 'F12', scenario: 'DO ส่งงาน มี Reject', input: 'vehicle_reject=15', expected: 'DO Reject = 15 (ค่าที่ user กรอก — ไม่เปลี่ยน)', actual: '', result: '', tester: '', test_date: '' },
]

const manualHeaders = [
    'Plan TC ID', 'Phase', 'Feature', 'Test Scenario', 'Input / ข้อมูลทดสอบ',
    'Expected Result', 'Actual Result', 'Pass / Fail', 'Tester', 'Test Date',
]
const manualRows = manualTests.map(t => [
    t.id, t.phase, t.feature, t.scenario, t.input,
    t.expected, t.actual, t.result, t.tester, t.test_date,
])

const ws3 = XLSX.utils.aoa_to_sheet([manualHeaders, ...manualRows])
ws3['!cols'] = [
    { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 52 }, { wch: 34 },
    { wch: 52 }, { wch: 36 }, { wch: 12 }, { wch: 14 }, { wch: 12 },
]
ws3['!freeze'] = { xSplit: 0, ySplit: 1 }
XLSX.utils.book_append_sheet(wb, ws3, 'Manual UI Tests')

// ── Sheet 3: Summary ─────────────────────────────────────────────────────────

const features = [
    { id: 'F5',         name: 'Auto-calc Actual (สูตรเดียวกันทั้ง 2 ประเภท)',     count: testCases.filter(t => t.feature === 'F5').length },
    { id: 'F6',         name: 'Remaining → store เป็น vehicle_reject (รับคืน)',   count: testCases.filter(t => t.feature === 'F6').length },
    { id: 'F7',         name: 'Validation Actual รับคืน',                         count: testCases.filter(t => t.feature === 'F7').length },
    { id: 'F8',         name: 'Remark required (vehicle_reject > 0)',              count: testCases.filter(t => t.feature === 'F8').length },
    { id: 'F9',         name: 'Delivery Status รับคืน (vehicle_reject=0 → Complete)', count: testCases.filter(t => t.feature === 'F9').length },
    { id: 'F11',        name: 'ยอดจัดส่งสำเร็จ (DR level — หักเฉพาะ ct=1)',      count: testCases.filter(t => t.feature === 'F11').length },
    { id: 'F12',        name: 'DO Reject column (vehicle_reject)',                 count: testCases.filter(t => t.feature === 'F12').length },
    { id: 'Regression', name: 'Regression — ส่งงาน flow ไม่เปลี่ยน',             count: testCases.filter(t => t.feature === 'Regression').length },
]

const manualByPhase = [
    { phase: 'P2 (do_manage.ejs UI)', count: manualTests.filter(t => t.phase === 'P2').length },
    { phase: 'P3 (do_manage.js behavior)', count: manualTests.filter(t => t.phase === 'P3').length },
    { phase: 'P4 (dr_main.ejs + js)', count: manualTests.filter(t => t.phase === 'P4').length },
    { phase: 'P5 (do_order.ejs)', count: manualTests.filter(t => t.phase === 'P5').length },
]

const summaryData = [
    ['Delivery Return — Test Case Summary (rev.04 — sync กับ code 20 Jul 2026)'],
    [''],
    ['หมายเหตุ DB Storage:'],
    ['  ส่งงาน : vehicle_reject = Reject qty (user input)'],
    ['  รับคืนสินค้า (ct=1) : vehicle_reject = Remaining (= DR Requested – Actual ที่ user กรอก)'],
    ['  รับคืนไม่ใช่สินค้า (ct=2) : vehicle_reject = Reject (เหมือนส่งงาน)'],
    ['  สูตร Actual = vehicle_quantity – vehicle_reject ใช้ได้ทั้ง 2 ประเภท'],
    ['  ตัวอย่าง: รับคืนสินค้า 500 ครบ → vehicle_quantity=500, vehicle_reject=0'],
    [''],
    ['── Unit Tests (Jest, sheet: Test Cases (Unit)) ──────────────────────'],
    ['Feature', 'Feature Name', 'จำนวน Test Cases', 'ผ่าน', 'ไม่ผ่าน', 'ยังไม่ทดสอบ'],
    ...features.map(f => [f.id, f.name, f.count, '', '', '']),
    ['', 'รวม Unit Tests', testCases.length, '', '', ''],
    [''],
    ['── Manual UI Tests (sheet: Manual UI Tests) ────────────────────────'],
    ['Phase', 'คำอธิบาย', 'จำนวน Test Cases', 'ผ่าน', 'ไม่ผ่าน', 'ยังไม่ทดสอบ'],
    ...manualByPhase.map(p => [p.phase, '', p.count, '', '', '']),
    ['', 'รวม Manual Tests', manualTests.length, '', '', ''],
    [''],
    ['', 'รวมทั้งหมด', testCases.length + manualTests.length, '', '', ''],
]

const ws2 = XLSX.utils.aoa_to_sheet(summaryData)
ws2['!cols'] = [
    { wch: 12 }, { wch: 52 }, { wch: 18 }, { wch: 8 }, { wch: 8 }, { wch: 14 },
]
ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }]

XLSX.utils.book_append_sheet(wb, ws2, 'Summary')

// ─── บันทึกไฟล์ ──────────────────────────────────────────────────────────────

const outPath = path.join(__dirname, '..', 'testcase-delivery-return.xlsx')
XLSX.writeFile(wb, outPath)
console.log(`✓ สร้างไฟล์เรียบร้อย: ${outPath}`)
console.log(`  จำนวน Test Cases: ${testCases.length} cases`)
