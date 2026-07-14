const Router = require('express').Router()
const controllers = require('./timesheet.controllers')


Router.get("/get_machine_type", async (req, res) => {
    const data = await controllers.getMachineType(req.query.type_id)
    res.send(data).status(200)
})

Router.get("/get_checker", async (req, res) => {
    const data = await controllers.getChecker(req.query.machine_id)
    res.send(data).status(200)
})

Router.get("/get_machines", async (req, res) => {
    const data = await controllers.getMachines(req.query.type_id)
    res.send(data).status(200)
})

Router.get("/get_workers", async (req, res) => {
    const data = await controllers.getWorkers(req)
    res.send(data).status(200)
})

Router.get("/get_plans", async (req, res) => {
    const data = await controllers.getPlans(req.query.machine_id, req.query.act_code, req.query.type_id)
    res.send(data).status(200)
})

Router.get("/get_paper_status", async (req, res) => {
    const data = await controllers.getPaperStatus(req.query.plan_id)
    res.send(data).status(200)
})

Router.post("/clear_worker", async (req, res) => {
    const data = await controllers.clearWorker(req.body)
    res.send(data).status(200)
})

Router.post("/insert_header", async (req, res) => {
    const data = await controllers.insertHeader(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_timesheet", async (req, res) => {
    const data = await controllers.insertChecklist(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_qc_timesheet", async (req, res) => {
    const data = await controllers.insertChecklistQC(req.body)
    res.send(data).status(200)
})

Router.post("/insert_worker_mapping", async (req, res) => {
    const data = await controllers.addWorker(req.body)
    res.send(data).status(200)
})

Router.get("/get_emp_data", async (req, res) => {
    const data = await controllers.getEmployee(req.query.term)
    res.send(data).status(200)
})

Router.post("/remove_worker", async (req, res) => {
    const data = await controllers.removeWorker(req.body)
    res.send(data).status(200)
})

Router.post("/get_checklist_first_step", async (req, res) => {
    const data = await controllers.getChecklistFirstStep(req.body)
    res.send(data).status(200)
})

Router.post("/get_checklist_data", async (req, res) => { // สร้างใหม่ เพื่อจัดระเบียบ
    const data = await controllers.getChecklistData(req.body)
    res.send(data).status(200)
})

Router.post("/get_checklist", async (req, res) => { // อันเก่า
    const data = await controllers.getChecklist(req.body)
    res.send(data).status(200)
})

Router.get("/get_checklist_outsource_id", async (req, res) => {
    const data = await controllers.getChecklistOutsourceId()
    res.send(data).status(200)
})

// ***************************End Timesheet Header******************************

Router.get("/get_header", async (req, res) => {
    const data = await controllers.getHeader(req.query.header_id)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_item", async (req, res) => {
    const data = await controllers.insertTimesheetItem(req.body)
    res.send(data).status(200)
})

Router.post("/update_quantity", async (req, res) => {
    const data = await controllers.updateQuantity(req.body)
    res.send(data).status(200)
})

Router.get("/get_repair_item", async (req, res) => {
    const data = await controllers.getRepairItem(req.query.machine_id)
    res.send(data).status(200)
})

Router.post("/insert_ma_request", async (req, res) => {
    const data = await controllers.insertRepairRequest(req.body)
    res.send(data).status(200)
})

Router.get("/update_ma_request_again", async (req, res) => {
    const data = await controllers.updateRepairRequestAgain(req.query.ma_id)
    res.send(data).status(200)
})

Router.post("/insert_checklist_warning", async (req, res) => {
    const data = await controllers.insertChecklistWarning(req.body)
    res.send(data).status(200)
})

Router.post('/insert_checklist_warning_with_ma_request', async (req, res) => {
    const data = await controllers.insertChecklistWarningWithMaRequest(req.body)
    res.send(data).status(200)
})

Router.post("/chk_first_shift", async (req, res) => {
    const data = await controllers.checkFirstShift(req.body)
    res.send(data).status(200)
})

Router.post("/chk_first_shift_handwork_packaging", async (req, res) => {
    const data = await controllers.checkFirstShiftHandworkPackaging(req.body)
    res.send(data).status(200)
})

Router.get("/get_total_running", async (req, res) => {
    const data = await controllers.getTotalRunning(req.query.header_id)
    res.send(data).status(200)
})

Router.post("/update_timesheet_item", async (req, res) => {
    const data = await controllers.updateTimesheetItem(req.ip, req.body)
    res.send(data).status(200)
})

Router.get("/get_department", async (req, res) => {
    const data = await controllers.getDepartment(req.query.term)
    res.send(data).status(200)
})

Router.get("/get_machine_by_dep", async (req, res) => {
    const data = await controllers.getMachineByDepartment(req.query)
    res.send(data).status(200)
})

Router.get('/get_detail_oklimit_color', async (req, res) => {
    const data = await controllers.getOkLimitColorDetail(req.query.header_id)
    res.send(data).status(200)
})

Router.post('/insert_oklimit_color', async (req, res) => {
    const data = await controllers.insertOkLimitColor(req.ip, req.body)
    res.send(data).status(200)
})

Router.get('/get_problem', async (req, res) => {
    const data = await controllers.getProblem(req.query.machine_id)
    res.send(data).status(200)
})

Router.get('/get_checklist_long', async (req, res) => {
    const data = await controllers.getChecklistLong(req.query.machine_id)
    res.send(data).status(200)
})

Router.post('/get_checklist_by_qc_code', async (req, res) => {
    const data = await controllers.getChecklistByQcCode(req.body)
    res.send(data).status(200)
})


Router.get('/delete_timesheet', async (req, res) => {
    const data = await controllers.deleteTimesheet(req.query.header_id, req.query.type_id)
    res.send(data).status(200)
})

Router.get('/delete_checklist_qc', async (req, res) => {
    const data = await controllers.deleteChecklistQC(req.query.qc_code)
    res.send(data).status(200)
})

Router.post('/update_approved_emp_id_checklist_qc', async (req, res) => {
    const data = await controllers.updateApprovedEmpIDChecklistQC(req.body)
    res.send(data).status(200)
})

Router.post('/get_sup_detail', async (req, res) => {
    const data = await controllers.getDetailSupCheckColor(req.body)
    res.send(data).status(200)
})

Router.post("/update_end_timesheet", async (req, res) => {
    const data = await controllers.updateEndtimeItem(req.body)
    res.send(data).status(200)
})

Router.post("/insert_ink_usage", async (req, res) => {
    const data = await controllers.insertInkUsage(req.body)
    res.send(data).status(200)
})

Router.post("/get_request_ot_type", async (req, res) => {
    const data = await controllers.getTableOtType(req.body)
    res.send(data).status(200)
})

Router.post('/get_sup_detail', async (req, res) => {
    const data = await controllers.getDetailSupCheckColor(req.body)
    res.send(data).status(200)
})

Router.post("/insert_request_ot", async (req, res) => {
    const data = await controllers.insertRequestOt(req.ip, req.body)
    res.send(data).status(200)
})

Router.post("/delete_request_ot", async (req, res) => {
    const data = await controllers.deleteRequestOt(req.body)
    res.send(data).status(200)
})

Router.get("/get_checklist_sup", async (req, res) => {
    const data = await controllers.getChecklistSup()
    res.send(data).status(200)
})

Router.post("/get_ok_sheet_detail", async (req, res) => {
    const data = await controllers.getOkSheetDetail(req.body)
    res.send(data).status(200)
})

Router.post("/get_old_header", async (req, res) => {
    const data = await controllers.getOldHeaderTimesheet(req.body)
    res.send(data).status(200)
})

Router.post("/get_partname_sub", async (req, res) => {
    const data = await controllers.getPartnameSub(req.body)
    res.send(data).status(200)
})

Router.post("/insert_sup_check_color", async (req, res) => {
    const data = await controllers.insertSupCheckColorDetail(req.body)
    res.send(data).status(200)
})

Router.post("/insert_ok_sheet", async (req, res) => {
    const data = await controllers.insertOkSheet(req.body)
    res.send(data).status(200)
})

Router.post("/check_worker_request_ot", async (req, res) => {
    const data = await controllers.checkWorkerRequestOt(req.body)
    res.send(data).status(200)
})

Router.get("/check_emp_data", async (req, res) => {
    const data = await controllers.checkEmployeeData(req.query.term)
    res.send(data).status(200)
})

Router.get("/check_header_id", async (req, res) => {
    const data = await controllers.checkHeaderId(req.query.header_id)
    res.send(data).status(200)
})

// ***************************End Timesheet Item******************************

Router.get("/get_document_maintenance_machine", async (req, res) => {
    const data = await controllers.getDocumentMaintenanceMachine(req.query.machine_id)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_maintenance_machine", async (req, res) => {
    const data = await controllers.insertTimesheetMaintenanceMachine(req.body)
    res.send(data).status(200)
})

Router.get("/get_maintenance_machine_ma_worker", async (req, res) => {
    const data = await controllers.getMaintenanceMachineRequestWorker(req.query.ma_id)
    res.send(data).status(200)
})

Router.get("/get_timesheet_maintenance_machine", async (req, res) => {
    const data = await controllers.getTimesheetMaintenanceMachine(req.query.header_id)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_maintenance_machine_item", async (req, res) => {
    const data = await controllers.insertTimesheetMaintenanceMachineItem(req.body)
    res.send(data).status(200)
})

Router.post("/update_endtime_item_maintenance", async (req, res) => {
    const data = await controllers.updateEndtimeItemMaintenance(req.body)
    res.send(data).status(200)
})

Router.post("/end_maintenance_machine", async (req, res) => {
    const data = await controllers.endMaintenanceMachine(req.body)
    res.send(data).status(200)
})

Router.get("/update_ma_success", async (req, res) => {
    const data = await controllers.updateMaStatus(req.query.ma_id)
    res.send(data).status(200)
})

Router.post("/delete_ma_worker", async (req, res) => {
    const data = await controllers.deleteMaWorker(req.body)
    res.send(data).status(200)
})

Router.post("/add_ma_worker", async (req, res) => {
    const data = await controllers.addMaWorker(req.body)
    res.send(data).status(200)
})

Router.post("/check_ma_emp_data", async (req, res) => {
    const data = await controllers.checkMaWorker(req.body)
    res.send(data).status(200)
})

Router.get("/check_ma_end_type", async (req, res) => {
    const data = await controllers.checkMaEndType(req.query.ma_id)
    res.send(data).status(200)
})

Router.post("/get_working_status", async (req, res) => {
    const data = await controllers.getWorkingStatusWorker(req.body)
    res.send(data).status(200)
})

Router.post("/manage_checklist_outsource", async (req, res) => {
    const data = await controllers.manageChecklistOutsource(req.body)
    res.send(data).status(200)
})

Router.get("/get_checklist_outsource_detail", async (req, res) => {
    const data = await controllers.getChecklistOutsource(req.query.plan_id)
    res.send(data).status(200)
})

Router.get("/get_checklist_outsource_detail_none_update", async (req, res) => {
    const data = await controllers.getChecklistOutsourceDetailNonUpdate(req.query.plan_id)
    res.send(data).status(200)
})

Router.get("/get_checklist_paper_before_print", async (req, res) => {
    const data = await controllers.getChecklistPaperbfPrint(req.query.plan_id)
    res.send(data).status(200)
})

Router.post("/insert_checklist_paper", async (req, res) => {
    const data = await controllers.insertChecklistPaper(req.body)
    res.send(data).status(200)
})

Router.post("/update_status_pallet", async (req, res) => {
    const data = await controllers.updateStatusPallet(req.body)
    res.send(data).status(200)
})

Router.post("/manage_checklist_process_printing", async (req, res) => {
    const data = await controllers.manageChecklistProcessPrinting(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_doc_qc", async (req, res) => {
    const data = await controllers.insertDocChecklistQc(req.body)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_checklist_qc", async (req, res) => {
    const data = await controllers.insertTimesheetChecklistQc(req.body)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_checklist_qc_history", async (req, res) => {
    const data = await controllers.insertTimesheetChecklistQcHistory(req.body)
    res.send(data).status(200)
})

Router.post("/get_material_casein", async (req, res) => {
    const data = await controllers.getMaterialCaseIn(req.body)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_material_casein", async (req, res) => {
    const data = await controllers.InsertMaterialCaseIn(req.body)
    res.send(data).status(200)
})

Router.post("/get_material_casein_at_insert", async (req, res) => {
    const data = await controllers.getMaterialAtInsertCaseIn(req.body)
    res.send(data).status(200)
})

Router.post("/get_date_check_timesheet", async (req, res) => {
    const data = await controllers.getDateCheckTimesheet(req.body)
    res.send(data).status(200)
})

Router.post("/get_time_end_timesheet_item", async (req, res) => {
    const data = await controllers.getTimeEndTimesheetItem(req.body)
    res.send(data).status(200)
})

Router.post("/get_lot_color", async (req, res) => {
    const data = await controllers.getLotColor(req.body)
    res.send(data).status(200)
})

Router.post("/get_wrapping_paper", async (req, res) => {
    const data = await controllers.getWrappingPaper(req.body)
    res.send(data).status(200)
})

Router.post("/insert_wrapping_paper", async (req, res) => {
    const data = await controllers.InsertWrappingPaper(req.body)
    res.send(data).status(200)
})

Router.post("/get_timesheet_worker", async (req, res) => {
    const data = await controllers.getTimesheetWorker(req.body)
    res.send(data).status(200)
})

Router.post("/insert_timesheet_select_team", async (req, res) => {
    const data = await controllers.InsertSelectTeam(req.body)
    res.send(data).status(200)
})

Router.post("/get_data_master_handwork_type_process", async (req, res) => {
    const data = await controllers.getDataMasterProcessAndType(req.body)
    res.send(data).status(200)
})

Router.post("/get_checklist_prepare_handwork", async (req, res) => {
    const data = await controllers.getChecklistPrepareHandwork(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_prepare_handwork", async (req, res) => {
    const data = await controllers.insertChecklistPrepareHandwork(req.body)
    res.send(data).status(200)
})

Router.post("/update_delete_checklist_prepare_handwork", async (req, res) => {
    const data = await controllers.updateDeleteChecklistPrepareHandwork(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_qc_handwork", async (req, res) => {
    const data = await controllers.insertChecklistQcHandwork(req.body)
    res.send(data).status(200)
})

Router.get("/get_handwork_summary", async (req, res) => {
    const data = await controllers.getHandworkSummary(req.query.team_id)
    res.send(data).status(200)
})

Router.get("/get_fg_name", async (req, res) => {
    const data = await controllers.getFGName(req.query.jobid)
    res.send(data).status(200)
})

Router.get("/get_lot_number_by_item", async (req, res) => {
    const data = await controllers.getLotNumberByItemCode(req.query.item_code)
    res.send(data).status(200)
})

Router.post("/insert_checklist_qc_handwork_sample", async (req, res) => { // กลุ่มตัวอย่าง
    const data = await controllers.insertChecklistQcHandworkSample(req.body)
    res.send(data).status(200)
})

Router.post("/delete_checklist_qc_handwork_sample", async (req, res) => { // กลุ่มตัวอย่าง
    const data = await controllers.deleteChecklistQcHandworkSample(req.body)
    res.send(data).status(200)
})

Router.post("/get_timesheet_coating_data", async (req, res) => {
    const data = await controllers.getTimesheetCoatingData(req.body)
    res.send(data).status(200)
})

Router.post("/insert_checklist_qc_diecut", async (req, res) => {
    const data = await controllers.insertChecklistQcDiecut(req.body) //ไดคัท
    res.send(data).status(200)
})

Router.post("/insert_checklist_qc_diecut_detail", async (req, res) => {
    const data = await controllers.insertChecklistQcDiecutDetail(req.body) //ไดคัท
    res.send(data).status(200)
})

Router.post("/update_checklist_qc_diecut_row_master", async (req, res) => {
    const data = await controllers.updateChecklistQcDiecutRowMaster(req.body) //ไดคัท
    res.send(data).status(200)
})

Router.post("/update_checklist_qc_diecut_head", async (req, res) => {
    const data = await controllers.updateChecklistQcDiecutHead(req.body) //ไดคัท
    res.send(data).status(200)
})

Router.get('/pdf_checklist_qc_whtrimming', async (req, res) => {
    try {
        const data = await controllers.getPDFChecklistQCWHtrimming(req.query);
        const encodedFileName = encodeURIComponent(data.fileName); 
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${encodedFileName || 'unnamed_file'}.pdf"`,
            'Content-Length': data.pdfBuffer.length
        });

        res.status(200).end(data.pdfBuffer);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    }
});

Router.get('/pdf_checklist_qc_diecut', async (req, res) => {
    try {
        const data = await controllers.getPDFChecklistQCDiecut(req.query);
        const encodedFileName = encodeURIComponent(data.fileName); 
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${encodedFileName || 'unnamed_file'}.pdf"`,
            'Content-Length': data.pdfBuffer.length
        });

        res.status(200).end(data.pdfBuffer);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    }
});

Router.post("/insert_ok_coating", async (req, res) => {
    const data = await controllers.insertOKCoating(req.body)
    res.send(data).status(200)
});

Router.post("/insert_ok_coating_item", async (req, res) => {
    const data = await controllers.insertOKCoatingItem(req.body)
    res.send(data).status(200)
});

Router.post("/get_ok_coating", async (req, res) => {
    const data = await controllers.getOKCoating(req.body)
    res.send(data).status(200)
});

Router.get("/get_ok_coating_supervisor", async (req, res) => {
    const data = await controllers.getOKCoatingSupervisor(req.query)
    res.send(data).status(200)
});

Router.get("/get_ok_coating_number", async (req, res) => {
    const data = await controllers.getOKCoatingNumber(req.query)
    res.send(data).status(200)
});

Router.get('/pdf_ok_coating', async (req, res) => {
    try {
        const data = await controllers.getPDFOKCoating(req.query);
        const encodedFileName = encodeURIComponent(data.fileName); 
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${encodedFileName || 'unnamed_file'}.pdf"`,
            'Content-Length': data.pdfBuffer.length
        });

        res.status(200).end(data.pdfBuffer);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    }
});

Router.get('/pdf_ok_sheet', async (req, res) => {
    try {
        const data = await controllers.getPDFOKSheet({
            ok_sheet_id: req.query.ok_sheet_id
        });
        const encodedFileName = encodeURIComponent(data.fileName);
        const disposition = 'inline; filename="' + (encodedFileName || 'unnamed_file') + '.pdf"';
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Content-Type': 'application/pdf',
            'Content-Disposition': disposition,
            'Content-Length': data.pdfBuffer.length
        });

        res.status(200).end(data.pdfBuffer);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    }
});

Router.get("/get_part_info", async (req, res) => {
    const data = await controllers.getPartInfo(req.query);
    res.send(data).status(200)
});

Router.get('/pdf_checklist_prepare_machine', async (req, res) => {
    try {
        const data = await controllers.getPDFChecklistPrepareMachine(req.query);
        const encodedFileName = encodeURIComponent(data.fileName);
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Content-Type': 'application/pdf',
            'Content-Disposition': `inline; filename="${encodedFileName || 'unnamed_file'}.pdf"`,
            'Content-Length': data.pdfBuffer.length
        });

        res.status(200).end(data.pdfBuffer);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).send('Error generating PDF');
    }
});

module.exports = Router