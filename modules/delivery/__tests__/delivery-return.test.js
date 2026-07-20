'use strict'

const {
    DELIVERY_TYPE,
    calcActualQty,
    calcRemainingToStore,
    validateReturnActual,
    isRemarkRequired,
    getReturnDeliveryStatus,
    calcNetDelivered,
    calcDOReject,
} = require('../delivery.services')

// DB storage สำหรับ vehicle_reject:
//   ส่งงาน → vehicle_reject = Reject qty (user input)
//   รับคืน → vehicle_reject = Remaining (= DR Requested – Actual ที่ user กรอก)
//
// สูตร Actual = vehicle_quantity – vehicle_reject ใช้ได้ทั้ง 2 ประเภท
// ตัวอย่างหลัก: รับคืน 500 ครบ → vehicle_quantity=500, vehicle_reject=0
//
// Plan cross-reference: PLAN-delivery-return.md
//   F5  → TC-P3-01, TC-P3-03
//   F6  → TC-P3-05, TC-P3-06
//   F7  → TC-P3-07, TC-P3-08
//   F8  → (Remark required logic)
//   F9  → TC-P3-05, TC-P3-06
//   F11 → TC-P4-03, TC-P4-04, TC-P4-05, TC-P4-06, TC-P4-07
//   F12 → TC-P5-02, TC-P5-03, TC-P5-04, TC-P5-05, Actual=500

// ─────────────────────────────────────────────────────────────────────────────
// F5  Auto-calc Actual = vehicle_quantity – vehicle_reject
//     ใช้ทั้ง ส่งงาน และ รับคืน (สูตรเดียวกัน)
// ─────────────────────────────────────────────────────────────────────────────
describe('F5 calcActualQty — Actual จาก vehicle_quantity – vehicle_reject', () => {
    describe('ส่งงาน (vehicle_reject = Reject qty)', () => {
        test('ส่งออก 100 ปฏิเสธ 10 → Actual = 90', () => {
            expect(calcActualQty(100, 10)).toBe(90)
        })
        test('ไม่มี Reject → Actual = Requested ทั้งหมด', () => {
            expect(calcActualQty(50, 0)).toBe(50)
        })
        test('ปฏิเสธทั้งหมด → Actual = 0', () => {
            expect(calcActualQty(30, 30)).toBe(0)
        })
    })
    describe('รับคืน (vehicle_reject = Remaining)', () => {
        test('รับคืนครบ 500 → vehicle_reject=0 → Actual returned = 500', () => {
            // กรณีหลักจากผู้ใช้: vehicle_quantity=500, vehicle_reject=0
            expect(calcActualQty(500, 0)).toBe(500)
        })
        test('รับคืนบางส่วน 70/100 → vehicle_reject=30 → Actual = 70', () => {
            expect(calcActualQty(100, 30)).toBe(70)
        })
        test('ยังไม่รับคืนเลย → vehicle_reject=100 → Actual = 0', () => {
            expect(calcActualQty(100, 100)).toBe(0)
        })
    })
    test('ทศนิยม', () => {
        expect(calcActualQty(100.5, 0.5)).toBeCloseTo(100)
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F6  คำนวณ Remaining ที่จะ store เป็น vehicle_reject (รับคืนเท่านั้น)
//     เรียกก่อน INSERT: vehicle_reject = calcRemainingToStore(requested, actual_input)
// ─────────────────────────────────────────────────────────────────────────────
describe('F6 calcRemainingToStore — Remaining ก่อน store เป็น vehicle_reject', () => {
    test('รับคืนครบ → Remaining = 0 → vehicle_reject = 0', () => {
        // user กรอก Actual=500, requested=500
        expect(calcRemainingToStore(500, 500)).toBe(0)
    })
    test('รับคืนบางส่วน → Remaining = 30', () => {
        // user กรอก Actual=70, requested=100
        expect(calcRemainingToStore(100, 70)).toBe(30)
    })
    test('ยังไม่รับคืนเลย → Remaining = Requested', () => {
        // user กรอก Actual=0, requested=100
        expect(calcRemainingToStore(100, 0)).toBe(100)
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F7  Validation รับคืน: 0 ≤ Actual (user input) ≤ DR Requested
// ─────────────────────────────────────────────────────────────────────────────
describe('F7 validateReturnActual — ตรวจสอบ Actual ที่ user กรอก', () => {
    test('Actual อยู่ในช่วงที่ถูกต้อง → valid', () => {
        expect(validateReturnActual(70, 100)).toEqual({ valid: true, message: '' })
    })
    test('Actual = 0 → valid (รับคืน 0 ชิ้น)', () => {
        expect(validateReturnActual(0, 100)).toEqual({ valid: true, message: '' })
    })
    test('Actual = Requested → valid (รับคืนครบ)', () => {
        expect(validateReturnActual(500, 500)).toEqual({ valid: true, message: '' })
    })
    test('Actual > Requested → invalid + popup', () => {
        const result = validateReturnActual(101, 100)
        expect(result.valid).toBe(false)
        expect(result.message).toBe('จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR')
    })
    test('Actual < 0 → invalid + popup', () => {
        const result = validateReturnActual(-1, 100)
        expect(result.valid).toBe(false)
        expect(result.message).toBe('จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR')
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F8  Remark required — vehicle_reject > 0 (เงื่อนไขเดียวกันทั้ง 2 ประเภท)
//     ส่งงาน: Reject > 0  /  รับคืน: Remaining > 0
// ─────────────────────────────────────────────────────────────────────────────
describe('F8 isRemarkRequired — บังคับกรอก Remark', () => {
    test('vehicle_reject = 0 → ไม่บังคับ Remark (ส่งงาน Reject=0 / รับคืน Remaining=0)', () => {
        expect(isRemarkRequired(0)).toBe(false)
    })
    test('vehicle_reject > 0 → บังคับ Remark (ส่งงาน Reject=5)', () => {
        expect(isRemarkRequired(5)).toBe(true)
    })
    test('vehicle_reject > 0 → บังคับ Remark (รับคืน Remaining=30)', () => {
        // รับคืน 70/100 → vehicle_reject=30 → Remark required
        expect(isRemarkRequired(30)).toBe(true)
    })
    test('รับคืนครบ → vehicle_reject=0 → ไม่บังคับ Remark', () => {
        // vehicle_quantity=500, vehicle_reject=0
        expect(isRemarkRequired(0)).toBe(false)
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F9  Delivery Status รับคืน — ดูจาก vehicle_reject (= Remaining)
// ─────────────────────────────────────────────────────────────────────────────
describe('F9 getReturnDeliveryStatus — สถานะ DO รับคืน', () => {
    test('vehicle_reject = 0 (Remaining=0, รับคืนครบ) → Complete', () => {
        // vehicle_quantity=500, vehicle_reject=0
        expect(getReturnDeliveryStatus(0)).toBe('Complete')
    })
    test('vehicle_reject > 0 (Remaining>0, รับคืนไม่ครบ) → Partial', () => {
        expect(getReturnDeliveryStatus(30)).toBe('Partial')
    })
    test('vehicle_reject = Requested (ยังไม่รับคืนเลย) → Partial', () => {
        // vehicle_reject=100 = ไม่ได้รับคืนเลย
        expect(getReturnDeliveryStatus(100)).toBe('Partial')
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F11  ยอดจัดส่งสำเร็จ (backend service — DO level)
//      calcNetDelivered รับ doList (DO records ที่ confirm แล้ว)
//      = SUM(Actual ส่งงาน ct=1) – SUM(Actual รับคืนสินค้า ct=1)
//      Actual = vehicle_quantity – vehicle_reject
//
//      หมายเหตุ: frontend dr_main.js มี logic เพิ่ม:
//        - RETURN count_do=0 → ลบ dr_quantity ทันที (DR level, ไม่รอ DO Confirm)
//        - RETURN count_do>0 → ลบ actual (DO level, เหมือน services.js นี้)
// ─────────────────────────────────────────────────────────────────────────────
describe('F11 calcNetDelivered — ยอดจัดส่งสำเร็จระดับ DR', () => {
    // helper: สร้าง DO record
    // commercial_type: 1=สินค้า (นับ/หัก), 2=ไม่ใช่สินค้า (ไม่นับ)
    const mkDO = (delivery_type_id, do_status, vehicle_quantity, vehicle_reject, commercial_type = 1) =>
        ({ delivery_type_id, do_status, vehicle_quantity, vehicle_reject, commercial_type })

    // ref: TC-P4-03
    test('ส่งงานสินค้าเดียว ไม่มีรับคืน', () => {
        // Actual = 100 – 10 = 90
        const doList = [mkDO(DELIVERY_TYPE.SEND, 4, 100, 10)]
        expect(calcNetDelivered(doList)).toBe(90)
    })

    // ref: TC-P4-03
    test('ส่งงานสินค้า 2 ใบ ไม่มีรับคืน', () => {
        // (100–10) + (50–0) = 140
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 100, 10),
            mkDO(DELIVERY_TYPE.SEND, 4, 50, 0),
        ]
        expect(calcNetDelivered(doList)).toBe(140)
    })

    // ref: TC-P4-04
    test('มีรับคืนสินค้า (ct=1) — หักด้วย Actual ของรับคืน', () => {
        // ส่งงาน Actual = 100–0 = 100
        // รับคืนสินค้า Actual = 50–20 = 30 (vehicle_reject=Remaining)
        // net = 100 – 30 = 70
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 100, 0),
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 20, 1),
        ]
        expect(calcNetDelivered(doList)).toBe(70)
    })

    // ref: TC-P4-04
    test('รับคืนสินค้า vehicle_reject=0 (รับคืนครบ)', () => {
        // ส่ง 200, รับคืนครบ 50 (Actual=50) → net = 200 – 50 = 150
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 200, 0),
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 0, 1),
        ]
        expect(calcNetDelivered(doList)).toBe(150)
    })

    // ref: TC-P4-04
    test('ส่งงานสินค้า + รับคืนสินค้าหลายใบ', () => {
        // send Actual: (100–5)+(80–0) = 175
        // return Actual: (50–20)+(30–10) = 30+20 = 50
        // net = 175 – 50 = 125
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 100, 5),
            mkDO(DELIVERY_TYPE.SEND, 4, 80, 0),
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 20, 1),
            mkDO(DELIVERY_TYPE.RETURN, 4, 30, 10, 1),
        ]
        expect(calcNetDelivered(doList)).toBe(125)
    })

    // ref: TC-P4-05
    test('รับคืน commercial_type=2 (ไม่ใช่สินค้า) — ไม่หักออก', () => {
        // ส่งงานสินค้า Actual=200, รับคืนไม่ใช่สินค้า → ไม่หัก → net = 200
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 200, 0, 1),
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 0, 2),
        ]
        expect(calcNetDelivered(doList)).toBe(200)
    })

    // ref: TC-P4-05
    test('ส่งงานสินค้า + รับคืนสินค้า + รับคืนไม่ใช่สินค้า — หักเฉพาะ ct=1', () => {
        // send ct=1 Actual=200  return ct=1 Actual=50 → หัก  return ct=2 → ไม่หัก
        // net = 200 – 50 = 150
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 200, 0, 1),
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 0, 1),
            mkDO(DELIVERY_TYPE.RETURN, 4, 30, 0, 2),
        ]
        expect(calcNetDelivered(doList)).toBe(150)
    })

    // ref: TC-P4-05 (send ct=2 ไม่นับ)
    test('ส่งงาน commercial_type=2 (ไม่ใช่สินค้า) — ไม่นับใน ยอดจัดส่งสำเร็จ', () => {
        // ส่งงานสินค้า Actual=200, ส่งงานไม่ใช่สินค้า Actual=100 → นับเฉพาะ 200
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 200, 0, 1),
            mkDO(DELIVERY_TYPE.SEND, 4, 100, 0, 2),
        ]
        expect(calcNetDelivered(doList)).toBe(200)
    })

    // ref: TC-P4-06
    test('ไม่นับ DO ที่ยังไม่ Confirm (do_status ≤ 3)', () => {
        const doList = [
            mkDO(DELIVERY_TYPE.SEND, 4, 100, 0, 1),     // Confirm → นับ Actual=100
            mkDO(DELIVERY_TYPE.SEND, 2, 100, 0, 1),     // ยังไม่ Confirm → ไม่นับ
            mkDO(DELIVERY_TYPE.RETURN, 4, 50, 20, 1),   // Confirm → หัก Actual=30
            mkDO(DELIVERY_TYPE.RETURN, 2, 50, 0, 1),    // ยังไม่ Confirm → ไม่หัก
        ]
        // net = 100 – 30 = 70
        expect(calcNetDelivered(doList)).toBe(70)
    })

    // ref: TC-P4-07
    test('ไม่มี DO เลย → 0', () => {
        expect(calcNetDelivered([])).toBe(0)
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// F12  DO Reject column — ทั้ง 2 ประเภทแสดง vehicle_reject
//      ส่งงาน: vehicle_reject = Reject qty
//      รับคืน: vehicle_reject = Remaining (ยังไม่ได้รับคืน)
// ─────────────────────────────────────────────────────────────────────────────
describe('F12 calcDOReject — DO Reject column', () => {
    test('ส่งงาน → แสดง vehicle_reject (Reject qty)', () => {
        expect(calcDOReject(100, 10, DELIVERY_TYPE.SEND)).toBe(10)
    })
    test('ส่งงาน Reject = 0', () => {
        expect(calcDOReject(100, 0, DELIVERY_TYPE.SEND)).toBe(0)
    })
    test('รับคืน → แสดง vehicle_reject (Remaining)', () => {
        // vehicle_reject = 20 = Remaining (ยังไม่ได้รับคืน 20 ชิ้น)
        expect(calcDOReject(50, 20, DELIVERY_TYPE.RETURN)).toBe(20)
    })
    test('รับคืนครบ → vehicle_reject = 0 → DO Reject = 0', () => {
        // vehicle_quantity=500, vehicle_reject=0
        expect(calcDOReject(500, 0, DELIVERY_TYPE.RETURN)).toBe(0)
    })
    test('delivery_type อื่น → vehicle_reject (fallback)', () => {
        expect(calcDOReject(100, 5, DELIVERY_TYPE.OUTSOURCE)).toBe(5)
    })
})

// ─────────────────────────────────────────────────────────────────────────────
// Regression — ส่งงาน flow ต้องไม่เปลี่ยน
// ─────────────────────────────────────────────────────────────────────────────
describe('Regression — ส่งงาน flow ไม่เปลี่ยน', () => {
    test('calcActualQty ส่งงาน — Actual = qty – reject', () => {
        expect(calcActualQty(200, 0)).toBe(200)
        expect(calcActualQty(200, 200)).toBe(0)
        expect(calcActualQty(100, 10)).toBe(90)
    })

    test('isRemarkRequired ส่งงาน Reject=0 → false', () => {
        expect(isRemarkRequired(0)).toBe(false)
    })

    test('isRemarkRequired ส่งงาน Reject>0 → true', () => {
        expect(isRemarkRequired(15)).toBe(true)
    })

    test('calcDOReject ส่งงาน — ยังคง = vehicle_reject', () => {
        expect(calcDOReject(200, 15, DELIVERY_TYPE.SEND)).toBe(15)
    })

    // ref: TC-P4-06, REG-04
    test('calcNetDelivered — DO รับคืนที่ยังไม่ Confirm ไม่กระทบยอด', () => {
        const doList = [
            { delivery_type_id: DELIVERY_TYPE.SEND,   do_status: 4, vehicle_quantity: 100, vehicle_reject: 0, commercial_type: 1 },
            { delivery_type_id: DELIVERY_TYPE.RETURN, do_status: 2, vehicle_quantity: 50,  vehicle_reject: 0, commercial_type: 1 },
        ]
        // ส่งงาน Confirm vehicle_qty=100, รับคืน do_status=2 ไม่นับ → net=100
        expect(calcNetDelivered(doList)).toBe(100)
    })

    // ref: TC-P4-03, REG-05
    test('calcNetDelivered — DR ที่มีแต่ส่งงาน (reject=0) → Actual = vehicle_quantity', () => {
        const doList = [
            { delivery_type_id: DELIVERY_TYPE.SEND, do_status: 4, vehicle_quantity: 200, vehicle_reject: 0, commercial_type: 1 },
        ]
        expect(calcNetDelivered(doList)).toBe(200)
    })
})
