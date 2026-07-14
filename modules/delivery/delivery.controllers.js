const mainModels = require('../main/main.models')
const mainServices = require('../main/main.services')
const deliveryModels = require('./delivery.models')
const deliveryServices = require('./delivery.services')
const uploadModels = require('../upload/upload.models')
const userModels = require('../user/user.models')

const createDocument = async (req)=>{
    const obj_number = await mainServices.setLastedNumber(req)
    const res = {
        unique_id: await mainModels.getUniqueIdModel(),
        document_number: await mainModels.getLastedNumberModel(obj_number)
    }
    return res
}

/* ---------- Delivery - Master ----------*/
const masterVehicle = async (req)=>{
    const res = {}
    res.vehicle = await deliveryModels.masterVehicleModel(req)
    res.employee = await deliveryModels.masterVehicleEmployeeModel(req)
    return res
}

const masterVehicleEmployee = async (req)=>{
    const res = await deliveryModels.masterVehicleEmployeeModel(req)
    return res
}

const masterVehicleEmployeeManage = async (req)=>{
    var res = false
    req.action === 'create' && (res = await deliveryModels.insertVehicleEmployeeModel(req))
    req.action === 'edit' && (res = await deliveryModels.updateVehicleEmployeeModel(req))
    req.action === 'delete' && (res = await deliveryModels.deleteVehicleEmployeeModel(req))
    return res
}

const masterVehicleCompany = async (req)=>{
    const res = await deliveryModels.masterVehicleCompanyModel(req)
    return res
}

const masterVehicleCompanyManage = async (req)=>{
    var res = false
    if(req.action === 'create'){
        const document = await createDocument('EPD')
        req.company_id = document.document_number
    }
    req.action === 'create' && (res = await deliveryModels.insertVehicleCompanyModel(req))
    req.action === 'edit' && (res = await deliveryModels.updateVehicleCompanyModel(req))
    return res
}

const masterVehicleLicens = async (req)=>{
    const res = await deliveryModels.masterVehicleLicensModel(req)
    return res
}

const masterVehicleLicensManage = async (req)=>{
    var res = false
    if(req.action === 'create'){
        const document = await createDocument('SUB')
        req.vh_id = document.document_number
    }
    req.action === 'create' && (res = await deliveryModels.insertVehicleLicensModel(req))
    req.action === 'edit' && (res = await deliveryModels.updateVehicleLicensModel(req))
    return res
}

const masterNonCommercial = async (req)=>{
    const res = await deliveryModels.masterNonCommercialModel(req)
    return res
}

const masterNonCommercialManage = async (req)=>{
    var res = false
    req.action === 'create' && (res = await deliveryModels.insertNonCommercialModel(req))
    req.action === 'edit' && (res = await deliveryModels.updateNonCommercialModel(req))
    return res
}

const masterFuelRate = async (req)=>{
    const res = await deliveryModels.masterFuelRateModel(req)
    return res
}


// const getRequestWorkType = async (req)=>{
//     const res = await deliveryModels.getRequestWorkTypeModel(req)
//     return res
// }

// const insertRequestWorkType = async (req)=>{
//     const res = await deliveryModels.insertRequestWorkTypeModel(req)
//     return res
// }

/* ---------- Delivery - JOB ----------*/
const getListJob = async (req)=>{
    const res = await deliveryModels.getListJobModel(req)
    return res
}

const saveWrapJOB = async (req)=>{
    const res = await deliveryModels.saveItemJOBModel(req)
    return res
}

const validateCloseJob = async (req)=>{
    const job_qty_balance = []
    req.dr_number = ""
    req.do_number = ""
    req.vehicle_licens = ""
    req.date_start = ""
    req.date_end = ""
    req.request_type = 'finish_goods'
    const dr_finish_goods = await deliveryModels.getOrderDOModel(req)
    const job_item_fg = await deliveryServices.setJobItem(dr_finish_goods)
    
    const fg_item = await deliveryModels.getFGQuantityModel(job_item_fg)
    const fg_delivery = await deliveryModels.getDeliveryFGQuantityModel(job_item_fg)
    const item_finish_goods = await deliveryServices.setJOBQuantityFG({ fg_delivery, fg_item })
    const finish_goods_qty = await deliveryServices.calculateJOBQuantity(item_finish_goods)
    job_qty_balance.push(...finish_goods_qty)

    req.request_type = 'materials'
    const dr_materials = await deliveryModels.getOrderDOModel(req)
    const job_item_materials = await deliveryServices.setJobItem(dr_materials)
    const materials_item = await deliveryModels.getMaterialsJOBModel(job_item_materials)
    const materials_delivery = await deliveryModels.getDeliveryMaterialsQuantityModel(job_item_materials)
    const item_materials = await deliveryServices.setJOBQuantityMaterials({ materials_delivery, materials_item })
    const materials_qty = await deliveryServices.calculateJOBQuantity(item_materials)
    job_qty_balance.push(...materials_qty)

    const res = await deliveryServices.validateJOBQuantity(job_qty_balance)
    return res
}

const saveCloseJob = async (req)=>{
    const res = await deliveryModels.saveCloseJobModel(req)
    return res
}
    

/* ---------- Delivery - Datalist ----------*/

const datalistJob = async (req)=>{
    const res = await deliveryModels.datalistJobModel(req)
    return res
}

const datalistDelivery = async (req)=>{
    const res = await deliveryModels.datalistDeliveryModel(req)
    return res
}

const datalistContact = async (req)=>{
    const res = await deliveryModels.datalistContactModel(req)
    return res
}

const datalistAddress = async (req)=>{
    const res = await deliveryModels.datalistAddressModel(req)
    return res
}

const datalistVehicleCompany = async (req)=>{
    const res = await deliveryModels.datalistVehicleCompanyModel(req)
    return res
}

const datalistVehicleLicens = async (req)=>{
    const res = await deliveryModels.datalistVehicleLicensModel(req)
    return res
}

/* ---------- Delivery - DR ----------*/
const getListDR = async (req)=>{
    const jobDR = await deliveryModels.getDetailJobModel(req)
    const arrayDR = await deliveryModels.getDRModel(req)
    await Promise.all(
        arrayDR.map(async (dr, i) => {
            const param = { action: 'create', dr_number: dr.dr_number }
            dr.dr_item = await deliveryModels.getDetailDRItemModel(param)
    }))
    const res = { head: jobDR, detail: arrayDR }
    return res

}

const getManageDR = async (req)=>{
    const res = {
        head: await deliveryModels.getDetailJobModel(req),
        detail: req.action === 'edit' && (await deliveryModels.getDetailDRModel(req)),
        item: req.action === 'edit' && (await deliveryModels.getDetailDRItemModel(req)),
        attachment: req.action === 'edit' && (await deliveryModels.getAttachFileModel(req)),
        edition: await deliveryModels.getFinishGoodsModel(req),
        so: await deliveryModels.getJobSOModel(req),
        address: await deliveryModels.getDRAddressModel(req)
    }
    return res
}

const saveDR = async (req)=>{
    // console.log(req)
    // return {
    //     success: true,
    //     message: 'Insert all table is successfull'
    // }
    let sendData = { ...req }
    if(req.action === 'create'){
        const document = await createDocument('DR')
        req.dr_number = document.document_number
        sendData = { ...req, unique_id: document.unique_id }
    }
    const res = await deliveryModels.saveDRModel(sendData)
    if(typeof req.file_id !== 'undefined' && res){
        await uploadModels.updateAttachFileModel(sendData)
    }
    return res
}

const deleteDR = async (req)=>{
    const count_do = await deliveryModels.countDOModel(req)
     const count_fg_issue = await deliveryModels.countPalletFGModel(req)
    if(count_do > 0){
        return {
            success: true,
            count_do: count_do,
            message: 'This DR have DO already.'
        }
    }
    if(count_fg_issue > 0){
        return {
            success: true,
            count_fg_issue: count_fg_issue,
            message: 'This DR is already associated with a dispatched pallet.'
        }
    }
    
    const res = await deliveryModels.deleteDRModel(req)
    return res
}

const getItemDR = async (req)=>{
    switch (req.request_work_type_id) {
        case '3':
            return await deliveryModels.getMaterialsModel(req)
        default:
            return await deliveryModels.getFinishGoodsModel(req)
    }
}

const getEditionDR = async (req)=>{
    const res = await deliveryModels.getFinishGoodsModel(req)
    return res
}

const saveMinorMaterials = async (req)=>{
    const minor = await deliveryModels.insertMinorMaterialsModel(req)
    req.job_id = req.materials_job_id
    const res = await deliveryModels.getMaterialsModel(req)
    return res
}

const getAttachment = async (req)=>{
    const res = await deliveryModels.getAttachFileModel(req)
    return res
}

const importTempDR = async (req)=>{
    try {
        const [success, imported, data] = await deliveryModels.importTempDRModel(req)
        if (success === 0) throw new Error(data)
        return {
            success: 1,
            imported: imported,
            data: data,
        }
    } catch (error) {
        return {
            success: 0,
            imported: 0,
            data: error.toString()
        }
    }
}

const importDR = async ()=>{
    const res = await deliveryModels.importDRModel()
    return res
}

/* ---------- Delivery - DO ----------*/
const getDRRequestDO = async (req)=>{
    let res = []
    const data_dr = await deliveryModels.getDRRequestDOModel(req)
    await Promise.all(
        data_dr.map(async (dr, i) => {
        const { dr_number, delivery_type_id, commercial_type, dr_quantity, request_work_type_id, summary_do } = dr
        dr.attachment =  await deliveryModels.getAttachFileModel({ dr_number: dr_number })
        if(commercial_type === 1  && delivery_type_id === 1){
            if(request_work_type_id == 3){
                dr.edition = await deliveryModels.getFinishGoodsModel({job_id: dr.job_id})
                res.push(dr)
            }
            if(request_work_type_id !== 3){
                dr.total_pallet_quantity = await deliveryModels.getTotalPalletRequestModel(dr_number)
                if((dr.total_pallet_quantity >= dr_quantity) || (dr.total_pallet_quantity > 0 && summary_do > 0)){
                    const dataRequest = {
                        dr_data: dr,
                        dr_pallet: await deliveryModels.getPalletRequestModel({ dr_number, pallet_type: 'DR'}),
                        do_pallet: await deliveryModels.getPalletRequestModel({ dr_number, pallet_type: 'DO'}),
                    }
                    const data = await deliveryServices.setPalletRequestDO(dataRequest)
                    res.push(...data)
                }
            }
        }else{
            const dataRequest = {
                dr_data: dr,
                dr_item: await deliveryModels.getItemRequestModel({ dr_number, item_type: 'DR'}),
                do_item: await deliveryModels.getItemRequestModel({ dr_number, item_type: 'DO'}),
            }
            const data = await deliveryServices.setItemRequestDO(dataRequest)
            data.forEach(async (item, index) =>{
                if(item.commercial_type === 2){
                    if(await deliveryServices.isDuplicateDR({response: res, dr: item}) > 0){
                        return false
                    }
                }
                res.push(item)
            })
        }
    }))
    return res
}

const getOderDO = async (req)=>{
    let res = [], data_job = []
    const data_dr = await deliveryModels.getOrderDOModel(req)
    const job_item = await deliveryServices.setJobItem(data_dr)
    if(req.request_type === 'finish_goods'){
        const fg_item = await deliveryModels.getFGQuantityModel(job_item)
        const fg_delivery = await deliveryModels.getDeliveryFGQuantityModel(job_item)
        data_job = await deliveryServices.setJOBQuantityFG({ fg_delivery, fg_item })
        await Promise.all(
            data_dr.map(async (item, i) => {
                item.attachment =  await deliveryModels.getAttachFileModel({ dr_number: item.dr_number })
                if(item.delivery_type_id === 1 && item.commercial_type === 1){
                    const data_pallet = await deliveryModels.getPalletOrderModel({ do_number: item.do_number })
                    res.push({ ...item, detail: data_pallet })
                }else{
                    res.push(item)
                }
        }))
    }
    if(req.request_type === 'materials'){
        const materials_item = await deliveryModels.getMaterialsJOBModel(job_item)
        const materials_delivery = await deliveryModels.getDeliveryMaterialsQuantityModel(job_item)
        data_job = await deliveryServices.setJOBQuantityMaterials({ materials_delivery, materials_item })
        await Promise.all(
            data_dr.map(async (dr, i) => {
                dr.attachment =  await deliveryModels.getAttachFileModel({ dr_number: dr.dr_number })
                dr.item_edition != "" && (data_dr[i].edition = await deliveryModels.getFinishGoodsModel({job_id: dr.job_id}))
                res.push(dr)
        }))
    }
    return { data: res, job: data_job }
}

const getManageDO = async (req)=>{
    const { dr_number, do_number, action, request_type } = req
    const resDR = await deliveryModels.getDetailDRModel(req)
    const resCompleteDO = await deliveryModels.getCompleteDoModel(resDR)
    const resVehicle = action === 'view' ? await deliveryModels.getVehicleModel(req) : false
    const routeID = action === 'view' ? await deliveryServices.setRouteID(resVehicle) : false
    const resRoute = action === 'view' ? await deliveryModels.getExpressWayRouteModel(routeID) : false
    const resDO = action === 'view' || action === 'edit' ? await deliveryModels.getDetailDOModel(req) : false
    const { commercial_type, delivery_type_id } = resDR
    const resDetail = request_type === 'finish_goods' && commercial_type === 1 && delivery_type_id === 1 ?
        await deliveryModels.getPalletModel({ dr_number, do_number, action }) : 
        await deliveryModels.getDetailDRItemModel({ dr_number, do_number, action })
    if(action === 'create'){
        resDR.destination = resDR.delivery_place
        //resDR.distance = 0
        const deliveryDistance = await deliveryServices.setDistanceDO([resDR])
        resDR.distance = deliveryDistance[0]
    }
    const res = {
        dr: resDR,
        do: resDO,
        detail: resDetail,
        vehicle: resVehicle,
        route: resRoute,
        complete_do: resCompleteDO
    }
    return res
}

const getVehicleRouteDO = async (req)=>{
    const res = await deliveryModels.getVehicleRouteDOModel(req)
    return res
}

const saveDO = async (req)=>{
    let sendData = { ...req }
    const route = []
    if(typeof req.vehicle_route_id !== 'undefined'){
        let number = 0
        let doc_number = ""
        let doc_number_last = ""
        await Promise.all(
        req.vehicle_route_id.map(async (r, i) => {
            if(r === 'AUTO'){
                const document = await createDocument('ROUTE')
                number = i
                doc_number = document.document_number
                if(number > 0){
                    if(doc_number_last == ""){doc_number_last = doc_number}
                    const r_format = doc_number_last.substring(0, 7)
                    const r_number = parseInt(doc_number_last.substring(7, 9)) + 1
                    const r_running = r_number.toString()
                    route.push(r_format + r_running.padStart(2, "0"))
                    doc_number_last = r_format + r_running.padStart(2, "0")
                }else{
                    route.push(doc_number)
                    doc_number_last = doc_number
                }
            }else{
                route.push(r)
            }
        }))
        req.route_id = route
    }
    sendData = { ...req }
    if(req.action === 'create'){
        const document = await createDocument('DO')
        req.do_number = document.document_number
        sendData = { ...req, unique_id: document.unique_id }
    }
    let res = await deliveryModels.saveDOModel(sendData)
    if(sendData.do_status_id > 3){
        const cost = await deliveryModels.updateDeliveryCostModel(sendData)
        res = {...res, calculateCost: cost}
    }
    return res
}

const deleteDO = async (req)=>{
    const res = await deliveryModels.deleteDOModel(req)
    return res
}

const updateDelivery = async (req)=>{
    const res = await deliveryModels.updateDeliveryModel()
    return res
}

/* ---------- Delivery - Pallet ----------*/
const getReturnPallet = async (req)=>{
    const res = await deliveryModels.getReturnPalletModel()
    return res
}

const getDeliveryPallet = async (req)=>{
    const res = await deliveryModels.getDeliveryPalletModel()
    return res
}

const saveReturnPallet = async (req)=>{
    let res = false
    if(typeof req.do_number === 'undefined'){
        res = await deliveryModels.saveReturnPalletModel(req)
    }else{
        const pallet_return = JSON.parse(req.pallet_barcode)
        req.pallet_return = pallet_return
        res = await deliveryModels.saveReturnPalletModel(req)
    }
    return res
}

/* ---------- Delivery - Report ----------*/
const getDueDelivery = async (req)=>{
    const data_dr = await deliveryModels.getDueDeliveryModel(req)
    const follower_emp = await deliveryServices.setVehicleFollower(data_dr)
    const data_follower = await userModels.getMasterUserModel({emp_id: follower_emp})
    const job_item = await deliveryServices.setJobItem(data_dr)

    const fg_item = await deliveryModels.getFGQuantityModel(job_item)
    const fg_delivery = await deliveryModels.getDeliveryFGQuantityModel(job_item)
    const fg_data_job = await deliveryServices.setJOBQuantityFG({ fg_delivery, fg_item })

    const materials_item = await deliveryModels.getMaterialsJOBModel(job_item)
    const materials_delivery = await deliveryModels.getDeliveryMaterialsQuantityModel(job_item)
    const materials_data_job = await deliveryServices.setJOBQuantityMaterials({ materials_delivery, materials_item })

    return {
        data: data_dr,
        fg_job: fg_data_job,
        materials_job: materials_data_job,
        follower: data_follower
    }
}

const getCostReport = async (req)=>{
    const res = await deliveryModels.getCostReportModel(req)
    return res
}

/* ---------- Delivery - Vehicle ----------*/
const getVehicleStatus = async (req)=>{
    const resVehicleStatus = await deliveryModels.getVehicleStatusModel(req)
    const resHoliday = await deliveryModels.getHolidayModel()
    return {
        vehicle: resVehicleStatus,
        holiday: resHoliday
    }
}

const saveVehicleStatus = async (req)=>{
    req.action === 'create' && (req.unique_id = await mainModels.getUniqueIdModel())
    const res = await deliveryModels.saveVehicleStatusModel(req)
    return res
}

const deleteVehicleStatus = async (req)=>{
    const res = await deliveryModels.deleteVehicleStatusModel(req)
    return res
}

/* ---------- Delivery - Costing ----------*/
const getDeliveryCost = async (req)=>{
    try {
        const [data, success, debug] = await deliveryModels.getDeliveryCostModel(req)
        if (success === 0) throw new Error(data)
        return {
            success: 1,
            data: data,
            debug: debug
        }
    } catch (error) {
        return {
            success: 0,
            data: error.toString()
        }
    }
}

const getDeliveryCostDO = async (req)=>{
    try {
        const [data, success, debug] = await deliveryModels.getDeliveryCostDOMI3Model(req)
        if (success === 0) throw new Error(data)
        return {
            success: 1,
            data: data,
            debug: debug
        }
    } catch (error) {
        console.log(error)
        return {
            success: 0,
            data: error.toString()
        }
    }
}

const getDeliveryCostDetail = async (req)=>{
    try {
        const [data, success, detail] = await deliveryModels.getDeliveryCostDetailModel(req)
        if (success === 0) throw new Error(data)
        return {
            success: 1,
            data: data,
            detail: detail
        }
    } catch (error) {
        return {
            success: 0,
            data: error.toString()
        }
    }
}

const updateDeliveryCostDO = async (req)=>{
    try {
        const success = await deliveryModels.updateDeliveryCostModel(req)
        if (success === false) throw new Error(success)
        return success
    } catch (error) {
        console.log(error)
        return {
            success: success,
            data: error.toString()
        }
    }
}

/* ---------- Delivery - Track ----------*/
const getTrackPackaging = async (req)=>{
    const res = await deliveryModels.getTrackPackagingModel(req)
    return res
}
const addDrItemChecked = async (req)=>{
    const res = await deliveryModels.addDrItemCheckedModel(req)
    return res
}
const deleteDrItemChecked = async (req)=>{
    const res = await deliveryModels.deleteDrItemCheckedModel(req)
    return res
}
const addDrItemRemark = async (req)=>{
    const res = await deliveryModels.addDrItemRemarkModel(req)
    return res
}
const getDateHoliday = async (req)=>{
    const res = await deliveryModels.getDateHolidayModel(req)
    return res
}

module.exports = {
    /* ---------- Delivery - Master ----------*/
    masterVehicle,
    masterVehicleEmployee, masterVehicleEmployeeManage,
    masterVehicleCompany, masterVehicleCompanyManage,
    masterVehicleLicens, masterVehicleLicensManage,
    masterNonCommercial, masterNonCommercialManage,
    masterFuelRate,
    //getRequestWorkType, //insertRequestWorkType

    /* ---------- Delivery - JOB ----------*/
    getListJob, saveWrapJOB, validateCloseJob, saveCloseJob,

    /* ---------- Delivery - Datalist ----------*/
    datalistContact, datalistAddress, datalistJob, datalistDelivery, datalistVehicleCompany, datalistVehicleLicens,

    /* ---------- Delivery - DR ----------*/
    getListDR, getManageDR, saveDR, deleteDR, getItemDR, getEditionDR, saveMinorMaterials, getAttachment, importTempDR, importDR,

    /* ---------- Delivery - DO ----------*/
    getDRRequestDO, getOderDO, getManageDO, saveDO, deleteDO, updateDelivery, getVehicleRouteDO,

    /* ---------- Delivery - Pallet ----------*/
    getReturnPallet, getDeliveryPallet, saveReturnPallet,

    /* ---------- Delivery - Report ----------*/
    getDueDelivery, getCostReport,

    /* ---------- Delivery - Vehicle ----------*/
    getVehicleStatus, saveVehicleStatus, deleteVehicleStatus,

    /* ---------- Delivery - Costing ----------*/
    getDeliveryCost, getDeliveryCostDO, getDeliveryCostDetail, updateDeliveryCostDO,

        /* ---------- Delivery - Track ----------*/
    getTrackPackaging, addDrItemChecked, deleteDrItemChecked, addDrItemRemark, getDateHoliday
}