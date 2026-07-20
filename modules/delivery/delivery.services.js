const axios = require('axios')
const moment = require('moment')
const numeral = require('numeral')


const setJobItem = async (req)=>{
    return `'${[...new Set(req.map(x => x.job_id))].join("','")}'`
}

const setRouteID = async (req)=>{
    return `'${[...new Set(req.map(x => x.route_id))].join("','")}'`
}

const setVehicleFollower = async (req)=>{
    const vehicle_follower_item = []
    req.forEach((item, index)=>{
        if(item.vehicle_follower){
            const vehicle_follower = JSON.parse(item.vehicle_follower)
            vehicle_follower_item.push(...vehicle_follower)
        }
    })
    return `'${[...new Set(vehicle_follower_item.map(x => x))].join("','")}'`
}

const isDuplicateDR = async (req)=>{
    const { response, dr } = req
    let item_length = 0
    if(response.length > 0){
        item_length = response.filter((u, j)=> u.dr_number === dr.dr_number).length
    }
    return item_length
}

const setPalletRequestDO = async (req)=>{
    const { dr_data, dr_pallet, do_pallet } = req, data = []
    dr_pallet.length > 0 && (data.push({ ... dr_data, do_number: '', do_quantity: '', detail: dr_pallet }))
    const do_number = [...new Set(do_pallet.map(x => x.do_number))]
    do_number.forEach((do_item, index)=>{
        const pallet = do_pallet.filter((x, i)=> x.do_number === do_item)
        total_quantity = pallet.reduce((p, x) => p + parseInt(x.pallet_quantity), 0)
        data.push({ ...dr_data, do_number: do_item, do_quantity: total_quantity, detail: pallet })
    })
    return data
}

const setItemRequestDO = async (req)=>{
    const { dr_data, dr_item, do_item } = req
    const data = [{ ... dr_data, do_number: '', do_quantity: '', detail: dr_item }]
    const do_number = [...new Set(do_item.map(x => x.do_number))]
    do_number.forEach((dd, index)=>{
        const item = do_item.filter((x, i)=> x.do_number === x)
        total_quantity = item.reduce((p, x) => p + parseInt(x.item_quantity), 0)
        data.push({ ...dr_data, do_number: dd, do_quantity: total_quantity, detail: item })
    })
    return data
}
/*
const setJOBQuantityFG = async (req)=>{
    const data = []
    const { dr, fg } = req
    dr.forEach((x, i)=>{
        const fg_index = fg.findIndex(f => f.job_id === x.job_id)
        const total_confirm_quantity = 
          dr.filter((u, j)=> u.job_id === x.job_id && u.commercial_type === 1 && u.delivery_type_id === 1)
            .map(x => x.vehicle_confirm_quantity)
        const total_return_quantity =
          dr.filter((u, j)=> u.job_id === x.job_id && u.commercial_type === 1 && u.delivery_type_id === 2)
            .map(x => x.vehicle_confirm_quantity)
        const vehicle_quantity = dr.filter((u, j)=> (x.dr_number === u.dr_number) && u.do_status_id > 3).map(x => x.vehicle_quantity)
        const dr_quantity_remain = x.dr_quantity - (vehicle_quantity.reduce((p, x) => p + parseInt(x), 0))
        const job_confirm_quantity = (total_confirm_quantity.reduce((p, x) => p + parseInt(x), 0)) - (total_return_quantity.reduce((p, x) => p + parseInt(x), 0))
        dr[i]['dr_quantity_remain'] = dr_quantity_remain
        dr[i]['fg_quantity'] = fg[fg_index]['fg_quantity']
        dr[i]['job_confirm_quantity'] = job_confirm_quantity
        data.push(dr[i])
    })
    return data
}
*/
/*
const setJOBQuantityMaterials = async (req)=>{
    const data = []
    const { dr, fg } = req
    dr.forEach((x, i)=>{
        let fg_quantity = 0
        const item = fg.filter((u, j)=> u.itid === x.itid)[0]
        const total_confirm_quantity = dr
            .filter((u, j)=> u.job_id === x.job_id && u.item_name === x.item_name && u.commercial_type === 1 && u.delivery_type_id === 1 && u.do_status_id > 3)
            .map(x => x.item_quantity_do)
        const total_return_quantity = dr
            .filter((u, j)=> u.job_id === x.job_id && u.item_name === x.item_name && u.commercial_type === 1 && u.delivery_type_id === 2 && u.do_status_id > 3)
            .map(x => x.item_quantity_do)
        if(typeof item !== 'undefined'){
            const { is_wrap, itid, partTypeID, ups, sig, qty_per_sig, total_paper, waste_press_qty, waste_afterpress_qty, waste_popup_qty } = item
            const waste_qty = (waste_press_qty + waste_afterpress_qty)
            const calculate_ups = is_wrap === 1 ? partTypeID == 9 || partTypeID == 6 ? ups : 1 : partTypeID == 6 ? ups : 1
            const calculate_sig = x.minor_id > 0 ? x.item_sig : sig
            fg_quantity = ((total_paper - (waste_qty * sig)) / sig) * calculate_ups
        }
        dr[i]['dr_quantity_remain'] = x.item_quantity_dr - (x.do_status_id > 3 ? x.item_quantity_do : 0)
        dr[i]['fg_quantity'] = fg_quantity
        dr[i]['job_confirm_quantity'] = (total_confirm_quantity.reduce((p, x) => p + parseInt(x), 0)) - (total_return_quantity.reduce((p, x) => p + parseInt(x), 0))
        data.push(dr[i])
    })
    return data
}
*/

const setJOBQuantityFG = async (req)=>{
    const data = []
    const { fg_delivery, fg_item } = req
    const job = [...new Set(fg_delivery.map(x => x.job_id))]
    job.forEach((x, y)=>{
        const data_dr = []
        const dr_job_item = fg_delivery.filter((u, v) => u.job_id === x)
        const dr = [...new Set(dr_job_item.map(a => a.dr_number))]
        dr.forEach((a, b)=>{
            const dr_item = dr_job_item.filter((c, d) => c.dr_number === a)
            const dr_confirm_quantity = dr_item.filter((u, v) => u.dr_number === a && u.do_status > 3).map(z => z.vehicle_quantity).reduce((p, q) => p + q, 0)
            data_dr.push({
                dr_number: dr_item[0].dr_number, 
                dr_quantity: parseInt(dr_item[0].dr_quantity),
                dr_confirm_quantity: dr_confirm_quantity,
            })
        })
        const fg_index = fg_item.findIndex(f => f.job_id === x)
        const job_item_complete = fg_delivery.filter((j, k) => j.job_id === x && j.commercial_type === 1 && (j.delivery_type_id === 1 || j.delivery_type_id === 3) && j.do_status > 3)
        const job_item_return = fg_delivery.filter((j, k) => j.job_id === x && j.commercial_type === 1 && j.delivery_type_id === 2 && j.do_status > 3)
        const do_complete = job_item_complete.reduce((p, q) => p + (q.vehicle_quantity - q.vehicle_reject), 0)
        const do_return = job_item_return.reduce((p, q) => p + (q.vehicle_quantity - q.vehicle_reject), 0)
        data.push({
            job_id: x,
            fg_quantity: fg_item[fg_index].fg_quantity,
            job_quantity_confirm: do_complete - do_return,
            data_dr: data_dr
        })
    })
    return data
}



const setJOBQuantityMaterials = async (req)=>{
    const data = []
    const { materials_delivery, materials_item } = req
    const job = [...new Set(materials_delivery.map(x => x.job_id))]
    job.forEach((x, y)=>{
        const data_dr = []
        const dr_job_item = materials_delivery.filter((u, v) => u.job_id === x)
        const dr = [...new Set(dr_job_item.map(a => a.dr_number))]
        dr.forEach((a, b)=>{
            const dr_item = dr_job_item.filter((c, d) => c.dr_number === a)
            const dr_confirm_quantity = dr_item.filter((u, v) => u.dr_number === a && u.do_status > 3).map(z => z.item_quantity_do).reduce((p, q) => p + q, 0)
            data_dr.push({
                dr_number: dr_item[0].dr_number, 
                dr_quantity: parseInt(dr_item[0].dr_quantity),
                dr_confirm_quantity: dr_confirm_quantity,
            })
        })
        const job_materials_item = materials_item.filter((u, j)=> u.job_id === x)
        const job_materials_delivery = materials_delivery.filter((u, j)=> u.job_id === x)
        job_materials_delivery.forEach((a, b)=>{
            let materials_quantity = 0
            const data_item = job_materials_item.filter((u, j)=> u.itid === a.itid)
            const job_item_complete = job_materials_delivery.filter((u, j)=> u.item_name === a.item_name && u.commercial_type === 1 && u.delivery_type_id === 1 && u.do_status > 3)
            const job_item_return = job_materials_delivery.filter((u, j)=> u.item_name === a.item_name && u.commercial_type === 1 && u.delivery_type_id === 2 && u.do_status > 3)
            const item_complete = job_item_complete.reduce((p, q) => p + (q.item_quantity_do), 0)
            const item_return = job_item_return.reduce((p, q) => p + (q.item_quantity_do), 0)
            if(data_item.length === 1){
                const { is_wrap, itid, partTypeID, ups, sig, qty_per_sig, total_paper, waste_press_qty, waste_afterpress_qty, waste_popup_qty } = data_item[0]
                const waste_qty = (waste_press_qty + waste_afterpress_qty)
                const calculate_sig = x.minor_id > 0 ? x.item_sig : sig
                const calculate_ups = is_wrap === 1 ? partTypeID == 9 || partTypeID == 6 ? ups : 1 : partTypeID == 6 ? ups : 1
                materials_quantity = ((total_paper - (waste_qty * sig)) / sig) * calculate_ups
            }
            job_materials_delivery[b].fg_quantity = materials_quantity
            job_materials_delivery[b].job_quantity_confirm = item_complete - item_return
        })
        data.push({
            job_id: x,
            job_materials_delivery: job_materials_delivery,
            data_dr: data_dr
        })
    })
    return data
}

const validateJOBQuantity = async (req)=>{
    return req.length > 0 ? req.every((x, i) => x <= 0) : false
}

const calculateJOBQuantity = async (req)=>{
    const data = []
    await Promise.all(
        req.map(async (item, i) => {
            typeof item.fg_quantity === 'undefined' ? 
              item.job_materials_delivery.map(async (x, y) => data.push(x.fg_quantity - x.job_quantity_confirm))
            : data.push(item.fg_quantity - item.job_quantity_confirm)
    }))
    return data
}

const filterRequestWorkTypeDR = async (req)=>{
    const item_finish_goods = req.filter(x => x.request_work_type_id !== 3)
    const item_materials = req.filter(x => x.request_work_type_id === 3)
    return { item_finish_goods, item_materials }
}

const validateDRItem = async (req)=>{
    let countFGItemNotFound = 0
    const { miFG, drItemQty, drItemName } = req
    const drItem = []
    drItemName.map((x, y) => {
        const miFGItem = miFG.filter((j, k) => j.item_name.trim() === x.trim())
        if(miFGItem.length === 1){
            drItem.push({ ...miFGItem[0], dr_quantity: parseInt(drItemQty[y]) })
        }else{
            countFGItemNotFound++
            drItem.push(false)
        }
    })
    return { drItem, countFGItemNotFound }
}

const setDistanceDO = async (req)=>{
    const deliveryDistance = []
    await Promise.all(
        req.map(async(item) => {
            const { status, data } = await axios.get(`http://192.168.5.25:4100/map?destination=${item.destination}`)
            const distance = Object.keys(data).length > 0 ? (data.distanceValue / 1000) : 0 //convert m to km
            deliveryDistance.push(distance)
        })
    )
    return deliveryDistance
}

const setVehicleMaster = async (req)=>{
    let index = 0
    const vehicleMaster = {
        fuel_consumption_rate: [],
        vehicle_weight_balance: [],
        labor_cost: [],
        weight_job: []
    }
    for(const key in vehicleMaster){
        if(Object.hasOwnProperty.call(vehicleMaster, key)){
            vehicleMaster[key] = req[index]
            index++
        }
    }
    return vehicleMaster
}

const setInfoDOMaster = async (req)=>{
    let index = 0
    const infoDO = {
        do: [],
        vehicle: [],
        weight: [],
        item: []
    }
    for(const key in infoDO){
        if(Object.hasOwnProperty.call(infoDO, key)){
            infoDO[key] = req[index]
            index++
        }
    }
    return infoDO
}

const setDRAdress = async (req)=>{
    let index = 0
    const addressDR = {
        addressThailand: [],
        addressDR: [],
        addressDefault: [],
    }
    for(const key in addressDR){
        if(Object.hasOwnProperty.call(addressDR, key)){
            addressDR[key] = req[index]
            index++
        }
    }
    return addressDR
}

const setRouteDO = async (req)=>{
    let i = 1
    const doRoute = []
    const { doItem, doDistance } = req
    const { dr_source, delivery_type_id, request_work_type_id, commercial_type } = doItem
    while (i >= 1 && i <= 2){
        let do_qty = i === 1 ? doItem.dlv_qty : doItem.dlv_qty_return // ส่งงาน + Reject
        if(dr_source == 1){
            if(commercial_type == 1 && request_work_type_id != 3 && delivery_type_id == 2){
                do_qty = i === 1 ? 0 : doItem.dlv_qty
            } // รับคืน
        } // DR-DO MI3
        const from = i === 1 ? 'SIRI' : doItem.destination
        const to = i === 1 ? doItem.destination : 'SIRI'
        doRoute.push({
            do_id: doItem.do_id,
            do_route: i,
            do_date: doItem.departure_date,
            do_qty: do_qty,
            vehicle_number: doItem.vehicle_number,
            vehicle_type_wheel: doItem.vehicle_type_wheel,
            from: from,
            to: to,
            distance: doDistance,
            weight_per_qty: doItem.weight_per_qty,
            vehicle_weight: doItem.vehicle_weight,
            fuel: doItem.fuel,
            fuel_price: doItem.fuel_price,
        })
        i++;
    }
    return doRoute
}

const calculateFuel = async (req)=>{
    let doFuel = 0
    const doRouteFuel = []
    const { doRoute, vehicleMaster, doItem, item } = req
    const { dr_source, delivery_type_id, request_work_type_id, commercial_type } = doItem
    const weight_job = vehicleMaster.weight_job[0].weight_job
    //console.log(weight_job)
    await Promise.all(
        doRoute.map(async(d) => {
            let weight_sum_qty = 0
            let weight_per_qty = d.weight_per_qty // ส่งงาน
            if(dr_source == 1){
                if(commercial_type == 1 && request_work_type_id != 3 && delivery_type_id == 2){
                    weight_per_qty = weight_job > 0 ? weight_job : 1
                }  // รับคืน
                if(commercial_type == 1 && request_work_type_id != 3 && delivery_type_id == 3){
                    weight_per_qty = weight_job > 0 ? weight_job : 1
                }  // จัดจ้างทุกกระบวนการ
                weight_sum_qty = (weight_per_qty * d.do_qty)
            } // DR-DO MI3
            if(dr_source == 2){
                weight_sum_qty = ((weight_job > 0 ? weight_job : weight_per_qty) * d.do_qty)
            } // DR-DO MI1
            const total_weight = (weight_sum_qty + d.vehicle_weight)
            const fuel_consumption_rate = vehicleMaster.fuel_consumption_rate.filter(x => x.vehicle_type_id === d.vehicle_type_wheel)
            const [fuel_consumption] = await calculateFuelConsumptionRate({ route: d, doItem, item, fuel_consumption_rate, total_weight })
            const variable_cost = ((d.distance / fuel_consumption.consumption_rate) * d.fuel_price)
            doFuel += variable_cost
            doRouteFuel.push({
                do_id: d.do_id,
                do_route: d.do_route,
                distance: d.distance,
                weight_job: weight_job,
                weight_sum_qty: weight_sum_qty,
                total_weight: total_weight,
                fuel_consumption: fuel_consumption.consumption_rate,
                variable_cost: variable_cost
            })
        })
    )
    return [doRouteFuel, doFuel]
}

const calculateFuelConsumptionRate = async (req)=>{
    const { route, doItem, item, fuel_consumption_rate, total_weight } = req
    const { dr_source, delivery_type_id, request_work_type_id, commercial_type } = doItem
    let fuel_consumption_weight_rate = fuel_consumption_rate.map(y => y.weight_rate)
    let fuel_consumption_weight = Math.max(... fuel_consumption_weight_rate)
    let validateRate = false
    if(dr_source == 2){
        validateRate = true
    }
    if(dr_source == 1){
        if(commercial_type == 1 && request_work_type_id != 3){
            validateRate = true
        }
    }
    if(validateRate){
        fuel_consumption_weight_rate = fuel_consumption_rate.filter(x => x.weight_rate < total_weight).map(y => y.weight_rate)
        fuel_consumption_weight = Math.max(... fuel_consumption_weight_rate)
    }
    //console.log(fuel_consumption_rate)
    /*
    if(commercial_type == 2){
        let nonCommercialType = [...new Set(item.map(i => i.non_commercial_type_id))]
        nonCommercialType.length > 1 && (nonCommercialType = [1])
        if(nonCommercialType[0] === 1){
            fuel_consumption_weight = Math.min(... fuel_consumption_weight_rate)
        }
        if(nonCommercialType[0] === 2 && route.do_route == 1){
            fuel_consumption_weight = Math.min(... fuel_consumption_weight_rate)
        }
    }
    */
    const [fuel_consumption] = fuel_consumption_rate.filter(x => x.weight_rate === fuel_consumption_weight)
    // console.log('Route: '+route.do_route)
    // console.log(fuel_consumption)
    return [fuel_consumption]
}

const calculateVariableCost = async (req)=>{
    const { doItem, doDistance, vehicleMaster, item } = req
    const doRoute = await setRouteDO({ doItem, doDistance })
    const [doRouteFuel, doFuel] = await calculateFuel({ doRoute, vehicleMaster, doItem, item })
    return [doRouteFuel, doFuel]
}

const calculateFixedCost = async (req)=>{
    const { tax_cost, act_cost, insurance_cost, repair_cost } = req
    const fixedCost = ((tax_cost + act_cost + insurance_cost + repair_cost) / 365.00) //Cost Per Day
    return fixedCost
}

const calculateLaborCost = async (req)=>{
    const { doItem, vehicleMaster } = req
    const { labor_cost } = vehicleMaster.labor_cost.find((item) => item.labor_cost)
    const count_emp = parseInt(doItem.count_emp) > 0 ? doItem.count_emp : 1
    const doLabor = (count_emp * labor_cost)
    return doLabor
}

const calculateCostDO = async (req)=>{
    const { doItem, variableCost, fixedCost } = req
    const deliveryCost =((doItem.express_way/doItem.countDOVehicle) + fixedCost + variableCost[1])
    return deliveryCost
}

const calculateCostJob = async (req)=>{
    const job_delivery_cost = req.reduce((p, x) => p + x.delivery_cost, 0)
    const job_labor_cost = req.reduce((p, x) => p + x.labor_cost, 0)
    return {
        delivery_cost: job_delivery_cost,
        labor_cost: job_labor_cost,
    }
}

const validateCostDO = async (req)=>{
    let exceptVehicle = [ 'XXXXV', 'XXXXY', 'XXXXZ' ]
    return exceptVehicle.includes(req.mi_vehicle_id)
}

const validateOwner = async (req)=>{
    return req.mi_owner === 'SIRI' ? true : false
}

// ─── Delivery Return Business Logic (F5–F12) ────────────────────────────────
//
// DB storage สำหรับ vehicle_reject:
//   ส่งงาน → vehicle_reject = Reject qty (user input โดยตรง)
//   รับคืน → vehicle_reject = Remaining (system คำนวณ = DR Requested – Actual)
//
// ผลคือสูตร Actual = vehicle_quantity – vehicle_reject ใช้ได้ทั้ง 2 ประเภท
// ตัวอย่าง: รับคืน 500 ครบ → vehicle_quantity=500, vehicle_reject=0, Actual=500

const DELIVERY_TYPE = { SEND: 1, RETURN: 2, OUTSOURCE: 3 }

// F5/F5b: Actual = vehicle_quantity – vehicle_reject (สูตรเดียวกันทั้ง 2 ประเภท)
const calcActualQty = (vehicle_quantity, vehicle_reject) =>
    vehicle_quantity - vehicle_reject

// F6: คำนวณ Remaining ก่อน INSERT/UPDATE (สำหรับ รับคืน เท่านั้น)
// ผลลัพธ์นี้คือค่าที่จะ store เป็น vehicle_reject
const calcRemainingToStore = (requested, actual_input) =>
    requested - actual_input

// F7: Validate Actual ที่ user กรอก (รับคืน) — ก่อนคำนวณ Remaining
const validateReturnActual = (actual, requested) => {
    if (actual < 0 || actual > requested)
        return { valid: false, message: 'จำนวนที่กรอกต้องไม่เกินจำนวนที่ระบุใน DR' }
    return { valid: true, message: '' }
}

// F8: Remark required — vehicle_reject > 0 (เงื่อนไขเดียวกันทั้ง 2 ประเภท)
// ส่งงาน: Reject > 0  /  รับคืน: Remaining > 0
const isRemarkRequired = (vehicle_reject) => vehicle_reject > 0

// F9: Delivery Status รับคืน — ดูจาก vehicle_reject (= Remaining)
// Complete: vehicle_reject = 0 (รับคืนครบ)  /  Partial: vehicle_reject > 0
const getReturnDeliveryStatus = (vehicle_reject) =>
    vehicle_reject === 0 ? 'Complete' : 'Partial'

// F11: ยอดจัดส่งสำเร็จ = SUM(ส่งงาน Actual) – SUM(รับคืน**สินค้า** Actual)
// รับ doList: [{ delivery_type_id, commercial_type, do_status, vehicle_quantity, vehicle_reject }]
// นับเฉพาะ DO ที่ do_status > 3 (Confirm แล้ว) และ commercial_type = 1 (สินค้า) เท่านั้น
// Actual = vehicle_quantity – vehicle_reject (ใช้ทั้ง 2 ประเภท)
const calcNetDelivered = (doList) => {
    const send_actual = doList
        .filter(d => d.delivery_type_id === DELIVERY_TYPE.SEND && d.commercial_type === 1 && d.do_status > 3)
        .reduce((sum, d) => sum + (d.vehicle_quantity - d.vehicle_reject), 0)
    const return_actual = doList
        .filter(d => d.delivery_type_id === DELIVERY_TYPE.RETURN && d.commercial_type === 1 && d.do_status > 3)
        .reduce((sum, d) => sum + (d.vehicle_quantity - d.vehicle_reject), 0)
    return send_actual - return_actual
}

// F12: DO Reject column — ทั้ง 2 ประเภทแสดง vehicle_reject
// ส่งงาน: vehicle_reject = Reject qty  /  รับคืน: vehicle_reject = Remaining
const calcDOReject = (vehicle_quantity, vehicle_reject, delivery_type_id) =>
    vehicle_reject

module.exports = {
    isDuplicateDR, setJobItem, 
    setRouteID, setVehicleFollower, setPalletRequestDO, setItemRequestDO,
    setJOBQuantityFG, setJOBQuantityMaterials, calculateJOBQuantity, validateJOBQuantity,
    filterRequestWorkTypeDR, validateDRItem,

    setDistanceDO, setVehicleMaster, calculateFixedCost, calculateLaborCost,
    calculateVariableCost, calculateCostDO, calculateCostJob, validateCostDO, validateOwner,
    setInfoDOMaster, setDRAdress,

    DELIVERY_TYPE,
    calcActualQty, calcRemainingToStore,
    validateReturnActual, isRemarkRequired,
    getReturnDeliveryStatus, calcNetDelivered, calcDOReject
}