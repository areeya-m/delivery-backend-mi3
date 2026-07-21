const Router = require('express').Router()
const controllers = require('./delivery.controllers')

/* ---------- Delivery - Master ----------*/
Router.get("/master/vehicle", async (req, res)=>{
    const data = await controllers.masterVehicle(req.query)
    res.send(data).status(200)
})

Router.get("/master/vehicle_employee", async (req, res)=>{
    const data = await controllers.masterVehicleEmployee(req.query)
    res.send(data).status(200)
})

Router.post("/master/vehicle_employee/manage", async (req, res)=>{
    const data = await controllers.masterVehicleEmployeeManage(req.body)
    res.send(data).status(200)
})

Router.get("/master/vehicle_company", async (req, res)=>{
    const data = await controllers.masterVehicleCompany(req.query)
    res.send(data).status(200)
})

Router.post("/master/vehicle_company/manage", async (req, res)=>{
    req.body.created_by = req.headers.user_account
    const data = await controllers.masterVehicleCompanyManage(req.body)
    res.send(data).status(200)
})

Router.get("/master/vehicle_licens", async (req, res)=>{
    const data = await controllers.masterVehicleLicens(req.query)
    res.send(data).status(200)
})

Router.post("/master/vehicle_licens/manage", async (req, res)=>{
    const data = await controllers.masterVehicleLicensManage(req.body)
    res.send(data).status(200)
})

Router.get("/master/non_commercial", async (req, res)=>{
    const data = await controllers.masterNonCommercial(req.query)
    res.send(data).status(200)
})

Router.post("/master/non_commercial/manage", async (req, res)=>{
    const data = await controllers.masterNonCommercialManage(req.body)
    res.send(data).status(200)
})

Router.get("/master/fuel_rate", async (req, res)=>{
    const data = await controllers.masterFuelRate(req.query)
    res.send(data).status(200)
})

Router.post("/master_data/request_work_type/view", async (req, res)=>{
    const data = await controllers.getRequestWorkType()
    res.send(data).status(200)
})

Router.post("/master_data/request_work_type/create", async (req, res)=>{
    const data = await controllers.insertRequestWorkType(req.body)
    res.send(data).status(200)
})

/* ---------- Delivery - JOB ----------*/
Router.get("/job/fetch_job", async (req, res)=>{
    const data = await controllers.getListJob(req.query)
    res.send(data).status(200)
})

Router.post("/save_wrap_job", async (req, res)=>{
    const data = await controllers.saveWrapJOB(req.body)
    res.send(data).status(200)
})

Router.get("/job/validate_close_job", async (req, res)=>{
    const data = await controllers.validateCloseJob(req.query)
    res.send(data).status(200)
})

Router.get("/job/save_close_job", async (req, res)=>{
    const data = await controllers.saveCloseJob(req.query)
    res.send(data).status(200)
})
/* ---------- Delivery - Datalist ----------*/

Router.get("/datalist/job", async (req, res)=>{
    const data = await controllers.datalistJob(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/delivery", async (req, res)=>{
    const data = await controllers.datalistDelivery(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/contact", async (req, res)=>{
    const data = await controllers.datalistContact(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/address", async (req, res)=>{
    const data = await controllers.datalistAddress(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/vehicle_company", async (req, res)=>{
    const data = await controllers.datalistVehicleCompany(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/vehicle_licens", async (req, res)=>{
    const data = await controllers.datalistVehicleLicens(req.query)
    res.send(data).status(200)
})

/* ---------- Delivery - DR ----------*/
Router.get("/dr/fetch_dr", async (req, res)=>{
    const data = await controllers.getListDR(req.query)
    res.send(data).status(200)
})

Router.get("/dr/manage", async (req, res)=>{
    const data = await controllers.getManageDR(req.query)
    res.send(data).status(200)
})

Router.post("/dr/save",  async (req, res)=>{
    const data = await controllers.saveDR(req.body)
    res.send(data).status(200)
})

Router.get("/dr/delete", async (req, res)=>{
    const data = await controllers.deleteDR(req.query)
    res.send(data).status(200)
})

Router.get('/dr/item', async (req, res)=>{
    const data = await controllers.getItemDR(req.query)
    res.send(data).status(200)
})

Router.get('/dr/edition', async (req, res)=>{
    const data = await controllers.getEditionDR(req.query)
    res.send(data).status(200)
})

Router.post("/dr/materials/save",  async (req, res)=>{
    const data = await controllers.saveMinorMaterials(req.body)
    res.send(data).status(200)
})

Router.get('/dr/attachment', async (req, res)=>{
    const data = await controllers.getAttachment(req.query)
    res.send(data).status(200)
})

Router.get("/dr/import_temp_dr", async (req, res)=>{
    const data = await controllers.importTempDR(req)
    res.send(data).status(200)
})

Router.get("/dr/import_dr", async (req, res)=>{
    const data = await controllers.importDR()
    res.send(data).status(200)
})

/* ---------- Delivery - DO ----------*/
Router.get("/do/fetch_do", async (req, res)=>{
    if(req.query.type_do === 'request'){
        const data = await controllers.getDRRequestDO(req.query)
        res.send(data).status(200)
    }
    if(req.query.type_do === 'order'){
        const data = await controllers.getOderDO(req.query)
        res.send(data).status(200)
    }
})

Router.get("/do/manage", async (req, res)=>{
    const data = await controllers.getManageDO(req.query)
    res.send(data).status(200)
})

Router.get("/do/vehicle_route", async (req, res)=>{
    const data = await controllers.getVehicleRouteDO(req.query)
    res.send(data).status(200)
})

Router.post("/do/save",  async (req, res)=>{
    const data = await controllers.saveDO(req.body)
    res.send(data).status(200)
})

Router.get("/do/delete", async (req, res)=>{
    const data = await controllers.deleteDO(req.query)
    res.send(data).status(200)
})

Router.get("/do/update_delivery", async (req, res)=>{
    const data = await controllers.updateDelivery(req.query)
    res.send(data).status(200)
})

/* ---------- Delivery - Pallet ----------*/
Router.get("/get_return_pallet", async (req, res)=>{
    const data = await controllers.getReturnPallet()
    res.send(data).status(200)
})

Router.get("/get_delivery_pallet", async (req, res)=>{
    const data = await controllers.getDeliveryPallet()
    res.send(data).status(200)
})

Router.get("/save_return_pallet", async (req, res)=>{
    const sendData = { ...req.query, updated_emp_id: req.headers.user_account }
    const data = await controllers.saveReturnPallet(sendData)
    res.send(data).status(200)
})

/* ---------- Delivery - Report ----------*/
Router.get("/report/due_delivery", async (req, res)=>{
    const data = await controllers.getDueDelivery(req.query)
    res.send(data).status(200)
})

Router.get("/report/cost_report", async (req, res)=>{
    const data = await controllers.getCostReport(req.query)
    res.send(data).status(200)
})
/* ---------- Delivery - Vehicle ----------*/
Router.get("/vehicle/get_vehicle_status", async (req, res)=>{
    const data = await controllers.getVehicleStatus(req.query)
    res.send(data).status(200)
})

Router.post("/vehicle/save_vehicle_status", async (req, res)=>{
    req.body.action === 'create' && (req.body.created_emp_id = req.headers.user_account)
    req.body.action === 'edit' && (req.body.updated_emp_id = req.headers.user_account)
    const data = await controllers.saveVehicleStatus(req.body)
    res.send(data).status(200)
})

Router.get("/vehicle/delete_vehicle_status", async (req, res)=>{
    const data = await controllers.deleteVehicleStatus(req.query)
    res.send(data).status(200)
})

/* ---------- Delivery - Costing ----------*/
Router.get("/costing/delivery_cost", async (req, res)=>{
    try {
		const data = await controllers.getDeliveryCost(req.query)
		if (data.success === 0) throw data.data
        res.send(data.data).status(200)
	} catch (data) {
		res.send(data).status(400)
	}
})

Router.get("/costing/delivery_cost_test", async (req, res)=>{
    try {
		const data = await controllers.getDeliveryCost(req.query)
		if (data.success === 0) throw data.data
        res.send(data).status(200)
	} catch (data) {
		res.send(data).status(400)
	}
})

Router.get("/costing/delivery_cost_do", async (req, res)=>{
    try {
		const data = await controllers.getDeliveryCostDO(req.query)
		if (data.success === 0) throw data.data
        res.send(data).status(200)
	} catch (data) {
		res.send(data).status(400)
	}
})

Router.get("/costing/update_delivery_cost_do", async (req, res)=>{
    try {
		const data = await controllers.updateDeliveryCostDO(req.query)
		if (data.success === 0) throw data.data
        res.send(data).status(200)
	} catch (data) {
		res.send(data).status(400)
	}
})

Router.get("/costing/delivery_cost_detail", async (req, res)=>{
    try {
		const data = await controllers.getDeliveryCostDetail(req.query)
		if (data.success === 0) throw data.data
        res.send(data).status(200)
	} catch (data) {
		res.send(data).status(400)
	}
})

/* ---------- Delivery - Track ----------*/
Router.get("/track/packaging", async (req, res)=>{
    const data = await controllers.getTrackPackaging(req.query)
    res.send(data).status(200)
})
Router.post("/track/packaging_add", async (req, res)=>{
    const data = await controllers.addDrItemChecked(req.body)
    res.send(data).status(200)
})
Router.post("/track/packaging_delete", async (req, res)=>{
    const data = await controllers.deleteDrItemChecked(req.body)
    res.send(data).status(200)
})
Router.post("/track/packaging_remark", async (req, res)=>{
    const data = await controllers.addDrItemRemark(req.body)
    res.send(data).status(200)
})
Router.get("/track/holiday", async (req, res)=>{
    const data = await controllers.getDateHoliday(req.query)
    res.send(data).status(200)
})

module.exports = Router;