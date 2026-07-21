const connection = require('../../config/connection')
const Services = require('./delivery.services')
const mainModels = require('../main/main.models')
const mainServices = require('../main/main.services')
const moment = require('moment')
const numeral = require('numeral')

/* ---------- Delivery - Master ----------*/
const masterVehicleModel = async (req, transaction)=>{
    const sql = `
        SELECT * FROM (
            SELECT
                vehicle_licens.id AS id,
                vehicle_licens.vhid AS vh_id,
                vehicle_licens.vhregno AS vh_number,
                vehicle_licens.owner AS vh_owner_id,
                vehicle_owner.comp_name AS vh_owner_name
            FROM mi.dbo.vehicle AS vehicle_licens
            LEFT JOIN mi.dbo.employeed_car_company AS vehicle_owner ON vehicle_owner.comp_id = vehicle_licens.owner
            WHERE disabled = 0
            AND vehicle_owner.comp_id IS NOT NULL
            UNION ALL
            SELECT
                vehicle_licens.id AS id,
                vehicle_licens.vhid AS vh_id,
                vehicle_licens.vhregno AS vh_number,
                vehicle_licens.vhid AS vh_owner_id,
                vehicle_licens.vhregno AS vh_owner_name
            FROM mi.dbo.vehicle AS vehicle_licens
            LEFT JOIN mi.dbo.employeed_car_company AS vehicle_owner ON vehicle_owner.comp_id = vehicle_licens.owner
            WHERE disabled = 0
            AND vehicle_licens.vhid LIKE 'XX%'
            AND vehicle_licens.vhid NOT IN ('XXXXX', 'XXXXW') 
        ) AS tb 
        ORDER BY tb.vh_id ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const masterVehicleEmployeeModel = async (req, transaction)=>{
    let wh_clause = ""
    let actived_clause = "AND vehicle_employee.actived = 1"
    req.follower == 1 && (actived_clause = "")
    if(typeof req.term === 'object'){
        if(req.term[0] != ""){
            wh_clause = `
                AND (vehicle_employee.vehicle_emp_id LIKE '%${req.term[0]}%' 
                OR hrm_employee.emp_firstname_th LIKE '%${req.term[0]}%'
                OR hrm_employee.emp_lastname_th LIKE '%${req.term[0]}%')
            `
        }
    }
    const sql = `
        SELECT
            vehicle_employee.id,
            vehicle_employee.vehicle_emp_id,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS vehicle_emp_name,
            vehicle_employee.vehicle_position_id,
            position.position_name,
            vehicle_employee.actived
        FROM DR_DO.dbo.tb_vehicle_employee AS vehicle_employee
        LEFT JOIN DR_DO.dbo.tb_master_vehicle_position AS position ON position.id = vehicle_employee.vehicle_position_id
        RIGHT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = vehicle_employee.vehicle_emp_id COLLATE Thai_CI_AS
        WHERE 1=1
        ${wh_clause}
        ${actived_clause}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertVehicleEmployeeModel = async (req, transaction) => {
    const { emp_id, position_id } = req
    const sql = `
        INSERT INTO DR_DO.dbo.tb_vehicle_employee (vehicle_emp_id, vehicle_position_id)
        VALUES ('${emp_id}', ${position_id})
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateVehicleEmployeeModel = async (req, transaction) => {
    const { emp_id, position_id } = req
    const sql = `
        UPDATE DR_DO.dbo.tb_vehicle_employee 
        SET
            vehicle_emp_id = '${emp_id}',
            vehicle_position_id = ${position_id}
        WHERE tb_vehicle_employee.vehicle_emp_id = '${emp_id}'
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteVehicleEmployeeModel = async (req, transaction) => {
    const { id, emp_id } = req
    const sql = `DELETE DR_DO.dbo.tb_vehicle_employee WHERE id = '${id}' AND vehicle_emp_id = '${emp_id}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const masterVehicleCompanyModel = async (req, transaction)=>{
    const sql = `
        SELECT
            id_no AS id,
            comp_id AS company_id,
            comp_name AS company_name,
            ISNULL(remark, '') AS company_remark
        FROM mi.dbo.employeed_car_company AS company
        WHERE 1=1
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertVehicleCompanyModel = async (req, transaction) => {
    const { company_id, company_name, company_remark, created_by } = req
    const sql = `
        INSERT INTO mi.dbo.employeed_car_company (comp_id, comp_name, remark, created_by)
        VALUES ('${company_id}', '${company_name}', '${company_remark}', ${created_by})
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateVehicleCompanyModel = async (req, transaction) => {
    const { company_id, company_name, company_remark } = req
    const sql = `
        UPDATE mi.dbo.employeed_car_company
        SET
            comp_name = '${company_name}',
            remark = '${company_remark}'
        WHERE employeed_car_company.comp_id = '${company_id}'
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const masterVehicleLicensModel = async (req, transaction)=>{
    const sql = `
        SELECT
            vehicle.id AS id,
            vehicle.vhid AS vh_id,
            vehicle.vhregno AS vh_number,
            ISNULL(vehicle.num_wheel, 0) AS vh_wheel,
            vehicle.disabled AS vh_disabled,
            company.comp_id AS vh_company_id,
            company.comp_name AS vh_company_name,
            ISNULL(company.remark, '') AS vh_company_remark
        FROM mi.dbo.vehicle AS vehicle
        LEFT JOIN mi.dbo.employeed_car_company AS company ON company.comp_id = vehicle.owner
        WHERE vehicle.status_id = 1
        AND vehicle.vhregno != 'ไม่ระบุ'
        ORDER BY vehicle.vhid ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertVehicleLicensModel = async (req, transaction) => {
    const { vh_id, vh_number, vh_company_id, vh_wheel, vh_disabled } = req
    const sql = `
        INSERT INTO mi.dbo.vehicle (vhid, vhregno, num_wheel, owner, disabled, status_id)
        VALUES ('${vh_id}', '${vh_number}', ${vh_wheel}, '${vh_company_id}', ${vh_disabled}, 1)
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateVehicleLicensModel = async (req, transaction) => {
    const { vh_id, vh_number, vh_company_id, vh_wheel, vh_disabled } = req
    const sql = `
        UPDATE mi.dbo.vehicle
        SET
            vhid = '${vh_id}',
            vhregno = '${vh_number}',
            num_wheel = '${vh_wheel}',
            owner = '${vh_company_id}',
            disabled = '${vh_disabled}'
        WHERE vehicle.vhid = '${vh_id}'
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const masterNonCommercialModel = async (req, transaction)=>{
    const sql = `
        SELECT
            tb_master_non_commercial.item_id,
            tb_master_non_commercial.item_name,
            tb_master_non_commercial.actived,
            tb_master_non_commercial.unit_id,
            tb_master_unit.unit_name,
            tb_master_non_commercial.non_commercial_type_id,
            tb_master_non_commercial_type.non_commercial_type_name
        FROM DR_DO.dbo.tb_master_non_commercial
        LEFT JOIN DR_DO.dbo.tb_master_unit ON tb_master_unit.unit_id = tb_master_non_commercial.unit_id
        LEFT JOIN DR_DO.dbo.tb_master_non_commercial_type ON tb_master_non_commercial_type.non_commercial_type_id = tb_master_non_commercial.non_commercial_type_id
        ORDER BY tb_master_non_commercial.item_id ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertNonCommercialModel = async (req, transaction) => {
    const { action, item_id, item_name, unit_id, actived } = req
    const sql = ` 
        INSERT INTO DR_DO.dbo.tb_master_non_commercial (item_name, unit_id, actived)
        VALUES ('${item_name}', ${unit_id}, ${actived})
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateNonCommercialModel = async (req, transaction) => {
    const { action, item_id, item_name, unit_id, actived } = req
    const sql = `
        UPDATE DR_DO.dbo.tb_master_non_commercial
        SET
            item_name = '${item_name}',
            unit_id = ${unit_id},
            actived = ${actived}
        WHERE item_id = ${item_id}
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const masterFuelRateModel = async (req, transaction)=>{
    let search = ""
    if(req.date_start != "" && req.date_end != ""){
        search += `WHERE effect_date BETWEEN '${req.date_start}' AND '${req.date_end}'`
    }
    const sql = `
        SELECT
            id,
            diesel, gasoline_95, ngv,
            effect_date
        FROM VEHICLE_SYSTEM.dbo.fuel_rate
        ${search}
        ORDER BY effect_date DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const masterThailandAddressModel = async (req, transaction)=>{
    const sql = `
        SELECT
            thai_province.PROVINCE_ID,
            thai_province.PROVINCE_NAME,
            thai_amphur.AMPHUR_ID,
            thai_amphur.AMPHUR_NAME,
            thai_tumbon.TUMBON_ID,
            thai_tumbon.TUMBON_NAME,
            thai_zipcode.DISTRICT_ID,
            thai_zipcode.ZIPCODE
        FROM HRM.dbo.thai_province
        INNER JOIN HRM.dbo.thai_amphur ON thai_amphur.PROVINCE_ID = thai_province.PROVINCE_ID
        INNER JOIN HRM.dbo.thai_tumbon ON thai_tumbon.AMPHUR_ID = thai_amphur.AMPHUR_ID
        INNER JOIN HRM.dbo.thai_zipcode ON thai_zipcode.PROVINCE_ID = thai_province.PROVINCE_ID
            AND thai_zipcode.AMPHUR_ID = thai_amphur.AMPHUR_ID
            AND thai_zipcode.DISTRICT_ID = thai_tumbon.TUMBON_ID
        --WHERE thai_province.PROVINCE_ID = 15
        ORDER BY
            thai_province.PROVINCE_NAME ASC,
            thai_amphur.AMPHUR_ID ASC,
            thai_tumbon.TUMBON_ID ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

/* ---------- Delivery - JOB ----------*/
const getListJobModel = async (req)=>{
    const draw    = parseInt(req.draw)   || 1
    const start   = parseInt(req.start)  || 0
    const length  = parseInt(req.length) || 50
    const searchVal = (req.search && req.search.value) ? req.search.value.replace(/'/g, "''") : ''
    const orderColIdx = (req.order && req.order[0]) ? parseInt(req.order[0].column) : 6
    const orderDir    = (req.order && req.order[0] && req.order[0].dir === 'asc') ? 'ASC' : 'DESC'

    const columnMap = [
        'mi.jobid', 'mi.job_name', 'hrm_employee.emp_firstname_th',
        'customer.custName', 'mi.qty1', 'mi.ok1',
        'mi.createDate', 'mi.goToLaos', 'mi.closedByDeliveryDept'
    ]
    const orderCol = columnMap[orderColIdx] || 'mi.createDate'

    const searchFilter = searchVal
        ? `AND (mi.jobid LIKE N'%${searchVal}%' OR mi.job_name LIKE N'%${searchVal}%' OR ISNULL(customer.custName,'') LIKE N'%${searchVal}%'
            OR ISNULL(hrm_employee.emp_firstname_th,'') LIKE N'%${searchVal}%'
            OR ISNULL(hrm_employee.emp_lastname_th,'') LIKE N'%${searchVal}%'
          )`
        : ''

    const baseFrom = `
        FROM mi.dbo.mi
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = CAST(mi.emp_id AS VARCHAR(10))
        LEFT JOIN mi.dbo.customer ON customer.custID = mi.custid
        WHERE mi.createDate >= '2024-01-01'
        AND NOT EXISTS (SELECT 1 FROM mi.dbo.mi_delivery WHERE mi_delivery.JobId = mi.jobid)
        AND mi.docType = 'job'
        AND mi.cancelJob = 0
        AND mi.deleteJob = 0
        ${searchFilter}
    `
    const sqlCount = `SELECT COUNT(*) AS total ${baseFrom}`
    const sqlData  = `
        SELECT
            mi.jobid AS job_id,
            mi.job_name,
            mi.qty1 AS job_quantity,
            ISNULL(mi.ok1, '') AS ok_date,
            mi.createDate AS created,
            mi.goToLaos AS job_laos,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS emp_name,
            ISNULL(customer.custName, '') AS customer_name,
            CAST(closedByDeliveryDept AS INT) AS close_job_delivery,
            closedByDeliveryDeptTime AS close_job_delivery_date
        ${baseFrom}
        ORDER BY ${orderCol} ${orderDir}
        OFFSET ${start} ROWS FETCH NEXT ${length} ROWS ONLY
    `
    try {
        const [countRes, dataRes] = await Promise.all([
            connection.query(sqlCount),
            connection.query(sqlData)
        ])
        return {
            draw,
            recordsTotal: countRes[0][0].total,
            recordsFiltered: countRes[0][0].total,
            data: dataRes[0]
        }
    } catch(err) {
        return { success: false, message: err }
    }
}

const getDetailJobModel = async (req, transaction)=>{
    const { job_id } = req
    const sql = `
        SELECT
            mi.jobid AS job_id,
            mi.job_name,
            mi.emp_id AS ae_emp_id,
            hrm_employee.emp_firstname_th+' '+hrm_employee.emp_lastname_th AS ae_emp_name,
            mi.custid AS customer_id,
            mi.qty1 AS quantity,
            (mi.qty1 - ISNULL(dr_request.dr_quantity, 0)) + ISNULL(dr_return.dr_quantity, 0)
            + ISNULL(do_send_rej.do_reject, 0) - ISNULL(do_return_rem.do_reject, 0) AS balance,
            mi.custid AS customer_id,
            customer.custName AS customer_name,
            mi.due1 AS due_date,
            mi.goToLaos AS is_laos,
            mi.is_wrap,
            DR_DO.dbo.fn_get_dr_source(mi.jobid) AS dr_source
        FROM mi.dbo.mi
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = CAST(mi.emp_id AS VARCHAR(10))
        LEFT JOIN mi.dbo.customer ON customer.custid = mi.custid
        OUTER APPLY (
            SELECT SUM(tb_dr_head.dr_quantity) AS dr_quantity, job_id
            FROM DR_DO.dbo.tb_dr_head
            WHERE tb_dr_head.job_id = '${job_id}'
            AND tb_dr_head.request_work_type_id <> 3
            AND tb_dr_head.commercial_type = 1
            AND tb_dr_head.delivery_type_id IN (1, 3)
            GROUP BY tb_dr_head.job_id
        ) dr_request
        OUTER APPLY (
            SELECT SUM(tb_dr_head.dr_quantity) AS dr_quantity, job_id
            FROM DR_DO.dbo.tb_dr_head
            WHERE tb_dr_head.job_id = '${job_id}'
            AND tb_dr_head.request_work_type_id <> 3
            AND tb_dr_head.commercial_type = 1
            AND tb_dr_head.delivery_type_id = 2
            GROUP BY tb_dr_head.job_id
        ) dr_return
        OUTER APPLY (
            SELECT SUM(tb_do_vehicle.vehicle_reject) AS do_reject
            FROM DR_DO.dbo.tb_do_vehicle
            LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.do_number = tb_do_vehicle.do_number
            LEFT JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = tb_do_head.dr_number
            WHERE tb_dr_head.job_id = '${job_id}'
            AND tb_dr_head.commercial_type = 1
            AND tb_dr_head.delivery_type_id IN (1, 3)
            AND tb_dr_head.request_work_type_id <> 3
            AND tb_do_head.do_status > 3
        ) do_send_rej
        OUTER APPLY (
            SELECT SUM(tb_do_vehicle.vehicle_reject) AS do_reject
            FROM DR_DO.dbo.tb_do_vehicle
            LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.do_number = tb_do_vehicle.do_number
            LEFT JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = tb_do_head.dr_number
            WHERE tb_dr_head.job_id = '${job_id}'
            AND tb_dr_head.commercial_type = 1
            AND tb_dr_head.delivery_type_id = 2
            AND tb_dr_head.request_work_type_id <> 3
            AND tb_do_head.do_status > 3
        ) do_return_rem
        WHERE mi.JobId = '${job_id}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data[0]
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const saveWrapJOBModel = async (req, transaction) => {
    const { job_id, is_wrap } = req
    const sql = `UPDATE mi.dbo.mi SET mi.is_wrap = ${is_wrap} WHERE mi.jobid = '${job_id}'`
    return await connection.query(sql)
    .then(() => {
        return true
    })
    .catch(err => {
        return false
    })
}

const saveCloseJobModel = async (req, transaction) => {
    const sql = `UPDATE mi.dbo.mi SET closedByDeliveryDept = 1, closedByDeliveryDeptTime = GETDATE() WHERE jobid = '${req.job_id}'`
    return await connection.query(sql)
    .then(() => {
        return true
    })
    .catch(err => {
        return false
    })
}

const countMajorItemModel = async (req, transaction) => {
    const { job_id } = req
    const sql = `SELECT COUNT(*) AS count_item FROM DR_DO.dbo.tb_dr_item_major WHERE job_id = '${job_id}'`
    return await connection.query(sql)
    .then(([data]) => {
        return data[0].count_item
    })
    .catch(err => {
        return false
    })
}

const insertMajorItemModel = async (req, transaction) => {
    const { job_id, is_wrap } = req
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_item_major
            (itid, item_name, part_type_id, unit_id, sig, job_id)
        SELECT
            mi_item.itid,
            mi_item.partName,
            mi_item.partTypeID,
            part_type.unit_id,
            mi_item.sig,
            mi_item.jobid
        FROM mi.dbo.mi_item
        INNER JOIN mi.dbo.mi_item_part_type AS part_type ON mi_item.partTypeID = part_type.partTypeID
        LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = part_type.unit_id
        LEFT JOIN mi.dbo.mi ON mi.jobid = mi_item.jobid
        WHERE mi_item.jobid = '${job_id}'
        AND mi_item.deleted = 0
        ORDER BY mi_item.rank ASC
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateMajorItemModel = async (req, transaction) => {
    const { job_id } = req
    const sql = `
        UPDATE DR_DO.dbo.tb_dr_item_major
            SET
                itid = mi_item.itid, 
                item_name = mi_item.partName,
                part_type_id = mi_item.partTypeID,
                unit_id = part_type.unit_id,
                sig = mi_item.sig
        FROM mi.dbo.mi_item
        INNER JOIN mi.dbo.mi_item_part_type AS part_type ON mi_item.partTypeID = part_type.partTypeID
        LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = part_type.unit_id
        LEFT JOIN mi.dbo.mi ON mi.jobid = mi_item.jobid
        WHERE mi_item.jobid = '${job_id}' AND tb_dr_item_major.job_id = '${job_id}'
        AND mi_item.deleted = 0
        AND tb_dr_item_major.itid = mi_item.itid
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertMinorMaterialsModel = async (req, transaction) => {
    let sql = ""
    for(let i = 0; i < req.materials_minor.length; i++){
        if(req.materials_minor[i] == 1){
            sql += ` INSERT INTO DR_DO.dbo.tb_dr_item_minor (item_name, part_type_id, unit_id, sig, major_id, job_id) 
            VALUES (
                '${req.materials_name[i]}', ${req.materials_part_type[i]}, ${req.materials_unit_id[i]}, ${req.materials_sig[i]}, ${req.materials_major_id[i]}, '${req.materials_job_id}'
            )`
        }
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertMinorItemModel = async (req, transaction) => {
    let sql = ""
    for(let i = 0; i < req.item_minor.length; i++){
        if(req.item_minor[i] == 1){
            sql += ` INSERT INTO DR_DO.dbo.tb_dr_item_minor (item_name, part_type_id, unit_id, sig, major_id, job_id) 
            VALUES ('${req.item_name[i]}', ${req.item_part_type[i]}, ${req.item_unit_id[i]}, ${req.item_sig[i]}, ${req.item_major_id[i]}, '${req.job_id}')`
        }
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const saveItemJOBModel = async (req)=>{
    let count_major = await countMajorItemModel(req)
    let transaction = await connection.transaction()
    return Promise.all([
        saveWrapJOBModel(req, transaction),
        count_major === 0 ? insertMajorItemModel(req, transaction) : Promise.resolve(true),
        count_major > 0 ? updateMajorItemModel(req, transaction) : Promise.resolve(true),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const getJobSOModel = async (req, transaction) => {
    const { job_id } = req
    const sql = `
        ;WITH tb_so AS (
            SELECT
                s.so_id, SUM(i.qty) AS so_qty
            FROM mi.dbo.mi_sales_order AS s
            INNER JOIN mi.dbo.mi_sales_order_item AS i ON i.so_id = s.so_id AND i.itemsotype = 0
            WHERE s.jobid = '${job_id}' AND s.isActive = 1
            GROUP BY s.so_id
        ) SELECT
            tb_so.so_id,
            tb_so.so_qty,
            COUNT(CASE WHEN d.dr_number IS NOT NULL THEN 1 END) AS count_dr_number,
            STRING_AGG(d.dr_number, ',') AS dr_number
        FROM tb_so
        LEFT JOIN DR_DO.dbo.tb_dr_so AS d ON d.so_id = tb_so.so_id AND ISNULL(d.dr_number, '') != ''
        GROUP BY tb_so.so_id, tb_so.so_qty
    `
    return await connection.query(sql)
    .then(([data]) => {
        return data
    })
    .catch(err => {
        return false
    })
}

const getAddressModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = ` SELECT * FROM DR_DO.dbo.tb_dr_address WHERE dr_number = '${dr_number}' `
    return await connection.query(sql)
    .then(([data]) => {
        return data
    })
    .catch(err => {
        return false
    })
}

const getAddressDefaultModel = async (req, transaction) => {
    const { job_id } = req
    const sql = `
        SELECT
            TOP 1 tb_dr_address.*
        FROM DR_DO.dbo.tb_dr_address
        INNER JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = tb_dr_address.dr_number
        WHERE tb_dr_head.job_id = '${job_id}'
        ORDER BY tb_dr_head.created DESC
    `
    return await connection.query(sql)
    .then(([data]) => {
        return data
    })
    .catch(err => {
        return false
    })
}

const getDRAddressModel = async (req, transaction)=>{
    return Promise.all([
        masterThailandAddressModel(req, transaction),
        getAddressModel(req, transaction),
        getAddressDefaultModel(req, transaction),
    ])
    .then((data)=>{
        return Services.setDRAdress(data)
    }).catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const importTempDRModel = async (req, transaction)=>{
    try {
        const [ success, valid, response ] = await validateDRTemplateModel(req)
        if (success === 0) throw new Error(response)
        if (success === 1 && valid === false) return [1, false, response]
        await Promise.all(
            response?.map(async ({ work_sheet_tab, work_sheet_tab_name, work_sheet_data }, index) => {
                for (let i = 0; i < work_sheet_data?.length; i++) {
                    const { success, message } = await saveImportTempDRModel(work_sheet_data[i])
                }
                // const { success, message } = await saveImportTempDRModel(work_sheet_data[index])
                if (success === 0) throw new Error(message)
        }))
        const res = await importDRModel()
        return [1, true, res]
    } catch (error) {
        throw [0, false, error]
    }
}
// const validateDRTemplateModel = async (req, transaction)=>{
//     try {
//         let data = []
//         let countFGItemErr = 0
//         await Promise.all(
//             req?.map(async ({ work_sheet_tab, work_sheet_tab_name, work_sheet_data }, index) => {
//                 for (let i = 0; i < work_sheet_data?.length; i++) {
//                     const miFG = await getFinishGoodsModel(work_sheet_data[i]) /* ส่งข้อมูล job_id ไปหา id mi_fg */
//                     const drItemQty = work_sheet_data[i].dr_item_quantity.split(", ")
//                     const drItemName = work_sheet_data[i].dr_item_name.split(", ")
//                     const { drItem, countFGItemNotFound } = await Services.validateDRItem({ miFG, drItemQty, drItemName })/* ตรวจสอบว่าข้อมูล mi_fg ตรงกับ db มัย */
//                     countFGItemErr = countFGItemErr + countFGItemNotFound
//                     work_sheet_data[i] = {
//                         ... work_sheet_data[i],
//                         item: drItem,
//                         err_work_sheet_tab: countFGItemNotFound > 0 ? work_sheet_tab: 0,
//                         err_line: countFGItemNotFound > 0 ? i + 1 : 0,
//                         work_sheet_tab: work_sheet_tab,
//                         work_sheet_tab_name: work_sheet_tab_name,
//                         unique_id: await mainModels.getUniqueIdModel()
//                     }
//                 }
//                 data.push({ work_sheet_tab, work_sheet_tab_name, work_sheet_data })
//             })            
//         )
//         if(countFGItemErr > 0) return [1, false, data]
//         return [1, true, data]
//     } catch (error) {
//         return [0, false, error]
//     }
// }
const validateDRTemplateModel = async (req, transaction)=>{
    try {
        let data = []
        let countFGItemErr = 0
        let countdrDlvTypeErr = 0
        let countdrWorkTypeErr = 0
        let checkNotFound = 0
        let checkDeliveryDate = 0
        let countDataRow = 0
        let drDlvTypeArr = [1,2]; /* ประเภทการส่ง 1 = ส่งงาน หรือ 2 = คืนงาน */
        const workType = await validatedrWorkType();
        let workTypeArr = workType.map(item => item.request_work_type_id);
        await Promise.all(
            req?.map(async ({ work_sheet_tab, work_sheet_tab_name, work_sheet_data }, index) => {
                for (let i = 0; i < work_sheet_data?.length; i++) {

                    const miFG = await getFinishGoodsModel(work_sheet_data[i]);/* ส่งข้อมูล job_id ไปหา id mi_fg */
                    const drItemQty = work_sheet_data[i].dr_item_quantity.split(",");
                    const drItemName = work_sheet_data[i].dr_item_name.split(",");
                    const drDlvType = work_sheet_data[i].delivery_type_id;
                    const drWorkType = work_sheet_data[i].request_work_type_id;
                    const deliveryDate = work_sheet_data[i].delivery_date;
                    const deliveryTime = work_sheet_data[i].delivery_time;

                    countdrDlvTypeErr = 0;
                    countdrWorkTypeErr = 0;
                    checkNotFound = 0;
                    checkDeliveryDate = 0;
                    countDataRow = 0;
                    if(Object.keys(work_sheet_data[i]).length != 13){
                        countDataRow = 1;
                    }
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)){
                        checkDeliveryDate = 1;
                    }
                    if(moment(deliveryDate+' '+ deliveryTime).format('YYYY-MM-DD HH:mm:ss') == 'Invalid date'){
                        checkDeliveryDate = 1;
                    }
                    if(!drDlvTypeArr.some(item => item == drDlvType)){ // เช็คว่าไม่ใช่ประเภทการส่ง ส่งงาน หรือคืนงาน ?
                        countdrDlvTypeErr = 1;
                    }
                    if(!workTypeArr.some(item => item == drWorkType)){// เช็คว่าเป็นประเภทงานโรงงานลาว ?
                        countdrWorkTypeErr = 1;
                    }
                    const { drItem, countFGItemNotFound } = await Services.validateDRItem({ miFG, drItemQty, drItemName })/* ตรวจสอบว่าข้อมูล mi_fg ตรงกับ db มัย */
                    countFGItemErr = countFGItemErr + countFGItemNotFound + countdrDlvTypeErr + countdrWorkTypeErr + checkDeliveryDate +countDataRow;

                    if(countFGItemNotFound > 0 || countdrDlvTypeErr == 1 || countdrWorkTypeErr == 1 || checkDeliveryDate == 1 || countDataRow == 1){
                        checkNotFound = 1;
                    }
                    work_sheet_data[i] = {
                        ... work_sheet_data[i],
                        item: drItem,
                        err_work_sheet_tab: countFGItemNotFound > 0 ? work_sheet_tab: 0,
                        err_line: checkNotFound > 0 ? i + 1 : 0,
                        work_sheet_tab: work_sheet_tab,
                        work_sheet_tab_name: work_sheet_tab_name,
                        unique_id: await mainModels.getUniqueIdModel()
                    }
                }
                data.push({ work_sheet_tab, work_sheet_tab_name, work_sheet_data })
            })
        )
        if(countFGItemErr > 0) return [1, false, data]
        return [1, true, data]
    } catch (error) {
        return [0, false, error]
    }
}

const saveImportTempDRModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        importTempDRHeadModel(req, transaction),
        importTempDRDetailModel(req, transaction),
    ])
    .then((data)=>{
        console.log(data)
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const importTempDRHeadModel = async (req, transaction) => {
    const sql = `
        INSERT INTO DR_DO.dbo.tb_temp_dr (
            unique_id, created_emp_id, delivery_type_id, commercial_type, request_work_type_id, delivery_place_type, delivery_place,
            job_id, contact_person, contact_number, source_place, remark, with_invoice,
            delivery_date, dr_quantity, dr_item_name, dr_item_quantity, work_sheet_tab, work_sheet_tab_name
        ) VALUES (
            '${req.unique_id}', '${req.created_emp_id}', ${req.delivery_type_id}, 1, ${req.request_work_type_id}, 3, '${req.delivery_place}',
            '${req.job_id}', '${req.contact_person}', '${req.contact_number}', 2, N'${String(req.remark).replace(/'/g, "''")}', ${req.with_invoice},
            '${moment(req.delivery_date+' '+ req.delivery_time).format('YYYY-MM-DD HH:mm:ss')}',
             ${numeral(req.item?.reduce((a, b) => a + b.dr_quantity, 0)).format('0')},
            '${req.dr_item_name}','${req.dr_item_quantity}',
             ${req.work_sheet_tab}, '${req.work_sheet_tab_name}'
        )
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const importTempDRDetailModel = async (req, transaction) => {
    let sql = `INSERT INTO DR_DO.dbo.tb_temp_dr_item (unique_id, item_name, item_id, item_unit_id, item_quantity)`
    for(let k = 0; k < req.item?.length; k++){
        const sqlvalues = `
            '${req.unique_id}', '${req.item[k].item_name.replace(/\'/g, "''")}', '${req.item[k].item_id}', 1,
            ${numeral(req.item[k].dr_quantity).format('0')}
        `
        sql += k > 0 ? `,(${sqlvalues})` : ` VALUES (${sqlvalues})`
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const importDRModel = async (req, transaction)=>{
    const sql = `EXEC DR_DO.dbo.sp_transfer_temp_dr`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const saveImportDRModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        importDRHeadModel(req, transaction),
        importDRDetailModel(req, transaction),
    ])
    .then((data)=>{
        console.log(data)
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const importDRHeadModel = async (req, transaction) => {
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_head (
            unique_id, created_emp_id, dr_number, delivery_type_id, commercial_type, request_work_type_id, delivery_place_type,
            job_id, contact_person, contact_number, source_place, delivery_place, remark, is_import,
            with_invoice, delivery_date, dr_quantity
        ) VALUES (
            '${req.unique_id}', '${req.created_emp_id}', '${req.dr_number}',  ${req.delivery_type_id}, 1, ${req.request_work_type_id}, 2,
            '${req.job_id}', '${req.contact_person}', '${req.contact_number}', 2, '${req.delivery_place}', N'${String(req.remark).replace(/'/g, "''")}', 1,
            ${req.with_invoice === 1 ? req.with_invoice : 'NULL'},
            '${moment(req.delivery_date+' '+ req.delivery_time).format('YYYY-MM-DD HH:mm:ss')}',
            ${numeral(req.item?.reduce((a, b) => a + b.dr_quantity, 0)).format('0')},
        )
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const importDRDetailModel = async (req, transaction) => {
    let sql = ""
    for(let i = 0; i < req.item.length; i++){
        sql += `
            INSERT INTO DR_DO.dbo.tb_dr_item (unique_id, dr_number, item_name, item_quantity, item_edition, item_id, item_unit_id
        ) VALUES ('${req.unique_id}', '${req.dr_number}', '${req.item[i].item_name.replace(/\'/g, "''")}', ${numeral(req.item[i].dr_quantity).format('0')}, '', 1, ${req.item[i].item_id})`
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

/* ---------- Delivery - Datalist ----------*/

const datalistJobModel = async (req, transaction)=>{
    const { param_do, term } = req
    let wh_clause = ""
    if(typeof term === 'object'){
        if(term[0] != ""){
            wh_clause = `
                AND (jobid LIKE '%${term[0]}%' 
                OR job_name LIKE '%${term[0]}%')
            `
        }
    }
    const sql = `
        SELECT TOP 10 jobid AS field_key, job_name AS field_show FROM mi.dbo.mi
        WHERE docType = 'job' AND jobid IS NOT NULL
        ${wh_clause}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const datalistDeliveryModel = async (req, transaction)=>{
    const { param, term } = req
    let wh_clause = "", tb_search = "tb_dr_head", field_search = "dr_number"
    if(typeof term === 'object'){
        if(param === 'do'){
            tb_search = "tb_do_head"
            field_search = "do_number"
        }
        if(term[0] != ""){
            wh_clause = `AND ${field_search} LIKE '%${term[0]}%' `
        }
    }
    const sql = `
        SELECT
            TOP 10 ${field_search} AS field_key, ${field_search} AS field_show
        FROM DR_DO.dbo.${tb_search}
        WHERE 1=1
        ${wh_clause}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const datalistAddressModel = async (req, transaction)=>{
    const { job_id, request_work_type_id, term } = req
    let wh_clause = "", sql = ""
    if(typeof term === 'object'){
        if(term[0] != ""){
            wh_clause = `
                AND (addressName LIKE '%${term[0]}%' OR fulladdr LIKE '%${term[0]}%')
            `
        }
    }
    sql = `
        SELECT
            ISNULL(addressName + ' ' + REPLACE(fulladdr,CHAR(10),'\n'),
            REPLACE(fulladdr,CHAR(10),'\n')) AS field_key,
            0 AS auto_fill
        FROM mi.dbo.customer_address
        INNER JOIN mi.dbo.vw_jobGeneralInfo AS job ON 
            CASE 
                WHEN job.custID = 'C2010020' THEN 'C2010048' 
                ELSE job.custID 
            END = customer_address.custID
        WHERE job.jobid = '${job_id}'
        AND isshipping = 1 AND customer_address.deleted != 1
        ${wh_clause}
    `
    if(request_work_type_id == 3 || request_work_type_id == 7){
        /*
        if(typeof term === 'object'){
            if(term[0] != ""){
                wh_clause = `AND source_place_address LIKE '%${term[0]}%'`
            }
        }
        */
        sql += `
        UNION
            SELECT
                source_place_address AS field_key, 1 AS auto_fill
            FROM DR_DO.dbo.tb_master_source_place
            WHERE source_place_id = ${request_work_type_id == 3 ? 3 : 2}
            ${wh_clause}
        `
    }
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const datalistContactModel = async (req, transaction)=>{
    const { job_id, term } = req
    let wh_clause = ""
    if(typeof term === 'object'){
        if(term[0] != ""){
            wh_clause = `
                AND (contactname LIKE '%${term[0]}%' 
                OR telephone LIKE '%${term[0]}%')
            `
        }
    }
    const sql = `
        SELECT
            contactname AS field_key, telephone AS field_show, mobilephone AS field_show2
        FROM mi.dbo.customer_contactperson ct
        INNER JOIN mi.dbo.vw_jobGeneralInfo j ON 
            CASE 
                WHEN j.custID = 'C2010020' THEN 'C2010048' 
                ELSE j.custID 
            END = ct.custID
        WHERE  j.jobid = '${job_id}'
        AND contactname IS NOT NULL
        ${wh_clause}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const datalistVehicleCompanyModel = async (req, transaction)=>{
    let wh_clause = ""
    if(typeof req.term === 'object'){
        if(req.term[0] != ""){
            wh_clause = `
                AND (comp_id LIKE '%${req.term[0]}%' 
                OR comp_name LIKE '%${req.term[0]}%')
            `
        }
    }
    const sql = `
        SELECT
            comp_id AS field_key,
            comp_name AS field_show
        FROM mi.dbo.employeed_car_company AS company
        WHERE 1=1
        ${wh_clause}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const datalistVehicleLicensModel = async (req, transaction)=>{
    let wh_clause = ""
    if(typeof req.term === 'object'){
        if(req.term[0] != ""){
            wh_clause = `AND vhregno LIKE '%${req.term[0]}%'`
        }
    }
    const sql = `
        SELECT
            --vehicle.vhid AS vh_id,
            vehicle.vhregno AS field_key
        FROM mi.dbo.vehicle AS vehicle
        WHERE vehicle.disabled = 0
        ${wh_clause}
        ORDER BY vehicle.vhid ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

/* ---------- Delivery - DR ----------*/
const getDRModel = async (req, transaction) => {
    const { job_id } = req
    const sql = `
        SELECT
            dr.*, total.total_delivery, total.total_reject,
            request_type_work.request_work_type_name,
            dlv_type.delivery_type_name,
            com_type.commercial_type_name,
            source_place.source_place_name, postpone.postpone_name,
            do.count_do
        FROM DR_DO.dbo.tb_dr_head AS dr
        LEFT JOIN DR_DO.dbo.tb_master_request_type_work AS request_type_work ON request_type_work.request_work_type_id = dr.request_work_type_id
        LEFT JOIN DR_DO.dbo.tb_master_delivery_type AS dlv_type ON dlv_type.delivery_type_id = dr.delivery_type_id
        LEFT JOIN DR_DO.dbo.tb_master_commercial_type AS com_type ON com_type.commercial_type_id = dr.commercial_type
        LEFT JOIN DR_DO.dbo.tb_master_source_place AS source_place ON source_place.source_place_id = dr.source_place
        LEFT JOIN DR_DO.dbo.tb_master_postpone_remark AS postpone ON postpone.postpone_id = dr.postpone_remark
        OUTER APPLY (SELECT COUNT(*) AS count_do FROM DR_DO.dbo.tb_do_head WHERE tb_do_head.dr_number = dr.dr_number) do
        OUTER APPLY (
            SELECT 
                SUM(ISNULL(vehicle_quantity, 0)) AS total_delivery,
                SUM(ISNULL(vehicle_reject, 0)) AS total_reject
            FROM DR_DO.dbo.tb_do_vehicle
            LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.do_number = tb_do_vehicle.do_number
            LEFT JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = tb_do_head.dr_number
            WHERE tb_do_head.dr_number = dr.dr_number
            AND tb_do_head.do_status > 3
            GROUP BY tb_dr_head.dr_number
        ) total
        WHERE dr.job_id = '${job_id}'
        ORDER BY dr.delivery_date DESC, dr.dr_number DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDetailDRModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `
        SELECT
            tb_dr_head.*, mi_fg.*,
            customer.custName AS customer_name,
            created_employee.emp_firstname_th +' '+ created_employee.emp_lastname_th AS created_emp_name,
            updated_employee.emp_firstname_th +' '+ updated_employee.emp_lastname_th AS updated_emp_name,
            mi.job_name,
            mi.qty1_runOn AS run_on
        FROM DR_DO.dbo.tb_dr_head
        LEFT JOIN mi.dbo.mi ON tb_dr_head.job_id = mi.jobid
        LEFT JOIN mi.dbo.customer ON customer.custid = mi.custid
        LEFT JOIN HRM.dbo.hrm_employee AS created_employee ON created_employee.emp_id = tb_dr_head.created_emp_id COLLATE Thai_CI_AS
        LEFT JOIN HRM.dbo.hrm_employee AS updated_employee ON updated_employee.emp_id = tb_dr_head.updated_emp_id COLLATE Thai_CI_AS
        OUTER APPLY (SELECT mi_fg.fg_id, mi_fg.fg_name, mi_fg.fg_quantity FROM mi.dbo.mi_fg WHERE jobID = tb_dr_head.job_id) mi_fg
        WHERE tb_dr_head.dr_number = '${dr_number}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data[0]
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDetailDRItemModel = async (req, transaction) => {
    let query_number = req.dr_number
    let query_table = 'tb_dr_item'
    let query_field = 'dr_number'
    let minor_field = 'tb_dr_item_minor.minor_id, item.item_id,'
    let minor_join = `
        LEFT JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = item.dr_number
        LEFT JOIN DR_DO.dbo.tb_dr_item_minor ON tb_dr_item_minor.item_name = item.item_name AND tb_dr_item_minor.job_id = tb_dr_head.job_id
    `
    let do_field = ""
    let do_join = ""
    let do_condition = ""
    if(typeof req.action === 'undefined'){
        if(typeof req.do_number === 'string' && req.do_number !== ""){
            query_number = req.do_number
            query_table = 'tb_do_item'
            query_field = 'do_number'
            minor_field = ""
        }
    }else{
        if(req.action === 'create' && typeof req.do_number !== 'undefined' && req.do_number !== 'null'){
            do_condition = `AND item.item_name NOT IN (SELECT item_name FROM DR_DO.dbo.tb_do_item)`
        }
        if(typeof req.do_number !== 'undefined' && req.do_number !== 'null'){
            query_number = req.do_number
            query_table = 'tb_do_item'
            query_field = 'do_number'
            minor_field = ""
            minor_join = ""
        }
        if(req.action === 'edit' && typeof req.do_number !== 'undefined' && req.do_number !== 'null'){
            query_number = req.dr_number
            query_table = 'tb_dr_item'
            query_field = 'dr_number'
            minor_field = ""
            do_field = `,CASE WHEN item.item_name = item_do.item_name THEN 1 ELSE 0 END AS is_item_do`
            do_join = `LEFT JOIN DR_DO.dbo.tb_do_item AS item_do ON item_do.item_name = item.item_name AND item_do.do_number = '${req.do_number}'`
        }
        if(req.action === 'create' && req.do_number === 'null'){
            do_condition = `
                AND item.item_name NOT IN (
                    SELECT
                        tb_do_item.item_name
                    FROM DR_DO.dbo.tb_do_item
                    LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.do_number = tb_do_item.do_number
                    LEFT JOIN DR_DO.dbo.tb_dr_head ON tb_dr_head.dr_number = tb_do_head.dr_number
                    WHERE tb_do_head.dr_number = '${query_number}'
                )
            `
        }
    }
    const sql = `
        SELECT
            item.item_name,
            item.item_quantity,
            item.item_unit_id AS unit_id,
            item.item_sig AS sig,
            item.item_part_type AS part_type_id,
            ${minor_field}
            item.item_edition,
            tb_master_unit.unit_name
            ${do_field}
        FROM DR_DO.dbo.${query_table} AS item
        LEFT JOIN DR_DO.dbo.tb_master_unit ON tb_master_unit.unit_id = item.item_unit_id
        ${minor_join}
        ${do_join}
        WHERE item.${query_field} = '${query_number}'
        ${do_condition}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getAttachFileModel = async (req, transaction)=>{
    const sql = `
        SELECT * FROM DR_DO.dbo.tb_dr_attachment WHERE dr_number = '${req.dr_number}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const deleteAttachFileModel = async (req, transaction) => {
    const sql = `DELETE DR_DO.dbo.tb_dr_attachment WHERE dr_number = '${req.dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const getFinishGoodsModel = async (req, transaction)=>{
    const sql = `
        SELECT
            mi_fg.jobid,
            1 AS unit_id,
            mi_fg.fg_id AS item_id,
            mi_fg.fg_name AS item_name,
            --fg_sum.item_quantity
            mi_fg.fg_quantity AS item_quantity
        FROM mi.dbo.mi_fg
        /* OUTER APPLY (
            SELECT SUM(mi_fg.fg_quantity) AS item_quantity FROM mi.dbo.mi_fg
            WHERE mi_fg.jobid = '${req.job_id}' GROUP BY mi_fg.jobid
        ) fg_sum */
        WHERE mi_fg.jobid = '${req.job_id}' ORDER BY mi_fg.rank ASC
    `
    return await connection.query(sql)
        .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const validatedrWorkType = async (req, transaction)=>{
    const sql = `SELECT request_work_type_id
                FROM DR_DO.dbo.tb_master_request_type_work
                WHERE request_type_id = 1`;
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getMaterialsModel = async (req, transaction)=>{
    const sql = `
            SELECT
                item_major.major_id,
                0 AS minor_id,
                item_major.item_name,
                item_major.part_type_id,
                part_type.partTypeName AS part_type_name,
                item_major.unit_id,
                unit.unit_name,
                item_major.sig
            FROM DR_DO.dbo.tb_dr_item_major AS item_major
            INNER JOIN mi.dbo.mi_item_part_type AS part_type ON item_major.part_type_id = part_type.partTypeID
            LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = item_major.unit_id
            WHERE NOT EXISTS (
                SELECT * FROM DR_DO.dbo.tb_dr_item_minor AS item_minor
                INNER JOIN mi.dbo.mi_item_part_type AS part_type ON item_minor.part_type_id = part_type.partTypeID
                LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = item_minor.unit_id
                WHERE item_minor.job_id = '${req.job_id}' AND item_minor.major_id = item_major.major_id
            ) AND item_major.job_id = '${req.job_id}'
        UNION
            SELECT
                item_minor.major_id,
                item_minor.minor_id,
                item_minor.item_name,
                item_minor.part_type_id,
                part_type.partTypeName AS part_type_name,
                item_minor.unit_id,
                unit.unit_name,
                item_minor.sig
            FROM DR_DO.dbo.tb_dr_item_minor AS item_minor
            INNER JOIN mi.dbo.mi_item_part_type AS part_type ON item_minor.part_type_id = part_type.partTypeID
            LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = item_minor.unit_id
            WHERE item_minor.job_id = '${req.job_id}'
        ORDER BY item_major.major_id ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertDRModel = async (req, transaction) => {
    // remark_coa — เก็บเฉพาะเมื่อติ๊ก COA + มีข้อความ, อื่นๆ NULL
    // escape single quote (' → '') กัน SQL injection — text มาจาก user free-input
    const remarkCoaSql = (req.is_coa && req.remark_coa)
        ? `N'${String(req.remark_coa).replace(/'/g, "''")}'`
        : 'NULL'
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_head (
            unique_id, created_emp_id, dr_number, delivery_type_id, commercial_type, request_work_type_id, delivery_place_type,
            job_id, contact_person, contact_number, source_place, delivery_place, remark, po_number,
            delivery_date, dr_quantity, is_coa, with_invoice, remark_coa
        ) VALUES (
            '${req.unique_id}', '${req.created_emp_id}', '${req.dr_number}',  ${req.delivery_type_id}, ${req.commercial_type}, ${req.request_work_type_id}, ${req.delivery_place_type_id},
            '${req.job_id}', '${req.contact_person}', '${req.contact_number}', ${req.source_place}, '${req.delivery_place}', N'${String(req.remark).replace(/'/g, "''")}', '${req.po_number}',
            '${moment(req.delivery_date,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}',
             ${numeral(req.dr_quantity).format('0')},
             ${typeof req.is_coa === 'undefined' ? 'NULL' : req.is_coa},
             ${typeof req.with_invoice === 'undefined' ? 'NULL' : req.with_invoice},
             ${remarkCoaSql}
        )
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateDRModel = async (req, transaction) => {
    // remark_coa — uncheck COA → clear remark_coa เป็น NULL เสมอ
    const remarkCoaSql = (req.is_coa && req.remark_coa)
        ? `N'${String(req.remark_coa).replace(/'/g, "''")}'`
        : 'NULL'
    const sql = `
        UPDATE DR_DO.dbo.tb_dr_head
        SET
            request_work_type_id = ${req.request_work_type_id},
            delivery_place_type = ${req.delivery_place_type_id},
            contact_person = '${req.contact_person}',
            contact_number = '${req.contact_number}',
            source_place = ${req.source_place},
            delivery_place = '${req.delivery_place}',
            remark = N'${String(req.remark).replace(/'/g, "''")}',
            postpone_remark = ${typeof req.postpone_remark === 'undefined' ? 'NULL' : req.postpone_remark},
            postpone_remark_cause = ${typeof req.postpone_remark_cause === 'undefined' ? "'"+"'" : "'"+req.postpone_remark_cause+"'"},
            po_number = '${req.po_number}',
            is_coa = ${typeof req.is_coa === 'undefined' ? 'NULL' : req.is_coa},
            remark_coa = ${remarkCoaSql},
            updated = GETDATE(),
            updated_emp_id = '${req.updated_emp_id}',
            dr_quantity = ${numeral(req.dr_quantity).format('0')},
            with_invoice = ${typeof req.with_invoice === 'undefined' ? 'NULL' : req.with_invoice},
            delivery_date = '${moment(req.delivery_date,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}'
        WHERE tb_dr_head.dr_number = '${req.dr_number}'
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertDRDetailModel = async (req, transaction) => {
    let sql = ""
    let x = 0
    for(let i = 0; i < req.item_name.length; i++){
        let edition = ""
        if(req.request_work_type_id == 3 && req.commercial_type == 1){
            if(req.item_unit_id[i] == 1){
                /*
                if(typeof req.item_edition !== 'undefined'){
                    if(typeof req.item_edition[x] !== 'undefined'){
                        if(typeof req.item_edition[x] !== 'undefined'){
                            
                            if(req.item_edition[x].length > 0){
                                edition = JSON.stringify(req.item_edition[x])
                            }
                        }

                    }
                }
                */
                typeof req.item_edition !== 'undefined' && (
                    typeof req.item_edition[x] !== 'undefined' && (
                        req.item_edition[x].length > 0 && (
                            edition = JSON.stringify(req.item_edition[x])
                        )
                    )
                )
                x++
            }
        }
        sql += ` INSERT INTO DR_DO.dbo.tb_dr_item (
            unique_id, dr_number, item_name, item_quantity, item_unit_id, item_edition, item_part_type, item_sig, item_id 
        ) VALUES (
            '${req.unique_id}', '${req.dr_number}', '${req.item_name[i].replace(/\'/g, "''")}', ${numeral(req.item_quantity[i]).format('0')}, ${req.item_unit_id[i]}, '${edition}',
            ${req.item_part_type[i] !== "" ? req.item_part_type[i] : 'NULL'}, 
            ${req.item_sig[i] !== "" ? req.item_sig[i] : 'NULL'},
            ${req.item_id[i] !== "" ? req.item_id[i] : 'NULL'}
        )`
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteDRDetailModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `DELETE DR_DO.dbo.tb_dr_item WHERE dr_number = '${dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteDRHeadModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `DELETE DR_DO.dbo.tb_dr_head WHERE dr_number = '${dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const saveDRModel = async (req)=>{
    let minor_item = req.request_work_type_id == 3 && req.commercial_type == 1 ? true : false
    let transaction = await connection.transaction()
    return Promise.all([
        req.action === 'create' ? insertDRModel(req, transaction) : Promise.resolve(true),
        req.action === 'edit' ? updateDRModel(req, transaction) : Promise.resolve(true),
        req.action === 'edit' ? deleteDRDetailModel(req, transaction) : Promise.resolve(true),
        minor_item ? insertMinorItemModel(req, transaction) : Promise.resolve(true),
        insertDRDetailModel(req, transaction),
        updateSOModel(req, transaction),
        updateAddressModel(req, transaction),
    ])
    .then((data)=>{
        console.log(data)
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const deletePalletDFModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `DELETE DR_DO.dbo.tb_dr_pallet WHERE dr_number = '${dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteDRModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        deleteDRHeadModel(req, transaction),
        deleteDRDetailModel(req, transaction),
        deleteSOModel(req, transaction),
        deleteAddressModel(req, transaction),
        deleteAttachFileModel(req),
        deletePalletDFModel(req, transaction)
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const deleteSOModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `DELETE DR_DO.dbo.tb_dr_so WHERE dr_number = '${dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertSOModel = async (req, transaction) => {
    const sql = `INSERT INTO DR_DO.dbo.tb_dr_so (so_id, dr_number, dr_source) VALUES ('${req.so_id}', '${req.dr_number}', 1)`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateSOModel = async (req)=>{
    let transaction = await connection.transaction()
    let checkSO = typeof req.so_id !== 'undefined' && req.so_id != 0 ? true : false
    return Promise.all([
        deleteSOModel(req, transaction),
        checkSO ? insertSOModel(req, transaction) : Promise.resolve(true),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return true
        }
    }).catch((err)=>{
        transaction.rollback()
        return false
    })
}

const deleteAddressModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `DELETE DR_DO.dbo.tb_dr_address WHERE dr_number = '${dr_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertAddressModel = async (req, transaction) => {
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_address
            (dr_number, province, amphur, tumbon, zipcode, address)
        VALUES
            ('${req.dr_number}', ${req.province}, ${req.amphur}, ${req.tumbon}, '${req.zipcode}', '${req.address}')
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateAddressModel = async (req)=>{
    let transaction = await connection.transaction()
    let checkDeliveryPlaceType = req.delivery_place_type_id == 2 ? true : false
    return Promise.all([
        deleteAddressModel(req, transaction),
        checkDeliveryPlaceType ? insertAddressModel(req, transaction) : Promise.resolve(true),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return true
        }
    }).catch((err)=>{
        transaction.rollback()
        return false
    })
}

/* ---------- Delivery - DO ----------*/
const getDRRequestDOModel = async (req, transaction)=>{
    let where_request_type = `AND dr.request_work_type_id <> 3`
    let field_item = "", group_item = "", outer_apply = "", search = ""
    req.job_id != "" && (search += `AND dr.job_id = '${req.job_id}'`)
    req.dr_number != "" && (search += `AND dr.dr_number = '${req.dr_number}'`)
    if(req.date_start != "" && req.date_end != ""){
        search += `AND CAST(dr.delivery_date AS DATE) BETWEEN '${req.date_start}' AND '${req.date_end}'`
    }
    if(req.request_type === 'materials'){
        where_request_type = `AND dr.request_work_type_id = 3`
        field_item = `item.item_name_dr, item.item_quantity_dr,
            CASE
                WHEN item.item_name_do IS NOT NULL THEN item.do_number
                ELSE ''
            END AS do_number,
            CASE
                WHEN item.item_name_do IS NOT NULL THEN item.do_quantity
                ELSE ''
            END AS do_quantity, 
                item.item_edition, item.item_name_do, item.item_quantity_do,`
        group_item = `item.item_name_dr, item.item_quantity_dr, item.do_number, item.do_quantity, item.item_edition, item.item_name_do, item.item_quantity_do,`
        outer_apply = `
            OUTER APPLY (
                SELECT
                    tb_dr_item.dr_number,
                    tb_dr_item.item_name AS item_name_dr,
                    tb_dr_item.item_quantity AS item_quantity_dr,
                    tb_dr_item.item_edition,
                    tb_do_head.do_number,
                    tb_do_head.do_quantity,
                tb_do_item.item_name AS item_name_do,
                tb_do_item.item_quantity AS item_quantity_do
                FROM DR_DO.dbo.tb_dr_item
                LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.dr_number = tb_dr_item.dr_number
                LEFT JOIN DR_DO.dbo.tb_do_item ON tb_do_item.item_name = tb_dr_item.item_name AND tb_do_item.do_number = tb_do_head.do_number
                WHERE tb_dr_item.dr_number = dr.dr_number
            ) item
        `
    }
    const sql = ` 
        SELECT
            dr.dr_number, dr.unique_id, dr.job_id,dr.delivery_date, dr.dr_quantity, dr.delivery_place,
            dr.with_invoice, dr.remark AS dr_remark, dr.postpone_remark AS postpone_id, dr.postpone_remark_cause,
            dr.delivery_type_id, dr.commercial_type, dr.request_work_type_id,
            ISNULL(do_sum.summary_do, '') AS summary_do,
            ${field_item}
            tb_master_delivery_type.delivery_type_name,
            tb_master_commercial_type.commercial_type_name,
            tb_master_postpone_remark.postpone_name,
            tb_master_request_type_work.request_work_type_name,
            customer.custName AS customer_name,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS ae_emp_name,
            mi.job_name
        FROM DR_DO.dbo.tb_dr_head AS dr
        LEFT JOIN DR_DO.dbo.tb_master_delivery_type ON tb_master_delivery_type.delivery_type_id = dr.delivery_type_id
        LEFT JOIN DR_DO.dbo.tb_master_commercial_type ON tb_master_commercial_type.commercial_type_id = dr.commercial_type
        LEFT JOIN DR_DO.dbo.tb_master_postpone_remark ON tb_master_postpone_remark.postpone_id = dr.postpone_remark
        LEFT JOIN DR_DO.dbo.tb_master_request_type_work ON tb_master_request_type_work.request_work_type_id= dr.request_work_type_id
        LEFT JOIN mi.dbo.mi ON mi.jobid = dr.job_id
        LEFT JOIN mi.dbo.customer ON customer.custID = mi.custid
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = CAST(mi.emp_id AS VARCHAR(10))
        OUTER APPLY (
            SELECT 
                SUM(do_quantity) AS summary_do
            FROM DR_DO.dbo.tb_do_head
            WHERE dr_number = dr.dr_number GROUP BY dr_number
        ) do_sum
        ${outer_apply}
        WHERE ISNULL(do_sum.summary_do, 0) < dr.dr_quantity
        ${where_request_type}
        ${search}
        GROUP BY
            dr.dr_number, dr.unique_id, dr.job_id,dr.delivery_date, dr.dr_quantity, dr.delivery_place,
            dr.with_invoice, dr.remark, dr.postpone_remark, dr.postpone_remark_cause, dr.created,
            dr.delivery_type_id, dr.commercial_type, dr.request_work_type_id,
            do_sum.summary_do,
            ${group_item}
            tb_master_delivery_type.delivery_type_name,
            tb_master_commercial_type.commercial_type_name,
            tb_master_postpone_remark.postpone_name,
            tb_master_request_type_work.request_work_type_name,
            customer.custName,
            hrm_employee.emp_firstname_th, hrm_employee.emp_lastname_th,
            mi.job_name
        ORDER BY dr.created DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getOrderDOModel = async (req, transaction)=>{
    let where_request_type = `AND dr.request_work_type_id <> 3`
    let field_item = "", group_item = "", outer_apply = "", search = ""
    req.job_id != "" && (search += `AND dr.job_id = '${req.job_id}'`)
    req.dr_number != "" && (search += `AND dr.dr_number = '${req.dr_number}'`)
    req.do_number != "" && (search += `AND do.do_number = '${req.do_number}'`)
    req.vehicle_licens != "" && (search += `AND vehicle.vehicle_licens = '${req.vehicle_licens}'`)
    req.do_status > 0 && (search += `AND do.do_status = ${req.do_status}`)
    if(req.date_start != "" && req.date_end != ""){
        search += `AND CAST(dr.delivery_date AS DATE) BETWEEN '${req.date_start}' AND '${req.date_end}'`
    }
    if(req.request_type === 'materials'){
        where_request_type = `AND dr.request_work_type_id = 3`
        outer_apply = `OUTER APPLY DR_DO.dbo.fn_get_item_materials(dr.job_id, dr.dr_number, do.do_number) AS item_materials`
        field_item = `
            item_materials.id,
            item_materials.item_name,
            item_materials.item_quantity_do,
            item_materials.item_quantity_dr,
            item_materials.item_sig,
            item_materials.item_edition,
            item_materials.item_part_type,
            item_materials.itid,
            item_materials.minor_id,
            item_materials.major_id,
        `
        /*
        outer_apply = `
            OUTER APPLY (
                SELECT
                    tb_do_item.id,
                    tb_do_item.item_name,
                    tb_do_item.item_quantity AS item_quantity_do,
                    tb_dr_item.item_quantity AS item_quantity_dr,
                    tb_do_item.item_sig,
                    tb_do_item.item_part_type,
                    tb_do_item.item_edition,
                    tb_dr_item_minor.minor_id,
                    tb_dr_item_major.major_id,
                    tb_dr_item_major.itid
                FROM DR_DO.dbo.tb_do_item
                LEFT JOIN DR_DO.dbo.tb_dr_item ON tb_dr_item.item_name = tb_do_item.item_name
                AND do_number = do.do_number AND dr_number = dr.dr_number
                LEFT JOIN DR_DO.dbo.tb_dr_item_minor ON tb_dr_item_minor.item_name = tb_dr_item.item_name
                LEFT JOIN DR_DO.dbo.tb_dr_item_major ON tb_dr_item_major.major_id = tb_dr_item_minor.major_id
                WHERE do_number = do.do_number
            ) item
        `*/
    }
    const sql = `
        SELECT
            dr.dr_number, dr.delivery_date, dr.dr_quantity, dr.delivery_place, dr.created,
            dr.contact_person, dr.contact_number, dr.with_invoice, dr.remark, dr.job_id,
            dr.delivery_type_id, dr.request_work_type_id, dr.commercial_type,
            do.departed, do.arrived, do.do_status,
            ISNULL(do.do_number, '') AS do_number,
            ISNULL(do.do_quantity, '') AS do_quantity,
            ISNULL(do.do_status, '') AS do_status_id,
            ISNULL(do_total.do_total_quantity, 0) AS do_total_quantity,
            /*ISNULL(do_approve.do_complete_quantity, 0) AS do_complete_quantity,*/
            ISNULL(tb_master_do_status.do_status_name, '') AS do_status_name,
            ISNULL(tb_master_do_status.do_status_class, '') AS do_status_class,
            ${field_item}
            ISNULL(vehicle.vehicle_confirm_quantity, 0) AS vehicle_confirm_quantity,
            vehicle.vehicle_owner_id,
            vehicle.vehicle_owner,
            vehicle.vehicle_licens_id,
            CASE 
                WHEN vehicle.vehicle_licens_id = 0 THEN 'ไม่ระบุ'
                ELSE vehicle.vehicle_licens
            END AS vehicle_licens,
            vehicle.vehicle_licens_execpt,
            vehicle.vehicle_driver_id,
            vehicle.vehicle_driver_name,
            vehicle.vehicle_follower,
            ISNULL(vehicle.vehicle_quantity, '') AS vehicle_quantity,
            ISNULL(vehicle.vehicle_reject, '') AS vehicle_reject,
            vehicle.vehicle_reject_remark,
            tb_master_request_type_work.request_work_type_name,
            tb_master_delivery_type.delivery_type_name,
            tb_master_commercial_type.commercial_type_name,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS ae_emp_name,
            customer.custName AS customer_name,
            CAST(mi.closedByDeliveryDept AS INT) AS close_job_delivery, 
            closedByDeliveryDeptTime AS close_job_delivery_date,
            mi.job_name, mi.custid AS customer_id
        FROM DR_DO.dbo.tb_dr_head AS dr
        LEFT JOIN DR_DO.dbo.tb_do_head AS do ON do.dr_number = dr.dr_number
        LEFT JOIN DR_DO.dbo.tb_master_do_status ON tb_master_do_status.do_status_id = do.do_status
        LEFT JOIN DR_DO.dbo.tb_master_request_type_work ON tb_master_request_type_work.request_work_type_id = dr.request_work_type_id
        LEFT JOIN DR_DO.dbo.tb_master_delivery_type ON tb_master_delivery_type.delivery_type_id = dr.delivery_type_id
        LEFT JOIN DR_DO.dbo.tb_master_commercial_type ON tb_master_commercial_type.commercial_type_id = dr.commercial_type
        LEFT JOIN mi.dbo.mi ON mi.jobid = dr.job_id
        LEFT JOIN mi.dbo.customer ON customer.custID = mi.custid
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = CAST(mi.emp_id AS VARCHAR(10))
        ${outer_apply}
        OUTER APPLY (
            SELECT SUM(do_quantity) AS do_total_quantity
            FROM DR_DO.dbo.tb_do_head WHERE dr_number = dr.dr_number
			GROUP BY dr_number
        ) do_total
        OUTER APPLY (
            SELECT SUM(do_quantity) AS do_complete_quantity
            FROM DR_DO.dbo.tb_do_head
            WHERE do_number = do.do_number AND do_status > 3
            GROUP BY do_number
        ) do_approve
        OUTER APPLY (
            SELECT
                vehicle_total.vehicle_confirm_quantity,
                tb_do_vehicle.vehicle_owner AS vehicle_owner_id,
                tb_do_vehicle.vehicle_licens AS vehicle_licens_id,
                tb_do_vehicle.vehicle_driver AS vehicle_driver_id,
                tb_do_vehicle.vehicle_follower,
                tb_do_vehicle.vehicle_quantity,
                tb_do_vehicle.vehicle_reject,
                tb_do_vehicle.vehicle_reject_remark,
                vehicle_owner.comp_name AS vehicle_owner,
                vehicle.vhregno AS vehicle_licens,
                execpt_vehicle.vhregno AS vehicle_licens_execpt,
                hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS vehicle_driver_name
            FROM DR_DO.dbo.tb_do_vehicle
            LEFT JOIN mi.dbo.employeed_car_company AS vehicle_owner ON vehicle_owner.comp_id = tb_do_vehicle.vehicle_owner
            LEFT JOIN mi.dbo.vehicle ON vehicle.owner = tb_do_vehicle.vehicle_owner AND vehicle.id = tb_do_vehicle.vehicle_licens
            LEFT JOIN mi.dbo.vehicle AS execpt_vehicle ON execpt_vehicle.vhid = tb_do_vehicle.vehicle_owner
            LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = tb_do_vehicle.vehicle_driver COLLATE Thai_CI_AS
            OUTER APPLY (
                SELECT (SUM(tb_do_vehicle.vehicle_quantity) - SUM(tb_do_vehicle.vehicle_reject)) AS vehicle_confirm_quantity
                FROM DR_DO.dbo.tb_dr_head
                LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.dr_number = dr.dr_number
                LEFT JOIN DR_DO.dbo.tb_do_vehicle ON tb_do_vehicle.do_number = tb_do_head.do_number
                WHERE tb_dr_head.dr_number = dr.dr_number AND tb_do_head.do_status > 3 
                GROUP BY tb_dr_head.dr_number
            ) vehicle_total
            WHERE do_number = do.do_number
        ) vehicle
        WHERE ISNULL(do_total.do_total_quantity, 0) >= dr.dr_quantity
        ${where_request_type}
        ${search}
        ORDER BY dr.created DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getVehicleModel = async (req, transaction) => {
    const { do_number } = req
    const sql = `
        SELECT
            vehicle_do.route_id,
            vehicle_do.vehicle_owner AS vehicle_owner_id,
            vehicle_owner.comp_name AS vehicle_owner,
            vehicle_do.vehicle_licens AS vehicle_licens_id,
            CASE 
                WHEN vehicle_do.vehicle_licens = 0 THEN 'ไม่ระบุ'
                ELSE vehicle.vhregno
            END AS vehicle_licens,
            vehicle_do.vehicle_driver AS vehicle_driver_id,
            emp_driver.emp_firstname_th +' '+ emp_driver.emp_lastname_th AS vehicle_driver_name,
            vehicle_do.vehicle_follower,
            emp_follower.emp_firstname_th +' '+ emp_follower.emp_lastname_th AS vehicle_follower_name,
            vehicle_do.vehicle_quantity, vehicle_do.created,
            vehicle_do.vehicle_reject, vehicle_do.vehicle_reject_remark,
	        vehicle_do.express_way
        FROM DR_DO.dbo.tb_do_vehicle AS vehicle_do
        LEFT JOIN mi.dbo.vehicle ON vehicle.owner = vehicle_do.vehicle_owner AND vehicle.id = vehicle_do.vehicle_licens
        LEFT JOIN mi.dbo.employeed_car_company AS vehicle_owner ON vehicle_owner.comp_id = vehicle_do.vehicle_owner
        LEFT JOIN HRM.dbo.hrm_employee AS emp_driver ON emp_driver.emp_id = vehicle_do.vehicle_driver COLLATE Thai_CI_AS
        LEFT JOIN HRM.dbo.hrm_employee AS emp_follower ON emp_follower.emp_id = vehicle_do.vehicle_follower COLLATE Thai_CI_AS
        WHERE do_number = '${do_number}'
        AND vehicle_do.vehicle_owner NOT LIKE 'XXXX%'
        UNION ALL
        SELECT
            vehicle_do.route_id,
            vehicle_do.vehicle_owner AS vehicle_owner_id,
            vehicle.vhregno AS vehicle_owner,
            vehicle_do.vehicle_licens AS vehicle_licens_id,
            NULL AS vehicle_licens,
            vehicle_do.vehicle_driver AS vehicle_driver_id,
            emp_driver.emp_firstname_th +' '+ emp_driver.emp_lastname_th AS vehicle_driver_name,
            vehicle_do.vehicle_follower,
            emp_follower.emp_firstname_th +' '+ emp_follower.emp_lastname_th AS vehicle_follower_name,
            vehicle_do.vehicle_quantity, vehicle_do.created,
            vehicle_do.vehicle_reject, vehicle_do.vehicle_reject_remark,
	        vehicle_do.express_way
        FROM DR_DO.dbo.tb_do_vehicle AS vehicle_do
        LEFT JOIN mi.dbo.vehicle ON vehicle.vhid = vehicle_do.vehicle_owner
        LEFT JOIN HRM.dbo.hrm_employee AS emp_driver ON emp_driver.emp_id = vehicle_do.vehicle_driver COLLATE Thai_CI_AS
        LEFT JOIN HRM.dbo.hrm_employee AS emp_follower ON emp_follower.emp_id = vehicle_do.vehicle_follower COLLATE Thai_CI_AS
        WHERE do_number = '${do_number}'
        AND vehicle_do.vehicle_owner LIKE 'XXXX%'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getFGQuantityModel = async (req, transaction)=>{
    const sql = `
        SELECT mi.jobid AS job_id, SUM(ISNULL(mi_fg.fg_quantity, 0)) AS fg_quantity
        FROM mi.dbo.mi_fg
		RIGHT JOIN mi.dbo.mi ON mi.jobid =  mi_fg.jobid
		WHERE mi.jobid IN (${req}) 
        GROUP BY mi.jobid
        ORDER BY mi.jobid
    `
    // SELECT jobid AS job_id, SUM(fg_quantity) AS fg_quantity
    // FROM mi.dbo.mi_fg WHERE jobid IN (${req}) 
    // GROUP BY jobid
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getMaterialsJOBModel = async (req, transaction)=>{
    const sql = `
        SELECT
            mi.jobid AS job_id, mi.is_wrap, mi_item.itid, mi_item.partName, mi_item.partTypeID,
            part_type.partTypeName, part_type.unit_id,
            unit.unit_name,
            mi_item.sig, mi_item.ups,
            mi_item.qty1 AS qty_per_sig,
            mi_item.totPaper1 AS total_paper,
            waste_press.qty1 AS waste_press_qty,
            waste_afterpress.qty1 AS waste_afterpress_qty,
            waste_popup.qty1 AS waste_popup_qty
        FROM mi.dbo.mi_item
        INNER JOIN mi.dbo.mi_item_part_type AS part_type ON mi_item.partTypeID = part_type.partTypeID
        LEFT JOIN DR_DO.dbo.tb_master_unit AS unit ON unit.unit_id = part_type.unit_id
        LEFT JOIN mi.dbo.mi ON mi.jobid = mi_item.jobid
        CROSS APPLY (
            SELECT mi_waste.qty1 FROM mi.dbo.mi_waste
            WHERE mi_waste.jobid = mi_item.jobid
            AND mi_waste.itid = mi_item.itid AND wasteid = 1
        ) waste_press
        CROSS APPLY (
            SELECT mi_waste.qty1 FROM mi.dbo.mi_waste
            WHERE mi_waste.jobid = mi_item.jobid
            AND mi_waste.itid = mi_item.itid AND wasteid = 2
        ) waste_afterpress
        CROSS APPLY (
            SELECT mi_waste.qty1 FROM mi.dbo.mi_waste
            WHERE mi_waste.jobid = mi_item.jobid
            AND mi_waste.itid = mi_item.itid AND wasteid = 3
        ) waste_popup
        WHERE mi_item.deleted = 0 AND mi_item.jobid IN (${req})
        ORDER BY mi_item.rank ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getCompleteDoModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `
        SELECT
            SUM(tb_do_head.do_quantity) AS complete_do
        FROM DR_DO.dbo.tb_dr_head
        LEFT JOIN DR_DO.dbo.tb_do_head ON tb_do_head.dr_number = tb_dr_head.dr_number
        WHERE tb_dr_head.dr_number = '${dr_number}'
        GROUP BY tb_dr_head.dr_number
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data[0].complete_do
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDetailDOModel = async (req, transaction) => {
    const { do_number } = req
    const sql = `SELECT * FROM DR_DO.dbo.tb_do_head WHERE do_number = '${do_number}'`
    return await connection.query(sql)
    .then(([data])=>{
        return data[0]
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryFGQuantityModel = async (req, transaction)=>{
    const sql = `
        SELECT
            dr.job_id,
            dr.dr_number,
            dr.dr_quantity,
            dr.delivery_type_id,
            dr.commercial_type,
            dr.request_work_type_id,
            do.do_number,
            ISNULL(do.do_status, 0) AS do_status,
            ISNULL(do.do_quantity, 0) AS do_quantity,
            ISNULL(vehicle.vehicle_quantity, 0) AS vehicle_quantity,
            ISNULL(vehicle.vehicle_reject, 0) AS vehicle_reject
        FROM DR_DO.dbo.tb_dr_head AS dr
        LEFT JOIN DR_DO.dbo.tb_do_head AS do ON do.dr_number = dr.dr_number
        LEFT JOIN DR_DO.dbo.tb_do_vehicle AS vehicle ON vehicle.do_number = do.do_number
        WHERE dr.job_id IN (${req})
        ORDER BY dr.job_id ASC, dr.dr_number ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryMaterialsQuantityModel = async (req, transaction)=>{
    const sql = `
        SELECT
            dr.job_id,
            dr.dr_number,
            dr.dr_quantity,
            dr.delivery_type_id,
            dr.commercial_type,
            dr.request_work_type_id,
            do.do_number,
            ISNULL(do.do_status, 0) AS do_status,
            ISNULL(do.do_quantity, 0) AS do_quantity,
            ISNULL(vehicle.vehicle_quantity, 0) AS vehicle_quantity,
            ISNULL(vehicle.vehicle_reject, 0) AS vehicle_reject,
            item_materials.id,
            item_materials.item_name,
            item_materials.item_quantity_do,
            item_materials.item_quantity_dr,
            item_materials.item_sig,
            item_materials.item_edition,
            item_materials.item_part_type,
            item_materials.itid,
            item_materials.minor_id,
            item_materials.major_id
        FROM DR_DO.dbo.tb_dr_head AS dr
        LEFT JOIN DR_DO.dbo.tb_do_head AS do ON do.dr_number = dr.dr_number
        LEFT JOIN DR_DO.dbo.tb_do_vehicle AS vehicle ON vehicle.do_number = do.do_number
        OUTER APPLY DR_DO.dbo.fn_get_item_materials(dr.job_id, dr.dr_number, do.do_number) AS item_materials
        WHERE dr.job_id IN (${req})
        ORDER BY dr.job_id ASC, dr.dr_number ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getVehicleRouteDOModel = async (req, transaction) => {
    const sql = `
        ;WITH tb_route AS (
            SELECT
                route.*,
                ROW_NUMBER() OVER(PARTITION BY vh_route_id ORDER BY departed ASC ) AS min_departed
            FROM DR_DO.dbo.fn_get_vehicle_route('${req.do_departed}') AS route
        ) SELECT
            r.vh_id,
            r.vh_route_id,
            r.vh_owner_id,
            r.vh_licens_id,
            r.vh_driver_id,
            r.vh_follower,
            r.do_number,
            r.departed,
           	DR_DO.dbo.fn_check_status_vehicle_route(r.vh_route_id) AS do_complete,
            CAST(r.delivery_place AS VARCHAR(MAX)) AS delivery_place,
            STRING_AGG(h.do_number, ',') AS route_do
        FROM tb_route AS r
        LEFT JOIN DR_DO.dbo.tb_do_vehicle AS v ON v.route_id = r.vh_route_id
        LEFT JOIN DR_DO.dbo.tb_do_head AS h ON h.do_number = v.do_number
        WHERE min_departed = 1
        GROUP BY
            r.vh_id, r.vh_route_id, r.vh_owner_id, r.vh_licens_id, r.vh_driver_id, r.vh_follower,
            r.do_number, r.departed, CAST(r.delivery_place AS VARCHAR(MAX))
        ORDER BY r.departed
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getExpressWayRouteModel = async (req, transaction) => {
    const sql = `
        SELECT DISTINCT route_id, express_way FROM DR_DO.dbo.tb_do_vehicle AS v
        WHERE v.route_id IN (${req})
        AND v.express_way IS NOT NULL
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const countDOModel = async (req, transaction) => {
    const { dr_number } = req
    const sql = `SELECT COUNT(*) AS count_do FROM DR_DO.dbo.tb_do_head WHERE tb_do_head.dr_number = '${dr_number}'`
    return await connection.query(sql)
    .then(([data])=>{
        return data[0].count_do
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const countPalletFGModel = async (req, transaction) => {
    const { dr_number } = req
    // console.log(req);
    
    const sql = `SELECT DR_DO.dbo.fn_get_count_pallet_issue('${dr_number}') AS count_issue`
    return await connection.query(sql)
    .then(([data])=>{
        return data[0].count_issue
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}
const countDOVehicleModel  = async (req, transaction) => {
    const { route_id } = req
    
    const sql = `SELECT DR_DO.dbo.fn_get_count_do_by_vehicle('${route_id}') AS count_do_vehicle
                `
    return await connection.query(sql)
    .then(([data])=>{
        return data[0].count_do_vehicle
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertDOModel = async (req, transaction) => {
    const sql = ` INSERT INTO DR_DO.dbo.tb_do_head (
        unique_id, do_number, dr_number, created_emp_id, do_status, do_quantity, do_weight, distance, departed, arrived
    ) VALUES (
        '${req.unique_id}', '${req.do_number}', '${req.dr_number}', '${req.created_emp_id}', ${1},
         ${numeral(req.do_quantity).format('0')},
         ${numeral(req.do_weight).format('0 0.00')},
         ${numeral(req.distance).format('0 0.00')},
        '${moment(req.departed,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}',
        '${moment(req.arrived,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}'
    ) `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateDOModel = async (req, transaction) => {
    const sql = `
        UPDATE DR_DO.dbo.tb_do_head 
        SET
            updated_emp_id = '${req.updated_emp_id}',
            do_status = ${req.do_status_id},
            updated = GETDATE(),
            departed = '${moment(req.departed,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}',
            arrived = '${moment(req.arrived,'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss')}',
            do_quantity = ${numeral(req.do_quantity).format('0')},
            do_weight = ${numeral(req.do_weight).format('0 0.00')}
        WHERE tb_do_head.do_number = '${req.do_number}'
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteDOHeadModel = async (req, transaction) => {
    const { do_number } = req
    const sql = `DELETE DR_DO.dbo.tb_do_head WHERE do_number = '${do_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertPalletDOModel = async (req, transaction) => {
    let sql = ""
    let { lasted_number, do_number, pallet_barcode } = req
    if(typeof lasted_number !== 'undefined'){
        do_number = lasted_number
    }
    pallet_barcode.forEach(pallet =>{
       sql += `INSERT INTO DR_DO.dbo.tb_do_pallet (do_number, pallet_barcode) VALUES ('${do_number}', '${pallet}')` 
    })
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deletePalletDOModel = async (req, transaction) => {
    let { do_number} = req
    let sql = `DELETE DR_DO.dbo.tb_do_pallet WHERE do_number = '${do_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertItemDOModel = async (req, transaction) => {
    let sql = ""
    let { lasted_number, do_number, unique_id, 
        pallet_barcode: item_name, 
        pallet_quantity: item_quantity, 
        pallet_unit_id: item_unit_id,
        pallet_part_type: item_part_type,
        pallet_sig: item_sig,
        pallet_edition: item_edition } = req
    typeof lasted_number !== 'undefined' && (do_number = lasted_number)
    item_name.forEach((name, i) =>{
        sql += `INSERT INTO DR_DO.dbo.tb_do_item (
            unique_id, do_number, item_name, item_quantity, item_unit_id, item_edition, item_part_type, item_sig)
        VALUES (
            '${unique_id}', '${do_number}', '${name}', ${item_quantity[i]},
            ${item_unit_id[i] !== "" ? item_unit_id[i] : 'NULL'},
            '${item_edition[i] !== "" ? item_edition[i] : ''}',
            ${item_part_type[i] !== "" ? item_part_type[i] : 'NULL'},
            ${item_sig[i] !== "" ? item_sig[i] : 'NULL'}
        )`
    })
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteItemDOModel = async (req, transaction) => {
    let { do_number} = req
    let sql = `DELETE DR_DO.dbo.tb_do_item WHERE do_number = '${do_number}'`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertVehicleModel = async (req, transaction) => {
    let sql = "", x = 0
    let insert_express_way = 'NULL'
    let insert_vehicle_reject = 'NULL'
    let insert_vehicle_reject_remark = ''
    for(let i = 0; i < req.vehicle_owner_id.length; i++){
        let vehicle_follower = ""
        let vehicle_except = req.vehicle_owner_id[i].indexOf('XXXX')
        if(typeof req.vehicle_reject !== 'undefined'){
            if(typeof req.vehicle_reject[i] !== 'undefined'){
                insert_vehicle_reject = numeral(req.vehicle_reject[i]).format('0 0.00')
            }
            if(typeof req.vehicle_reject_remark[i] !== 'undefined' && typeof req.vehicle_reject_remark[i] === 'string'){
                insert_vehicle_reject_remark = req.vehicle_reject_remark[i]
            }
        }
        if(typeof req.vehicle_follower !== 'undefined' && typeof req.vehicle_follower[i] !== 'undefined'){
            if(req.vehicle_follower[i].length > 0){
                if(req.vehicle_follower[i].length === 1 && req.vehicle_follower[i] > 0){
                    vehicle_follower = JSON.stringify(req.vehicle_follower[i])
                }
                if(req.vehicle_follower[i].length > 1){
                    vehicle_follower = JSON.stringify(req.vehicle_follower[i])
                }
            }
        }
        if(typeof req.vehicle_express_way !== 'undefined'){
            if(typeof req.vehicle_express_way[i] !== 'undefined'){
                insert_express_way = numeral(req.vehicle_express_way[i]).format('0 0.00')
            }
        }

        sql += ` INSERT INTO DR_DO.dbo.tb_do_vehicle(
            do_number, route_id, vehicle_owner, vehicle_driver, vehicle_follower, vehicle_licens,
            vehicle_quantity,vehicle_reject, vehicle_reject_remark, express_way
        ) VALUES (
            '${req.do_number}', '${req.route_id[i]}', '${req.vehicle_owner_id[i]}', '${req.vehicle_driver_id[i]}', '${vehicle_follower}', ${vehicle_except >= 0 ? 'NULL' : req.vehicle_licens_id[i]},
            ${numeral(req.vehicle_quantity[i]).format('0 0.00')} , ${insert_vehicle_reject}, '${insert_vehicle_reject_remark}', ${insert_express_way}
        )`
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateVehicleRouteModel = async (req, transaction) => {
    let sql = "", x = 0
    for(let i = 0; i < req.vehicle_route_id.length; i++){
        if(req.vehicle_route_id[i] !== 'AUTO'){
            let vehicle_follower = ""
            let vehicle_except = req.vehicle_owner_id[i].indexOf('XXXX')
            if(typeof req.vehicle_follower !== 'undefined' && typeof req.vehicle_follower[i] !== 'undefined'){
                if(req.vehicle_follower[i].length > 0){
                    if(req.vehicle_follower[i].length === 1 && req.vehicle_follower[i] > 0){
                        vehicle_follower = JSON.stringify(req.vehicle_follower[i])
                    }
                    if(req.vehicle_follower[i].length > 1){
                        vehicle_follower = JSON.stringify(req.vehicle_follower[i])
                    }
                } 
            }
            sql += `
                UPDATE DR_DO.dbo.tb_do_vehicle
                SET vehicle_owner = '${req.vehicle_owner_id[i]}',
                    vehicle_licens = ${vehicle_except >= 0 ? 'NULL' : req.vehicle_licens_id[i]},
                    vehicle_driver = '${req.vehicle_driver_id[i]}',
                    vehicle_follower = '${vehicle_follower}'
                WHERE route_id = '${req.vehicle_route_id[i]}'
            `
        }
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteVehicleModel = async (req, transaction) => {
    const { do_number } = req
    const sql = ` DELETE DR_DO.dbo.tb_do_vehicle WHERE do_number = '${do_number}' `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateDeliveryModel = async (req, transaction)=>{
    return await connection.query(`EXEC DR_DO.dbo.sp_update_status_delivery`, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const saveDOModel = async (req)=>{
    //return false
    let pallet = false
    let transaction = await connection.transaction()
    let { action, request_type, vehicle_quantity, pallet_return, commercial_type_id, delivery_type_id, do_status_id } = req
    request_type === 'finish_goods' && commercial_type_id == 1 && delivery_type_id == 1 && (pallet = true)
    return Promise.all([
        action === 'create' ? insertDOModel(req, transaction) : Promise.resolve(true),
        action === 'view' || action === 'edit' ? updateDOModel(req, transaction) : Promise.resolve(true),
        (action === 'view' || action === 'edit') && pallet === true ? deletePalletDOModel(req, transaction) : Promise.resolve(true),
        (action === 'view' || action === 'edit')  && pallet === false ? deleteItemDOModel(req, transaction) : Promise.resolve(true),
        pallet === true ? insertPalletDOModel(req, transaction) : Promise.resolve(true),
        pallet === false ? insertItemDOModel(req, transaction) : Promise.resolve(true),

        typeof vehicle_quantity !== 'undefined' ? deleteVehicleModel(req, transaction) : Promise.resolve(true),
        typeof vehicle_quantity !== 'undefined' ? insertVehicleModel(req, transaction) : Promise.resolve(true),
        typeof vehicle_quantity !== 'undefined' && do_status_id <= 2 ? updateVehicleRouteModel(req, transaction) : Promise.resolve(true),

        typeof pallet_return !== 'undefined' ? insertPalletReturnModel(req, transaction) : Promise.resolve(true),
        typeof pallet_return !== 'undefined' ? deletePalletDRModel(req, transaction) : Promise.resolve(true),
    ])
    .then(async (data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                do_number: req.do_number,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const deleteDOModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        deleteDOHeadModel(req, transaction),
        deletePalletDOModel(req, transaction),
        deletePalletReturnModel(req, transaction),
        deleteItemDOModel(req, transaction),
        deleteVehicleModel(req, transaction)
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

/* ---------- Delivery - Pallet ----------*/
const getPalletModel = async (req, transaction)=>{
    let sql = `
        SELECT
            CASE
                WHEN do_pallet.pallet_barcode = dr_pallet.pallet_barcode THEN 1
                ELSE 0
            END is_do_pallet,
            do_pallet.do_number,
            dr_pallet.pallet_barcode,
            fg_pallet.qty_pieces AS pallet_quantity,
            ISNULL(fg_pallet.weight_pack, 0) AS pallet_weight,
            fg_pallet.issue_status,
            fg_pallet.receive_date,
            fg_pallet.receive_by AS receive_emp_id,
            fg_pallet.pieces_per_pack,
            fg_pallet.packs_per_box,
            ISNULL(fg_pallet.boxs_per_pallet, 0) AS boxs_per_pallet,
            fg_pallet.location_id,
            CAST(fg_pallet.wide_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.long_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.height_pack AS VARCHAR(MAX)) AS dimension_per_pack,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS receive_emp_name,
            mi.dbo.getDescriptionByJobId(fg_pallet.pallet_barcode, fg_pallet.job_id) AS pallet_remark,
            location.location_code,
            location.location_name
        FROM DR_DO.dbo.tb_dr_pallet AS dr_pallet
        INNER JOIN mi.dbo.FG_Product_Pallet AS fg_pallet ON fg_pallet.pallet_barcode = dr_pallet.pallet_barcode
        LEFT JOIN mi.dbo.pallet_location AS location ON location.location_id = fg_pallet.location_id
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = fg_pallet.receive_by COLLATE Thai_CI_AS
        LEFT JOIN DR_DO.dbo.tb_do_pallet AS do_pallet ON do_pallet.pallet_barcode = dr_pallet.pallet_barcode
        WHERE dr_pallet.dr_number = '${req.dr_number}' AND fg_pallet.issue_status = 1
        ORDER BY fg_pallet.pallet_barcode ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryPalletModel = async (req, transaction)=>{
    let sql = `
        ;WITH tb_pallet_delivery AS (
            SELECT
                fg_pallet.pallet_barcode,
                fg_pallet.qty_pieces AS pallet_quantity,
                fg_pallet.issue_status,
                fg_pallet.location_id,
                fg_pallet.receive_date, 
                fg_pallet.receive_by AS receive_emp_id,
                ISNULL(dr_pallet.dr_number, '') AS dr_number,
                ISNULL(do_pallet.do_number, '') AS do_number,
                ISNULL(do_pallet.do_status, 0) AS do_status,
                ISNULL(fg_pallet.weight_pack, 0) AS pallet_weight,
                hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS receive_emp_name,
                mi.dbo.getDescriptionByJobId(fg_pallet.pallet_barcode, fg_pallet.job_id) AS pallet_remark,
                location.location_code, location.location_name
            FROM mi.dbo.FG_Product_Pallet AS fg_pallet
            LEFT JOIN DR_DO.dbo.tb_dr_pallet AS dr_pallet ON fg_pallet.pallet_barcode = dr_pallet.pallet_barcode
            LEFT JOIN DR_DO.dbo.tb_pallet_return AS return_pallet ON fg_pallet.pallet_barcode = return_pallet.pallet_barcode
            OUTER APPLY (
                    SELECT tb_do_pallet.do_number, tb_do_pallet.pallet_barcode, tb_do_head.do_status
                    FROM DR_DO.dbo.tb_do_head
                    LEFT JOIN DR_DO.dbo.tb_do_pallet ON tb_do_pallet.do_number = tb_do_head.do_number
                    WHERE tb_do_head.dr_number = dr_pallet.dr_number
                    AND tb_do_pallet.pallet_barcode = dr_pallet.pallet_barcode
            ) AS do_pallet
            LEFT JOIN mi.dbo.pallet_location AS location ON location.location_id = fg_pallet.location_id
            LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = fg_pallet.receive_by COLLATE Thai_CI_AS
            WHERE fg_pallet.issue_status = 1
            AND NOT EXISTS (
                SELECT * FROM DR_DO.dbo.tb_pallet_return
                WHERE pallet_barcode = fg_pallet.pallet_barcode AND return_status_id = 1
            ) AND EXISTS (
                SELECT * FROM DR_DO.dbo.tb_dr_pallet
                WHERE pallet_barcode = fg_pallet.pallet_barcode
            )
        )
        SELECT * FROM tb_pallet_delivery WHERE do_status < 3
        GROUP BY
            pallet_barcode, pallet_quantity, pallet_weight, pallet_remark,
            issue_status, receive_date, receive_emp_id, receive_emp_name,
            dr_number, do_number, do_status, location_id, location_code, location_name
        ORDER BY receive_date DESC, dr_number ASC, pallet_barcode ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getTotalPalletRequestModel = async (req, transaction)=>{
    const sql = `
        SELECT
            SUM(ISNULL(fg_pallet.qty_pieces,0)) AS total_pallet_quantity
        FROM DR_DO.dbo.tb_dr_pallet AS dr_pallet
        INNER JOIN mi.dbo.FG_Product_Pallet AS fg_pallet ON fg_pallet.pallet_barcode = dr_pallet.pallet_barcode
        WHERE dr_pallet.dr_number = '${req}'
        AND fg_pallet.issue_status = 1
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data[0].total_pallet_quantity
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getPalletRequestModel = async (req, transaction)=>{
    let { dr_number, pallet_type } = req
    let query_table = 'tb_dr_pallet'
    let query_table_alias = 'dr_pallet'
    let query_field = 'dr_number'
    let pallet_condition = `AND dr_pallet.pallet_barcode NOT IN (SELECT pallet_barcode FROM DR_DO.dbo.tb_do_pallet)`
    let pallet_where = query_table_alias
    let field_do = ""
    let pallet_join = ""
    if(pallet_type === 'DO'){
        query_table = 'tb_do_pallet'
        query_table_alias = 'do_pallet'
        query_field = 'do_number'
        field_do = 'do.do_number, do.do_quantity,'
        pallet_join = `INNER JOIN DR_DO.dbo.tb_do_head AS do ON do.do_number = ${query_table_alias}.do_number`
        pallet_where = pallet_type.toLowerCase()
        pallet_condition = ""
    }
    const sql = `
        SELECT
            ${query_table_alias}.pallet_barcode,
            ${field_do}
            fg_pallet.qty_pieces AS pallet_quantity,
            ISNULL(fg_pallet.weight_pack, 0) AS pallet_weight,
            DR_DO.dbo.calculate_weight_pallet(${query_table_alias}.pallet_barcode) AS pallet_weight_total,
            fg_pallet.issue_status,
            fg_pallet.receive_date,
            fg_pallet.receive_by AS receive_emp_id,
            fg_pallet.pieces_per_pack,
            fg_pallet.packs_per_box,
            ISNULL(fg_pallet.boxs_per_pallet, 0) AS boxs_per_pallet,
            fg_pallet.location_id,
            CAST(fg_pallet.wide_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.long_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.height_pack AS VARCHAR(MAX)) AS dimension_per_pack,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS receive_emp_name,
            mi.dbo.getDescriptionByJobId(fg_pallet.pallet_barcode, fg_pallet.job_id) AS pallet_remark,
            location.location_code, location.location_name
        FROM DR_DO.dbo.${query_table} AS ${query_table_alias}
        ${pallet_join}
        INNER JOIN mi.dbo.FG_Product_Pallet AS fg_pallet ON fg_pallet.pallet_barcode = ${query_table_alias}.pallet_barcode
        LEFT JOIN mi.dbo.pallet_location AS location ON location.location_id = fg_pallet.location_id
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = fg_pallet.receive_by COLLATE Thai_CI_AS
        WHERE ${pallet_where}.dr_number = '${dr_number}' 
        ${pallet_condition}
        AND fg_pallet.issue_status = 1
        ORDER BY fg_pallet.pallet_barcode ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getPalletOrderModel = async (req, transaction)=>{
    let { do_number } = req
    const sql = `
        SELECT
            do_pallet.pallet_barcode,
            fg_pallet.qty_pieces AS pallet_quantity,
            ISNULL(fg_pallet.weight_pack, 0) AS pallet_weight,
            fg_pallet.issue_status,
            fg_pallet.receive_date,
            fg_pallet.receive_by AS receive_emp_id,
            fg_pallet.pieces_per_pack,
            fg_pallet.packs_per_box,
            ISNULL(fg_pallet.boxs_per_pallet, 0) AS boxs_per_pallet,
            fg_pallet.location_id,
            CAST(fg_pallet.wide_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.long_pack AS VARCHAR(MAX))+'x'+CAST(fg_pallet.height_pack AS VARCHAR(MAX)) AS dimension_per_pack,
            hrm_employee.emp_firstname_th +' '+ hrm_employee.emp_lastname_th AS receive_emp_name,
            mi.dbo.getDescriptionByJobId(fg_pallet.pallet_barcode, fg_pallet.job_id) AS pallet_remark,
            location.location_code, location.location_name
        FROM DR_DO.dbo.tb_do_pallet AS do_pallet
        INNER JOIN mi.dbo.FG_Product_Pallet AS fg_pallet ON fg_pallet.pallet_barcode = do_pallet.pallet_barcode
        LEFT JOIN mi.dbo.pallet_location AS location ON location.location_id = fg_pallet.location_id
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = fg_pallet.receive_by COLLATE Thai_CI_AS
        WHERE do_pallet.do_number = '${do_number}' AND fg_pallet.issue_status = 1
        ORDER BY fg_pallet.pallet_barcode ASC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getItemRequestModel = async (req, transaction)=>{
    let { dr_number, item_type } = req
    let query_table, query_table_alias, query_field, pallet_condition, pallet_join, field_do, pallet_where
    if(item_type === 'DR'){
        query_table = 'tb_dr_item'
        query_table_alias = 'dr_item'
        query_field = 'dr_number'
        field_do = ""
        pallet_join = ""
        pallet_where = query_table_alias
        pallet_condition = `AND dr_item.item_name NOT IN (SELECT item_name FROM DR_DO.dbo.tb_do_item)`
    }
    if(item_type === 'DO'){
        query_table = 'tb_do_item'
        query_table_alias = 'do_item'
        query_field = 'do_number'
        field_do = 'do.do_number, do.do_quantity,'
        pallet_join = `INNER JOIN DR_DO.dbo.tb_do_head AS do ON do.do_number = ${query_table_alias}.do_number`
        pallet_where = item_type.toLowerCase()
        pallet_condition = ""
    }
    const sql = `
        SELECT
            ${query_table_alias}.id,
            ${field_do}
            ${query_table_alias}.item_name,
            ${query_table_alias}.item_quantity,
            ${query_table_alias}.item_unit_id,
            ${query_table_alias}.item_edition
        FROM DR_DO.dbo.${query_table} AS ${query_table_alias}
        ${pallet_join}
        WHERE ${pallet_where}.dr_number = '${dr_number}'
        ${pallet_condition}
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getReturnPalletModel = async (req, transaction)=>{
    const sql = `
        SELECT
            pallet_return.pallet_barcode,
            pallet_return.return_status_id,
            ISNULL(pallet_return.do_number, '') AS do_number,
            pallet_return.dr_number,
            pallet_fg.qty_pieces AS pallet_quantity,
            pallet_fg.job_id,
            CASE WHEN pallet_return.updated IS NULL
                THEN pallet_return.created
                ELSE pallet_return.updated
            END delivery_date,
            ISNULL(dr.remark, '') AS dr_remark,
            ISNULL(dr.request_work_type_id, '') AS request_work_type_id,
            ISNULL(tb_master_request_type_work.request_work_type_name, '') AS request_work_type_name,
            tb_master_return_status.return_status_name,
            mi.job_name
        FROM DR_DO.dbo.tb_pallet_return AS pallet_return
        INNER JOIN mi.dbo.FG_Product_Pallet AS pallet_fg ON pallet_fg.pallet_barcode = pallet_return.pallet_barcode
        LEFT JOIN DR_DO.dbo.tb_do_head AS do ON do.do_number = pallet_return.do_number
        LEFT JOIN DR_DO.dbo.tb_dr_head AS dr ON dr.dr_number = pallet_return.dr_number
        LEFT JOIN mi.dbo.mi ON pallet_fg.job_id = mi.jobid
        LEFT JOIN DR_DO.dbo.tb_master_return_status ON tb_master_return_status.return_status_id = pallet_return.return_status_id
        LEFT JOIN DR_DO.dbo.tb_master_request_type_work ON tb_master_request_type_work.request_work_type_id = dr.request_work_type_id
        ORDER BY 
            CASE WHEN pallet_return.updated IS NULL
                THEN pallet_return.created
                ELSE pallet_return.updated
            END
        DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const insertPalletReturnModel = async (req, transaction) => {
    let sql = ""
    let { dr_number, do_number, updated_emp_id, pallet_return, pallet_barcode, remark } = req
    if(typeof pallet_return === 'undefined'){
        sql += `INSERT INTO DR_DO.dbo.tb_pallet_return (dr_number, do_number, pallet_barcode, created_emp_id, remark)
            VALUES ('${dr_number}', ${typeof do_number === 'undefined' ? 'NULL' : "'"+do_number+"'"}, '${pallet_barcode}', '${updated_emp_id}', '${remark}')`
    }else{
        pallet_return.forEach(pallet =>{
            sql += `INSERT INTO DR_DO.dbo.tb_pallet_return (dr_number, do_number, pallet_barcode, created_emp_id, remark)
                VALUES ('${dr_number}', '${do_number}', '${pallet}', '${updated_emp_id}', '${remark}')`
        })
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deletePalletReturnModel = async (req, transaction) => {
    let { do_number, pallet_return } = req
    let condition = ""
    typeof pallet_return !== 'undefined' && (condition = `AND pallet_barcode IN ('${pallet_return.join(',')}')`)
    let sql = `DELETE DR_DO.dbo.tb_pallet_return WHERE do_number = '${do_number}' ${condition}`
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deletePalletDRModel = async (req, transaction) => {
    let sql = ""
    let { dr_number, do_number, pallet_return, pallet_barcode} = req
    if(typeof pallet_return === 'undefined'){
        sql += `DELETE DR_DO.dbo.tb_dr_pallet WHERE pallet_barcode = '${pallet_barcode}'`
    }else{
        pallet_return.forEach(pallet =>{
            sql += `DELETE DR_DO.dbo.tb_dr_pallet WHERE pallet_barcode = '${pallet}'`
        })
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const saveReturnPalletModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        typeof req.do_number !== 'undefined' ? deleteDOHeadModel(req, transaction) : Promise.resolve(true),
        typeof req.do_number !== 'undefined' ? deletePalletDOModel(req, transaction) : Promise.resolve(true),
        typeof req.do_number !== 'undefined' ? deleteItemDOModel(req, transaction) : Promise.resolve(true),
        typeof req.do_number !== 'undefined' ? deleteVehicleModel(req, transaction) : Promise.resolve(true),
        insertPalletReturnModel(req, transaction),
        deletePalletDRModel(req, transaction),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Transaction all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}


/* ---------- Delivery - Report ----------*/
const getDueDeliveryModel = async (req, transaction)=>{
    const { date_start, date_end, search_txt } = req
    const sql = `
        SELECT
            ISNULL(do.do_number, '') AS do_number,
            ISNULL(do.do_quantity, '') AS do_quantity,
            do.do_status,
            CASE
                WHEN do.departed IS NULL THEN ''
                ELSE CONVERT(VARCHAR(16), do.departed, 120)
            END AS departed,
            CASE
                WHEN do.departed IS NULL THEN ''
                ELSE CONVERT(VARCHAR(16), do.arrived, 120)
            END AS arrived,
            dr.dr_number,
            dr.dr_quantity,
            CONVERT(VARCHAR(16), dr.delivery_date, 120) AS delivery_date,
            CAST(dr.delivery_place AS TEXT) AS delivery_place,
            CASE
                WHEN dr.updated IS NULL THEN CONVERT(VARCHAR(19), dr.created, 120)
                ELSE CONVERT(VARCHAR(19), dr.updated, 120)
            END AS dr_updated,
            CASE
                WHEN dr.is_coa = 1 THEN 'COA'
                ELSE '-'
            END AS is_coa,
            CASE
                WHEN dr.po_number != '' THEN dr.po_number
                ELSE '-'
            END AS po_number,
            dr.contact_person,
            dr.contact_number,
            dr.source_place,
            dr.request_work_type_id,
            dr.commercial_type,
            dr.delivery_type_id,
            dr.remark,
            dr.job_id,
            mi.job_name,
            mi.emp_id AS ae_emp_id, 
            CAST(mi.finWid AS VARCHAR(10))+'x'+CAST(mi.finLen AS VARCHAR(10))+'x'+CAST(mi.height AS VARCHAR(10))+' mm.' AS size_finish,
            mi_packing.cpsPerKWrap AS pieces_pack,
            mi.custid AS customer_id,
            customer.custName AS customer_name,
            dr_item.item_name,
            ISNULL(master_do.do_status_name, '') AS do_status_name,
            master_dr.source_place_name,
            hrm_employee.emp_firstname_th+' '+hrm_employee.emp_lastname_th AS ae_emp_name,
            CASE
                WHEN vehicle.vehicle_licens_number IS NULL AND do.do_status > 1 THEN vehicle.vhregno
                WHEN vehicle.vehicle_licens_number IS NULL AND do.do_status = 1 THEN 'รอจัดรถ'
                ELSE ISNULL(vehicle.vehicle_licens_number, '')
            END AS vehicle_licens_number,
            --ISNULL(vehicle.vehicle_licens_number, '') AS vehicle_licens_number,
            ISNULL(vehicle.vehicle_driver_name, '') AS vehicle_driver_name,
            ISNULL(vehicle.vehicle_follower, '') AS vehicle_follower,
            ISNULL(vehicle.vehicle_quantity, '') AS vehicle_quantity,
            ISNULL(vehicle.vehicle_confirm_quantity, '') AS vehicle_confirm_quantity
        FROM DR_DO.dbo.tb_do_head AS do
        RIGHT JOIN DR_DO.dbo.tb_dr_head AS dr ON dr.dr_number = do.dr_number
        LEFT JOIN DR_DO.dbo.tb_master_do_status AS master_do ON master_do.do_status_id = do.do_status
        LEFT JOIN DR_DO.dbo.tb_master_source_place AS master_dr ON master_dr.source_place_id = dr.source_place
        LEFT JOIN mi.dbo.mi ON mi.jobid = dr.job_id
        LEFT JOIN mi.dbo.mi_packing ON mi_packing.jobid = dr.job_id
        LEFT JOIN mi.dbo.customer ON customer.custID = mi.custid
        LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = CAST(mi.emp_id AS VARCHAR(10))COLLATE Thai_CI_AS
        OUTER APPLY DR_DO.dbo.fn_get_item_dr(dr.dr_number) AS dr_item
        OUTER APPLY (
            SELECT
                do_vehicle.id,
                do_vehicle.vehicle_owner,
                do_vehicle.vehicle_driver,
                do_vehicle.vehicle_follower,
                do_vehicle.vehicle_licens,
                except_vehicle.vhid,
				except_vehicle.vhregno,
                do_vehicle.vehicle_quantity,
                do_vehicle.vehicle_reject,
                do_vehicle.vehicle_reject_remark,
                (do_vehicle.vehicle_quantity - do_vehicle.vehicle_reject) AS vehicle_confirm_quantity,
                hrm_employee.emp_firstname_th+' '+hrm_employee.emp_lastname_th AS vehicle_driver_name,
                vehicle.vhregno AS vehicle_licens_number
            FROM DR_DO.dbo.tb_do_vehicle AS do_vehicle
            LEFT JOIN mi.dbo.vehicle ON vehicle.id = do_vehicle.vehicle_licens
            LEFT JOIN mi.dbo.vehicle AS except_vehicle ON except_vehicle.vhid = do_vehicle.vehicle_owner
            LEFT JOIN HRM.dbo.hrm_employee ON hrm_employee.emp_id = do_vehicle.vehicle_driver COLLATE Thai_CI_AS
            WHERE do_vehicle.do_number = do.do_number
        ) AS vehicle
        WHERE (
            do.do_number LIKE '${search_txt}'
        OR  dr.job_id LIKE '${search_txt}'
        OR  mi.job_name LIKE '${search_txt}'
        OR  customer.custName LIKE '${search_txt}'
        OR  hrm_employee.emp_firstname_th LIKE '${search_txt}'
        OR  hrm_employee.emp_lastname_th LIKE '${search_txt}'
        OR  vehicle.vehicle_licens_number LIKE '${search_txt}'
        )
        AND CONVERT(VARCHAR(10), dr.delivery_date, 120) BETWEEN '${date_start}' AND '${date_end}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getCostReportModel = async (req, transaction)=>{
    let search = ""
    req.job_id != "" && (search += `AND r.job_id = '${req.job_id}'`)
    req.dr_number != "" && (search += `AND r.dr_number = '${req.dr_number}'`)
    req.do_number != "" && (search += `AND d.do_number = '${req.do_number}'`)
    if(req.date_start != "" && req.date_end != ""){
        search += `AND CAST(d.departed AS DATE) BETWEEN '${req.date_start}' AND '${req.date_end}'`
    }
    const sql = `
        SELECT
            d.do_number,
            r.dr_number,
            r.commercial_type,
            m.commercial_type_name,
            r.delivery_type_id,
            t.delivery_type_name,
            mi.custid AS customer_id,
            ISNULL(customer.custName, '') AS customer_name,
            r.job_id,
            d.departed,
            v.vehicle_licens,
            CASE
                WHEN omi.id BETWEEN 274 AND 278 THEN omi.vhregno
                WHEN v.vehicle_licens = 0 THEN 'ไม่ระบุ'
                ELSE vmi.vhregno
            END AS vehicle_licens_name,
            v.vehicle_quantity,
            v.delivery_cost,
            v.labor_cost,
            (v.delivery_cost + v.labor_cost) AS total_cost,
            r.delivery_place
        FROM DR_DO.dbo.tb_do_head AS d
        LEFT JOIN DR_DO.dbo.tb_dr_head AS r ON r.dr_number = d.dr_number
        LEFT JOIN mi.dbo.mi ON mi.jobid = r.job_id
        LEFT JOIN DR_DO.dbo.tb_master_commercial_type AS m ON m.commercial_type_id = r.commercial_type
        LEFT JOIN DR_DO.dbo.tb_master_delivery_type AS t ON t.delivery_type_id = r.delivery_type_id
        LEFT JOIN DR_DO.dbo.tb_do_vehicle AS v ON v.do_number = d.do_number
        LEFT JOIN mi.dbo.vehicle AS vmi ON vmi.id = v.vehicle_licens
        LEFT JOIN mi.dbo.vehicle AS omi ON omi.vhid = v.vehicle_owner
        LEFT JOIN mi.dbo.customer ON customer.custID = mi.custid
        WHERE d.do_status > 3
        ${search}
        ORDER BY d.departed DESC
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

/* ---------- Delivery - Vehicle ----------*/
const getVehicleStatusModel = async (req, transaction)=>{
    const search_date = typeof req.search_date === 'undefined' ? `GETDATE()` : `'${req.search_date}'`
    const sql = `
        SELECT
            head.id,
            head.vehicle_number,
            head.vehicle_status_id,
            head.unique_id,
            detail.vehicle_date
        FROM DR_DO.dbo.tb_vehicle_status_head AS head
        LEFT JOIN DR_DO.dbo.tb_vehicle_status_detail AS detail ON detail.unique_id = head.unique_id
        WHERE 1=1
        AND YEAR(detail.vehicle_date) = YEAR(${search_date})
        AND MONTH(detail.vehicle_date) = MONTH(${search_date})
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getHolidayModel = async (req, transaction)=>{
    const sql = `SELECT holiday_date AS holiday FROM HRM.dbo.hrm_holiday`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const saveVehicleStatusModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        req.action === 'create' ? insertVehicleHeadStatusModel(req, transaction) : Promise.resolve(true),
        req.action === 'edit' ? updateVehicleHeadStatusModel(req, transaction) : Promise.resolve(true),
        deleteVehicleStatusDetailModel(req, transaction),
        insertVehicleStatusDetailModel(req, transaction),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const deleteVehicleStatusModel = async (req)=>{
    let transaction = await connection.transaction()
    return Promise.all([
        req.vehicle_date_past <= 0 ? deleteVehicleStatusHeadModel(req, transaction) : Promise.resolve(true),
        deleteVehicleStatusDetailModel(req, transaction),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item === false
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return {
                success: true,
                message: 'Insert all table is successfull'
            }
        }
    }).catch((err)=>{
        transaction.rollback()
        return {
            success: false,
            message: err
        }
    })
}

const insertVehicleHeadStatusModel = async (req, transaction) => {
    const { unique_id, action, vh_id, vh_number, vh_status, created_emp_id } = req
    const sql = `
        INSERT INTO DR_DO.dbo.tb_vehicle_status_head (unique_id, vehicle_number, vehicle_status_id, created_emp_id)
        VALUES ('${unique_id}', '${vh_number}', ${vh_status}, '${created_emp_id}')
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateVehicleHeadStatusModel = async (req, transaction) => {
    const { unique_id, action, vh_id, vh_number, vh_status, updated_emp_id } = req
    const sql = `
        UPDATE DR_DO.dbo.tb_vehicle_status_head 
        SET
            vehicle_status_id = ${vh_status},
            updated_emp_id = '${updated_emp_id}',
            updated = GETDATE()
        WHERE tb_vehicle_status_head.id = ${vh_id}
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteVehicleStatusHeadModel = async (req, transaction) => {
    const sql = ` DELETE DR_DO.dbo.tb_vehicle_status_head WHERE unique_id = '${req.unique_id}' `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const insertVehicleStatusDetailModel = async (req, transaction) => {
    let sql = "", i = 1
    const { unique_id, action, vh_number, start_date, end_date } = req
    const diff_days = moment(end_date, 'YYYY-MM-DD').diff(moment(start_date, 'YYYY-MM-DD'), 'days')
    sql += `INSERT INTO DR_DO.dbo.tb_vehicle_status_detail (unique_id, vehicle_date) VALUES ('${unique_id}', '${start_date}')`
    while(i <= diff_days){
        const vehicle_date = moment(start_date).add(i, 'days').format("YYYY-MM-DD")
        sql += `INSERT INTO DR_DO.dbo.tb_vehicle_status_detail (unique_id, vehicle_date) VALUES ('${unique_id}', '${vehicle_date}')`
        i++
    }
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const deleteVehicleStatusDetailModel = async (req, transaction) => {
    const sql = `
        DELETE DR_DO.dbo.tb_vehicle_status_detail
        WHERE unique_id = '${req.unique_id}'
        AND vehicle_date >= CAST(GETDATE() AS DATE)
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

/* ---------- Delivery - Costing ----------*/
const getDeliveryCostModel = async (req, transaction)=>{
    try {
        const deliveryJob = await getDeliveryJobModel(req)
        if (deliveryJob.length === 0) return [{ delivery_cost: 0, labor_cost: 0 }, 1]
        const deliveryCostDO = []
        const vehicleMaster = await getVehicleMasterModel(req)
        // const deliveryDistance = await Services.setDistanceDO(deliveryJob)
        await Promise.all(
            deliveryJob.map(async (item, index) => {
                // const [ costDO, success ] = await getDeliveryCostDOMI1Model({index, item, deliveryDistance, vehicleMaster})
                const [ costDO, success ] = await getDeliveryCostDOMI1Model({item, vehicleMaster})
                deliveryCostDO.push(costDO)
            })
        )
        const costJob = await Services.calculateCostJob(deliveryCostDO)
        return [costJob, 1, deliveryCostDO]
    } catch (error) {
        throw [error, 0]
    }
}

const getDeliveryCostDOMI1Model = async (req, transaction)=>{
    try {
        // const { index, item: doItem, deliveryDistance, vehicleMaster } = req
        const {item: doItem, vehicleMaster } = req
        doItem.dr_source = 2
        const exceptCostDO = await Services.validateCostDO(doItem)
        const isOwner = await Services.validateOwner(doItem)
        var costDO = {
            ... doItem,  route: [],
            variable_cost: 0, fixed_cost: 0, delivery_cost: 0, labor_cost: 0,
        }
        if(exceptCostDO === false && isOwner === true){
            if (typeof doItem.vehicle_number === 'string'){
                // const doDistance = deliveryDistance[index]
                doItem.countDOVehicle = 1
                const doDistance = await Services.setDistanceDO([doItem])
                const [vehicleFixedCost] = await getFixedCostModel(doItem)
                const fixedCost = await Services.calculateFixedCost(vehicleFixedCost)
                const variableCost = await Services.calculateVariableCost({ doItem, doDistance, vehicleMaster })
                const deliveryCost = await Services.calculateCostDO({ doItem, variableCost, fixedCost })
                costDO.route = variableCost[0]
                costDO.fixed_cost_detail = vehicleFixedCost
                costDO.fixed_cost = fixedCost
                costDO.variable_cost = variableCost[1]
                costDO.delivery_cost = deliveryCost
            }
            costDO.count_emp = parseInt(doItem.count_emp) > 0 ? doItem.count_emp : 1
            const laborCost = await Services.calculateLaborCost({ doItem, vehicleMaster })
            costDO.labor_cost = laborCost
        }
        return [costDO, 1]
    } catch (error) {
        throw [error, 0]
    }
}

const getDeliveryCostDOMI3Model = async (req, transaction)=>{
    try {
        const deliveryCostDO = []
        const infoDO = await getDeliveryDOInfoModel(req)
        if (infoDO.vehicle.length === 0) return [true, 1, deliveryCostDO]
        const { job_id, do_quantity, distance: doDistance, delivery_type_id, request_work_type_id, commercial_type } = infoDO.do[0]
        const { weight_per_qty } = infoDO.weight[0]
        const vehicleMaster = await getVehicleMasterModel({job_id})
        await Promise.all(
            infoDO.vehicle.map(async (v, index) => {
                v.count_emp = ((v.vehicle_follower !== "" ? JSON.parse(v.vehicle_follower).length : 0) + 1) //vehicle_driver
                v.weight_per_qty = weight_per_qty
                v.delivery_type_id = delivery_type_id
                v.request_work_type_id = request_work_type_id
                v.commercial_type = commercial_type
                v.dr_source = 1
                let costVehicle = { ... v, route: [], variable_cost: 0, fixed_cost: 0, delivery_cost: 0, labor_cost: 0 }
                const doItem = v
                const exceptCostDO = await Services.validateCostDO(doItem)
                const isOwner = await Services.validateOwner(doItem)
                if(exceptCostDO === false && isOwner === true){
                    if(typeof v.vehicle_number === 'string'){
                        doItem.countDOVehicle = await countDOVehicleModel(doItem)
                        const [vehicleFixedCost] = await getFixedCostModel(doItem)
                        const fixedCost = await Services.calculateFixedCost(vehicleFixedCost)
                        const variableCost = await Services.calculateVariableCost({ doItem, doDistance, vehicleMaster, item: infoDO.item })
                        const deliveryCost = await Services.calculateCostDO({ doItem, variableCost, fixedCost })
                        costVehicle.fixed_cost = fixedCost
                        costVehicle.fixed_cost_detail = vehicleFixedCost
                        costVehicle.route = variableCost[0]
                        costVehicle.variable_cost = variableCost[1]
                        costVehicle.delivery_cost = deliveryCost
                        costVehicle.countDORoute = doItem.countDOVehicle
                        costVehicle.express_way_per_do = v.express_way/doItem.countDOVehicle
                    }
                    const laborCost = await Services.calculateLaborCost({ doItem, vehicleMaster })
                    costVehicle.labor_cost = laborCost
                }
                deliveryCostDO.push(costVehicle)
            })
        )
        return [true, 1, deliveryCostDO]
    } catch (error) {
        throw [error, 0]
    }
}

const getDeliveryCostDetailModel = async (req, transaction)=>{
    try {
        let job_delivery_detail = []
        const [{ dr_source }] = await getDRSourceModel(req)
        const delivery_detail = dr_source == 1 ? await getDeliveryJobMI3Model(req) : await getDeliveryJobModel(req)
        const vehicleMaster = await getVehicleMasterModel(req)
        //const deliveryDistance = await Services.setDistanceDO(delivery_detail)
        await Promise.all(
            delivery_detail.map(async (x, index) => {
                x.dr_source = dr_source //DR-DO ระบบใหม่-เก่า
                const exceptCostDO = await Services.validateCostDO(x)
                const isOwner = await Services.validateOwner(x)
                if(exceptCostDO === false && isOwner === true){
                    if(dr_source == 1){
                        const [data, success, debug] = await getDeliveryCostDOMI3Model({do_number: x.do_id})
                        if (success === 0) throw new Error(data)
                        const do_debug = debug.filter((a, b) => a.vh_do === x.vh_do)
                        do_debug.map((d, e) => {
                            const { fixed_cost, variable_cost, delivery_cost, labor_cost } = d
                            x.count_emp = ((x.vehicle_follower !== "" ? JSON.parse(x.vehicle_follower).length : 0) + 1) //vehicle_driver
                            x.fixed_cost = fixed_cost
                            x.variable_cost = variable_cost
                            x.labor_cost = labor_cost
                            x.delivery_cost = delivery_cost
                            const {
                                express_way, weight_per_qty, dlv_qty, dlv_qty_return,
                                vehicle_id, vehicle_number, vtid, vehicle_type_wheel, vehicle_weight, vehicle_follower,
                                fuel, fuel_price, effect_date, mi_vehicle_id, mi_owner,
                                ...rest
                            } = x;
                            job_delivery_detail.push(rest)
                        })
                    }else{
                        const [ costDO, success ] = await getDeliveryCostDOMI1Model({item: x, vehicleMaster})
                        if (success === 0) throw new Error(costDO)
                        const { fixed_cost, variable_cost,delivery_cost, labor_cost } = costDO
                        x.fixed_cost = fixed_cost
                        x.variable_cost = variable_cost
                        x.labor_cost = labor_cost
                        x.delivery_cost = delivery_cost
                        x.count_emp = parseInt(x.count_emp) > 0 ? parseInt(x.count_emp) : 1 //vehicle_driver

                        const {
                            express_way, weight_per_qty, dlv_qty, dlv_qty_return,
                            vehicle_id, vehicle_number, vtid, vehicle_type_wheel, vehicle_weight, vehicle_follower,
                            fuel, fuel_price, effect_date, mi_vehicle_id, mi_owner,
                            ...rest
                        } = x;
                        job_delivery_detail.push(rest)
                    }
                }
                /*
                const {
                    express_way, weight_per_qty, dlv_qty, dlv_qty_return,
                    vehicle_id, vehicle_number, vtid, vehicle_type_wheel, vehicle_weight, vehicle_follower,
                    fuel, fuel_price, effect_date, mi_vehicle_id, mi_owner,
                    ...rest
                } = x;
                job_delivery_detail.push(rest)
                */
        }))
        //console.log(job_delivery_detail)
        return [true, 1, job_delivery_detail]
    } catch (error) {
        throw [error, 0]
    }
}

const updateDeliveryCostModel = async (req) => {
    let transaction = await connection.transaction()
    const [data, success, deliveryCostDO] = await getDeliveryCostDOMI3Model(req, transaction)
    if(success === 0) return false
    return Promise.all([
        updateVehicleCostModel(deliveryCostDO, transaction),
        updateDOCostModel(req, transaction)
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item.length <= 0
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            transaction.commit()
            return true
        }
    }).catch((err)=>{
        transaction.rollback()
        return false
    })
}

const updateVehicleCostModel = async (req, transaction) => {
    let sql = ""
    req.forEach((x, i)=>{
        sql += `
            UPDATE DR_DO.dbo.tb_do_vehicle
            SET
                fixed_cost = ${x.fixed_cost},
                variable_cost = ${x.variable_cost},
                delivery_cost = ${x.delivery_cost},
                labor_cost = ${x.labor_cost}
            WHERE id = ${x.id}
        `
    })
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateDOCostModel = async (req, transaction) => {
    const sql = `
        ;WITH tb AS (
            SELECT
                do_number,
                SUM(ISNULL(fixed_cost, 0)) AS fixed_cost,
                SUM(ISNULL(variable_cost, 0)) AS variable_cost,
                SUM(ISNULL(delivery_cost, 0)) AS delivery_cost,
                SUM(ISNULL(labor_cost, 0)) AS labor_cost
            FROM DR_DO.dbo.tb_do_vehicle
            WHERE do_number = '${req.do_number}'
            GROUP BY do_number
        )
        UPDATE d
        SET
            d.fixed_cost = tb.fixed_cost,
            d.variable_cost = tb.variable_cost,
            d.delivery_cost = tb.delivery_cost,
            d.labor_cost = tb.labor_cost
        FROM DR_DO.dbo.tb_do_head AS d
        INNER JOIN tb ON tb.do_number = d.do_number
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const getVehicleMasterModel = async (req, transaction)=>{
    return Promise.all([
        getFuelConsumptionRateModel(req, transaction),
        getVehicleWeightBalanceModel(req, transaction),
        getLaborCostModel(req, transaction),
        getWeightJobModel(req, transaction),
    ])
    .then((data)=>{
        const notCompleted = data.some((item)=>{
            return item.length <= 0
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            return Services.setVehicleMaster(data)
        }
    }).catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryDOInfoModel = async (req, transaction)=>{
    return Promise.all([
        getDOInfoModel(req, transaction),
        getDOVehicleModel(req, transaction),
        getQtyWeightModel(req, transaction),
        getDOItemModel(req, transaction),
    ])
    .then((data)=>{ 
        const notCompleted = data.some((item)=>{
            return item.length <= 0
        })
        if(notCompleted){
            throw 'Some table is not complete'
        }else{
            return Services.setInfoDOMaster(data)
        }
    }).catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryJobMI3Model = async (req, transaction) => {
    const sql = `
        SELECT
            r.dr_number AS dr_id,
            h.do_number AS do_id,
            r.delivery_place AS destination,
            CAST(h.departed AS DATE) AS departure_date,
            v.vehicle_follower,
            v.express_way,
            0 AS weight_per_qty,
            v.vehicle_quantity AS dlv_qty,
            ISNULL(v.vehicle_reject, 0) AS dlv_qty_return,
            miv.vhregno AS vh_do,
            miv.vhid AS mi_vehicle_id,
            miv.owner AS mi_owner,
            company.comp_name,
            company.remark AS comp_remark,
            vehicle.vehicle_id,
            vehicle.vehicle_number,
            vehicle.vtid,
            vehicle_type.vehicle_type_name,
            vehicle_type.vehicle_type_wheel,
            vehicle_weight.vehicle_weight,
            vehicle.fuel
		FROM DR_DO.dbo.tb_dr_head AS r
	    LEFT JOIN DR_DO.dbo.tb_do_head AS h ON h.dr_number = r.dr_number
        LEFT JOIN DR_DO.dbo.tb_do_vehicle AS v ON v.do_number = h.do_number
        LEFT JOIN mi.dbo.vehicle AS miv ON miv.id = v.vehicle_licens
        LEFT JOIN mi.dbo.employeed_car_company AS company ON company.comp_id = miv.owner
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle ON vehicle.vehicle_id = miv.vehicle_id
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_type ON vehicle_type.vehicle_type_id = vehicle.vtid
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_weight ON vehicle_weight.vehicle_type_id = vehicle_type.vehicle_type_wheel
        WHERE r.job_id = '${req.job_id}'
        AND h.do_status > 3
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDeliveryJobModel = async (req, transaction) => {
    const sql = `
        SELECT
            delivery.dr_id,
            delivery.do_id,
            delivery.destination,
            delivery.departure_date,
            delivery.count_emp,
            delivery.express_way,
            delivery.weight_per_qty,
            delivery.dlv_qty,
            delivery.dlv_qty_return,
            delivery.vh_id AS vh_do,
            mi_vehicle.vhid AS mi_vehicle_id,
            mi_vehicle.owner AS mi_owner,
            company.comp_name,
            company.remark AS comp_remark,
            vehicle.vehicle_id,
            vehicle.vehicle_number,
            vehicle.vtid,
            vehicle_type.vehicle_type_name,
            vehicle_type.vehicle_type_wheel,
            vehicle_weight.vehicle_weight,
            vehicle.fuel,
            CASE
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'Diesel' THEN fuel.diesel
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'Gasoline 95' THEN fuel.gasoline_95
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'NGV' THEN fuel.ngv
                ELSE NULL
            END AS fuel_price,
            CASE
                WHEN vehicle.fuel IS NOT NULL THEN fuel.effect_date
                ELSE NULL
            END AS effect_date
        FROM mi.dbo.fn_get_delivery_dr_do('${req.job_id}') AS delivery
        LEFT JOIN mi.dbo.vehicle AS mi_vehicle ON mi_vehicle.vhregno = delivery.vh_id
        LEFT JOIN mi.dbo.employeed_car_company AS company ON company.comp_id = mi_vehicle.owner
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle ON vehicle.vehicle_id = delivery.mi_vehicle_id
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_type ON vehicle_type.vehicle_type_id = vehicle.vtid
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_weight ON vehicle_weight.vehicle_type_id = vehicle_type.vehicle_type_wheel
        OUTER APPLY VEHICLE_SYSTEM.dbo.fn_get_fuel_rate(delivery.departure_date) AS fuel
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDOInfoModel = async (req, transaction) => {
    const sql = `
        SELECT * FROM DR_DO.dbo.tb_do_head AS d  
        LEFT JOIN DR_DO.dbo.tb_dr_head AS r ON r.dr_number = d.dr_number
        WHERE do_number = '${req.do_number}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDOVehicleModel = async (req, transaction) => {
    const sql = `
        SELECT
            r.dr_number AS dr_id,
            h.do_number AS do_id,
            v.id,
            r.delivery_place AS destination,
            CAST(h.departed AS DATE) AS departure_date,
            v.express_way,
            0 AS weight_per_qty,
            v.vehicle_quantity AS dlv_qty,
            ISNULL(v.vehicle_reject, 0) AS dlv_qty_return,
            v.vehicle_follower,
            miv.vhregno AS vh_do,
            miv.vhid AS mi_vehicle_id,
            miv.owner AS mi_owner,
            company.comp_name,
            company.remark AS comp_remark,
            vehicle.vehicle_id,
            vehicle.vehicle_number,
            vehicle.vtid,
            vehicle_type.vehicle_type_name,
            vehicle_type.vehicle_type_wheel,
            vehicle_weight.vehicle_weight,
            vehicle.fuel,
            CASE
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'Diesel' THEN fuel.diesel
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'Gasoline 95' THEN fuel.gasoline_95
                WHEN vehicle.fuel IS NOT NULL AND vehicle.fuel = 'NGV' THEN fuel.ngv
                ELSE NULL
            END AS fuel_price,
            CASE
                WHEN vehicle.fuel IS NOT NULL THEN fuel.effect_date
                ELSE NULL
            END AS effect_date,
            v.route_id
        FROM DR_DO.dbo.tb_do_vehicle AS v
        LEFT JOIN DR_DO.dbo.tb_do_head AS h ON h.do_number = v.do_number
        LEFT JOIN DR_DO.dbo.tb_dr_head AS r ON r.dr_number = h.dr_number
        LEFT JOIN mi.dbo.vehicle AS miv ON miv.id = v.vehicle_licens
        LEFT JOIN mi.dbo.employeed_car_company AS company ON company.comp_id = miv.owner
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle ON vehicle.vehicle_id = miv.vehicle_id
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_type ON vehicle_type.vehicle_type_id = vehicle.vtid
        LEFT JOIN VEHICLE_SYSTEM.dbo.vehicle_weight ON vehicle_weight.vehicle_type_id = vehicle_type.vehicle_type_wheel
        OUTER APPLY VEHICLE_SYSTEM.dbo.fn_get_fuel_rate(CAST(h.departed AS DATE)) AS fuel
        WHERE v.do_number = '${req.do_number}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getQtyWeightModel = async (req, transaction) => {
    const sql = `
        SELECT
            MAX(((p.boxs_per_pallet * p.weight_pack) / p.qty_pieces)) AS weight_per_qty
        FROM DR_DO.dbo.tb_do_pallet AS d
        LEFT JOIN mi.dbo.FG_Product_Pallet AS p ON p.pallet_barcode = d.pallet_barcode
        WHERE do_number = '${req.do_number}'
        AND p.issue_status = 1
        AND p.active_status = 1
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDOItemModel = async (req, transaction) => {
    const sql = `
        SELECT
            i.id,
            i.item_name,
            i.item_quantity,
            i.item_unit_id,
            i.item_sig,
            i.item_part_type,
            i.item_edition,
            t.non_commercial_type_id,
            t.non_commercial_type_name
        FROM DR_DO.dbo.tb_do_head AS d 
        LEFT JOIN DR_DO.dbo.tb_do_item AS i ON i.do_number = d.do_number
        LEFT JOIN DR_DO.dbo.tb_master_non_commercial AS c ON c.item_name = i.item_name
        LEFT JOIN DR_DO.dbo.tb_master_non_commercial_type AS t ON t.non_commercial_type_id = c.non_commercial_type_id
        WHERE d.do_number = '${req.do_number}'
    `
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getFixedCostModel = async (req, transaction) => {
    const sql = `SELECT * FROM VEHICLE_SYSTEM.dbo.fn_get_fixed_cost_delivery(${req.vehicle_id}, '${req.departure_date}')`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getFuelRateModel = async (req, transaction) => {
    const sql = `SELECT * FROM VEHICLE_SYSTEM.dbo.fuel_rate`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getFuelConsumptionRateModel = async (req, transaction) => {
    const sql = `SELECT * FROM VEHICLE_SYSTEM.dbo.fuel_consumption_rate`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getVehicleWeightModel = async (req, transaction) => {
    const sql = `SELECT * FROM VEHICLE_SYSTEM.dbo.vehicle_weight`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getVehicleWeightBalanceModel = async (req, transaction) => {
    const sql = `SELECT id, distance, weight, dimension FROM VEHICLE_SYSTEM.dbo.vehicle_weight_balance`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getLaborCostModel = async (req, transaction) => {
    const sql = `SELECT labor_cost FROM VEHICLE_SYSTEM.dbo.labor_cost_rate`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getWeightJobModel = async (req, transaction) => {
    const sql = `SELECT ESTIMATE.dbo.fn_get_job_fg_weight('${req.job_id}') AS weight_job`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

const getDRSourceModel = async (req, transaction) => {
    const sql = `SELECT DR_DO.dbo.fn_get_dr_source('${req.job_id}') AS dr_source`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

/* ---------- Delivery - Track ----------*/
const getTrackPackagingModel = async (req, transaction) => {
    const startDate = req.startDate;
    const endDate = moment(startDate).add(6, 'days').format('YYYY-MM-DD');
    const custId = req.custid ? `'${req.custid.trim().replace(/'/g, "''")}'` : 'NULL';
    const sql = `EXEC DR_DO.dbo.sp_get_report_f_dr @start_date = '${startDate}', @end_date = '${endDate}', @cust_id = ${custId}`
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}
const addDrItemCheckedModel = async (req, transaction) => {
    const { dr_number, item_name, item_quantity, job_id } = req;

    const checkSql = `
        SELECT 1 
        FROM DR_DO.dbo.tb_dr_item AS i
        INNER JOIN DR_DO.dbo.tb_dr_head AS h ON h.dr_number = i.dr_number
        WHERE i.dr_number = '${dr_number}'
            AND i.item_name = '${item_name}'
            AND i.item_quantity = '${item_quantity}'
            AND h.job_id = '${job_id}'
    `;

    const [checkResult] = await connection.query(checkSql, { transaction });
    if (checkResult.length === 0) {
        return false;
    }

    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_item_checked (dr_number, item_name, item_quantity, job_id)
        VALUES ('${dr_number}', '${item_name}', '${item_quantity}', '${job_id}')
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}
const deleteDrItemCheckedModel = async (req, transaction) => {
    const { dr_number, item_quantity, job_id } = req;
    const sql = `DELETE FROM DR_DO.dbo.tb_dr_item_checked WHERE dr_number = '${dr_number}' AND item_quantity = '${item_quantity}' AND job_id = '${job_id}' `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}
const addDrItemRemarkModel = async (req, transaction) => {
    const { dr_number, item_name, item_quantity, job_id, remark } = req;
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_item_remark (dr_number, item_name, item_quantity, job_id, remark)
        VALUES ('${dr_number}', '${item_name.replace(/\'/g, "''")}', '${item_quantity}', '${job_id}', '${remark}')
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return err
    })
}
const getDateHolidayModel = async (req, transaction) => {
    const startDate = req.startDate;
    const endDate = moment(startDate).add(6, 'days').format('YYYY-MM-DD');
    const sql = `
        WITH DateRange AS (
            SELECT CAST('${startDate}' AS DATE) AS date_value
            UNION ALL
            SELECT DATEADD(DAY, 1, date_value)
            FROM DateRange
            WHERE date_value < '${endDate}'
        )
        SELECT
            date_value AS date,
            DATENAME(WEEKDAY, date_value) AS day_name,
            CASE WHEN DATENAME(WEEKDAY, date_value) = N'Sunday' THEN 1 ELSE 0 END AS is_sunday,
            CASE WHEN H.holiday_date IS NOT NULL THEN 1 ELSE 0 END AS is_holiday,
            H.holiday_name
        FROM DateRange
        LEFT JOIN HRM.dbo.hrm_holiday H
            ON DateRange.date_value = H.holiday_date
    `;
    return await connection.query(sql)
    .then(([data])=>{
        return data
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}
module.exports = {
    /* ---------- Delivery - Master ----------*/
    masterVehicleModel,
    masterVehicleEmployeeModel, insertVehicleEmployeeModel, updateVehicleEmployeeModel, deleteVehicleEmployeeModel,
    masterVehicleCompanyModel, insertVehicleCompanyModel, updateVehicleCompanyModel,
    masterVehicleLicensModel, insertVehicleLicensModel, updateVehicleLicensModel,
    masterNonCommercialModel, insertNonCommercialModel, updateNonCommercialModel,
    masterFuelRateModel,
    masterThailandAddressModel,

    /* ---------- Delivery - JOB ----------*/
    getListJobModel, getDetailJobModel, saveWrapJOBModel, saveItemJOBModel, saveCloseJobModel, getJobSOModel,

    /* ---------- Delivery - Datalist ----------*/
    datalistContactModel, datalistAddressModel, datalistJobModel, datalistDeliveryModel, datalistVehicleCompanyModel, datalistVehicleLicensModel,

    /* ---------- Delivery - DR ----------*/
    getDRModel, getDetailDRModel, getDetailDRItemModel, getAttachFileModel, deleteAttachFileModel, saveDRModel,deletePalletDFModel, deleteDRModel,
    getFinishGoodsModel, validatedrWorkType, getMaterialsModel, insertMinorItemModel, insertMinorMaterialsModel,
    getDRAddressModel, validateDRTemplateModel, importTempDRModel, importDRModel,

    /* ---------- Delivery - DO ----------*/
    getDRRequestDOModel, getOrderDOModel, getCompleteDoModel, getDetailDOModel, saveDOModel, deleteDOModel, updateDeliveryModel, countDOModel, countPalletFGModel,countDOVehicleModel,
    getFGQuantityModel, getMaterialsJOBModel, getItemRequestModel, getVehicleModel, getDeliveryFGQuantityModel, getDeliveryMaterialsQuantityModel,
    getVehicleRouteDOModel, getExpressWayRouteModel,

    /* ---------- Delivery - Pallet ----------*/
    getReturnPalletModel, getDeliveryPalletModel, saveReturnPalletModel,
    getPalletModel, getTotalPalletRequestModel, getPalletRequestModel, getPalletOrderModel,

    /* ---------- Delivery - Report ----------*/
    getDueDeliveryModel, getCostReportModel,

    /* ---------- Delivery - Vehicle ----------*/
    getVehicleStatusModel, getHolidayModel, saveVehicleStatusModel, deleteVehicleStatusModel,

    /* ---------- Delivery - Costing ----------*/
    getDeliveryCostModel, getDeliveryCostDOMI3Model, getDeliveryCostDetailModel, updateDeliveryCostModel,
    
    /* ---------- Delivery - Track ----------*/
    getTrackPackagingModel, addDrItemCheckedModel, deleteDrItemCheckedModel, addDrItemRemarkModel, getDateHolidayModel
}