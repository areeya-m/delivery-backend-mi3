const models = require('./timesheet.models');
const services = require('./timesheet.services');
const path = require('path');
const ejs = require('ejs');

const getMachineType = async (req) => {
    const res = await models.getMachineTypeModel(req)
    return res
}

const getMachines = async (req) => {
    let res = '';
    if (req == 5) {
        res = await models.getMachinesModelCaseInModel(req)
    }
    else if (req == 13 || req == 49) {
        res = await models.getMachinesModelHandWorkModel(req) 
    }
    else {
        res = await models.getMachinesModel(req)
    }
    return res
}

const getWorkers = async (req) => {
    let res = '';
    if (req.query.value_type == 'machine_id' || req.query.value_type == "type_id") {
        res = await models.getWorkersModel(req)
    } else if (req.query.value_type == 'team_id') {
        res = await models.getTeamIDModel(req)
    } else {
        res = ''
    }
    return res
}

const getPlans = async (req, act_code, type_id) => {
    let res = '';
    if (type_id == 5) {
        res = await models.getPlansCaseInModel(req, act_code)
    } else if (type_id == 13 || req == 49) {
        res = await models.getPlansHandWorkModel(req, act_code, type_id)
    } else {
        res = await models.getPlansModel(req)
    }
    return res
}

const getPaperStatus = async (req) => {
    const res = await models.getPaperStatusModel(req)
    return res
}

const clearWorker = async (req) => {
    const res = await models.clearWorkerModel(req)
    return res
}

const insertHeader = async (req) => {
    let res = ''
    if (req.type_id == 5) {
        res = await models.insertHeaderCaseInModel(req)
    } else if (req.type_id == 13 || req == 49) {
        res = await models.insertHeaderHandworkModel(req)
    } else {
        res = await models.insertHeaderModel(req)
    }
    return res
}

const insertChecklist = async (req) => {
    const res = await models.insertChecklistModel(req)
    return res
}

const getHeader = async (req) => {
    const res = await models.getHeaderModel(req)
    return res
}

const insertTimesheetItem = async (req) => {
    let res = '';
    if (req.type_id == 5) {
        res = await models.insertTimesheetItemCaseInModel(req)
    } else {
        res = await models.insertTimesheetItemModel(req)
    }
    return res
}

const updateQuantity = async (req) => {
    let res = '';
    if (req.type_id == 5) {
        res = await models.updateQuantityCaseInModel(req)
    } else {
        res = await models.updateQuantityModel(req)
    }
    return res
}

const getRepairItem = async (req) => {
    const res = await models.getRepairItemModel(req)
    return res
}

const insertRepairRequest = async (req) => {
    const res = await models.insertRepairRequestModel(req)
    return res
}

const updateRepairRequestAgain = async (req) => {
    const res = await models.updateRepairRequestAgainModel(req)
    return res
}

const insertChecklistWarning = async (req) => {
    const res = await models.insertChecklistWarningModel(req)
    return res
}

const insertChecklistWarningWithMaRequest = async (req) => {
    const res = await models.insertChecklistWarningWithMaRequestModel(req)
    return res
}

const checkFirstShift = async (req) => {
    var res = await models.checkFirstShiftModel(req)
    if (res.success === true) {
        const res2 = await models.getChecklistModel(req.machine_id)
        res.doc = res2.doc
        res.data = res2.data
        res.group_id_array = res2.group_id_array
        // res.requirement = req
    }

    if (Number(req.type_id) === 36 || Number(req.type_id) === 52) {
        res.qc_head_data = await models.getChecklistQCHead(Number(req.plan_id))
    } else {
        res.qc_head_data = {
            qc_code: '',
            success: true
        }
    }
    return res
}

const checkFirstShiftHandworkPackaging = async (req) => {
    var res = await models.checkFirstShiftHandworkPackagingModel(req)
    return res
}

const getChecklistFirstStep = async (req) => {
    var res = await models.getChecklistModel(req.machine_id)
    res.doc = res.doc
    res.data = res.data
    res.group_id_array = res.group_id_array
    if (req.machine_id === "handwork_packaging") {
        res.checklist_machines = await models.getChecklistMachines();
        res.worker = await models.getHandworkWorkers();
    }
    return res
}

const getChecklistData = async (req) => {
    console.log('getChecklistData');
    var res = {}
    res.params = {
        type_id: req.type_id,
        header_id: req.header_id,
        machine_id: req.machine_id,
        plan_id: req.plan_id,
        doc_date: req.doc_date,
        jobid: req.jobid,
        shift_id: req.shift_id,
        sig: req.timesheet_sig ?? '',
        partname: req.partname,
        subsig: req.timesheet_subsig ?? ''
    }

    switch (req.type_id) {
        case '49': // handwork packaging, fqc
            res.checklist_qc_history = await models.getChecklistQCHistoryModel(req.header_id, req.machine_id);
            res.checklist_qc_db_checklist_detail = await models.getChecklistQCDbChecklistDetailModel(req.machine_id == 'FQC' ? req.machine_id : 'handwork_packaging', req.header_id);
            break;
    }

    console.log(res);
    return res
}

const getChecklist = async (req) => {
    var res = await models.getChecklistModel(req.machine_id)
    res.checklist_machine_detail = await models.getChecklistMachineDetail(req.machine_id)
    res.checklist_outsource_detail = await models.getChecklistOutsourceDetail(req.plan_id)
    res.checklist_qc_detail = await models.getChecklistQCDetail(req.plan_id)
    let afterpressArray = [5, 19, 62, 1, 6, 9, 11, 12, 20, 21, 22, 23, 10, 14, 16, 18, 25, 26, 41, 42, 47];
    if (req.type_id === '35') {
        res.checklist_qc = await models.getChecklistQcmodels(req)
        res.checklist_paper = await models.getChecklistPaperbfPrintModel(req.plan_id)
    } else if (req.type_id === '34') {
        res.ok_sheet = await models.getOkSheetWebModel(req)
        res.checklist_process_printing = await models.getChecklistProcessPrintingModel(req)
    } else if (afterpressArray.includes(req.type_id * 1)) { //if (req.type_id === '5' || req.type_id === '19' || req.type_id === '62' || req.type_id === '1'){
        res.checklist_qc_db_checklist_detail = await models.getChecklistQCDbChecklistDetailModel(req.machine_id)
        res.checklist_qc_history = await models.getChecklistQCHistoryModel(req.header_id, req.machine_id)
        if (req.type_id === '5') { // case in
            res.checklist_timesheet = await models.getChecklistCaseInPDFModel(req)
        } else {
            res.checklist_timesheet = await models.getChecklistPDFModel(req)
        }
    } else if (req.type_id === '13') {
        res.checklist_prepare_history = await models.getChecklistPrepareHistoryModel(req.header_id)
        res.checklist_qc_history = req.machine_id !== '0006'
            ? await models.getChecklistQCHistoryModel(req.header_id, req.machine_id) // ทีม Handwork
            : await models.getChecklistQCSampleHistoryModel(req.header_id, req.machine_id); // ทีม กลุ่มตัวอย่าง
    }
    return res
}

const getChecklistPaperbfPrint = async (req) => {
    var res = {}
    res.checklist_paper_bf_print = await models.getChecklistPaperbfPrintModel(req)
    return res
}

const getChecklistOutsource = async (req) => {
    const res = await models.getChecklistOutsourceDetail(req)
    return res
}

const getChecklistOutsourceId = async (req) => {
    const res = await models.getChecklistOutsourceIdModel()
    return res
}

const getTotalRunning = async (req) => {
    const res = await models.getTotalRunningModel(req)
    return res
}

const updateTimesheetItem = async (ip, req) => {
    let res = '';
    if (req.type_id == 5) {
        res = await models.updateTimesheetItemCaseInModel(ip, req)
    } else {
        res = await models.updateTimesheetItemModel(ip, req)
    }
    return res
}

const getDepartment = async (req) => {
    const res = await models.getDepartmentModel(req)
    return res
}

const getMachineByDepartment = async (req) => {
    const res = await models.getMachineByDepartmentModel(req)
    return res
}

const getOkLimitColorDetail = async (req) => {
    const res = await models.getOkLimitColorDetailModel(req)
    return res
}

const insertOkLimitColor = async (ip, req) => {
    const res = await models.insertOkLimitColorModel(ip, req)
    return res
}

const getProblem = async (req) => {
    const res = await models.getProblemModel(req)
    return res
}

const getChecklistLong = async (req) => {
    const res = await models.getChecklistLongModel(req)
    return res
}

const deleteTimesheet = async (header_id, type_id) => {
    let res = '';
    if (type_id == 5) {
        res = await models.deleteTimesheetCaseInModel(header_id);
    } else {
        res = await models.deleteTimesheetModel(header_id);
    }
    return res
}

const deleteChecklistQC = async (req) => {
    const res = await models.deleteChecklistQCModel(req)
    return res
}

const updateApprovedEmpIDChecklistQC = async (req) => {
    const res = await models.updateApprovedEmpIDChecklistQCModel(req)
    return res
}

const getChecklistByQcCode = async (req) => {
    const res = await models.getChecklistByQcCodeModel(req)
    return res
}

const getDetailSupCheckColor = async (req) => {
    const res = await models.getDetailSupCheckColorModel(req)
    return res
}

const updateEndtimeItem = async (req) => {
    let res = '';
    if (req.type_id == 5) {
        res = await models.updateEndtimeItemCaseInModel(req)
    } else {
        res = await models.updateEndtimeItemModel(req)
    }
    return res
}

const insertInkUsage = async (req) => {
    const res = await models.insertInkUsageModel(req)
    return res
}

const getTableOtType = async (req) => {
    const res = await models.getTableOtTypeModel(req)
    return res
}

const insertRequestOt = async (ip, req) => {
    const res = await models.insertRequestOtModel(ip, req)
    return res
}

const deleteRequestOt = async (req) => {
    const res = await models.deleteRequestOtModel(req)
    return res
}

const getChecklistSup = async (req) => {
    const res = await models.getChecklistSupModel(req)
    return res
}

const getOkSheetDetail = async (req) => {
    const res = await models.getOkSheetDetailModel(req)
    return res
}

const getOldHeaderTimesheet = async (req) => {
    let res = '';
    if (req.type_id == 5 || req.type_id == 19 || req.type_id == 9 || req.machine_id == '5520' || req.machine_id == '7001') {
        res = await models.getOldHeaderTimesheetCaseInModel(req) //ใช้แผนเช็ค
    } else if (req.type_id == 13 || req.type_id == 49) {
        res = await models.getOldHeaderTimesheetHandWorkModel(req) //ใช้ handwork
    } else {
        res = await models.getOldHeaderTimesheetModel(req) //ใช้เครื่องจักร์ เช็ค
    }
    return res
}

const getPartnameSub = async (req) => {
    const res = await models.getPartnameSubModel(req)
    return res
}

const insertSupCheckColorDetail = async (req) => {
    const res = await models.insertSupCheckColorDetailModal(req)
    return res
}

const insertOkSheet = async (req) => {
    const res = await models.insertOkSheetModel(req)
    return res
}

const addWorker = async (req) => {
    const res = await models.addWorkerModel(req)
    return res
}

const getEmployee = async (req) => {
    const res = await models.getEmployeeModel(req)
    return res
}

const removeWorker = async (req) => {
    const res = await models.removeWorkerModel(req)
    return res
}

const getChecker = async (req) => {
    const res = await models.getCheckerModel(req)
    return res
}

const checkWorkerRequestOt = async (req) => {
    const res = await models.checkWorkerRequestOtModel(req)
    return res
}

const checkEmployeeData = async (req) => {
    const res = await models.checkEmployeeDataModel(req)
    return res
}

const checkHeaderId = async (req) => {
    const res = await models.checkHeaderIdModel(req)
    return res
}

const getDocumentMaintenanceMachine = async (req) => {
    const res = await models.getDocumentMaintenanceMachineModel(req)
    return res
}

const insertTimesheetMaintenanceMachine = async (req) => {
    const res = await models.insertTimesheetMaintenanceMachineModel(req)
    return res
}

const getMaintenanceMachineRequestWorker = async (req) => {
    const res = await models.getMaintenanceMachineRequestWorkerModel(req)
    return res
}

const getTimesheetMaintenanceMachine = async (req) => {
    const res = await models.getTimesheetMaintenanceMachineModel(req)
    return res
}

const insertTimesheetMaintenanceMachineItem = async (req) => {
    const res = await models.insertTimesheetMaintenanceMachineItemModel(req)
    return res
}

const updateEndtimeItemMaintenance = async (req) => {
    const res = await models.updateEndtimeItemMaintenanceModel(req)
    return res
}
const endMaintenanceMachine = async (req) => {
    const res = await models.endMaintenanceMachineModel(req)
    return res
}

const updateMaStatus = async (req) => {
    const res = await models.updateMaStatusModel(req)
    return res
}

const deleteMaWorker = async (req) => {
    const res = await models.deleteMaWorkerModel(req)
    return res
}

const addMaWorker = async (req) => {
    const res = await models.addMaWorkerModel(req)
    return res
}

const checkMaWorker = async (req) => {
    const res = await models.checkMaWorkerModel(req)
    return res
}

const checkMaEndType = async (req) => {
    const res = await models.checkMaEndTypeModel(req)
    return res
}

const getWorkingStatusWorker = async (req) => {
    var res = await models.getWorkingStatusWorkerModel(req)
    // console.log(res);
    if (res.success) {
        res.summary = await models.summaryWorkingStatus(res.data)
    }
    return res
}

const insertChecklistQC = async (req) => {
    const res = await models.insertChecklistQCModel(req)
    res.data = await models.getChecklistQCDetail(req.head.plan_id)
    return res
}

const manageChecklistOutsource = async (req) => {
    var res = await models.manageChecklistOutsourceModel(req)
    res.data = await models.getChecklistOutsourceDetail(req.head.plan_id)
    return res
}

const getChecklistOutsourceDetailNonUpdate = async (req) => {
    const res = await models.getChecklistOutsourceDetailNonUpdateModel(req)
    return res
}

const insertChecklistPaper = async (req) => {
    const res = await models.insertChecklistPaperModel(req)
    return res
}

const updateStatusPallet = async (req) => {
    const res = await models.updateStatusPalletModel(req)
    return res
}

const manageChecklistProcessPrinting = async (req) => {
    var res = await models.manageChecklistProcessPrintingModel(req)
    if (req.success !== 0) {
        res.data = await models.getChecklistProcessPrintingModel(req)
    }
    return res
}

const insertDocChecklistQc = async (req) => {
    var res = await models.insertDocChecklistQcModel(req)
    return res
}

const insertTimesheetChecklistQc = async (req) => {
    var res = await models.insertTimesheetChecklistQcModel(req)
    return res
}

const insertTimesheetChecklistQcHistory = async (req) => {
    var res = await models.insertTimesheetChecklistQcHistoryModel(req)
    return res
}

const getMaterialCaseIn = async (req) => {
    var res = await models.getMaterialCaseInModel(req)
    return res
}
const InsertMaterialCaseIn = async (req) => {
    var res = await models.InsertMaterialCaseInModel(req)
    return res
}
const getMaterialAtInsertCaseIn = async (req) => {
    var res = await models.getMaterialAtInsertCaseInModel(req)
    return res
}
const getDateCheckTimesheet = async (req) => {
    var res = await models.getDateCheckTimesheetModel(req)
    return res
}
const getTimeEndTimesheetItem = async (req) => {
    var res = await models.getTimeEndTimesheetItemModel(req)
    return res
}
const getLotColor = async (req) => {
    var res = await models.getLotColorModel(req)
    return res
}

const getWrappingPaper = async (req) => {
    var res = await models.getWrappingPaperModel(req)
    return res
}


const InsertWrappingPaper = async (req) => {
    var res = await models.InsertWrappingPaperModel(req)
    return res
}

const getTimesheetWorker = async (req) => {
    var res = await models.getTimesheetWorkerModel(req)
    return res
}

const InsertSelectTeam = async (req) => {
    var res = await models.InsertSelectTeamModel(req)
    return res
}

const getDataMasterProcessAndType = async (req) => {
    var res = await models.getDataMasterProcessAndTypeModel(req)
    return res
}

const getChecklistPrepareHandwork = async (req) => {
    var res = await models.getChecklistPrepareHandworkModel(req)
    return res
}

const insertChecklistPrepareHandwork = async (req) => {
    var res = await models.insertChecklistPrepareHandworkModel(req)
    return res
}

const updateDeleteChecklistPrepareHandwork = async (req) => {
    var res = await models.updateDeleteChecklistPrepareHandworkModel(req)
    return res
}

const insertChecklistQcHandwork = async (req) => {
    var res = await models.insertChecklistQcHandworkModel(req)
    return res
}

const getHandworkSummary = async (req) => {
    var res = await models.getHandworkSummaryModel(req)
    return res
}

const getFGName = async (req) => {
    var res = await models.getFGNameModel(req)
    return res
}

const getLotNumberByItemCode = async (req) => {
    var res = await models.getLotNumberByItemCodeModel(req)
    // var res = { item_code: req }
    return res
}

const insertChecklistQcHandworkSample = async (req) => {
    var res = await models.insertChecklistQcHandworkSampleModel(req);
    return res
}

const deleteChecklistQcHandworkSample = async (req) => {
    var res = await models.deleteChecklistQcHandworkSampleModel(req);
    return res
}

const getTimesheetCoatingData = async (req) => {
    const { machine_id } = req;
    var res = {}
    switch (machine_id) {
        case '5941':
        case '5942':
            res = await models.getTimesheetOKUVCoatingDataModel();
            break;
        case '5931':
        case '5924':
            res = await models.getTimesheetOKOPPCoatingDataModel();
            break;
        case '5932':
        case '5929':
            res = await models.getTimesheetOKSpotUVCoatingDataModel();
            break;
        default:
            res = await models.getTimesheetCoatingDataModel();
    }
    return res
}

const insertChecklistQcDiecut = async (req) => {
    var res = await models.insertChecklistQcDiecutModel(req)
    return res
}

const insertChecklistQcDiecutDetail = async (req) => {
    var res = await models.insertChecklistQcDiecutDetailModel(req)
    return res
}

const updateChecklistQcDiecutRowMaster = async (req) => {
    var res = await models.updateChecklistQcDiecutRowMasterModel(req)
    return res
}

const updateChecklistQcDiecutHead = async (req) => {
    var res = await models.updateChecklistQcDiecutHeadModel(req)
    return res
}

const getPDFChecklistQCWHtrimming = async (req) => {
    let data = await models.getChecklistByQcCodeModel({ qc_code: req.qc_code });
    let headData = await Promise.all(data.headData.map(item => services.filterDataByFMrev(item)));
    data.headData = headData;

    const process = await models.getChecklistModel(data.headData[0].machineId);
    const found = process.data.find(item => item.group_id === 5);
    const unit = found.type_unit;
    const fileName = `${req.qc_code}_การตรวจสอบคุณภาพกระดาษ_${data.headData[0].docDate}`
    const templatePath = path.join(__dirname, 'templates', 'template_checklist_qc_pallet.ejs');
    const html = await ejs.renderFile(templatePath, { data, unit }, { async: true });
    const pdfBuffer = await services.generatePdfFromHtml(html);

    return { fileName, pdfBuffer };
};

const getPDFChecklistQCDiecut = async (req) => {
    let data = await models.getChecklistQcDiecutModel(req);

    // parse head JSON fields
    let h = data.head[0];
    if (data?.head?.[0]) {
        
        try {
            if (typeof h.row_detail_json === 'string') {
                h.row_detail_json = JSON.parse(h.row_detail_json);
            }
        } catch (e) {
            console.warn('Failed to parse row_detail_json:', e);
        }
        try {
            if (typeof h.col_times_json === 'string') {
                h.col_times_json = JSON.parse(h.col_times_json);
            }
        } catch (e) {
            console.warn('Failed to parse col_times_json:', e);
        }
    }

    // สร้าง detailMap จาก data.detail (ถ้ามี) เพื่อให้ EJS ดึง value ได้ง่าย
    // โครงสร้าง: detailMap[shift_id][unique_id][time] = value
    const detailArray = data.detail || [];
    const detailMap = {};
    for (const d of detailArray) {
        if (d.shift_id == null || !d.unique_id || !d.time) continue;
        detailMap[d.shift_id] ||= {};
        detailMap[d.shift_id][d.unique_id] ||= {};
        detailMap[d.shift_id][d.unique_id][d.time] = d.value;
    }

    const fileName = `${h.doc_code}_${h.doc_title}_${h.doc_date}`;
    const templatePath = path.join(__dirname, 'templates', 'template_checklist_qc_diecut.ejs');

    // ส่งทั้ง data และ detailMap ให้ template
    const html = await ejs.renderFile(templatePath, { data, detailMap }, { async: true });
    const pdfBuffer = await services.generatePdfFromHtmlLandscape(html);

    return { fileName, pdfBuffer };
};

const insertOKCoating = async (req) => {
    const res = await models.insertOKCoatingModel(req)
    if (res.data.length > 0) {
        let checklist = await models.getOKCoatingChecklistModel(res.data[0].ok_sheet_id);
        res.checklistData = checklist.data
    }
    return res
}

const insertOKCoatingItem = async (req) => {
    let res = {};
    const { ok_coating, ok_coating_checklist, ok_coating_detail } = req
    console.log(ok_coating);
    res.head = await models.updateOKCoatingHeadModel(ok_coating);
    if (res.head.success === 1) {
        res.detail = await models.insertOKCoatingDetailModel(ok_coating.ok_sheet_id, ok_coating.ok_sheet_number, ok_coating_detail);
        res.checklist = await models.insertOKCoatingChecklistModel(ok_coating.ok_sheet_id, ok_coating.ok_sheet_number, ok_coating_checklist);
    }
    // const res = req;
    return res
}

const getOKCoating = async (req) => {
    const res = await models.getOKCoatingHeadModel(req);
    if (res.headData.length > 0) {
        let checklist = await models.getOKCoatingChecklistModel(res.headData[0].ok_sheet_id);
        res.checklistData = checklist.data
    }
    return res
}

const getOKCoatingSupervisor = async (req) => {
    const res = await models.getOKCoatingSupervisorModel();
    return res
}

const getOKCoatingNumber = async (req) => {
    const res = await models.getOKCoatingNumberModel(req.header_id);
    return res
}

const getPDFOKCoating = async (req) => {
    let data = await models.getOKCoatingDataModel(req);

    const fileName = `${data.head[0].ok_sheet_number}_REV_${data.head[0].rev}`
    const templatePath = path.join(__dirname, 'templates', 'template_ok_coating.ejs');
    const html = await ejs.renderFile(templatePath, { data }, { async: true });
    const pdfBuffer = await services.generatePdfFromHtmlOKCoating(html);

    return { fileName, pdfBuffer };
};

const getPDFOKSheet = async (req) => {
    const okSheetId = String(req?.ok_sheet_id || "1").trim();

    const headRes = await models.getOKSheetHeadModel(okSheetId);
    const stdRes = await models.getOKSheetStdModel(okSheetId);
    const unitRes = await models.getOKSheetUnitColorDensityModel(okSheetId);
    const colorRes = await models.getOKSheetEColorModel(okSheetId);

    const headRaw = (headRes?.data || [])[0] || {};
    const stdRows = stdRes?.data || [];
    const unitRows = unitRes?.data || [];
    const colorRows = colorRes?.data || [];

    const pick = (val, fallback) => (val !== undefined && val !== null && val !== '' ? val : fallback);

    const info = { ...headRaw };

    info.document_type = pick(info.document_type, headRaw.ok_title || headRaw.doc_title || headRaw.document_type || "OK SHEET");
    info.ok_no = pick(info.ok_no, headRaw.ok_number || headRaw.ok_sheet_number || headRaw.ok_no);
    info.rev = pick(info.rev, headRaw.rev);

    const created = headRaw.created_date || headRaw.created;
    if (!info.date && created) {
        const parts = String(created).split(' ');
        info.date = parts[0] || info.date;
        info.time = parts.slice(1).join(' ') || info.time;
    }

    info.date = pick(info.date, headRaw.doc_date || headRaw.date);
    info.time = pick(info.time, headRaw.doc_time || headRaw.time);

    info.job_no = pick(info.job_no, headRaw.job_id || headRaw.job_no);
    info.job_name = pick(info.job_name, headRaw.job_name);

    info.machine_id = pick(info.machine_id, headRaw.machine_id);
    info.machine = pick(info.machine, headRaw.machine_name || headRaw.machine);

    info.ae = pick(info.ae, headRaw.ae_name || headRaw.ae_emp_name || headRaw.ae);
    info.section_part = pick(info.section_part, headRaw.part_name || headRaw.section_part || headRaw.parts);
    info.section_text = pick(info.section_text, headRaw.text_name || headRaw.section_text || headRaw.text);
    info.analog = pick(info.analog, headRaw.analog_no || headRaw.analog);

    info.ink_brand = pick(info.ink_brand, headRaw.ink || headRaw.ink_brand);
    info.wb = pick(info.wb, headRaw.wb_type || headRaw.wb);
    info.wb_brand = pick(info.wb_brand, headRaw.wb_brand || headRaw.brand);

    info.operator = pick(info.operator, headRaw.operator_name || headRaw.operator);
    info.supervisor = pick(info.supervisor, headRaw.supervisor_name || headRaw.supervisor);
    info.qa = pick(info.qa, headRaw.qa_name || headRaw.qa);
    info.manager = pick(info.manager, headRaw.manager_name || headRaw.manager);
    info.customer = pick(info.customer, headRaw.customer);
    info.shadow = pick(headRaw.shadow);
    info.mix_color = pick(info.mix_color, headRaw.mix_color_name || headRaw.mix_color);

    const stdMap = stdRows.reduce((acc, row) => {
        const key = String(row.color || '').toUpperCase();
        if (key) acc[key] = row.std_value ?? row.value ?? row.std;
        return acc;
    }, {});

    info.std_density_k = pick(info.std_density_k, stdMap.K);
    info.std_density_c = pick(info.std_density_c, stdMap.C);
    info.std_density_m = pick(info.std_density_m, stdMap.M);
    info.std_density_y = pick(info.std_density_y, stdMap.Y);
    info.std_density_w = pick(info.std_density_w, stdMap.W);
    info.screen_lpi = pick(info.screen_lpi, headRaw.screen_detail || headRaw.screen_lpi);

    const unitList = unitRows.map((row) => ({
        unit: row.unit_no ?? row.unit ?? row.unit_number,
        color: row.unit_color ?? row.color ?? row.color_name,
        density: row.density_value ?? row.density ?? row.density_val
    })).filter((row) => row.unit !== undefined || row.color !== undefined || row.density !== undefined);

    if (unitList.length > 0) {
        const mid = Math.ceil(unitList.length / 2);
        info.unit_color_density = {
            ...(info.unit_color_density || {}),
            default: unitList,
            top: unitList.slice(0, mid),
            bottom: unitList.slice(mid)
        };
    }

    if (colorRows.length > 0) {
        info.ok_color = colorRows.map((row) => ({
            color_name: row.color_name ?? row.ae_color ?? row.color,
            delta_e: row.delta_e ?? row.ae_e ?? row.e ?? row.deltaE,
            lab_l: row.lab_l ?? row.ae_l ?? row.l,
            lab_a: row.lab_a ?? row.ae_a ?? row.a,
            lab_b: row.lab_b ?? row.ae_b ?? row.b
        }));
    }

    const machineId = String(info.machine_id || "").trim();

    const data = {
        head: [info]
    };

    const fileName = `${info.ok_no || okSheetId}_REV${info.rev ?? ""}`;
    const altMachineIds = new Set(["3422", "3423", "3521", "3507"]);
    const useAltTemplate = altMachineIds.has(String(machineId));
    const templateFile = useAltTemplate ? "template_ok_sheet_alt.ejs" : "template_ok_sheet.ejs";
    const templatePath = path.join(__dirname, "templates", templateFile);
    const html = await ejs.renderFile(templatePath, { data }, { async: true });
    const pdfBuffer = await services.generatePdfFromHtmlOKCoating(html);

    return { fileName, pdfBuffer };
};

const getPartInfo = async (req) => {
    const res = await models.getPartInfoModel(req);
    return res
};

const getPDFChecklistPrepareMachine = async (req) => {
    let data = await models.getChecklistPrepareMachineModel(req);

    const fileName = `${data.head.checklist_code}_${data.head.doc_name}`
    const templatePath = path.join(__dirname, 'templates', 'template_checklist_prepare_machine.ejs');
    const html = await ejs.renderFile(templatePath, { data }, { async: true });
    const pdfBuffer = await services.generatePdfFromHtml(html);

    return { fileName, pdfBuffer };
};

module.exports = {
    getMachineType,
    getMachines,
    getWorkers,
    getPlans,
    getPaperStatus,
    clearWorker,
    insertHeader,
    checkHeaderId,
    getHeader,
    insertTimesheetItem,
    updateQuantity,
    insertRepairRequest,
    insertChecklistWarning,
    checkFirstShift,
    checkFirstShiftHandworkPackaging,
    getRepairItem,
    updateRepairRequestAgain,
    getTotalRunning,
    updateTimesheetItem,
    getDepartment,
    getMachineByDepartment,
    getOkLimitColorDetail,
    insertOkLimitColor,
    getProblem,
    getChecklistLong,
    insertChecklistWarningWithMaRequest,
    insertChecklist,
    deleteTimesheet,
    getDetailSupCheckColor,
    updateEndtimeItem,
    insertInkUsage,
    getTableOtType,
    insertRequestOt,
    deleteRequestOt,
    getChecklistSup,
    getOkSheetDetail,
    getOldHeaderTimesheet,
    getPartnameSub,
    insertSupCheckColorDetail,
    insertOkSheet,
    addWorker,
    getEmployee,
    removeWorker,
    getChecker,
    checkWorkerRequestOt,
    checkEmployeeData,
    getDocumentMaintenanceMachine,
    insertTimesheetMaintenanceMachine,
    getMaintenanceMachineRequestWorker,
    getTimesheetMaintenanceMachine,
    insertTimesheetMaintenanceMachineItem,
    updateEndtimeItemMaintenance,
    endMaintenanceMachine,
    updateMaStatus,
    deleteMaWorker,
    addMaWorker,
    checkMaWorker,
    checkMaEndType,
    getWorkingStatusWorker,
    insertChecklistQC,
    getChecklist,
    getChecklistOutsourceId,
    manageChecklistOutsource,
    getChecklistOutsource,
    getChecklistOutsourceDetailNonUpdate,
    deleteChecklistQC,
    updateApprovedEmpIDChecklistQC,
    getChecklistPaperbfPrint,
    insertChecklistPaper,
    updateStatusPallet,
    manageChecklistProcessPrinting,
    insertDocChecklistQc,
    insertTimesheetChecklistQc,
    insertTimesheetChecklistQcHistory,
    getMaterialCaseIn,
    InsertMaterialCaseIn,
    getMaterialAtInsertCaseIn,
    getDateCheckTimesheet,
    getTimeEndTimesheetItem,
    getLotColor,
    InsertWrappingPaper,
    getWrappingPaper,
    getTimesheetWorker,
    InsertSelectTeam,
    getDataMasterProcessAndType,
    getChecklistPrepareHandwork,
    insertChecklistPrepareHandwork,
    updateDeleteChecklistPrepareHandwork,
    insertChecklistQcHandwork,
    getHandworkSummary,
    getFGName,
    insertChecklistQcHandworkSample,
    deleteChecklistQcHandworkSample,
    getChecklistFirstStep,
    getChecklistData,
    getTimesheetCoatingData,
    getLotNumberByItemCode,
    getChecklistByQcCode,
    insertChecklistQcDiecut,
    insertChecklistQcDiecutDetail,
    updateChecklistQcDiecutRowMaster,
    updateChecklistQcDiecutHead,
    getPDFChecklistQCWHtrimming,
    getPDFChecklistQCDiecut,
    insertOKCoating,
    insertOKCoatingItem,
    getOKCoating,
    getOKCoatingSupervisor,
    getOKCoatingNumber,
    getPDFOKCoating,
    getPDFOKSheet,
    getPartInfo,
    getPDFChecklistPrepareMachine
}