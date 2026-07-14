const puppeteer = require('puppeteer');

const launchBrowser = async () => {
    return await puppeteer.launch({
        headless: true,
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
};

const generatePdfFromHtml = async (html) => {
    const browser = await launchBrowser();
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
    });
    await browser.close();
    return pdfBuffer;
};

const generatePdfFromHtmlLandscape = async (html) => {
    const browser = await launchBrowser();
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
        format: 'A4',
        landscape: true,
        printBackground: true,
    });

    await browser.close();
    return pdfBuffer;
};

const generatePdfFromHtmlOKCoating = async (html) => {
    const browser = await launchBrowser();
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
        width: '6in',
        height: '4in',
        printBackground: true,
        // landscape: true,
    });

    await browser.close();
    return pdfBuffer;
};



const filterDataByFMrev = async (data) => {
    let returnObj = {}
    switch (data.fm_id) {
        case 'FM-751-02-04 Rev.02':
            returnObj = {
                fmRevId: `${data.fm_id}`,
                docCode: `${data.qc_code}`,
                docName: `${data.doc_name}`,
                docDate: `${data.doc_date}`,

                jobId: `${data.jobid}`,
                jobName: `${data.job_name}`,
                partName: `${data.part_name}`,
                fieldNameQty1: `จำนวนกระดาษที่รับ`,
                fieldNameQty2: `จำนวนกระดาษที่ต้องตัด`,
                qty1: `${data.qty_paper_receive}`,
                qty2: `${data.waste}`,
                cuttingPaperSize: `${data.paperwid}"x${data.paperlen}"`,
                machineId: `${data.machine_id}`,
                machineName: `${data.machine_name}`,
                shiftName: `${data.shift_name}`,
                approvedEmpId: `${data.approved_emp_id}`,
                approvedEmpName: `${data.approved_emp_name || 'ยังไม่มีการอนุมัติ'}`,
                createdDateTime: `${data.create_datetime}`,
            };
            break;

        case 'FM-751-11-11 Rev.04':
            returnObj = {
                fmRevId: `${data.fm_id}`,
                docCode: `${data.qc_code}`,
                docName: `${data.doc_name}`,
                docDate: `${data.doc_date}`,

                jobId: `${data.jobid}`,
                jobName: `${data.job_name}`,
                partName: `${data.part_name}`,
                fieldNameQty1: `จำนวนงานที่รับ`,
                fieldNameQty2: `จำนวนงานที่ต้องตัด`,
                qty1: `${data.book_detail_qty}`,
                qty2: `${data.paper_sheet}`,
                cuttingPaperSize: `${data.paper_cut}`,
                machineId: `${data.machine_id}`,
                machineName: `${data.machine_name}`,
                shiftName: `${data.shift_name}`,
                approvedEmpId: `${data.approved_emp_id}`,
                approvedEmpName: `${data.approved_emp_name || 'ยังไม่มีการอนุมัติ'}`,
                createdDateTime: `${data.create_datetime}`,
            };
            break;

        default:
            console.warn(`Unhandled fm_id: ${data.fm_id}`);
            break;

    }
    return returnObj;
}

module.exports = {
    launchBrowser,
    generatePdfFromHtml,
    generatePdfFromHtmlLandscape,
    generatePdfFromHtmlOKCoating,
    filterDataByFMrev
};
