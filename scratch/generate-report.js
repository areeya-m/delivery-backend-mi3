'use strict'

const {
    Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
    HeadingLevel, AlignmentType, WidthType, BorderStyle,
    CheckBox, ShadingType, VerticalAlign,
} = require('docx')
const fs = require('fs')
const path = require('path')

// ─── สี ──────────────────────────────────────────────────────────────────────
const COLOR = {
    green:  '1E8449',
    blue:   '1A5276',
    gray:   'F2F3F4',
    white:  'FFFFFF',
    black:  '000000',
    header: 'D5E8D4',   // เขียวอ่อน
    header2:'D6EAF8',   // ฟ้าอ่อน
    done:   'EAFAF1',
    pending:'FEF9E7',
}

// ─── helper ──────────────────────────────────────────────────────────────────
const bold = (text, size = 24, color = COLOR.black) =>
    new TextRun({ text, bold: true, size, color, font: 'TH Sarabun New' })

const normal = (text, size = 22, color = COLOR.black) =>
    new TextRun({ text, size, color, font: 'TH Sarabun New' })

const para = (children, align = AlignmentType.LEFT, spacing = 120) =>
    new Paragraph({ children, alignment: align, spacing: { after: spacing } })

const h1 = (text) => new Paragraph({
    children: [bold(text, 32, COLOR.blue)],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 140 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR.blue } },
})

const h2 = (text) => new Paragraph({
    children: [bold(text, 26, COLOR.blue)],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
})

const h3 = (text, color = COLOR.black) => new Paragraph({
    children: [bold(text, 23, color)],
    spacing: { before: 160, after: 80 },
})

const checkItem = (text, checked = true, size = 22) =>
    new Paragraph({
        children: [
            new TextRun({ text: checked ? '☑  ' : '☐  ', size, font: 'Segoe UI Symbol', color: checked ? COLOR.green : '888888' }),
            normal(text, size),
        ],
        indent: { left: 360 },
        spacing: { after: 80 },
    })

const subItem = (text, size = 21) =>
    new Paragraph({
        children: [normal(`• ${text}`, size, '555555')],
        indent: { left: 720 },
        spacing: { after: 60 },
    })

const tableCell = (text, opts = {}) => new TableCell({
    children: [new Paragraph({
        children: [opts.bold
            ? bold(text, opts.size || 21, opts.color || COLOR.black)
            : normal(text, opts.size || 21, opts.color || COLOR.black)],
        alignment: opts.align || AlignmentType.LEFT,
        spacing: { before: 60, after: 60 },
    })],
    shading: opts.shade ? { type: ShadingType.SOLID, fill: opts.shade } : undefined,
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
})

// ─── Document ─────────────────────────────────────────────────────────────────
const doc = new Document({
    styles: {
        default: {
            document: { run: { font: 'TH Sarabun New', size: 22 } },
        },
    },
    sections: [{
        properties: {
            page: { margin: { top: 720, bottom: 720, left: 1080, right: 1080 } },
        },
        children: [

            // ══ Title ══════════════════════════════════════════════════════════
            para([bold('รายงานความคืบหน้าการพัฒนาระบบ', 36, COLOR.blue)], AlignmentType.CENTER, 60),
            para([bold('ปรับปรุง Flow การรับคืนสินค้า — ระบบ DR/DO (MI3)', 28, COLOR.blue)], AlignmentType.CENTER, 200),

            // ── ข้อมูลเอกสาร ───────────────────────────────────────────────
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({ children: [
                        tableCell('โครงการ', { bold: true, shade: COLOR.gray, width: 20 }),
                        tableCell('ระบบจัดส่ง MI3', { width: 30 }),
                        tableCell('วันที่รายงาน', { bold: true, shade: COLOR.gray, width: 20 }),
                        tableCell('20 กรกฎาคม 2569', { width: 30 }),
                    ]}),
                    new TableRow({ children: [
                        tableCell('ผู้รายงาน', { bold: true, shade: COLOR.gray }),
                        tableCell('', {}),
                        tableCell('สถานะโดยรวม', { bold: true, shade: COLOR.gray }),
                        tableCell('✅ พัฒนาเสร็จ — รอ UAT', { color: COLOR.green }),
                    ]}),
                ],
                borders: { top: {style:BorderStyle.SINGLE,size:4}, bottom:{style:BorderStyle.SINGLE,size:4}, left:{style:BorderStyle.SINGLE,size:4}, right:{style:BorderStyle.SINGLE,size:4}, insideH:{style:BorderStyle.SINGLE,size:2}, insideV:{style:BorderStyle.SINGLE,size:2} },
            }),
            para([]),

            // ══ 1. ภาพรวม ═════════════════════════════════════════════════
            h1('1. ภาพรวมงาน'),
            para([normal(
                'ปรับปรุงระบบ DR/DO ให้รองรับประเภท "รับคืนสินค้า" แยกจาก "ส่งงาน" อย่างถูกต้อง ' +
                'ครอบคลุมทั้ง UI, การคำนวณ, การตรวจสอบข้อมูล, สถานะการส่ง และตัวเลขยอดในหน้าสรุปงาน ' +
                'โดยไม่กระทบ Flow การส่งงานเดิม'
            )]),
            para([
                bold('ขอบเขต: ', 22),
                normal('เฉพาะ DR/DO ประเภท "รับคืน + สินค้า" เท่านั้น — ส่งงาน และรับคืนไม่ใช่สินค้า ไม่เปลี่ยนแปลง'),
            ]),

            // ══ 2. Feature ════════════════════════════════════════════════
            h1('2. รายการ Feature ที่ปรับปรุง'),

            // ── 2.1 หน้าสรุปงาน DR
            h2('2.1  หน้าสรุปงาน DR (dr_main)'),
            checkItem('เพิ่มแสดง "ยอดจัดส่งสำเร็จ" — ยอดส่งสุทธิหลังหักงานที่ลูกค้าส่งคืนแล้ว'),
            checkItem('เปลี่ยนชื่อ "Balance" เป็น "ยอดรอเปิด DR" — ชื่อใหม่สื่อความหมายชัดเจนขึ้น'),
            checkItem('ยอดรอเปิด DR คำนวณถูกต้องทุกกรณี รวมถึงกรณีลูกค้าปฏิเสธบางส่วนหรือรับคืนไม่ครบ'),

            // ── 2.2 หน้า Confirm DO
            h2('2.2  หน้า Confirm DO (do_manage)'),

            h3('ประเภทส่งงาน — พฤติกรรมเดิม ไม่เปลี่ยนแปลง'),
            checkItem('ยังกรอก Reject และดู Actual ได้ตามปกติ'),
            checkItem('ปรับชื่อ column ให้ชัดขึ้น: "จำนวนส่ง / จำนวนส่งจริง / Reject"'),

            h3('ประเภทรับคืนสินค้า — ใหม่ทั้งหมด', COLOR.green),
            checkItem('เปลี่ยน column เป็นภาษาไทยตามบริบท: "จำนวนรับคืน / จำนวนรับคืนจริง / จำนวนคงเหลือ"'),
            subItem('"จำนวนรับคืน" = จำนวนที่ขอรับคืนตาม DR (อ่านอย่างเดียว)'),
            subItem('"จำนวนรับคืนจริง" = ผู้ใช้กรอกจำนวนที่รับคืนได้จริง'),
            subItem('"จำนวนคงเหลือ" = ที่ขอรับคืน − ที่รับคืนจริง (คำนวณอัตโนมัติ)'),
            checkItem('จำนวนคงเหลือคำนวณให้อัตโนมัติ — ไม่ต้องคำนวณเอง'),
            checkItem('แจ้งเตือนถ้ากรอกจำนวนเกินที่ขอ — ป้องกันข้อมูลผิดพลาด'),
            checkItem('บังคับกรอกจำนวนรับคืนก่อนบันทึก — กรอก 0 ได้ (หมายถึงรับคืนไม่สำเร็จ)'),
            checkItem('บังคับใส่หมายเหตุเมื่อรับคืนไม่ครบจำนวน — "กรอกสาเหตุที่รับคืนไม่ครบ"'),
            checkItem('สถานะ DO อัพเดทอัตโนมัติ: รับคืนครบ → Complete / รับคืนไม่ครบ → Partial'),

            // ── 2.3 หน้ารายการ DO
            h2('2.3  หน้ารายการ DO (do_order)'),
            checkItem('Column "DO Reject" รองรับทั้ง 2 ความหมาย: ส่งงาน = จำนวน Reject / รับคืน = จำนวนคงเหลือ'),

            // ══ 3. สิ่งที่ไม่เปลี่ยน ═════════════════════════════════════
            h1('3. สิ่งที่ไม่เปลี่ยนแปลง (Backward Compatible)'),
            checkItem('Flow ส่งงาน — ทำงานเหมือนเดิมทุกประการ'),
            checkItem('Flow รับคืนไม่ใช่สินค้า — ทำงานเหมือนส่งงาน ไม่เปลี่ยน'),
            checkItem('ไม่มีการเปลี่ยน Database Schema — ไม่กระทบระบบอื่น'),
            checkItem('Report และระบบที่ใช้ข้อมูลเดิมยังทำงานได้ตามปกติ'),

            // ══ 4. สถานะการทดสอบ ══════════════════════════════════════════
            h1('4. สถานะการทดสอบ'),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    new TableRow({ children: [
                        tableCell('ประเภทการทดสอบ', { bold: true, shade: COLOR.header, align: AlignmentType.CENTER, width: 35 }),
                        tableCell('จำนวนกรณีทดสอบ', { bold: true, shade: COLOR.header, align: AlignmentType.CENTER, width: 20 }),
                        tableCell('ผลลัพธ์', { bold: true, shade: COLOR.header, align: AlignmentType.CENTER, width: 25 }),
                        tableCell('หมายเหตุ', { bold: true, shade: COLOR.header, align: AlignmentType.CENTER, width: 20 }),
                    ]}),
                    new TableRow({ children: [
                        tableCell('Unit Test — Backend Logic (Jest)', { width: 35 }),
                        tableCell('43 กรณี', { align: AlignmentType.CENTER }),
                        tableCell('✅ ผ่านทั้งหมด', { color: COLOR.green, align: AlignmentType.CENTER }),
                        tableCell('Auto run ทุกครั้งที่แก้ code', { size: 20 }),
                    ]}),
                    new TableRow({ children: [
                        tableCell('Manual UI Test (P2–P5)', { width: 35 }),
                        tableCell('33 กรณี', { align: AlignmentType.CENTER }),
                        tableCell('⬜ รอ UAT', { color: 'CC7A00', align: AlignmentType.CENTER }),
                        tableCell('ต้องทดสอบบน Browser', { size: 20 }),
                    ]}),
                    new TableRow({ children: [
                        tableCell('รวม', { bold: true, shade: COLOR.gray, align: AlignmentType.RIGHT }),
                        tableCell('76 กรณี', { bold: true, align: AlignmentType.CENTER }),
                        tableCell('', {}),
                        tableCell('', {}),
                    ]}),
                ],
                borders: { top:{style:BorderStyle.SINGLE,size:4}, bottom:{style:BorderStyle.SINGLE,size:4}, left:{style:BorderStyle.SINGLE,size:4}, right:{style:BorderStyle.SINGLE,size:4}, insideH:{style:BorderStyle.SINGLE,size:2}, insideV:{style:BorderStyle.SINGLE,size:2} },
            }),
            para([]),

            // ══ 5. ขั้นตอนถัดไป ══════════════════════════════════════════
            h1('5. ขั้นตอนถัดไป'),
            checkItem('UAT กับผู้ใช้งานจริง — ทดสอบ Flow รับคืนสินค้าครบทุกกรณี', false),
            subItem('กรอก Actual ครบ / กรอก 0 / กรอกเกิน / ไม่กรอก'),
            subItem('ตรวจสอบยอดจัดส่งสำเร็จ และยอดรอเปิด DR'),
            checkItem('แก้ไข Bug ที่พบจาก UAT (ถ้ามี)', false),
            checkItem('Deploy ขึ้น Production', false),

            // ── footer
            para([]),
            para([normal('─────────────────────────────────────────', 18, '999999')], AlignmentType.CENTER),
            para([normal('เอกสารนี้สร้างจากระบบ MI3 — api-mi3 / PLAN-delivery-return.md rev.03', 18, '999999')], AlignmentType.CENTER, 0),
        ],
    }],
})

// ─── บันทึกไฟล์ ───────────────────────────────────────────────────────────────
const outPath = path.join(__dirname, '..', 'report-delivery-return.docx')
Packer.toBuffer(doc).then(buf => {
    fs.writeFileSync(outPath, buf)
    console.log(`✓ สร้างไฟล์เรียบร้อย: ${outPath}`)
})
