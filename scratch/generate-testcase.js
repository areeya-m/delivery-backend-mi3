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
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F5-02', feature: 'F5', feature_name: 'Auto-calc Actual (ส่งงาน)',
        scenario: 'ส่งงาน — Reject = 0 (ส่งครบ)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_quantity=50, vehicle_reject=0',
        expected: 'แสดง Actual = 50',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F5-03', feature: 'F5', feature_name: 'Auto-calc Actual (ส่งงาน)',
        scenario: 'ส่งงาน — Reject = Requested (ปฏิเสธทั้งหมด)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_quantity=30, vehicle_reject=30',
        expected: 'แสดง Actual = 0',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F5-04', feature: 'F5', feature_name: 'Auto-calc Actual (รับคืน)',
        scenario: 'รับคืนครบทั้งหมด → vehicle_reject=0',
        precondition: 'DO ประเภทรับคืน (delivery_type_id=2)\nDB: vehicle_quantity=500, vehicle_reject=0',
        input: 'vehicle_quantity=500, vehicle_reject=0 (Remaining=0)',
        expected: 'แสดง Actual returned = 500\n(500 – 0 = 500)',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F5-05', feature: 'F5', feature_name: 'Auto-calc Actual (รับคืน)',
        scenario: 'รับคืนบางส่วน → vehicle_reject = Remaining',
        precondition: 'DO ประเภทรับคืน\nDB: vehicle_quantity=100, vehicle_reject=30',
        input: 'vehicle_quantity=100, vehicle_reject=30 (Remaining=30)',
        expected: 'แสดง Actual returned = 70\n(100 – 30 = 70)',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── F6 ──────────────────────────────────────────────────────────────────
    {
        id: 'F6-01', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=500 (รับคืนครบ)',
        precondition: 'DO ประเภทรับคืน, DR Requested=500',
        input: 'User กรอก Actual = 500',
        expected: 'Frontend คำนวณ Remaining = 0\nDB stores: vehicle_reject = 0',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F6-02', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=70 (รับคืนบางส่วน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 70',
        expected: 'Frontend คำนวณ Remaining = 30\nDB stores: vehicle_reject = 30',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F6-03', feature: 'F6', feature_name: 'Auto-calc Remaining → store vehicle_reject (รับคืน)',
        scenario: 'User กรอก Actual=0 (ยังไม่รับคืน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 0',
        expected: 'Frontend คำนวณ Remaining = 100\nDB stores: vehicle_reject = 100',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── F7 ──────────────────────────────────────────────────────────────────
    {
        id: 'F7-01', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual ถูกต้อง (ในช่วง)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 70',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F7-02', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual = 0 (ยังไม่รับคืน)',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 0',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F7-03', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual = Requested (รับคืนครบ)',
        precondition: 'DO ประเภทรับคืน, DR Requested=500',
        input: 'User กรอก Actual = 500',
        expected: 'บันทึกได้ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F7-04', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual > Requested — Error',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = 101',
        expected: 'แสดง popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"\nไม่บันทึก',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F7-05', feature: 'F7', feature_name: 'Validation รับคืน Actual',
        scenario: 'Actual ติดลบ — Error',
        precondition: 'DO ประเภทรับคืน, DR Requested=100',
        input: 'User กรอก Actual = -1',
        expected: 'แสดง popup: "จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR"\nไม่บันทึก',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── F8 ──────────────────────────────────────────────────────────────────
    {
        id: 'F8-01', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'ส่งงาน — Reject > 0 บังคับ Remark',
        precondition: 'DO ประเภทส่งงาน, vehicle_reject=5',
        input: 'vehicle_reject = 5, Remark = ว่าง',
        expected: 'บล็อกไม่ให้บันทึก / แสดง error บังคับกรอก Remark',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F8-02', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'ส่งงาน — Reject = 0 ไม่บังคับ Remark',
        precondition: 'DO ประเภทส่งงาน, vehicle_reject=0',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F8-03', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'รับคืน — Remaining > 0 (รับไม่ครบ) บังคับ Remark',
        precondition: 'DO ประเภทรับคืน, User กรอก Actual=70/100\n→ Remaining=30 → vehicle_reject=30',
        input: 'vehicle_reject = 30 (Remaining), Remark = ว่าง',
        expected: 'บล็อกไม่ให้บันทึก / แสดง error บังคับกรอก Remark',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F8-04', feature: 'F8', feature_name: 'Remark บังคับกรอก (vehicle_reject > 0)',
        scenario: 'รับคืน — Remaining = 0 (รับครบ) ไม่บังคับ Remark',
        precondition: 'DO ประเภทรับคืน, User กรอก Actual=500/500\n→ Remaining=0 → vehicle_reject=0',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── F9 ──────────────────────────────────────────────────────────────────
    {
        id: 'F9-01', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'รับคืนครบ → vehicle_reject=0 → Complete',
        precondition: 'DO ประเภทรับคืน, Confirm แล้ว',
        input: 'vehicle_quantity=500, vehicle_reject=0',
        expected: 'do_status = Complete',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F9-02', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'รับคืนบางส่วน → vehicle_reject>0 → Partial',
        precondition: 'DO ประเภทรับคืน, Confirm แล้ว',
        input: 'vehicle_quantity=100, vehicle_reject=30 (Remaining=30)',
        expected: 'do_status = Partial',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F9-03', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'ยังไม่รับคืนเลย → vehicle_reject=Requested → Partial',
        precondition: 'DO ประเภทรับคืน, Actual=0',
        input: 'vehicle_quantity=100, vehicle_reject=100',
        expected: 'do_status = Partial',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F9-04', feature: 'F9', feature_name: 'Delivery Status รับคืน',
        scenario: 'Actual > Requested → ถูกบล็อกโดย F7 ก่อน Confirm',
        precondition: 'DO ประเภทรับคืน',
        input: 'User กรอก Actual=101, Requested=100',
        expected: 'ไม่สามารถ Confirm ได้ — F7 แสดง popup ก่อน',
        actual: '', result: '', tester: '', test_date: '',
    },

    // ── F11 ─────────────────────────────────────────────────────────────────
    {
        id: 'F11-01', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'ส่งงานเดียว ไม่มีรับคืน',
        precondition: 'DR มี DO ส่งงาน 1 ใบ Confirm แล้ว',
        input: 'DO#1 ส่งงาน: vehicle_quantity=100, vehicle_reject=10',
        expected: 'ยอดจัดส่งสำเร็จ = 90\n(100–10=90)',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F11-02', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'ส่งงาน 2 ใบ',
        precondition: 'DR มี DO ส่งงาน 2 ใบ Confirm แล้ว',
        input: 'DO#1: qty=100 reject=10\nDO#2: qty=50 reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 140\n((100–10)+(50–0))',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F11-03', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'รับคืนครบ → หักเต็มจำนวน',
        precondition: 'DR มี DO ส่งงาน 1 ใบ + DO รับคืน 1 ใบ (รับคืนครบ) Confirm แล้ว',
        input: 'ส่งงาน: qty=200, reject=0\nรับคืน: qty=50, vehicle_reject=0 (Remaining=0)',
        expected: 'ยอดจัดส่งสำเร็จ = 150\n(200–0)–(50–0) = 200–50',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F11-04', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'รับคืนบางส่วน → หักเฉพาะที่รับคืนแล้ว',
        precondition: 'DR มี DO ส่งงาน + DO รับคืนบางส่วน Confirm แล้ว',
        input: 'ส่งงาน: qty=100, reject=0\nรับคืน: qty=50, vehicle_reject=20 (Remaining=20, Actual=30)',
        expected: 'ยอดจัดส่งสำเร็จ = 70\n100 – (50–20) = 100–30',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F11-05', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'DO รับคืนหลายใบ',
        precondition: 'DR มี DO ส่งงาน 2 ใบ + DO รับคืน 2 ใบ Confirm แล้ว',
        input: 'ส่งงาน: (100-5)+(80-0)=175\nรับคืน: (50-20)+(30-10) = 30+20=50',
        expected: 'ยอดจัดส่งสำเร็จ = 125\n175 – 50',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'F11-06', feature: 'F11', feature_name: 'ยอดจัดส่งสำเร็จ (DR level)',
        scenario: 'DO รับคืน do_status ≤ 3 ไม่นับในยอด',
        precondition: 'DR มี DO ส่งงาน Confirm + DO รับคืนยังไม่ Confirm',
        input: 'ส่งงาน do_status=4: qty=100, reject=0\nรับคืน do_status=2: qty=50, reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 100\n(ไม่หักรับคืนที่ยังไม่ Confirm)',
        actual: '', result: '', tester: '', test_date: '',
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
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'REG-02', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'Reject = 0 ไม่บังคับ Remark (พฤติกรรมเดิม)',
        precondition: 'DO ประเภทส่งงาน',
        input: 'vehicle_reject = 0, Remark = ว่าง',
        expected: 'บันทึกได้ปกติ ไม่มี popup',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'REG-03', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DO Reject column ส่งงาน ยังแสดงค่าเดิม',
        precondition: 'รายการ DO ส่งงานในหน้า do_order',
        input: 'vehicle_reject = 15, delivery_type_id = 1',
        expected: 'DO Reject column แสดง: 15 (ไม่เปลี่ยน)',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'REG-04', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DO รับคืน do_status ≤ 3 ไม่กระทบยอดส่งงาน',
        precondition: 'DR มี DO ส่งงาน Confirm + DO รับคืนยังไม่ Confirm',
        input: 'ส่งงาน Confirm qty=100\nรับคืน do_status=2 qty=50, vehicle_reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 100\n(ไม่หักรับคืนที่ยังไม่ Confirm)',
        actual: '', result: '', tester: '', test_date: '',
    },
    {
        id: 'REG-05', feature: 'Regression', feature_name: 'ส่งงาน flow ไม่เปลี่ยน',
        scenario: 'DR ที่มีแต่ ส่งงาน — ยอดจัดส่งสำเร็จไม่เปลี่ยน',
        precondition: 'DR ที่ไม่มี DO รับคืนเลย',
        input: 'DO ส่งงาน Confirm: qty=200, reject=0',
        expected: 'ยอดจัดส่งสำเร็จ = 200 (เหมือนเดิม)',
        actual: '', result: '', tester: '', test_date: '',
    },
]

// ─── สร้าง Workbook ──────────────────────────────────────────────────────────

const wb = XLSX.utils.book_new()

// ── Sheet 1: Test Cases ──────────────────────────────────────────────────────

const headers = [
    'Test Case ID', 'Feature', 'Feature Name',
    'Test Scenario', 'Precondition', 'Input / ข้อมูลทดสอบ',
    'Expected Result', 'Actual Result', 'Pass / Fail',
    'Tester', 'Test Date', 'Remark',
]

const rows = testCases.map(tc => [
    tc.id, tc.feature, tc.feature_name,
    tc.scenario, tc.precondition, tc.input,
    tc.expected, tc.actual, tc.result,
    tc.tester, tc.test_date, '',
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
    { wch: 24 },  // Remark
]

ws['!freeze'] = { xSplit: 0, ySplit: 1 }

XLSX.utils.book_append_sheet(wb, ws, 'Test Cases')

// ── Sheet 2: Summary ─────────────────────────────────────────────────────────

const features = [
    { id: 'F5',         name: 'Auto-calc Actual (สูตรเดียวกันทั้ง 2 ประเภท)',     count: testCases.filter(t => t.feature === 'F5').length },
    { id: 'F6',         name: 'Remaining → store เป็น vehicle_reject (รับคืน)',   count: testCases.filter(t => t.feature === 'F6').length },
    { id: 'F7',         name: 'Validation Actual รับคืน',                         count: testCases.filter(t => t.feature === 'F7').length },
    { id: 'F8',         name: 'Remark required (vehicle_reject > 0)',              count: testCases.filter(t => t.feature === 'F8').length },
    { id: 'F9',         name: 'Delivery Status รับคืน (vehicle_reject=0 → Complete)', count: testCases.filter(t => t.feature === 'F9').length },
    { id: 'F11',        name: 'ยอดจัดส่งสำเร็จ (DR level)',                       count: testCases.filter(t => t.feature === 'F11').length },
    { id: 'F12',        name: 'DO Reject column (vehicle_reject)',                 count: testCases.filter(t => t.feature === 'F12').length },
    { id: 'Regression', name: 'Regression — ส่งงาน flow ไม่เปลี่ยน',             count: testCases.filter(t => t.feature === 'Regression').length },
]

const summaryData = [
    ['Delivery Return — Test Case Summary (rev.02)'],
    [''],
    ['หมายเหตุ DB Storage:'],
    ['  ส่งงาน : vehicle_reject = Reject qty (user input)'],
    ['  รับคืน : vehicle_reject = Remaining (= DR Requested – Actual ที่ user กรอก)'],
    ['  สูตร Actual = vehicle_quantity – vehicle_reject ใช้ได้ทั้ง 2 ประเภท'],
    ['  ตัวอย่าง: รับคืน 500 ครบ → vehicle_quantity=500, vehicle_reject=0'],
    [''],
    ['Feature', 'Feature Name', 'จำนวน Test Cases', 'ผ่าน', 'ไม่ผ่าน', 'ยังไม่ทดสอบ'],
    ...features.map(f => [f.id, f.name, f.count, '', '', '']),
    [''],
    ['รวมทั้งหมด', '', testCases.length, '', '', ''],
]

const ws2 = XLSX.utils.aoa_to_sheet(summaryData)
ws2['!cols'] = [
    { wch: 12 }, { wch: 48 }, { wch: 18 }, { wch: 8 }, { wch: 8 }, { wch: 14 },
]
ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }]

XLSX.utils.book_append_sheet(wb, ws2, 'Summary')

// ─── บันทึกไฟล์ ──────────────────────────────────────────────────────────────

const outPath = path.join(__dirname, '..', 'testcase-delivery-return.xlsx')
XLSX.writeFile(wb, outPath)
console.log(`✓ สร้างไฟล์เรียบร้อย: ${outPath}`)
console.log(`  จำนวน Test Cases: ${testCases.length} cases`)
