const connection = require('../../config/connection')
const moment = require('moment')

// ***************************Start Timesheet Header******************************

const getCheckerModel = async (req, transaction) => {
    /*const sql = `SELECT
        a.emp_id AS leader_id,
        b.emp_firstname_th + ' ' + b.emp_lastname_th AS leader_name, 
        a.position AS leader_position
    FROM
        mi.dbo.checklist_inspector a
        LEFT JOIN HRM.dbo.hrm_employee b ON a.emp_id = b.emp_id collate Thai_CI_AI
    WHERE
        a.type_id = '${req}' AND a.status = 1` */
    const sql = `SELECT * FROM mi.dbo.fn_get_inspector_timesheet('${req}')`;
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getMachineTypeModel = async (req, transaction) => {
    let event = req.toString() === 'timesheet' ? 1 : 2
    let where = req.toString() === 'timesheet' ? `timesheetLocation = '${req}' ` : `type_id = '${req}' `
    const sql = `SELECT
                    type_id,
                    type_name,
                    timesheet_maxworker AS maxworker 
                FROM
                    mi.dbo.machine_type 
                WHERE
                    ${where}
                    AND type_id IN (SELECT a.type_id FROM mi.dbo.machine a WHERE a.has_timesheet = 1)`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Machine type is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                event: event,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `QUERY ERROR: ${err}`
            }
        })
}

const getMachinesModelHandWorkModel = async (req, transaction) => {

    const sql = `SELECT
                    a.team_process AS machine_name,
                    STRING_AGG(a.team_id,',') AS machine_id,
                    a.type_id,
                    0 as perfecting
                FROM
                    mi.dbo.planning_team a 
                WHERE
                    a.type_id IN ( '13' ) 
                    AND a.status_id != 0 
                    AND a.timesheet_spTasks = '0' 
                    AND a.team_process = 'Handwork'
                GROUP BY 
                    a.team_process, 
                    a.type_id
                    
                    
                UNION ALL 

                SELECT
                    team.team_name AS machine_name,
                    STRING_AGG (team.team_id, ',') AS machine_id,
                    a.type_id,
                    0 AS perfecting 
                FROM
                    mi.dbo.machine a 
                INNER JOIN mi.dbo.planning_team team ON team.team_id = a.machine_id
                WHERE
                    a.type_id IN ('13') 
                GROUP BY
                    team.team_name,
                    a.type_id
                    
                UNION ALL 
            
                SELECT
                CASE 
                    WHEN team.team_id = 'FQC' THEN 'FQC'
                    ELSE team_process
                END AS machine_name,
                CASE 
                    WHEN team.team_id = 'FQC' THEN 'FQC'
                    ELSE 'handwork_packaging'
                END AS machine_id,
                a.type_id,
                0 perfecting
                FROM
                mi.dbo.machine_type a
                INNER JOIN mi.dbo.planning_team team ON a.type_name = team.team_process
                WHERE
                a.type_id IN ('49') 
                AND team.status_id = 1
                GROUP BY
                CASE 
                    WHEN team.team_id = 'FQC' THEN 'FQC'
                    ELSE 'handwork_packaging'
                END,
                CASE 
                    WHEN team.team_id = 'FQC' THEN 'FQC'
                    ELSE team_process
                END,
                    a.type_id`;
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Machines is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `Machines is Empty! ERROR: ${err}`
            }
        })
};

const getMachinesModelCaseInModel = async (req, transaction) => {
    const sql = `SELECT
                    a.act_code,
                    act_name as machine_name,
                    a.type_id,
                    CASE
                        WHEN '${req}' = 34 THEN 1 
                        WHEN '${req}' = 74 THEN 1 
                        WHEN '${req}' = 35 THEN	ISNULL( b.perfecting, 0 ) ELSE 0 
                    END AS perfecting, 
                    a.machine_main_costing AS machine_id
                FROM
                    mi.dbo.machine_planning_activity a
                LEFT OUTER JOIN mi.dbo.machine_printing_spec b ON a.machine_main_costing = b.machine_id
                WHERE
                    a.type_id = '${req}' and a.machine_main_costing not in (5816)`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Machines is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `Machines is Empty! ERROR: ${err}`
            }
        })
}

const getMachinesModel = async (req, transaction) => {
    const sql = `SELECT
                    a.machine_id AS machine_id,
                    a.machine_name AS machine_name,
                    a.type_id AS type_id,
                CASE
                        WHEN '${req}' = 34 THEN 1 
                        WHEN '${req}' = 74 THEN 1 
                        WHEN '${req}' = 35 THEN	ISNULL( b.perfecting, 0 ) ELSE 0 
                    END AS perfecting 
                FROM
                    mi.dbo.machine a
                    LEFT OUTER JOIN mi.dbo.machine_printing_spec b ON a.machine_id = b.machine_id 
                WHERE
                    a.type_id = '${req}' AND a.status_id != 0  AND a.ma_status = 1`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Machines is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `Machines is Empty! ERROR: ${err}`
            }
        })
}

const getTeamIDModel = async (req, transaction) => {
    let wh_str = ``
    /* if (req.query.value_type === 'team_id') {
         if(req.query.value!=""){
         let output = req.query.value.split(',').map(item => `'${item}'`).join(',');
         wh_str += ` AND a.team_id in(${output}) `
         }
     }*/

    // var sql_0006 = `SELECT team_id,team_name,type_id from mi.dbo.planning_team a WHERE a.type_id in ('13') and a.status_id != 0 and a.team_id = '${req.query.value}'`
    // var sql_handwork = `SELECT team_id,team_name,type_id from mi.dbo.planning_team a WHERE a.type_id in ('13') and a.status_id != 0 and a.timesheet_spTasks = '0' AND team_process='Handwork'`


    var sql = `SELECT * FROM mi.dbo.fn_get_planning_team('${req.query.value}')`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Workers is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `QUERY ERROR: ${sql}`
            }
        })
}

const getWorkersModel = async (req, transaction) => {

    let wh_str = ``
    if (req.query.value_type === 'machine_id') {
        wh_str += ` AND b.machine_id = '${req.query.value}' `
    } else if (req.query.value_type === 'type_id') {
        wh_str += ` AND b.type_id = '${req.query.value}' `
    }

    const sql = `SELECT a.emp_id AS emp_id,
							a.emp_firstname_th AS firstname,
							a.emp_lastname_th AS lastname
						FROM
                            HRM.dbo.hrm_employee a
                            JOIN mi.dbo.timesheet_worker_mapping b ON CAST(a.emp_id AS VARCHAR(20)) = b.emp_id
						WHERE a.emp_id = b.emp_id
							${wh_str}
							-- AND a.isActive = 1
                            AND a.emp_status = 1
							AND not exists (
								select emp_id from mi.dbo.supervisor_press s
								where s.emp_id = a.emp_id and s.type_id = b.type_id
							)
                        GROUP BY
                            a.emp_id,
                            -- a.firstname,
                            -- a.lastname 
                            a.emp_firstname_th,
                            a.emp_lastname_th
						ORDER BY a.emp_firstname_th ASC`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Workers is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `QUERY ERROR: ${err}`
            }
        })
}

const getPlansHandWorkModel = async (req, act_code, type_id, transaction) => {
    const today = new Date()
    const yesterday = moment().subtract(1, 'day').format("YYYY-MM-DD");
    const sqlHoliday = `SELECT COUNT ( * ) AS count_holiday FROM mi.dbo.holiday WHERE holiday = '${yesterday}'`
    let resultHoliday = await connection.query(sqlHoliday)

    let daysInThePast = 1;
    let daysInTheFuture = 2;
    if (resultHoliday[0].count_holiday > 0 || today.getDay() === 1) {
        daysInThePast++
    }
    let fromDay = moment().subtract(daysInThePast, 'day').format("YYYY-MM-DD");
    let untilDay = moment().add(daysInTheFuture, 'day').format("YYYY-MM-DD");
    let sql = "";

    // var wh = req === '0006' ? `('0006')` : `( SELECT team_id from mi.dbo.planning_team a WHERE a.type_id in ('${type_id}') and a.status_id != 0 and a.timesheet_spTasks = '0' AND team_process='Handwork' )`
    sql = `SELECT
                a.id AS plan_id,
                a.date as plan_date,
                a.jobid,
                b.job_name,
                b.doctype AS doctype,
                a.detail,
                isnull(a.partName,'') AS partname,
                a.remark,
                a.shift_id*1 as shift_id,
                0 AS capacity_labor,
                pt.team_name,
                a.itid 
                FROM
                 mi.dbo.si_jobopen_man a
                LEFT OUTER JOIN  mi.dbo.mi b ON a.jobid = b.jobid
                LEFT JOIN  mi.dbo.planning_team AS pt ON a.team_id = pt.team_id 
                CROSS APPLY mi.dbo.fn_get_planning_team('${req}') c
                WHERE
                a.date >= '${fromDay}'
                AND a.date <= '${untilDay}'
                AND c.team_id = a.team_id 
                ORDER BY
                a.team_id,
                a.date,
                a.shift_id,
                a.priority`
    // console.log("line 300, ", sql);
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Plans is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `ไม่พบข้อมูล`,
                error: err
            }
        })
}

const getPlansCaseInModel = async (req, act_code, transaction) => {
    const today = new Date()
    const yesterday = moment().subtract(1, 'day').format("YYYY-MM-DD");
    const sqlHoliday = `SELECT COUNT ( * ) AS count_holiday FROM mi.dbo.holiday WHERE holiday = '${yesterday}'`
    let resultHoliday = await connection.query(sqlHoliday)

    let daysInThePast = 1;
    let daysInTheFuture = 2;
    if (resultHoliday[0].count_holiday > 0 || today.getDay() === 1) {
        daysInThePast++
    }
    let fromDay = moment().subtract(daysInThePast, 'day').format("YYYY-MM-DD");
    let untilDay = moment().add(daysInTheFuture, 'day').format("YYYY-MM-DD");
    let sql = "";
    sql = `select min(a.id) as plan_id,a.detail,a.plan_date,a.shift_id, a.jobid, b.job_name ,b.doctype as doctype, a.partname as partname,a.plan_id_group,a.act_code,ISNULL(a.capacity_labor, 0) AS capacity_labor
            from mi.dbo.machine_planning a left outer join mi.dbo.mi b on a.jobid = b.jobid 
            where  act_code ='${act_code}'  
            AND  a.plan_date >= '${fromDay}'
            AND a.plan_date <= '${untilDay}'
            group by a.plan_date,a.detail,a.shift_id,a.jobid, b.job_name ,b.doctype , a.partname ,a.plan_id_group,a.act_code,isnull(a.shift_id,0),isnull(a.priority,0),isnull(a.capacity_labor,0)
            ORDER BY a.plan_date asc,isnull(a.shift_id,0) asc,isnull(a.priority,0) asc,min(a.id) asc`;
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Plans is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `QUERY ERROR: ${err}`
            }
        })
}

const getPlansModel = async (req, transaction) => {
    const today = new Date()
    const yesterday = moment().subtract(1, 'day').format("YYYY-MM-DD");
    const sqlHoliday = `SELECT COUNT ( * ) AS count_holiday FROM mi.dbo.holiday WHERE holiday = '${yesterday}'`
    let resultHoliday = await connection.query(sqlHoliday)

    let daysInThePast = 1;
    let daysInTheFuture = 2;
    if (resultHoliday[0].count_holiday > 0 || today.getDay() === 1) {
        daysInThePast++
    }
    let fromDay = moment().subtract(daysInThePast, 'day').format("YYYY-MM-DD");
    let untilDay = moment().add(daysInTheFuture, 'day').format("YYYY-MM-DD");
    let sql = "";
    sql = `SELECT a.id AS plan_id,
                    a.plan_date,
                    a.jobid,
                    b.job_name ,
                    b.doctype AS doctype,
                    a.itid,
                    a.partname AS partname,
                    a.remark,
                    a.detail
                    ,a.shift_id
                    ,ISNULL(a.capacity_labor, 0) AS capacity_labor
                FROM mi.dbo.machine_planning a
                LEFT OUTER JOIN mi.dbo.mi b ON a.jobid = b.jobid
                WHERE  a.machine_id = '${req}' 
                    AND  a.plan_date >= '${fromDay}'
                    AND a.plan_date <= '${untilDay}'
                ORDER BY plan_date ASC,
                    ISNULL(shift_id,0) ASC,
                    ISNULL(priority,0) ASC,
                    id ASC`
    return await connection.query(sql)
        .then(([data]) => {
            let message = data[0].length === 0 ? 'Plans is Empty!' : 'SUCCESS'
            return {
                success: true,
                message: message,
                data: data
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `QUERY ERROR: ${err}`
            }
        })
}

const getPaperStatusModel = async (req, transaction) => {
    const sql = `SELECT is_paper_trim_ready FROM mi.dbo.machine_planning WHERE id='${req}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                message: `กระดาษพร้อมพิมพ์`,
                icon: `success`
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `กระดาษไม่พร้อมพิมพ์`,
                icon: `warning`
            }
        })
}

const clearWorkerModel = async (req, transaction) => {
    const { plan_id, machine_id } = req
    const sql = `UPDATE mi.dbo.timesheet_header SET endType = 0 FROM mi.dbo.timesheet_header WHERE plan_id = '${plan_id}' AND machine_id =  '${machine_id}'`
    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
                message: `success clear workers`,
            }

        })
        .catch((err) => {
            return {
                success: false,
                message: `unsuccess clear workers`,
            }
        })
}

const getGroupRunningCaseIn = async () => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.getGroupRunningCaseIn`))[0][0].GeneratedID
    res.doc_code = doc_code
    return res
}


const insertHeaderHandworkModel = async (req, transaction) => {
    try {
        const { type_id, partname, plan_id, machine_id, doc_date, shift_id, use_lpg, sig, subsig, worker, team_id, checklist_timesheet_head_id, checklist_timesheet_head } = req
        // @partname = '${partname}',
        const sql = `DECLARE @header_id INT 
                EXEC mi.dbo.new_timesheet_header 
                @handwork_plan_id = ${plan_id}, 
                @machine_id = '${team_id}',
                @docDate = '${doc_date}', 
                @shift_id = ${shift_id}, 
                @useLPG = ${use_lpg}, 
                @header_id = @header_id 
                OUTPUT SELECT 'result' = @header_id`
        return await connection.query(sql)
            .then(async ([data]) => {
                const header_id = data[0].result
                const sql_update = `update mi.dbo.timesheet_header set end_timesheet = 1, from_mi3 = 1 WHERE header_id = ${header_id}`
                await connection.query(sql_update)
                if (subsig) {
                    subsig.forEach(async sub => {
                        // เพิ่ม header planning เพื่อเอาไปใช้กับขั้นตอนหลังจบ timesheet
                        const sql_header_planning = `INSERT INTO mi.dbo.timesheet_header_planning ( header_id, sig, subsig ) VALUES (${header_id}, '${sig}', '${sub}')`
                        await connection.query(sql_header_planning)
                    });
                }
                if (type_id == 49 || type_id == 13) {
                    if (checklist_timesheet_head !== undefined && checklist_timesheet_head.length > 0) {
                        checklist_timesheet_head.forEach(async item => {
                            let sql_insert_logs = `INSERT INTO mi.dbo.timesheet_header_handwork_packaging_logs (header_id, checklist_id) VALUES (${header_id}, ${item.checklist_id});`
                            await connection.query(sql_insert_logs);

                            let sql_update_checklist = `update mi.dbo.checklist_timesheet_head set header_id = ${header_id} WHERE checklist_id = ${item.checklist_id} AND header_id IS NULL`
                            await connection.query(sql_update_checklist);
                        })
                    }

                    // const sql_update_checklist = `update mi.dbo.checklist_timesheet_head set header_id = ${header_id} WHERE checklist_id = ${checklist_timesheet_head_id} AND header_id IS NULL`

                }


                return {
                    success: true,
                    data: header_id,
                    message: `success`,
                }

            })
    } catch (err) {
        return {
            success: false,
            message: `TIMESHEET HEADER NOT CREATED: ${err}`,
        }
    }

}

const insertHeaderCaseInModel = async (req, transaction) => {
    let res = {};
    res.group_id = (await getGroupRunningCaseIn()).doc_code;
    try {
        const { type_id, partname, plan_id, machine_id, doc_date, shift_id, use_lpg, sig, subsig, worker, act_code } = req
        const sql_plans_casein = `SELECT
                                    a.id AS plan_id,
                                    b.machine_id
                                FROM
                                    mi.dbo.machine_planning a
                                LEFT JOIN mi.dbo.machine_planning_activity_sub b ON b.act_code = a.act_code
                                AND b.machine_id = a.machine_id
                                WHERE a.act_code = '${act_code}'
                                AND a.plan_id_group = '${plan_id}' ORDER BY  a.id DESC`;
        await connection.query(sql_plans_casein)
            .then(async ([data_detail]) => {
                for (const item of data_detail) {
                    const sql = `DECLARE @header_id INT 
                    EXEC mi.dbo.rumm_newTimesheetHeader 
                    @partname = '${partname}',
                    @plan_id = ${item.plan_id}, 
                    @machine_id = '${item.machine_id}',
                    @group_running = '${res.group_id}',
                    @docDate = '${doc_date}', 
                    @shift_id = ${shift_id}, 
                    @useLPG = ${use_lpg}, 
                    @header_id = @header_id 
                    OUTPUT SELECT 'result' = @header_id`
                    await connection.query(sql)
                        .then(async ([data]) => {
                            const header_id = data[0].result
                            const sql_update = `update mi.dbo.timesheet_header set end_timesheet = 1, from_mi3 = 1 WHERE header_id = ${header_id}`
                            await connection.query(sql_update)
                            worker.forEach(async w => {
                                // get emp_wage by worker_id
                                const sql_emp_ot = `EXEC mi.dbo.timesheet_get_ot_per_min @doc_date = '${doc_date}', @emp_id = '${w.emp_id}'`
                                const sql_emp_wage = `SELECT ISNULL( CAST ( ( emp_wage / 8 ) / 60 AS DECIMAL ( 10, 2 ) ), 0 ) AS emp_wage_per_min FROM HRM.dbo.hrm_employee WHERE emp_id = '${w.emp_id}'`
                                let emp_ot_per_min = (await connection.query(sql_emp_ot))[0][0].emp_ot_per_min
                                let emp_wage_per_min = (await connection.query(sql_emp_wage))[0][0].emp_wage_per_min
                                // เพิ่ม timesheet worker
                                const sql_worker = `INSERT INTO mi.dbo.timesheet_worker ( header_id, emp_id, emp_wage_per_min, emp_ot_per_min ) VALUES(${header_id}, ${w.emp_id}, ${emp_wage_per_min}, ${emp_ot_per_min})`
                                await connection.query(sql_worker)
                            });

                            if (subsig) {
                                subsig.forEach(async sub => {
                                    // เพิ่ม header planning เพื่อเอาไปใช้กับขั้นตอนหลังจบ timesheet
                                    const sql_header_planning = `INSERT INTO mi.dbo.timesheet_header_planning ( header_id, sig, subsig ) VALUES (${header_id}, '${sig}', '${sub}')`
                                    await connection.query(sql_header_planning)
                                });
                            }
                            res.success = true
                            res.data = header_id
                            res.message = `success`

                        }).catch((err) => {
                            res.success = false
                            res.message = err
                        })
                }

            }).catch((err) => {
                res.success = false
                res.message = err
            })

        return res
    } catch (err) {
        return {
            success: false,
            message: `TIMESHEET HEADER NOT CREATED: ${err}`,
        }
    }

}

const insertHeaderModel = async (req, transaction) => {
    try {
        const { type_id, partname, plan_id, machine_id, doc_date, shift_id, use_lpg, sig, subsig, worker } = req
        const sql = `DECLARE @header_id INT 
                EXEC mi.dbo.new_timesheet_header 
                @partname = '${partname.replace(/'/g, "''")}',
                @plan_id = ${plan_id}, 
                @machine_id = '${machine_id}',
                @docDate = '${doc_date}', 
                @shift_id = ${shift_id}, 
                @useLPG = ${use_lpg}, 
                @header_id = @header_id 
                OUTPUT SELECT 'result' = @header_id`
        return await connection.query(sql)
            .then(async ([data]) => {
                const header_id = data[0].result
                const sql_update = `update mi.dbo.timesheet_header set end_timesheet = 1, from_mi3 = 1 WHERE header_id = ${header_id}`
                await connection.query(sql_update)
                worker.forEach(async w => {
                    // get emp_wage by worker_id
                    const sql_emp_ot = `EXEC mi.dbo.timesheet_get_ot_per_min @doc_date = '${doc_date}', @emp_id = '${w.emp_id}'`
                    const sql_emp_wage = `SELECT ISNULL( CAST ( ( emp_wage / 8 ) / 60 AS DECIMAL ( 10, 2 ) ), 0 ) AS emp_wage_per_min FROM HRM.dbo.hrm_employee WHERE emp_id = '${w.emp_id}'`
                    let emp_ot_per_min = (await connection.query(sql_emp_ot))[0][0].emp_ot_per_min
                    let emp_wage_per_min = (await connection.query(sql_emp_wage))[0][0].emp_wage_per_min
                    // เพิ่ม timesheet worker
                    const sql_worker = `INSERT INTO mi.dbo.timesheet_worker ( header_id, emp_id, emp_wage_per_min, emp_ot_per_min ) VALUES(${header_id}, ${w.emp_id}, ${emp_wage_per_min}, ${emp_ot_per_min})`
                    await connection.query(sql_worker)
                });

                if (subsig) {
                    subsig.forEach(async sub => {
                        // เพิ่ม header planning เพื่อเอาไปใช้กับขั้นตอนหลังจบ timesheet
                        const sql_header_planning = `INSERT INTO mi.dbo.timesheet_header_planning ( header_id, sig, subsig ) VALUES (${header_id}, '${sig}', '${sub}')`
                        await connection.query(sql_header_planning)
                    });
                }
                return {
                    success: true,
                    data: header_id,
                    message: `success`,
                }

            })
    } catch (err) {
        return {
            success: false,
            message: `TIMESHEET HEADER NOT CREATED: ${err}`,
        }
    }

}

const getDocCodeTimeSheetHead = async (type_id) => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.create_doc_code_timesheet_head @type_id=${type_id}`))[0][0].GeneratedID
    res.doc_code = doc_code
    return res
}

const insertChecklistModel = async (req, transaction) => {
    const { head, detail, extension } = req;
    let checklist_daily_id = 0
    var result_logs = []
    let doc_code = (await getDocCodeTimeSheetHead(head.type_id)).doc_code;
    try {
        var sql_insert_head = ``;
        if (Number(head.type_id) === 13 || Number(head.type_id) === 49) {
            // if (head.doc_id == 35) {
            //     const sql_delete_logs = `DELETE FROM mi.dbo.checklist_timesheet_head
            //                             WHERE
            //                                 doc_id = ${head.doc_id}
            //                                 AND doc_date = '${head.doc_date}'
            //                                 AND shift_id = ${head.shift_id}
            //                                 AND header_id IS NULL`
            //     await connection.query(sql_delete_logs)
            // }

            sql_insert_head = `INSERT INTO mi.dbo.checklist_timesheet_head 
                    (machine_id,
                    shift_id,
                    worker_id,
                    worker_name,
                    leader_id,
                    leader_name,
                    leader_position,
                    from_mi3,
                    handwork_plan_id,
                    job_id,
                    doc_date,
                    doc_code,
                    type_id,
                    doc_id,
                    handwork_packaging_machine_id
                    )
                    SELECT 
                        '${head.machine_id}',
                        '${head.shift_id}',
                        '${head.worker_id}',
                        workers.emp_firstname_th + ' ' + workers.emp_lastname_th,
                        '${head.leader_id}',
                        '${head.leader_name}',
                        '${head.leader_position}',
                        1,
                        ${head.plan_id},
                        '${head.job_id}',
                        '${head.doc_date}',
                        '${doc_code}',
                        ${head.type_id},
                        ${head.doc_id},
                        '${head.checklist_machine_id}'
                    FROM HRM.dbo.hrm_employee workers
                    WHERE CAST(workers.emp_id AS VARCHAR(20)) = '${head.worker_id}'`
        } else {
            sql_insert_head = `INSERT INTO mi.dbo.checklist_timesheet_head 
                    (machine_id,
                    shift_id,
                    worker_id,
                    worker_name,
                    leader_id,
                    leader_name,
                    leader_position,
                    from_mi3,
                    plan_id,
                    job_id,
                    doc_date,
                    doc_code,
                    type_id,
                    fm_id)
                    VALUES ('${head.machine_id}',
                    '${head.shift_id}',
                    '${head.worker_id}',
                    '${head.worker_name}',
                    '${head.leader_id}',
                    '${head.leader_name}',
                    '${head.leader_position}',
                    1,
                    ${head.plan_id},
                    '${head.job_id}',
                    '${head.doc_date}',
                    '${doc_code}',
                    ${head.type_id},
                    ${head.fm_id ? `'${head.fm_id}'` : 'NULL'})`
        }

        await connection.query(sql_insert_head).then(async () => {

            const sql_head_id = `SELECT max(checklist_id) AS maxid FROM mi.dbo.checklist_timesheet_head WHERE machine_id = '${head.machine_id}'`
            await connection.query(sql_head_id).then(async (value) => {
                checklist_daily_id = value[0][0].maxid
                //extension
                if (Number(head.type_id) === 52) {
                    let sql_extension = `INSERT INTO mi.dbo.checklist_timesheet_extension 
                    (checklist_id,
                    compression,
                    part_paper_size,
                    part_paper_gsm)
                    VALUES (
                    ${checklist_daily_id},
                    ${extension.compression},
                    ${extension.part_size ? `'${extension.part_size}'` : 'NULL'},
                    ${extension.part_gsm ? `${extension.part_gsm}` : 'NULL'})`
                    await connection.query(sql_extension)
                }

                if (Number(head.type_id) === 36) {
                    let sql_extension = `
                        INSERT INTO mi.dbo.checklist_timesheet_extension 
                    (checklist_id,
                    cut_paper_length,
                    speed,
                    insert_qty,
                    tension1,
                        max_tension1,
                        min_tension1,
                    tension2,
                        max_tension2,
                        min_tension2,
                    tension3,
                        max_tension3,
                        min_tension3,
                        tension4,
                        max_tension4,
                        min_tension4)
                    VALUES (
                    ${checklist_daily_id},
                    ${extension.cut_paper_length},
                    ${extension.speed},
                    ${extension.insert_qty},
                    ${extension.tension1},
                        ${extension.max_tension1 || 'NULL'},
                        ${extension.min_tension1 || 'NULL'},
                    ${extension.tension2},
                        ${extension.max_tension2 || 'NULL'},
                        ${extension.min_tension2 || 'NULL'},
                    ${extension.tension3},
                        ${extension.max_tension3 || 'NULL'},
                        ${extension.min_tension3 || 'NULL'},
                        ${extension.tension4},
                        ${extension.max_tension4 || 'NULL'},
                        ${extension.min_tension4 || 'NULL'}
                        )`;
                    await connection.query(sql_extension);
                }

                if (Number(head.type_id) === 10 && head.machine_id !== '5243') {
                    let sql_extension = `INSERT INTO mi.dbo.checklist_timesheet_extension 
                    (checklist_id,
                    pressure,
                    speed)
                    VALUES (
                    ${checklist_daily_id},
                    ${extension.pressure},
                    ${extension.speed})`
                    await connection.query(sql_extension)
                }

                //detail
                for (const item of detail) {
                    if (item.checklist_val === "") {
                        let sql_insert_detail = `INSERT INTO mi.dbo.checklist_timesheet_detail 
                        (checklist_id, checklist_type_id, checklist_remark,checklist_doc_id) 
                        VALUES ('${checklist_daily_id}',
                        '${item.checklist_type_id}',
                        '${item.checklist_remark === "" ? "-" : item.checklist_remark}',
                        ${item.checklist_id})`
                        await connection.query(sql_insert_detail)
                    } else {
                        let sql_insert_detail = `INSERT INTO mi.dbo.checklist_timesheet_detail 
                        (checklist_id, checklist_type_id, checklist_remark, checklist_val,cause_val,solve_problems_val,checklist_doc_id) 
                    VALUES ('${checklist_daily_id}',
                    '${item.checklist_type_id}',
                    '${item.checklist_remark === "" ? "-" : item.checklist_remark}',
                        ${item.checklist_val},
                        '${item.checklist_cause === "" ? "-" : item.checklist_cause}',
                        '${item.checklist_solve_problems === "" ? "-" : item.checklist_solve_problems}',
                        ${item.checklist_id})`
                        await connection.query(sql_insert_detail)
                    }

                }

            })

            if (head.doc_id == 35) {
                const sql_data_logs = `SELECT
                                        checklist_id
                                        ,handwork_packaging_machine_id
                                    FROM
                                        mi.dbo.checklist_timesheet_head
                                    WHERE
                                        doc_id = ${head.doc_id}
                                        AND doc_date = '${head.doc_date}'
                                        AND shift_id = ${head.shift_id}`
                result_logs = (await connection.query(sql_data_logs))[0]
            } else if (head.doc_id == 24) {
                const sql_data_logs2 = `SELECT
                                            checklist_id
                                            ,handwork_packaging_machine_id
                                        FROM
                                            mi.dbo.checklist_timesheet_head
                                        WHERE
                                            machine_id = '${head.machine_id}'
                                            AND doc_date = '${head.doc_date}'
                                            AND shift_id = ${head.shift_id}`
                result_logs = (await connection.query(sql_data_logs2))[0]
            }

        })

        return {
            success: true,
            data: 'บันทึกสำเร็จ',
            id: checklist_daily_id,
            handwork_packaging_machine_id: head.checklist_machine_id,
            logs: result_logs || []
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }
}

const insertChecklistQCModel = async (req, transaction) => {
    const { head, detail, type } = req
    try {
        if (type === 'pre') {
            const sql_get_code = `EXEC mi.dbo.timesheet_get_checklist_qc_id`
            let text_field = 'plan_id'
            if (Number(head.type_id) === 49 || Number(head.type_id) === 13) {
                text_field = 'handwork_plan_id';
            }
            let qc_code = (await connection.query(sql_get_code))[0][0].qc_code
            const sql_insert_head = `INSERT INTO mi.dbo.checklist_qc_timesheet_head (checklist_id, jobid, ${text_field}, machine_id, type_id, qty_paper_receive, qc_code, doc_date, fm_id)
            VALUES (${head.checklist_id}, '${head.jobid}', ${head.plan_id}, '${head.machine_id}', ${head.type_id}, ${head.qty_paper}, '${qc_code}', '${head.doc_date}', '${head.fm_id}')`
            await connection.query(sql_insert_head)
                .then(async () => {
                    for (let item of detail) {
                        const sql_insert_detail = `INSERT INTO mi.dbo.checklist_qc_timesheet_detail 
                        (qc_code, detail_id, detail_value, detail_remark) 
                        VALUES ('${qc_code}',
                        '${item.checklist_type_id}',
                        ${item.checklist_val},
                        '${item.checklist_remark === "" ? "-" : item.checklist_remark}')`

                        await connection.query(sql_insert_detail)
                    }
                })
        } else if (type === 'post') {
            const worker_id_sql = head.qc_emp_id === '' ? 'NULL' : `'${head.qc_emp_id.replace(/'/g, "''")}'`;
            const sql_update_head = `UPDATE mi.dbo.checklist_qc_timesheet_head SET worker_id = ${worker_id_sql}`;
            await connection.query(sql_update_head)
                .then(async () => {
                    for (let item of detail) {
                        let sql_insert_detail = "";

                        if (Number(head.type_id) === 36 || Number(head.type_id) === 52) {
                            // กรณีใช้ problem กับ solution
                            const problem = item.detail_problem?.replace(/'/g, "''") || "-";
                            const solution = item.detail_solution?.replace(/'/g, "''") || "-";

                            sql_insert_detail = `INSERT INTO mi.dbo.checklist_qc_timesheet_detail 
                            (qc_code, detail_id, detail_value, pallet_code, detail_problem, detail_solution, worker_id)
                            VALUES (
                                '${head.qc_code}',
                                '${item.detail_id}',
                                ${item.detail_value},
                                '${item.pallet_code}',
                                '${problem}',
                                '${solution}',
                                '${item.worker_id}'
                            )`;
                            await connection.query(sql_insert_detail);
                        } else {
                            // กรณีใช้ remark ปกติ
                            const remark = item.detail_remark?.replace(/'/g, "''") || "-";

                            sql_insert_detail = `INSERT INTO mi.dbo.checklist_qc_timesheet_detail 
                                (qc_code, detail_id, detail_value, detail_remark) 
                                    VALUES (
                                '${head.qc_code}',
                                '${item.detail_id}',
                                ${item.detail_value},
                                '${remark}'
                            )`;
                        }

                        // await connection.query(sql_insert_detail);
                    }
                })
        }

        return {
            success: true,
            req: req
        }
    } catch (err) {
        return {
            success: false,
            req: err
        }
    }
}

const addWorkerModel = async (req, transaction) => {
    const { emp_id, type_id, machine_id } = req

    const sql = `insert into mi.dbo.timesheet_worker_mapping ( emp_id, type_id, machine_id ) values ( ${emp_id}, ${type_id}, '${machine_id}' )`
    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
                data: emp_id
            }
        })
        .catch(async (err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getEmployeeModel = async (req, transaction) => {
    const sql = `SELECT TOP 100
        emp_id,
        emp_firstname_th + ' ' + emp_lastname_th AS emp_name
    FROM
        HRM.dbo.hrm_employee 
    WHERE
        ( emp_id LIKE '%${req}%' 
        OR emp_firstname_th LIKE '${req}%' 
        OR emp_lastname_th LIKE '${req}%' ) 
        AND emp_status = 1`

    return await connection.query(sql)
        .then(([data]) => {
            return data
        })
}

const removeWorkerModel = async (req, transaction) => {
    const { emp_id, machine_id } = req
    const sql = `delete from mi.dbo.timesheet_worker_mapping  where emp_id = '${emp_id}' and machine_id = '${machine_id}'`
    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
            }
        })
        .catch((err) => {
            return {
                success: false,
            }
        })
}
// ***************************Start timesheet item******************************

const checkHeaderIdModel = async (req, transaction) => {
    // if (typeof req !== 'number') {
    //     // Your code here
    // }
    try {
        const check_header = `SELECT MAX(header_id) AS header_id FROM mi.dbo.timesheet_header WHERE header_id = '${req}'`
        let has_header = (await connection.query(check_header))[0][0]
        // console.log(has_header);
        if (has_header.header_id === null) {
            return {
                success: false,
                data: 'ไม่มี header_id'
            }
        } else {
            return {
                success: true,
                data: 'เจอ header_id'
            }
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }

    // return req
}

const getHeaderModel = async (req, transaction) => {
    try {
        const sql_check_plan_id = `SELECT  ISNULL(plan_id,'') as plan_id,ISNULL(handwork_plan_id,'') as handwork_plan_id  FROM mi.dbo.timesheet_header a where  a.header_id = '${req}'`
        const check_plan_id = (await connection.query(sql_check_plan_id))[0][0]
        // ค้นหาข้อมูลของ header id
        let sql_timesheet_header = ``;
        if (check_plan_id.plan_id == 0) {
            sql_timesheet_header = `SELECT
                a.header_id,
                f.request_id,
                a.docDate AS doc_date,
                a.machine_id AS machine_id,
                b.team_name as machine_name,
                b.team_name as team_name,
                b.type_id*1 as type_id,
                b.team_departments dep_name,
                a.handwork_plan_id as plan_id,
                c.date as plan_date,
                c.itid,
                '0' as sig,
                c.jobid,
                d.job_name,
                c.remark,
                '0' as paper_type,
                a.partName AS partname,
                a.shift_id,
                a.useLPG AS use_lpg,
                ISNULL(a.end_timesheet, 1) end_timesheet,
                vjob.emp_id AS ae_emp_id,
                vjob.aeFullName AS ae_full_name,
                '' as act_name,
                '0' as act_code,
                '0' as plan_id_group,
                c.detail
            FROM
                mi.dbo.timesheet_header a
                LEFT JOIN mi.dbo.Si_jobopen_man c ON a.handwork_plan_id = c.id
                LEFT JOIN mi.dbo.planning_team b ON a.machine_id = b.team_id
                LEFT JOIN mi.dbo.mi d ON c.jobid = d.jobid
                LEFT JOIN mi.dbo.timesheet_ot_request f ON a.header_id = f.header_id
                LEFT JOIN mi.dbo.vw_jobGeneralInfo vjob ON d.jobid = vjob.jobid 
            WHERE
                a.header_id = '${req}'`
        } else {
            sql_timesheet_header = `SELECT
                a.header_id,
                f.request_id,
                a.docDate AS doc_date,
                a.machine_id,
                b.machine_name,
                b.type_id,
                b.machine_departments dep_name,
                a.plan_id,
                c.plan_date,
                c.itid,
                c.sig,
                c.jobid,
                d.job_name,
                c.remark,
                c.paper_type,
                a.partName AS partname,
                a.shift_id,
                a.useLPG AS use_lpg,
                ISNULL(a.end_timesheet, 1) end_timesheet,
                vjob.emp_id AS ae_emp_id,
                vjob.aeFullName AS ae_full_name,
                ac.act_name,
                c.act_code,
                c.plan_id_group
            FROM
                mi.dbo.timesheet_header a
                JOIN mi.dbo.machine b ON a.machine_id = b.machine_id
                LEFT JOIN mi.dbo.machine_planning c ON a.plan_id = c.id
                LEFT JOIN mi.dbo.mi d ON c.jobid = d.jobid
                LEFT JOIN mi.dbo.timesheet_ot_request f ON a.header_id = f.header_id
                LEFT JOIN mi.dbo.vw_jobGeneralInfo vjob ON d.jobid = vjob.jobid 
                LEFT JOIN mi.dbo.machine_planning_activity ac ON c.act_code=ac.act_code
            WHERE
                a.header_id = '${req}'`
        }
        //---------------------------------------------------------------------

        // ค้นหาข้อมูลของ worker ของ header id 
        let sql_timesheet_worker = ''
        if (check_plan_id.plan_id == 0) {
            sql_timesheet_worker = `SELECT
            a.emp_id as id,
            a.emp_id,
            a.emp_firstname_th as firstname,
            a.emp_lastname_th as lastname,
            a.contract_type,
            CASE 
				WHEN a.contract_type NOT IN (3,4,5) THEN '1'  --si
				WHEN a.contract_type IN (3,4) THEN '2'  --mou
				ELSE '0'
			END status_contract 
            FROM
            HRM.dbo.hrm_employee a 
            WHERE a.emp_status = 1`
        } else {
            sql_timesheet_worker = `SELECT 
            a.id,
            CAST(a.emp_id AS VARCHAR(20)) emp_id,
            b.emp_firstname_th firstname,
            b.emp_lastname_th lastname
            FROM mi.dbo.timesheet_worker a 
            JOIN HRM.dbo.hrm_employee b ON CAST(b.emp_id AS VARCHAR(20)) = CAST(a.emp_id AS VARCHAR(20))
            WHERE a.header_id = '${req}'`
        }
        //---------------------------------------------------------------------
        // ค้นหาข้อมูลของ วางแผนผลิต ยก/รอบ ของ header id
        const sql_timesheet_header_planning = `SELECT
        header_planning_id AS id, 
        sig,
        subSig AS subsig,
        CONCAT(sig, '/', subSig) AS sum_sig
        FROM mi.dbo.timesheet_header_planning
        WHERE header_id = '${req}'`
        //---------------------------------------------------------------------
        const timesheet_header = (await connection.query(sql_timesheet_header))[0][0]
        const timesheet_worker = (await connection.query(sql_timesheet_worker))[0]
        const timesheet_header_planning = (await connection.query(sql_timesheet_header_planning))[0]

        // ค้นหาข้อมูลของ จำนวน qty ใน timesheet ทั้งหมดของแผน
        let sql_sumtotal_qty_timesheet = ''
        if (check_plan_id.plan_id == 0) {
            sql_sumtotal_qty_timesheet = `SELECT
            ISNULL(SUM(ISNULL(timesheet_item.qty,0)), 0) AS sumtotal_qty_timesheet
            FROM mi.dbo.timesheet_item
            INNER JOIN mi.dbo.timesheet_header ON timesheet_item.header_id=timesheet_header.header_id
            WHERE timesheet_item.header_id IN (SELECT header_id FROM mi.dbo.timesheet_header WHERE handwork_plan_id = '${timesheet_header.plan_id}' AND header_id != '${req}')`
        } else {
            sql_sumtotal_qty_timesheet = `SELECT
            ISNULL(SUM(ISNULL(timesheet_item.qty,0)), 0) AS sumtotal_qty_timesheet
            FROM mi.dbo.timesheet_item
            INNER JOIN mi.dbo.timesheet_header ON timesheet_item.header_id=timesheet_header.header_id
            WHERE timesheet_item.header_id IN (SELECT header_id FROM mi.dbo.timesheet_header WHERE plan_id = '${timesheet_header.plan_id}' AND header_id != '${req}')`
        }

        //---------------------------------------------------------------------
        // ค้นหาข้อมูลของ จำนวน qty ทั้งหมดของแผน

        var sql_sumtotal_qty_plans = ``

        if (timesheet_header.type_id == 34) {
            sql_sumtotal_qty_plans = `SELECT
                ISNULL(SUM(quantity), 0) AS sumtotal_qty_plans
            FROM mi.dbo.machine_planning
            WHERE id='${timesheet_header.plan_id}'`

        } else if (timesheet_header.type_id == 13 || timesheet_header.type_id == 49) {
            sql_sumtotal_qty_plans = `SELECT
                ISNULL(SUM(orders), 0) AS sumtotal_qty_plans
            FROM mi.dbo.Si_jobopen_man
            WHERE id='${timesheet_header.plan_id}'`
        } else {
            sql_sumtotal_qty_plans = `SELECT
                CASE 
                WHEN sig_num > 0 THEN ISNULL( ( waste * sig ) / sig_num, 0 )
                ELSE ISNULL( ( waste * sig ) / 1, 0 )
                END AS sumtotal_qty_plans
            FROM mi.dbo.machine_planning
            WHERE id='${timesheet_header.plan_id}'`
        }
        //---------------------------------------------------------------------
        const sumtotal_qty_timesheet = (await connection.query(sql_sumtotal_qty_timesheet))[0][0].sumtotal_qty_timesheet
        const sumtotal_qty_plans = (await connection.query(sql_sumtotal_qty_plans))[0][0].sumtotal_qty_plans
        const obj_sumtotal = {
            sumtotal_qty_timesheet: sumtotal_qty_timesheet,
            sumtotal_qty_plans: sumtotal_qty_plans
        }
        // ค้นหาข้อมูลพนักงานขอ ot ของวันนี้ กะนี้
        const sql_request_ot = `SELECT 
        emp_id,
        emp_name,
        machine_id,
        shift_id,
        MAX(request_type1) AS request_type1,
        MAX(request_type2) AS request_type2
        FROM (
                SELECT
                timesheet_ot_request_detail.id,
                timesheet_ot_request_detail.emp_id,
                hrm_employee.emp_firstname_th+' '+hrm_employee.emp_lastname_th AS emp_name,
                timesheet_ot_request.machine_id,
                timesheet_ot_request.shift_id,
                (SELECT tor.request_type FROM mi.dbo.timesheet_ot_request AS tor WHERE tor.request_id=timesheet_ot_request.request_id AND tor.request_type='1') AS request_type1,
                (SELECT tor.request_type FROM mi.dbo.timesheet_ot_request AS tor WHERE tor.request_id=timesheet_ot_request.request_id AND tor.request_type='2') AS request_type2
                FROM mi.dbo.timesheet_ot_request
                JOIN mi.dbo.timesheet_ot_request_detail ON timesheet_ot_request.request_id = timesheet_ot_request_detail.request_id
                LEFT JOIN HRM.dbo.hrm_employee AS hrm_employee ON CONVERT(NVARCHAR(7), timesheet_ot_request_detail.emp_id)=hrm_employee.emp_id
                WHERE timesheet_ot_request.request_date ='${timesheet_header.doc_date}'
                    and timesheet_ot_request.shift_id ='${timesheet_header.shift_id}'
                    AND timesheet_ot_request.machine_id ='${timesheet_header.machine_id}'
                ) AS tbl1
        GROUP BY emp_id, emp_name, machine_id,shift_id
        ORDER BY 1 DESC`
        //---------------------------------------------------------------------
        const table_request_ot = (await connection.query(sql_request_ot))[0]
        let sql_timesheet_item = ''
        // ค้นหาข้อมูล item ของ header id
        sql_timesheet_item = `SELECT
                        a.id,
                        '' as id_group,
                        b.group_id,
                        CONCAT ( 'group-id-', b.group_id ) AS group_name,
                        a.process_id AS process_code_id,
                        CONCAT ( a.process_id, ' ', b.process_code_name ) AS process_code_name,
                        a.startTime,
                        a.endTime,
                        a.qty,
                        a.waste,
                        CAST ( a.startTime AS DATE ) AS 'start_date',
                       ISNULL(CONVERT ( VARCHAR(5), a.endTime, 108),'') AS 'end_show_time',
                        CONVERT ( VARCHAR(5), a.startTime, 108) AS 'show_time',
                        CONVERT ( VARCHAR(8), a.startTime, 108) AS 'start_time',
                        CONVERT ( VARCHAR, a.startTime, 127) AS 'full_start_time',
                        CAST ( getdate() AS DATE ) AS 'current_date',
                        CONVERT ( VARCHAR, getdate(), 127) AS 'full_current_time',
                        ISNULL(b.force_remark,0) AS force_remark,
                        ISNULL(b.is_breakdown,0) AS is_breakdown,
                        ISNULL(b.insert_qty,0) AS insert_qty
                    FROM
                        mi.dbo.timesheet_item a 
                        JOIN mi.dbo.timesheet_process b ON a.process_id = b.process_code_id 
                    WHERE
                        a.header_id = '${req}'
                    ORDER BY
                        a.id`
        const timesheet_item = (await connection.query(sql_timesheet_item))[0]
        //---------------------------------------------------------------------

        var wh_right_side = ``

        if (timesheet_header.machine_id === '0006') {
            wh_right_side = ` AND a.remark = '0006' `
        } else {
            wh_right_side = ` AND ISNULL(a.remark, '') = ''`
        }
        const sql_process_right_side = `SELECT
        a.process_code_id 
        ,b.process_code_name
        ,b.piority
        ,b.[function]
    FROM
        mi.dbo.timesheet_process_right_side a
        JOIN mi.dbo.timesheet_process b ON a.process_code_id = b.process_code_id
    WHERE
        a.type_id = '${timesheet_header.type_id}'
            ${wh_right_side}
    ORDER BY
        b.piority,
        b.id`

        const sql_process_left_side = `SELECT
        a.process_code_id 
        ,b.process_code_name
        ,b.group_id
        ,ISNULL(a.step,0) AS step 
        ,ISNULL(b.force_remark, 0) AS force_remark 
        ,ISNULL(is_breakdown,0) AS is_breakdown 
        ,ISNULL(insert_qty,0) AS insert_qty 
        ,c.group_abbreviation
    FROM
        mi.dbo.timesheet_process_left_side a
        JOIN mi.dbo.timesheet_process b ON a.process_code_id = b.process_code_id
        JOIN mi.dbo.timesheet_process_group c ON b.group_id = c.group_id
    WHERE
	    a.type_id = '${timesheet_header.type_id}'`
        const process_right_side = (await connection.query(sql_process_right_side))[0]
        const process_left_side = (await connection.query(sql_process_left_side))[0]
        //---------------------------------------------------------------------
        const sql_problem = `SELECT
        0 AS problem_id,
        'ไม่ระบุ' AS problem_name,
        NULL AS machine_id,
        NULL AS costcenter_code UNION ALL
    SELECT
        * 
    FROM
        MAINTENANCE_MACHINE.dbo.problem_type 
    WHERE
        machine_id = '${timesheet_header.machine_id}'`
        const problem = (await connection.query(sql_problem))[0]
        const sql_option = `SELECT* FROM mi.dbo.checklist_type_process WHERE type_process_id = 'head' AND machine_type_id = '${timesheet_header.type_id}'`
        const option = (await connection.query(sql_option))[0]
        //---------------------------------------------------------------------
        const sql_ok_sheet_ink = `SELECT * FROM mi.dbo.ok_sheet_ink`
        const ok_sheet_ink = (await connection.query(sql_ok_sheet_ink))[0]
        //---------------------------------------------------------------------
        // const sql_timesheet_leader = `SELECT
        //                     a.emp_id AS leader_id,
        //                     b.emp_firstname_th + ' ' + b.emp_lastname_th AS leader_name, 
        //                     a.position AS leader_position
        //                 FROM
        //                     mi.dbo.checklist_inspector a
        //                     LEFT JOIN HRM.dbo.hrm_employee b ON a.emp_id = b.emp_id collate Thai_CI_AI
        //                 WHERE
        //                     a.type_id = '${timesheet_header.type_id}' AND a.status = 1`
        let sql_timesheet_leader = ``;
        if (check_plan_id.plan_id == 0 && timesheet_header.type_id != 49) {
            var wh_handwork = ""
            if (timesheet_header.machine_id === '0006') {
                wh_handwork += " AND b.remark LIKE '%กลุ่มตัวอย่าง%' "
            }
            sql_timesheet_leader = `SELECT
                                        b.emp_id AS leader_id,
                                        c.emp_firstname_th + ' ' + c.emp_lastname_th AS leader_name,
                                        b.position AS leader_position,
                                        b.dep_id 
                                    FROM
                                        mi.dbo.checklist_inspector b
                                        INNER JOIN HRM.dbo.hrm_employee c ON b.emp_id = c.emp_id COLLATE Thai_CI_AI
                                    WHERE
                                        b.type_id = '${timesheet_header.type_id}' 
                                        AND b.status = 1
                                        ${wh_handwork}`
        } else {
            sql_timesheet_leader = `SELECT * FROM mi.dbo.fn_get_inspector_timesheet ('${timesheet_header.type_id == 49 && timesheet_header.machine_id !== 'FQC' ? 'handwork_packaging' : timesheet_header.machine_id}')`
        }
        const timesheet_leader = (await connection.query(sql_timesheet_leader))[0]
        //---------------------------------------------------------------------
        const sql_lot = `SELECT * FROM mi.dbo.fn_get_lot_number ()`
        const lot_color = (await connection.query(sql_lot))[0]
        //---------------------------------------------------------------------
        var checklist_qc_info = null;
        if (timesheet_header.type_id === 49) {
            var sql_doc_id = ""
            if (timesheet_header.machine_id === 'FQC') {
                sql_doc_id = `SELECT a.checklist_id AS doc_id, b.doc_name
                FROM mi.dbo.checklist_machine_detail a 
                INNER JOIN mi.dbo.checklist_doc b ON b.checklist_id = a.checklist_id
                WHERE
                a.machine_id = 'FQC'`
            } else {
                sql_doc_id = `SELECT
                    a.doc_id,
                    b.doc_name
                FROM
                    mi.dbo.checklist_timesheet_head a
                INNER JOIN mi.dbo.checklist_doc b ON b.checklist_id = a.doc_id
                    INNER JOIN mi.dbo.timesheet_header_handwork_packaging_logs c ON a.checklist_id = c.checklist_id
                WHERE
                    c.header_id = ${req}
                GROUP BY  
                    a.doc_id,
                    b.doc_name`
            }
            const doc_data_head = (await connection.query(sql_doc_id))[0]
            if (doc_data_head && doc_data_head[0] && doc_data_head[0].doc_id !== null) {
                // Query ที่สอง: ดึง checklist details
                let sql_checklist_detail = `SELECT a.checklist_id, a.id, a.checklist_group_id, a.checklist_detail_id, b.detail_name
                FROM mi.dbo.checklist_group_detail a
                INNER JOIN mi.dbo.checklist_detail b ON a.checklist_detail_id = b.detail_id
                WHERE a.checklist_id = ${doc_data_head[0].doc_id}
                AND a.checklist_group_id = 8
                AND is_active = 1`;
                const doc_data_detail = (await connection.query(sql_checklist_detail))[0]

                checklist_qc_info = {
                    head: "บันทึกตรวจสอบคุณภาพ " + doc_data_head[0].doc_name,
                    info: doc_data_head,
                    detail: doc_data_detail
                };
            } else {
                checklist_qc_info = {
                    head: "ไม่พบข้อมูลแบบฟอร์ม",
                    info: [],
                    detail: []
                };

            }
        } else if ([36, 52].includes(timesheet_header.type_id)) {
            // if ([7001, 7002].includes(timesheet_header.machine_id)) {
            //     return; // หรือ continue ถ้าอยู่ในลูป
            // }
            let sql_qc_id = `SELECT
                                ISNULL(qc_id, 0) AS qc_id,
                                ISNULL(qc_code, 0) AS qc_code,
                                ISNULL(qty_paper_receive, 0) AS qty_paper_receive,
                                ISNULL(checklist_id, 0) AS checklist_id
                            FROM (
                                SELECT
                                    a.qc_id,
                                    a.qc_code,
                                    qty_paper_receive,
                                    checklist_id
                                FROM
                                    mi.dbo.checklist_qc_timesheet_head a
                                WHERE
                                    plan_id = ${timesheet_header.plan_id}
                                    AND machine_id = '${timesheet_header.machine_id}'
                            ) AS t
                            UNION ALL
                            SELECT 0 AS qc_id, 0 AS qc_code, 0 AS qty_paper_receive, 0 AS checklist_id
                            WHERE NOT EXISTS (
                                SELECT 1
                                FROM mi.dbo.checklist_qc_timesheet_head
                                WHERE plan_id = ${timesheet_header.plan_id}
                                AND machine_id = '${timesheet_header.machine_id}'
                            );
                    `
            const checklist_head = (await connection.query(sql_qc_id))[0];
            if (!checklist_head[0]) {
                checklist_qc_info = {
                    head: "ไม่พบข้อมูลแบบฟอร์ม",
                    info: [],
                    detail: []
                };
            } else {
                checklist_qc_info = {
                    info: {
                        qc_id: checklist_head[0].qc_id,
                        qc_code: checklist_head[0].qc_code,
                        qty_paper_receive: checklist_head[0].qty_paper_receive,
                        checklist_id: checklist_head[0].checklist_id
                    }
                };
            }

        } else {
            checklist_qc_info = {
                head: "ไม่พบข้อมูลแบบฟอร์ม",
                info: [],
                detail: []
            };

        }
        //---------------------------------------------------------------------
        const data = {
            header: timesheet_header,
            item: timesheet_item,
            worker: timesheet_worker,
            header_planning: timesheet_header_planning,
            sumtotal_qty: obj_sumtotal,
            table_request_ot: table_request_ot,
            process_right_side: process_right_side,
            process_left_side: process_left_side,
            problem: problem,
            checklist: option,
            ok_sheet_ink: ok_sheet_ink,
            leader: timesheet_leader,
            lot_color: lot_color,
            checklist_qc_info
        }

        return {
            success: true,
            data: data
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }

}

const getTotalRunningModel = async (req, transaction) => {
    const sql = `SELECT SUM(qty) AS total_running FROM mi.dbo.timesheet_item WHERE header_id = '${req}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const insertTimesheetItemModel = async (req, transaction) => {
    const { header_id, process_id, datetime } = req
    const sql = `exec mi.dbo.timesheet_insert_item @header_id = ${header_id}, @process_id = '${process_id}', @current_datetime = '${datetime}'`
    return await connection.query(sql)
        .then(([data]) => {
            return data
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const insertTimesheetItemCaseInModel = async (req, transaction) => {
    let res = {};
    const { header_id, process_id, datetime } = req
    const sql_plans_casein = `;WITH get_group_head  AS (
	        SELECT group_running FROM mi.dbo.timesheet_header WHERE header_id = '${header_id}'
    ), main  AS
    (
        SELECT p.header_id,p.group_running FROM get_group_head  a
        Left OUTER JOIN mi.dbo.timesheet_header p ON a.group_running = p.group_running
    )
    SELECT * FROM main`;
    await connection.query(sql_plans_casein)
        .then(async ([data_detail]) => {
            let arrayIDitem = [];
            for (const item of data_detail) {
                const sql = `exec mi.dbo.timesheet_insert_item @header_id = ${item.header_id}, @process_id = '${process_id}', @current_datetime = '${datetime}'`
                await connection.query(sql)
                    .then(([data]) => {
                        res.data = data
                        arrayIDitem.push(data[0].currentRecordID)
                    })
                    .catch((err) => {
                        res.success = false
                        res.message = err
                    })
            }
            res.idArrayCasein = arrayIDitem;
        }).catch((err) => {
            res.success = false
            res.message = err
        })

    return res
}

const updateQuantityCaseInModel = async (req, transaction) => {
    const { id, qty, waste, plan_id } = req
    let casein_group = '';
    let id_group = '';
    try {
        const sql = `SELECT mi.dbo.fn_get_id_item_casein(${id}) as casein_group_query`
        await connection.query(sql)
            .then(async ([dataCasein]) => {
                casein_group = dataCasein[0].casein_group_query;
                var arr = dataCasein[0].casein_group_query.split(',');
                for (var i = 0; i < arr.length; i++) {
                    id_group = arr[i];
                    const sql = `UPDATE mi.dbo.timesheet_item SET qty = ${qty}, waste = ${waste} WHERE id = ${id_group}`
                    await connection.query(sql)
                }
            })
        /* const sql_get_plans = `;WITH 
            get_group_head  AS (
                        SELECT group_running FROM mi.dbo.timesheet_header WHERE header_id in 
                        (SELECT header_id  FROM  mi.dbo.timesheet_item a WHERE a.id = '${id_group}')
                        GROUP BY group_running
            ), main  AS
            (
                    SELECT p.header_id,p.plan_id,p.group_running FROM get_group_head  a
                    Left OUTER JOIN mi.dbo.timesheet_header p ON a.group_running = p.group_running
            )
            SELECT * FROM main`*/

        const sql_get_plans = `;WITH 
            get_plan_id  AS (
                        SELECT plan_id_group FROM mi.dbo.machine_planning WHERE id = '${plan_id}'
            ), main  AS
            (
                    SELECT p.id as plan_id FROM get_plan_id  a
                    Left OUTER JOIN mi.dbo.machine_planning p ON a.plan_id_group = p.plan_id_group
            )
            SELECT * FROM main`;
        await connection.query(sql_get_plans)
            .then(async ([data_detail]) => {
                for (const item of data_detail) {
                    const sql_sp_check = `EXEC mi.dbo.sp_update_status_plan_success @plan_id = ${item.plan_id}`
                    await connection.query(sql_sp_check)
                }
            })

        return {
            success: true,
            message: `update ${casein_group} qty to ${qty} and waste to ${waste} ${plan_id}`
        }
    } catch (err) {
        return {
            success: false,
            message: err
        }
    }

}

const updateQuantityModel = async (req, transaction) => {
    const { id, qty, waste, plan_id } = req

    const sql = `UPDATE mi.dbo.timesheet_item SET qty = ${qty}, waste = ${waste} WHERE id = ${id}`
    return await connection.query(sql)
        .then(async ([data]) => {
            const sql_sp_check = `EXEC mi.dbo.sp_update_status_plan_success @plan_id = ${plan_id}`
            await connection.query(sql_sp_check)
            return {
                success: true,
                message: `update ${id} qty to ${qty} and waste to ${waste}`
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const getRepairItemModel = async (req, transaction) => {
    const sql = `SELECT ma_request.*,
                v_hrm_employee.fullname,
                convert(varchar, ma_request.need_datetime, 120) AS show_datetime
                FROM MAINTENANCE_MACHINE.dbo.ma_request
                INNER JOIN MAINTENANCE_MACHINE.dbo.v_hrm_employee ON ma_request.emp_id=v_hrm_employee.emp_id
                WHERE 1=1
                AND machine_id='${req}'
                AND ma_status !='2'
                AND acknowledge !='1'
                ORDER BY need_datetime DESC`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const insertRepairRequestModel = async (req, transaction) => {
    try {
        let { branch_id, emp_id, call_number, need_date, machine_id, machine_status_id, process_status_id, problem_id, ma_type_id, ma_remark, ma_location } = req
        const sql_dep_id = `SELECT department_id FROM HRM.dbo.hrm_employee WHERE emp_id='${emp_id}' `
        // const sql_ma_id = `SELECT ISNULL( MAX ( SUBSTRING ( ma_id, 7, 4 ) ), 0 ) AS ma_id FROM	MAINTENANCE_MACHINE.dbo.ma_request WHERE SUBSTRING ( ma_id, 3, 4 ) = CONVERT ( VARCHAR(4), getdate( ), 12 )`
        const sql_last_ma = ` SELECT
                            ISNULL( MAX ( SUBSTRING ( ma_id, 7, 3 ) ), 0 ) AS ma_id, 
                            CONVERT(INT, (ISNULL( MAX ( SUBSTRING ( ma_id, 7, 4 ) ), 0 ))) + 1 AS ma_new
                        FROM
                            MAINTENANCE_MACHINE.dbo.ma_request 
                        WHERE
                            SUBSTRING ( ma_id, 3, 4 ) = CONVERT ( VARCHAR ( 4 ), getdate( ), 12 )`
        const sql_costcode = `SELECT department_id,costCenter As costcenter FROM mi.dbo.machine WHERE machine_id = '${machine_id}'`
        const sql_date_convert = `SELECT CONVERT ( VARCHAR(4), getdate( ), 12 ) AS ym`

        const dep_id = await connection.query(sql_dep_id)
        console.log(dep_id);
        const last_ma = await connection.query(sql_last_ma)
        const new_ma = last_ma[0][0].ma_new.toString().padStart(4, '0')
        const costcode = await connection.query(sql_costcode)
        const res_ym = await connection.query(sql_date_convert)
        let ma_id = `MR${res_ym[0][0].ym}${new_ma}`

        const approve_status = 0
        const pm_status = 0
        const ma_status = 0

        const sql = `   INSERT INTO MAINTENANCE_MACHINE.dbo.ma_request ( ma_id, branch_id, dep_id, emp_id, call_number, notify_datetime, 
                    need_datetime, machine_id, machine_status_id, ma_remark, ma_location, ma_type_id, ma_status, approve_status, 
                    pm_status, problem_id, process_machine_status, costcenter_code) 
                    VALUES('${ma_id}', ${branch_id}, '${dep_id[0][0].department_id}', '${emp_id}', '${call_number}', getdate(), '${need_date}', '${machine_id}'
                    ,${machine_status_id} ,'${ma_remark}', '${ma_location}', ${ma_type_id}, ${ma_status}, ${approve_status}, ${pm_status},
                     ${problem_id}, ${process_status_id}, '${costcode[0][0].costcenter}')`
        return await connection.query(sql)
            .then(() => {
                return {
                    success: true,
                    message: 'insert ma_request success'
                }
            })
    } catch (err) {
        return {
            success: false,
            message: err
        }
    }

}

const updateRepairRequestAgainModel = async (req, transaction) => {
    const sql = `SELECT (MAX(ISNULL(ma_time_number,0))+1) AS ma_time_number FROM MAINTENANCE_MACHINE.dbo.ma_request WHERE ma_id='${req}'`
    const ma_time_number = (await connection.query(sql))[0][0].ma_time_number
    const sql_update = `UPDATE MAINTENANCE_MACHINE.dbo.ma_request 
    SET print_status = 0,confirm_status = 0,ma_time_number = ${ma_time_number},ma_request_date = getdate()
    WHERE ma_id = '${req}'`
    return await connection.query(sql_update)
        .then(() => {
            return {
                success: true,
            }
        })
        .catch((err) => {
            return {
                success: false,
            }
        })

}

const insertChecklistWarningModel = async (req, transaction) => {
    const { checklist_type_id, machine_id, cause_problem, solution, emp_id, jobid, shift_id, plan_id, header_id } = req
    const sql = `INSERT INTO mi.dbo.checklist_warning (checklist_type_id,machine_id,cause_problem,solution,emp_id,job_id,shift_id,plan_id,header_id)
    VALUES  ('${checklist_type_id}','${machine_id}','${cause_problem}','${solution}','${emp_id}','${jobid}','${shift_id}','${plan_id}','${header_id}')`
    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
                message: 'insert checklist_warning success'
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const insertChecklistWarningWithMaRequestModel = async (req, transaction) => {
    const { checklist_type_id, machine_id, cause_problem, emp_id, jobid, shift_id, plan_id, header_id } = req
    const sql_ma = "SELECT max(ma_id) AS maID FROM MAINTENANCE_MACHINE.dbo.ma_request";
    const ma_id = (await connection.query(sql_ma))[0][0].maID
    const sql = `INSERT INTO mi.dbo.checklist_warning (checklist_type_id,machine_id,cause_problem, emp_id, job_id, shift_id, ma_id, plan_id, header_id)
    VALUES  ('${checklist_type_id}','${machine_id}','${cause_problem}','${emp_id}','${jobid}','${shift_id}','${ma_id}','${plan_id}','${header_id}')`
    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
                message: 'insert checklist_warning success'
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}


const updateTimesheetItemCaseInModel = async (ip, req, transaction) => {
    const { type, id, problem, printed, waiting, machine, department, remark, solution, emp_id } = req
    if (ip.substr(0, 7) == '::ffff:') { // fix for if you have both ipv4 and ipv6
        ip = ip.substr(7);
    }
    let res = {};
    try {
        const sql_id_casein = `SELECT mi.dbo.fn_get_id_item_casein('${id}') as casein_group_query`;
        await connection.query(sql_id_casein)
            .then(async ([data_detail]) => {
                for (const item of data_detail) {
                    var arr = item.casein_group_query.split(',');
                    for (var i = 0; i < arr.length; i++) {
                        var id_group = arr[i];
                        let sql = ``
                        switch (type) {
                            case '1':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET remark = '${remark}',
                                            solution = '${solution}', 
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                            case '2':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET problem = '${problem}',
                                            remark = '${remark}',
                                            solution = '${solution}', 
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                            case '3':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET remark = '${remark}', 
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                            case '4':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET printed = '${printed}', 
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                            case '5':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET waiting = '${waiting}', 
                                            remark = '${remark}',
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                            case '6':
                                sql = ` UPDATE mi.dbo.timesheet_item 
                                        SET helped_machine_id = '${machine}', 
                                            helped_department_id = '${department}',
                                            lastEditTime = getdate(),
                                            lastEditEmp_id = ${emp_id},
                                            lastEditIP = '${ip}'
                                        WHERE id = '${id_group}'`
                                break
                        }
                        await connection.query(sql)
                            .then(() => {
                                res.success = true
                                res.message = 'บันทึกสำเร็จ'
                            })
                            .catch((err) => {
                                res.success = false
                                res.message = 'บันทึกไม่สำเร็จ' + err
                            })
                    }
                }
            }).catch((err) => {
                res.success = false
                res.message = err
            })
    } catch (err) {
        res.success = false
        res.message = err
    }
    return res;
}

const updateTimesheetItemModel = async (ip, req, transaction) => {
    const { type, id, problem, printed, waiting, machine, department, remark, solution, emp_id } = req
    if (ip.substr(0, 7) == '::ffff:') { // fix for if you have both ipv4 and ipv6
        ip = ip.substr(7);
    }
    let sql = ``
    switch (type) {
        case '1':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET remark = '${remark}',
                        solution = '${solution}', 
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
        case '2':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET problem = '${problem}',
                        remark = '${remark}',
                        solution = '${solution}', 
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
        case '3':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET remark = '${remark}', 
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
        case '4':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET printed = '${printed}', 
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
        case '5':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET waiting = '${waiting}', 
                        remark = '${remark}',
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
        case '6':
            sql = ` UPDATE mi.dbo.timesheet_item 
                    SET helped_machine_id = '${machine}', 
                        helped_department_id = '${department}',
                        lastEditTime = getdate(),
                        lastEditEmp_id = ${emp_id},
                        lastEditIP = '${ip}'
                    WHERE id = '${id}'`
            break
    }

    return await connection.query(sql)
        .then(() => {
            return {
                success: true,
                message: 'บันทึกสำเร็จ'
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: 'บันทึกไม่สำเร็จ' + err
            }
        })
}

const getDepartmentModel = async (req, transaction) => {
    const sql = `SELECT	type_id,	type_name FROM	mi.dbo.machine_type WHERE	type_name LIKE '${req}%'`
    return await connection.query(sql)
        .then(([data]) => {
            data.success = true
            return data
        }).catch((err) => {
            data = err
            data.success = false
            return data
        })
}

const getMachineByDepartmentModel = async (req, transaction) => {
    const sql = `SELECT
        a.machine_id,
        a.machine_name,
        b.type_id,
        b.type_name 
    FROM
        mi.dbo.machine a
        JOIN mi.dbo.machine_type b ON a.type_id = b.type_id 
    WHERE
        a.status_id != 0
        AND ( machine_name LIKE '%${req.text_mac}%' OR machine_id LIKE '%${req.text_mac}%' ) 
        AND b.type_name LIKE '${req.text_dep}%'`
    return await connection.query(sql)
        .then(([data]) => {
            data.success = true
            return data
        }).catch((err) => {
            data = err
            data.success = false
            return data
        })
}
// ***************************Start OK limit color******************************

const getOkLimitColorDetailModel = async (req, transaction) => {
    try {
        const sql_detail = `SELECT
            A.header_id,
            A.plan_id,
            A.machine_id,
            B.machine_name,
            C.jobid,
            D.job_name,
            D.emp_id,
            E.emp_firstname_th+' '+E.emp_lastname_th AS emp_name

        FROM
            mi.dbo.timesheet_header A
            LEFT JOIN mi.dbo.machine B ON A.machine_id = B.machine_id
            LEFT JOIN mi.dbo.machine_planning C ON A.plan_id = C.id
            LEFT JOIN mi.dbo.mi D ON C.jobid = D.jobid
            LEFT JOIN HRM.dbo.hrm_employee E ON CONVERT(VARCHAR, D.emp_id) = E.emp_id
        WHERE
            A.header_id = '${req}'`
        const detail = (await connection.query(sql_detail))[0][0]
        const sql_part = `SELECT
            itid,
            partName 
        FROM
            mi.dbo.mi_item 
        WHERE
            jobid = '${detail.jobid}'`
        const part = (await connection.query(sql_part))[0]

        return {
            success: true,
            header_id: req,
            detail: detail,
            part: part
        }
    } catch (err) {
        return {
            success: false,
            header_id: req,
            detail: [],
            part: []
        }
    }

}

const insertOkLimitColorModel = async (ip, req, transaction) => {
    try {
        if (ip.substr(0, 7) == '::ffff:') { // fix for if you have both ipv4 and ipv6
            ip = ip.substr(7);
        }
        const {
            type_id,
            header_id,
            machine_id,
            machine_name,
            plan_id,
            jobid,
            job_name,
            part_id,
            part_name,
            leader_id,
            leader_name,
            emp_id,
            emp_name,
            remark,
            k_light,
            c_light,
            m_light,
            y_light,
            sp1_light,
            sp2_light,
            sp3_light,
            sp4_light,
            k_standard,
            c_standard,
            m_standard,
            y_standard,
            sp1_standard,
            sp2_standard,
            sp3_standard,
            sp4_standard,
            k_dark,
            c_dark,
            m_dark,
            y_dark,
            sp1_dark,
            sp2_dark,
            sp3_dark,
            sp4_dark,

        } = req

        // job_name = job_name.replace(/'/g, "'")

        const sql_chk = `SELECT count(header_id) as header_count from mi.dbo.timesheet_ok_limit_color where header_id = '${header_id}'`
        const result = (await connection.query(sql_chk))[0][0]
        // console.log(result);
        if (result.header_count > 0) {
            const sql_del = `DELETE FROM mi.dbo.timesheet_ok_limit_color WHERE header_id = '${header_id}'`
            await connection.query(sql_del)
        }
        const sql_ok_id = `SELECT 
                CONVERT(INT, (ISNULL( MAX ( SUBSTRING (ok_limit_color_no, 7, 4 ) ), 0 )) + 1 ) AS ok_no
            FROM
                mi.dbo.timesheet_ok_limit_color 
            WHERE
                SUBSTRING ( ok_limit_color_no, 3, 4 ) = CONVERT ( VARCHAR ( 4 ), getdate( ), 12 )`
        // let ok_id = (await connection.query(sql_ok_id))[0].ok_no
        // const new_ok_id = ok_id.toString().padStart(4, '0')
        const last_ok_id = await connection.query(sql_ok_id)
        const new_ok_id = last_ok_id[0][0].ok_no.toString().padStart(4, '0')
        const sql_date_convert = `SELECT CONVERT ( VARCHAR(4), getdate( ), 12 ) AS ym`
        const res_ym = await connection.query(sql_date_convert)
        const ok_limit_color_no = `OK${res_ym[0][0].ym}${new_ok_id}`
        const sql = `INSERT INTO mi.dbo.timesheet_ok_limit_color(
				ok_limit_color_no,machine_id,machine_name,job_id,job_name,part_name,operator_emp_id,operator_name,manager_emp_id,manager_name,
				other,k_light,k_standard,k_dark,c_light,c_standard,c_dark,m_light,m_standard,m_dark,y_light,y_standard,y_dark,sp_color1_light,sp_color1_standard,sp_color1_dark,
				sp_color2_light,sp_color2_standard,sp_color2_dark,sp_color3_light,sp_color3_standard,sp_color3_dark,sp_color4_light,sp_color4_standard,sp_color4_dark,status,
				ipaddress,plan_id,header_id
			)VALUES(
			    '${ok_limit_color_no}','${machine_id}','${machine_name}','${jobid}','${job_name}','${part_name}',
                '${emp_id}','${emp_name}','${leader_id}','${leader_name}','${remark}','${k_light}','${k_standard}','${k_dark}',
                '${c_light}','${c_standard}','${c_dark}',
                '${m_light}','${m_standard}','${m_dark}',
                '${y_light}','${y_standard}','${y_dark}',
				'${sp1_light}','${sp1_standard}','${sp1_dark}',
                '${sp2_light}','${sp2_standard}','${sp2_dark}',
                '${sp3_light}','${sp3_standard}','${sp3_dark}',
				'${sp4_light}','${sp4_standard}','${sp4_dark}',1,'${ip}','${plan_id}',${header_id}
			)`
        return await connection.query(sql)
            .then(() => {
                return {
                    success: true,
                    message: 'บันทึกสำเร็จ'
                }
            })
    } catch (err) {
        return {
            success: false,
            message: 'บันทึกไม่สำเร็จ' + err
        }
    }


}

// ***************************Start Checklist******************************

const checkFirstShiftModel = async (req, transaction) => {
    const { doc_date, shift_id, machine_id, job_id, plan_id, type_id } = req
    var result = {
        total: 0,
        // checkOpenChecklist: 0,
        checkJobIDinDex: 0
    }
    try {
        // const sql = `EXEC mi.dbo.checkCheckListDaily @date='${doc_date}',@shift_id ='${shift_id}',@machine_id ='${machine_id}'`
        // const result_shift = (await connection.query(sql))[0][0].total
        // if (result_shift > 0) {
        //     result.total = result_shift
        // }

        // const sql_timesheet_head = `SELECT count(*) as checkOpenChecklist FROM mi.dbo.checklist_timesheet_head 
        //                             WHERE doc_date = '${doc_date}' AND shift_id = '${shift_id}' AND machine_id='${machine_id}' AND job_id = '${job_id}'`
        // const result_timesheet_head = (await connection.query(sql_timesheet_head))[0][0].checkOpenChecklist
        // if (result_timesheet_head > 0) {
        //     result.checkOpenChecklist = result_timesheet_head
        // }
        let sql = ``
        if (['10', '36', '52'].includes(type_id)) {
            sql = `SELECT mi.dbo.fn_check_checklist_prepare_machine('PLAN', '${doc_date}', NULL, NULL, ${plan_id}, NULL) AS total;`
        } else {
            sql = `SELECT mi.dbo.fn_check_checklist_prepare_machine('MACHINE_SHIFT', '${doc_date}', '${machine_id}', ${shift_id}, NULL, NULL) AS total;`
        }
        // result.sql = sql;

        const result_shift = (await connection.query(sql))[0][0].total
        if (result_shift > 0) {
            result.total = result_shift
        }
        // const sql_timesheet_head = `SELECT count(*) as checkOpenChecklist FROM mi.dbo.checklist_timesheet_head 
        //                             WHERE doc_date = '${doc_date}' AND shift_id = '${shift_id}' AND machine_id='${machine_id}' AND job_id = '${job_id}'`
        // const result_timesheet_head = (await connection.query(sql_timesheet_head))[0][0].checkOpenChecklist
        // if (result_timesheet_head > 0) {
        //     result.checkOpenChecklist = result_timesheet_head
        // }

        const sql_job_index = `SELECT CHARINDEX('J', '${job_id}') AS checkJobIDinDex`
        const result_job_index = (await connection.query(sql_job_index))[0][0].checkJobIDinDex
        if (result_job_index > 0) {
            result.checkJobIDinDex = result_job_index
        }

        result.success = true;

        return result
    } catch (err) {
        result.success = false;
        return result
    }
}

const checkFirstShiftHandworkPackagingModel = async (req, transaction) => {
    const { doc_id, team_id, handwork_packaging_machine_id, shift_id, doc_date } = req;
    var result = {
        success: false,
        data: 0,
        checklist_id: 0
    }
    try {
        var sql = ``;
        switch (doc_id) {
            case "35":
                sql = `SELECT 
                            COUNT(checklist_id) AS count_checklist, 
                            checklist_id 
                        FROM mi.dbo.checklist_timesheet_head 
                        WHERE 
                            handwork_packaging_machine_id = '${handwork_packaging_machine_id}' AND shift_id = ${shift_id} AND doc_date = '${doc_date}' 
                        GROUP BY checklist_id`;
                break;
            case "24":
                sql = `SELECT 
                            COUNT(checklist_id) AS count_checklist, 
                            checklist_id 
                        FROM mi.dbo.checklist_timesheet_head 
                        WHERE 
                            machine_id = '${team_id}' AND shift_id = ${shift_id} AND doc_date = '${doc_date}' AND doc_id = 24 
                        GROUP BY checklist_id`;
                break;
        }
        var res = (await connection.query(sql))[0][0]
        result.data = res.count_checklist || 0
        result.checklist_id = res.checklist_id || 0
        result.success = true;
        return result
    } catch (err) {
        result.success = false;
        return result
    }

}

const getChecklistModel = async (machine_id, transaction) => {
    try {
        let result = {}
        let data_array = []
        let group_id_array = []
        const sql_doc_name = `SELECT
                                b.checklist_id,
                                b.doc_name,
                                a.machine_id,
                                b.fm_rev_id
                            FROM
                                mi.dbo.checklist_machine_detail a
                                LEFT JOIN mi.dbo.checklist_doc b ON a.checklist_id = b.checklist_id
                            WHERE
                                machine_id = '${machine_id}'`
        await connection.query(sql_doc_name)
            .then(([data]) => {
                result.doc = data[0]
            })

        const sql_group = `SELECT
            c.checklist_group_id,
            d.checklist_group_name, 
            a.checklist_id,
            b.doc_name,
            b.fm_rev_id
        FROM
            mi.dbo.checklist_machine_detail a
            JOIN mi.dbo.checklist_doc b ON a.checklist_id = b.checklist_id
            LEFT JOIN mi.dbo.checklist_group_detail c ON a.checklist_id = c.checklist_id
            JOIN mi.dbo.checklist_group d ON c.checklist_group_id = d.checklist_group_id 
        WHERE
            a.machine_id = '${machine_id}' 
        GROUP BY
            a.checklist_id,
            c.checklist_group_id,
            d.checklist_group_name,
            b.doc_name,
            b.fm_rev_id`

        const result_group = (await connection.query(sql_group))[0]
        for (const item of result_group) {
            group_id_array.push(item.checklist_group_id)
            data_array.push(await getChecklistTypeProcess(machine_id, item.doc_name, item.checklist_group_id, item.checklist_group_name, item.checklist_id, item.fm_rev_id))
        }

        result.group_id_array = group_id_array
        result.data = data_array
        result.success = true
        return result
    } catch (err) {
        return {
            group_id_array: [],
            data: [],
            success: false
        }
    }
}

const getChecklistMachines = async () => {
    try {
        let data_array = []
        var sql = `SELECT
                        a.machine_id,
                        b.machine_name
                    FROM
                    mi.dbo.checklist_machine_detail a
                    INNER JOIN mi.dbo.machine b ON a.machine_id = b.machine_id
                    WHERE
                        a.checklist_id = 35`;
        const res = (await connection.query(sql))[0]
        data_array = res;

        return data_array
    } catch (err) {
        return {
            machine_id: "",
            machine_name: "ไม่มี",
            success: false
        }
    }
}

const getHandworkWorkers = async () => {
    try {
        var sql_timesheet_worker = `SELECT
            a.emp_id as id,
            a.emp_id,
            a.emp_firstname_th as firstname,
            a.emp_lastname_th as lastname,
            a.contract_type,
            CASE 
				WHEN a.contract_type NOT IN (3,4,5) THEN '1'  --si
				WHEN a.contract_type IN (3,4) THEN '2'  --mou
				ELSE '0'
			END status_contract 
            FROM
            HRM.dbo.hrm_employee a 
            WHERE a.emp_status = 1`

        const timesheet_worker = (await connection.query(sql_timesheet_worker))[0];
        return timesheet_worker;
    } catch (err) {
        return [{
            id: "0",
            emp_id: "0",
            firstname: "-",
            lastname: "",
            contract_type: 1,
            status_contract: 1,
        }]
    }
}

const getChecklistTypeProcess = async (machine_id, doc_name, group_id, group_name, doc_id, fm_rev_id = "") => {
    try {
        const sql = `SELECT
            a.checklist_id,
            c.checklist_detail_id,
            d.detail_name,
            d.checklist_group_id
        FROM
            mi.dbo.checklist_machine_detail  a
            JOIN mi.dbo.checklist_doc b ON a.checklist_id = b.checklist_id
            LEFT JOIN mi.dbo.checklist_group_detail c ON a.checklist_id = c.checklist_id
            LEFT JOIN mi.dbo.checklist_detail d ON c.checklist_detail_id = d.detail_id
        WHERE
            c.is_active = 1
            AND a.machine_id = '${machine_id}' AND d.checklist_group_id = '${group_id}' AND a.checklist_id = '${doc_id}'
        ORDER BY
            c.checklist_group_id,
            checklist_id,
            c.checklist_detail_id`
        const result = (await connection.query(sql))[0]

        let obj = {
            success: true,
            machine_id: machine_id,
            doc_id: doc_id,
            doc_name: doc_name,
            fm_rev_id: fm_rev_id,
            group_id: group_id,
            group_name: group_name,
            type_unit: result,
        }

        return obj
    } catch (err) {
        return {
            success: false
        }
    }

}

const getProblemModel = async (req, transaction) => {
    const sql_problem = `SELECT
        0 AS problem_id,
        'ไม่ระบุ' AS problem_name,
        NULL AS machine_id,
        NULL AS costcenter_code UNION ALL
    SELECT
        * 
    FROM
        MAINTENANCE_MACHINE.dbo.problem_type 
    WHERE
        machine_id = '${req}'`
    const problem = (await connection.query(sql_problem))[0]
    return {
        success: true,
        data: problem
    }
}

const getChecklistLongModel = async (req, transaction) => {
    const sql = `SELECT
        a.checklist_id,
        c.checklist_detail_id,
        b.doc_name,
        d.detail_name,
        d.checklist_group_id
    FROM
        mi.dbo.checklist_machine_detail  a
        JOIN mi.dbo.checklist_doc b ON a.checklist_id = b.checklist_id
        LEFT JOIN mi.dbo.checklist_group_detail c ON a.checklist_id = c.checklist_id
        LEFT JOIN mi.dbo.checklist_detail d ON c.checklist_detail_id = d.detail_id
    WHERE
        a.machine_id = '${req}' AND d.checklist_group_id <= 3
    ORDER BY
        c.checklist_group_id,
        checklist_id,
        c.checklist_detail_id`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data,
            }

        })
        .catch((err) => {
            return {
                success: false,
                data: err,
            }
        })
}

// ***************************Delete Timesheet******************************

const deleteTimesheetCaseInModel = async (req, transaction) => {
    let res = {};
    // const { header_id, process_id, datetime } = req
    const sql_plans_casein = `;WITH get_group_head  AS (
	        SELECT group_running FROM mi.dbo.timesheet_header WHERE header_id = '${req}'
    ), main  AS
    (
        SELECT p.header_id,p.group_running FROM get_group_head  a
        Left OUTER JOIN mi.dbo.timesheet_header p ON a.group_running = p.group_running
    )
    SELECT * FROM main`;
    await connection.query(sql_plans_casein)
        .then(async ([data_detail]) => {
            for (const item of data_detail) {
                const sql = `EXEC mi.dbo.timesheet_delete_whole @header_id = '${item.header_id}'`
                await connection.query(sql)
                    .then(([data]) => {
                        res.success = true
                        res.message = 'ลบ Timesheet แล้ว'
                    })
                    .catch((err) => {
                        res.success = false
                        res.message = err
                    })
            }
        }).catch((err) => {
            res.success = false
            res.message = err
            res.data = `ไม่สามารถลบ Timesheet ได้ ERROR:${err}`
        })
    return res
}

const deleteTimesheetModel = async (req, transaction) => {
    const sql = `EXEC mi.dbo.timesheet_delete_whole @header_id = '${req}'`
    return await connection.query(sql)
        .then(async () => {
            return {
                success: true,
                message: 'ลบ Timesheet แล้ว',
            }

        })
        .catch(async (err) => {
            // let error_obj = {
            //     error_text: err,
            //     header_id: req,
            //     error_function: 'insertOkLimitColorModel',
            //     type_id: 0
            // }
            // await insertErrorLog(error_obj)
            return {
                success: false,
                data: `ไม่สามารถลบ Timesheet ได้ ERROR:${err}`,
            }
        })
}

const updateApprovedEmpIDChecklistQCModel = async (req, transaction) => {
    const { qc_code, emp_id } = req
    const sql = `UPDATE mi.dbo.checklist_qc_timesheet_head SET approved_emp_id = '${emp_id}' WHERE qc_code = '${qc_code}'`;
    return await connection.query(sql)
        .then(async () => {
            return {
                success: 1,
                message: '',
            }

        })
        .catch(async (err) => {
            return {
                success: 0,
                data: `${err}`,
            }
        })
}

const deleteChecklistQCModel = async (req, transaction) => {
    // try {
    //     const sql = `DELETE FROM mi.dbo.checklist_qc_timesheet_head WHERE qc_code = '${req}'`
    //     await connection.query(sql)
    //         .then(async () => {
    //             const sql2 = `DELETE FROM mi.dbo.checklist_qc_timesheet_detail WHERE qc_code = '${req}'`
    //             await connection.query(sql2)
    //         })
    //     return {
    //         success: true
    //     }
    // } catch (err) {
    //     return {
    //         success: false
    //     }
    // }

    return {
        success: true
    }
}

const getDetailSupCheckColorModel = async (req, transaction) => {
    try {
        // console.log(req)
        const { plan_id, machine_id, header_id } = req

        var detail_sup_color = {};
        let partName = [];
        var topicType = "";
        var topicItem = []
        let topic_item = ""
        const sql_topic_type = "SELECT type_id,type_name FROM mi.dbo.checklist_type_process WHERE machine_type_id=35 AND type_process_id='S6' AND active=1 GROUP BY type_id,type_name"
        topicType = await connection.query(sql_topic_type)
        for (var item of topicType[0]) {
            const sql_topic = `SELECT checklist_type_id,topic,topic_name FROM mi.dbo.checklist_type_process WHERE machine_type_id=35 AND type_process_id='S6' AND type_id= '${item.type_id}' AND active=1`;
            topic_item = await connection.query(sql_topic)
                .then((data) => {
                    return data[0];
                })
            // console.log(topic_item)
            item.unit = topic_item
        }
        topicItem.push(topicType[0])
        // console.log(topicItem)
        const sqlLot = "SELECT * FROM mi.dbo.lot_color"
        let lotColor = await connection.query(sqlLot)
            .then((data) => {
                return data[0];
            })
        const sql = `SELECT
                                A.header_id,
                                A.plan_id,
                                A.partName,
                                A.machine_id,
                                A.shift_id,
                                B.jobid,
                                C.qty1,
                                C.job_name,
                                D.machine_name,
                                CONVERT(VARCHAR(MAX),CURRENT_TIMESTAMP,103) AS present_date
                            FROM mi.dbo.timesheet_header A
                            LEFT JOIN mi.dbo.machine_planning B ON B.id = A.plan_id
                            LEFT JOIN mi.dbo.mi C ON B.jobid = C.jobid
                            LEFT JOIN mi.dbo.machine D ON D.machine_id = A.machine_id
                            WHERE A.header_id = '${header_id}'`
        let rs_sql = await connection.query(sql).then((data) => { return data[0] })
        // console.log(rs_sql[0].jobid)
        // console.log(item_timesheet)
        const sql_p = `SELECT itid, partName FROM mi.dbo.mi_item WHERE jobid = '${rs_sql[0].jobid}'`
        let rs_sql_p = await connection.query(sql_p).then((data) => { return data[0] })
        // console.log(rs_sql_p)
        var array_typepaper = []
        for (var item_parts of rs_sql_p) {
            // console.log(item_parts)
            const sql_typepaper = `SELECT
                                        jobid,
                                        itid,
                                        partName,
                                        paperCategoryID,
                                        paperTypeName
                                    FROM mi.dbo.mi_item LEFT JOIN mi.dbo.vw_paperCategory ON mi_item.paperTypeID = vw_paperCategory.paperTypeID collate Thai_CI_AS
                                    WHERE
                                        jobid = '${rs_sql[0].jobid}'
                                            AND itid = ${item_parts.itid}
                                    GROUP BY
                                        jobid,
                                        itid,
                                        partName,
                                        paperCategoryID,
                                        paperTypeName`
            var rs_sql_typepaper = await connection.query(sql_typepaper).then((data) => { return data[0] })
            // console.log(rs_sql_typepaper)
            const sql_papername = `SELECT TOP 1
                                    paperTypeID,
                                    paperTypeName
                                FROM mi.dbo.vw_paperCategory 
                                WHERE vw_paperCategory.paperTypeID = '${rs_sql_typepaper[0].paperCategoryID}'`
            let rs_sql_papername = await connection.query(sql_papername).then((data) => { return data[0] })
            // console.log(rs_sql_papername)
            rs_sql_typepaper[0].paperTypeName = rs_sql_papername[0].paperTypeName
            array_typepaper.push(rs_sql_typepaper[0])
        }
        // console.log(array_typepaper) /* partname */
        /*set  */
        rs_sql[0].partName = array_typepaper
        rs_sql[0].lotColor = lotColor

        // console.log(rs_sql)
        // const sqlChk = `SELECT TOP 1 B.* 
        //                     FROM mi.dbo.timesheet_header A
        //                     RIGHT JOIN mi.dbo.checklist_timesheet_sub B ON B.header_id = A.header_id
        //                     WHERE CONVERT(VARCHAR(MAX),B.created,103)='${moment(new Date()).format('DD/MM/YYYY')}'
        //                     AND A.header_id = '${rs_sql[0].header_id}'
        //                     AND B.machine_id = '${rs_sql[0].machine_id}'
        //                     ORDER BY B.checklist_id DESC`
        const sqlChk = `SELECT TOP 1 B.* 
                        FROM mi.dbo.timesheet_header A
                        RIGHT JOIN mi.dbo.checklist_timesheet_sub B ON B.header_id = A.header_id
                        WHERE CONVERT(VARCHAR(MAX),B.created,103)='${moment(new Date()).format('DD/MM/YYYY')}'
                        AND B.job_id = '${rs_sql[0].jobid}'
                        AND B.machine_id = '${rs_sql[0].machine_id}'
                        ORDER BY B.checklist_id DESC`
        // console.log(sqlChk);
        let result_chk = await connection.query(sqlChk)
            .then((data) => {
                return data[0];
            })
        if (result_chk.length) {
            for (var item_t of result_chk) {
                // console.log(item_t);
                var sql_sub_detail = `SELECT * FROM mi.dbo.checklist_sub_detail 
                            WHERE checklist_id = '${item_t.checklist_id}'
                            AND (
                                paper_type IS NOT NULL 
                            OR thick_paper IS NOT NULL 
                            OR pantone IS NOT NULL 
                            OR packing IS NOT NULL 
                            OR mole IS NOT NULL
                            OR checklist_type_id >= 25
                            ) --AND checklist_type_id NOT IN(48,49)
                            ORDER BY checklist_detail_id ASC`
                let result__sup_detail = await connection.query(sql_sub_detail).then((data) => { return data[0] })
                // console.log(data)
                var pantone = []
                var packing = []
                var mole = []
                var topic_check = []
                var papertype_sup_detail = ""
                var thick_paper = ""
                // console.log(result__sup_detail);
                for (var item_detail of result__sup_detail) {
                    // console.log(item_detail);
                    if (item_detail.pantone !== null && item_detail.packing !== null && item_detail.mole !== null) {
                        pantone.push(item_detail.pantone)
                        packing.push(item_detail.packing)
                        mole.push(item_detail.mole)

                    }
                    if (item_detail.paper_type) {
                        // console.log(item_detail.paper_type)
                        papertype_sup_detail = item_detail.paper_type
                    }

                    if (item_detail.thick_paper) {
                        // console.log(item_detail.thick_paper)
                        thick_paper = item_detail.thick_paper
                    }
                    if (item_detail.checklist_type_id >= 25) {
                        topic_check.push(item_detail.checklist_type_id)
                    }

                }
                // console.log(papertype_sup_detail)
                item_t.papertype = papertype_sup_detail
                item_t.thickpaper = thick_paper
                item_t.pantone = pantone
                item_t.packing = packing
                item_t.mole = mole
                item_t.topic_check = topic_check
            }
            //  console.log(result_chk)
        }

        detail_sup_color = {
            detail: rs_sql[0],
            sub_detail: result_chk,
            topic: topicItem,
            success: 1

        }
        return detail_sup_color
    } catch (err) {
        res = {
            detail: {},
            sub_Detail: [],
            topic: [],
            success: 0
        }
    }

}

const updateStatusPalletModel = async (req, transaction) => {
    let { plan_id } = req
    try {
        const sql_get_pl = `SELECT
                                    pallet_id AS pallet_code
                            FROM
                                mi.dbo.checklist_paper_bf_printing_head a 
                                LEFT JOIN mi.dbo.checklist_paper_bf_printing_detail b ON a.doc_code = b.doc_code
                            WHERE 
                                a.plan_id = ${plan_id}`
        await connection.query(sql_get_pl)
            .then(async ([pallets]) => {
                if (pallets.length > 0) {
                    for (const pallet of pallets) {
                        // const sql_update_pallet = `EXEC PL.dbo.transfer_end_pallet @pallet_code = '${pallet.pallet_code}'`
                        const sql_update_pallet = `UPDATE PL.dbo.tb_pallet SET status_id = 5 WHERE pallet_code = '${pallet.pallet_code}'`
                        await connection.query(sql_update_pallet)
                    }
                }
            })

        return {
            success: true,
            message: 'update pallet status success'
        }
    } catch (error) {
        return {
            success: false,
            message: 'update pallet status not success'
        }
    }

}

const updateEndtimeItemCaseInModel = async (req, transaction) => {
    let res = {};
    try {
        let { item_id, header_id, end_type, remark, endtime, plan_id, type_id } = req
        const sql_plans_casein = `;WITH get_group_head  AS (
	             SELECT group_running FROM mi.dbo.timesheet_header WHERE header_id = '${header_id}'
                ), main  AS
                (
                    SELECT p.header_id,p.group_running FROM get_group_head  a
                    Left OUTER JOIN mi.dbo.timesheet_header p ON a.group_running = p.group_running
                )
                SELECT a.*,mi.dbo.fn_get_id_item_casein('${item_id}') as casein_group_query FROM main a`;
        await connection.query(sql_plans_casein)
            .then(async ([data_detail]) => {
                for (const item of data_detail) {
                    if (item_id == 0) {
                        var sql = `exec mi.dbo.timesheet_update_item_endtime @currentRecordId = 0, @header_id = ${item.header_id}, @endtype = ${end_type}, @remark = '${remark}', @currenttime = '${endtime}'`
                        await connection.query(sql)
                            .then(async ([data_exec]) => {
                                res.success = true
                                res.message = 'update endtime success'
                            })
                    } else {
                        var arr = item.casein_group_query.split(',');
                        for (var i = 0; i < arr.length; i++) {
                            var id_group = arr[i];
                            var sql = `exec mi.dbo.timesheet_update_item_endtime @currentRecordId = ${id_group}, @header_id = ${item.header_id}, @endtype = ${end_type}, @remark = '${remark}', @currenttime = '${endtime}'`
                            await connection.query(sql)
                                .then(async ([data_exec]) => {
                                    res.success = true
                                    res.message = 'update endtime success'
                                })
                        }
                    }

                    sql_update = `update mi.dbo.timesheet_header set end_timesheet = 0 WHERE header_id = ${item.header_id}`
                    await connection.query(sql_update)
                }
            }).catch((err) => {
                res.success = false
                res.message = err
            })
    } catch (err) {
        res.success = false
        res.message = err
    }
    return res
}

const updateEndtimeItemModel = async (req, transaction) => {
    try {
        let { item_id, header_id, end_type, remark, endtime, plan_id, type_id } = req
        if (end_type === null || end_type === '') {
            end_type = 0
        }

        if (item_id !== undefined && item_id !== 0) {
            const sql = `exec mi.dbo.timesheet_update_item_endtime @currentRecordId = ${item_id}, @header_id = ${header_id}, @endtype = ${end_type}, @remark = '${remark}', @currenttime = '${endtime}'`
            await connection.query(sql)
        }

        const sql_update = `update mi.dbo.timesheet_header set end_timesheet = 0 WHERE header_id = ${header_id}`
        return await connection.query(sql_update)
            .then(async () => {
                // const sql_update_wage = `exec mi.dbo.timesheet_update_cal_wage @header_id = ${header_id}`
                // await connection.query(sql_update_wage)
                if (request_id !== null) {
                    const sql_load_tuch = `EXEC HRM.dbo.sp_load_tuch_process_request_timesheet '${request_id}'`
                    connection.query(sql_load_tuch)
                }

                return {
                    success: true,
                    message: 'update endtime success'
                }
            })
    } catch (err) {
        return {
            success: false,
            message: err
        }
    }

}

const insertInkUsageModel = async (req, transaction) => {
    try {
        const { sig1, sig2, coating } = req
        let status_insert_sig1 = false
        let status_insert_sig2 = false
        let status_insert_coating = true
        let data = {}

        sig1.ink_usage.forEach(async function (item, index) {
            status_insert_sig1 = true
            let sql_sig1 = `  INSERT INTO mi.dbo.timesheet_header_material ( header_id, material_id, header_planning_id, remark )
                        VALUES ( ${sig1.header}, '${item}', '${sig1.header_planning_id}', 'printing' )`
            await connection.query(sql_sig1)
        })

        if (sig2 != '' && sig2 != null && sig2 != undefined) {
            status_insert_sig2 = true
            sig2.ink_usage.forEach(async function (item2, index2) {
                let sql_sig2 = `  INSERT INTO mi.dbo.timesheet_header_material ( header_id, material_id, header_planning_id, remark )
                            VALUES ( ${sig2.header}, '${item2}', '${sig2.header_planning_id}', 'printing' )`
                await connection.query(sql_sig2)
            })
        } else {
            status_insert_sig2 = true
        }

        if (coating.ink_usage_coating !== "") {
            const sql_coating = `  INSERT INTO mi.dbo.timesheet_header_material ( header_id, material_id, remark )
                            VALUES ( ${coating.header}, '${coating.ink_usage_coating}', 'printing' )`
            await connection.query(sql_coating)
        }


        // console.log(status_insert_sig1, status_insert_sig2, status_insert_coating);
        if (status_insert_sig1 === true && status_insert_sig2 === true && status_insert_coating === true) { //ถ้า true ทั้งหมด
            data = {
                success: true,
                message: 'insert ink usage สำเร็จ'
            }
        } else {
            data = {
                success: false,
                message: `${status_insert_sig1}, ${sig1.ink_usage}`
            }
        }

        return data
    } catch (err) {
        data = {
            success: false,
            message: err
        }
        return data
    }

}

const getTableOtTypeModel = async (req, transaction) => {
    const { header_id, request_type } = req
    const sql = `   SELECT
                        a.emp_id,
                        c.emp_firstname_th+ ' ' + c.emp_lastname_th AS emp_name 
                    FROM
                        mi.dbo.timesheet_ot_request_detail a
                        LEFT JOIN mi.dbo.timesheet_ot_request b ON a.request_id = b.request_id
                        LEFT JOIN HRM.dbo.hrm_employee c ON CONVERT ( VARCHAR, a.emp_id ) = c.emp_id 
                    WHERE
                        b.header_id = '${header_id}'
                        AND b.request_type = ${request_type}`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                message: 'สำเร็จ',
                data: data
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const insertRequestOtModel = async (ip, req, transaction) => {
    try {
        const { machine_id, shift_id, request_date, request_type, last_edit_ip, header_id, employee } = req
        if (ip.substr(0, 7) == '::ffff:') { // fix for if you have both ipv4 and ipv6
            ip = ip.substr(7);
        }
        const sql = `declare @id int
                exec mi.dbo.rumm_newHeaderRequestOT
                @machine_id = '${machine_id}'
                ,@shift_id = '${shift_id}'
                ,@request_date = '${request_date}'
                ,@request_type ='${request_type}'
                ,@last_edit_ip ='${ip}'
                ,@header_id = '${header_id}'
                ,@id = @id output select 'id' = @id`
        let id = await connection.query(sql)
        let sql_del_detail = `delete mi.dbo.timesheet_ot_request_detail where request_id = '${id[0][0].id}'`
        await connection.query(sql_del_detail)
        employee.forEach(async emp => {
            let update_frommi3 = `update mi.dbo.timesheet_ot_request set from_mi3 = 1 WHERE request_id = ${id[0][0].id}`
            let sql_detail = `insert into mi.dbo.timesheet_ot_request_detail (request_id, emp_id) values (${id[0][0].id},'${emp}') `
            let sql_log = `insert into mi.dbo.timesheet_ot_request_detail_log (request_id,emp_id) values ('${id[0][0].id}','${emp}') `
            await connection.query(update_frommi3)
            await connection.query(sql_detail)
            await connection.query(sql_log)

            //พี่เต๋าให้เพิ่ม
            let insert_ot = `EXEC HRM.dbo.sp_insert_ot_touch_screen @emp_id = '${emp}', @working_date = '${request_date}', @shift_id = ${shift_id} , @machine_id = ${machine_id}`
            connection.query(insert_ot)
        });

        // let sql2 = `EXEC HRM.dbo.sp_load_request_timesheet_fr_ot_detail '${id[0][0].id}'`
        // connection.query(sql2)

        return {
            success: true,
            message: 'บันทึก OT สำเร็จ'
        }
    } catch (err) {
        return {
            success: false,
            message: err
        }
    }

}

const getWorkingStatusWorkerModel = async (req, transaction) => {
    const { workers, working_date } = req
    const str_workers = workers.join(', ')
    const sql = `SELECT
                    emp_id,
                    working_status
                FROM
                    HRM.dbo.finger_time_attendance 
                WHERE
                    emp_id IN (${str_workers}) 
                    AND working_date = '${working_date}' `
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data,
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err,
            }
        })
}

const summaryWorkingStatus = async (req) => {
    try {
        let workers = req
        let count_1 = 0
        let count_0 = 0
        const filter_1 = workers.filter(obj => obj.working_status === 1)
        count_1 = filter_1.length

        const filter_0 = workers.filter(obj => obj.working_status === 0)
        count_0 = filter_0.length

        return {
            workers_on: count_1,
            workers_off: count_0,
            success: true
        }
    } catch (err) {
        return {
            workers_on: 0,
            workers_off: 0,
            success: false
        }
    }

}

const checkWorkerRequestOtModel = async (req, transaction) => {
    const { worker_id, shift_id, request_date, request_type } = req
    const sql = `SELECT COUNT
                    ( * ) AS c 
                FROM
                    mi.dbo.timesheet_ot_request r
                    LEFT JOIN mi.dbo.timesheet_ot_request_detail d ON d.request_id = r.request_id 
                WHERE
                    r.request_date = '${request_date}' 
                    AND r.request_type = '${request_type}' 
                    AND r.shift_id = '${shift_id}' 
                    AND d.emp_id = '${worker_id}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data,
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const deleteRequestOtModel = async (req, transaction) => {
    const { header_id, request_type } = req
    let sql_id = `select MAX(request_id) as request_id from mi.dbo.timesheet_ot_request where header_id = '${header_id}' and request_type = '${request_type}'`
    let request_id = (await connection.query(sql_id))[0][0].request_id
    if (request_id === null) {
        return {
            success: false,
            message: 'กรุณาเพิ่มพนักงานก่อนบันทึก'
        }
    }
    let sql = `delete mi.dbo.timesheet_ot_request where header_id = '${header_id}' and request_type = '${request_type}'`
    return await connection.query(sql)
        .then(async () => {
            if (request_id !== undefined) {
                let sql_del = `delete mi.dbo.timesheet_ot_request_detail where request_id = '${request_id}'`
                await connection.query(sql_del)
            }

            return {
                success: true,
                message: 'ลบ OT สำเร็จ',
            }
        })
        .catch((err) => {
            return {
                success: false,
                message: err
            }
        })
}

const getChecklistSupModel = async (req, transaction) => {
    const sql = `SELECT
                    checklist_type_id,
                    CASE 
                    WHEN type_id = 6 OR type_id = 8 OR type_id = 9 OR type_id = 10 THEN CAST(type_id AS VARCHAR)
                    ELSE topic
                END AS topic,
                    CASE 
                    WHEN type_id = 6 OR type_id = 8 OR type_id = 9 OR type_id = 10 THEN type_name
                    ELSE topic_name
                END AS topic_name

                FROM
                    mi.dbo.checklist_type_process 
                WHERE
                    machine_type_id = 35 
                    AND type_process_id = 'S6' 
                    AND type_id IN ( 3, 4, 5, 6, 7, 8, 9, 10, 11 ) 
                    AND active = 1`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data,
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getOkSheetDetailModel = async (req, transaction) => {
    try {
        const { jobid, header_id, type_id } = req
        let item = []
        let part = []
        const sql_part = `SELECT itid, partName FROM mi.dbo.mi_item WHERE jobid = '${jobid}'`
        part = (await connection.query(sql_part))[0]
        if (type_id === '35') {
            const sql_checklist_sup = `SELECT
                                    A.checklist_id,
                                    A.header_id,
                                    A.machine_id,
                                    B.machine_name,
                                    A.job_id,
                                    C.job_name,
                                    C.emp_id,
                                    D.emp_firstname_th+' '+D.emp_lastname_th AS emp_name,
                                    A.partname_id,
                                    A.partname,
                                    A.typeWB,
                                    A.brandWB,
                                    A.textname,
                                    A.ink,
                                    A.shadow,
                                    A.analog,
                                    A.numPowder,
                                    A.percentPowder,
                                    E.thick_paper
                                FROM
                                    mi.dbo.checklist_timesheet_sub A
                                    LEFT JOIN mi.dbo.machine B ON A.machine_id = B.machine_id
                                    LEFT JOIN mi.dbo.mi C ON A.job_id = C.jobid
                                    LEFT JOIN HRM.dbo.hrm_employee D ON CONVERT(VARCHAR, C.emp_id) = D.emp_id
                                    LEFT JOIN mi.dbo.checklist_sub_detail E ON A.checklist_id = E.checklist_id
                                WHERE
                                    A.header_id = '${header_id}'
                                AND
                                    E.thick_paper IS NOT NULL`
            const checklist_sup = (await connection.query(sql_checklist_sup))[0]
            if (checklist_sup.length === 0) {
                return {
                    success: false,
                    data: 'กรุณาทำรายงานการเตรียมเครื่องจักร <br/>(Sup ตรวจสอบสี)'
                }
            }

            let pantone = []
            let packing = []
            let mole = []
            for (const c of checklist_sup) {
                const sql_sub_detail = `SELECT pantone, packing, mole FROM mi.dbo.checklist_sub_detail WHERE checklist_id = '${c.checklist_id}' AND pantone IS NOT NULL`
                const sub_detail = (await connection.query(sql_sub_detail))[0]

                for (const detail of sub_detail) {
                    pantone.push(detail.pantone)
                    packing.push(detail.packing)
                    mole.push(detail.mole)
                }

                let temp = {
                    machine_type: type_id,
                    header_id: header_id,
                    machine_id: c.machine_id,
                    machine_name: c.machine_name,
                    jobid: jobid,
                    job_name: c.job_name,
                    ae_id: c.emp_id,
                    ae_name: c.emp_name,
                    partname_id: c.partname_id,
                    partname: c.partname,
                    type_wb: c.typeWB,
                    brand_wb: c.brandWB,
                    ink: c.ink,
                    shadow: c.shadow,
                    analog: c.analog,
                    num_powder: c.numPowder,
                    percent_powder: c.percentPowder,
                    thick_paper: c.thick_paper,
                    textname: c.textname,
                    pantone: pantone,
                    packing: packing,
                    mole: mole
                }
                item.push(temp)
            }
        } else { // web

        }
        return {
            success: true,
            data: {
                item: item,
                part: part
            }
        }
    } catch (err) {
        return {
            success: false,
            data: {
                item: [],
                part: []
            }
        }
    }
}

const getOldHeaderTimesheetCaseInModel = async (req, transaction) => {
    const { plan_id } = req
    const sql = `SELECT 
                    MAX( a.header_id ) AS header_id
                FROM
                    mi.dbo.timesheet_item a
                    JOIN mi.dbo.timesheet_header b ON a.header_id = b.header_id
                WHERE
                    a.endTime IS NULL 
                    AND b.from_mi3 = 1 
                    AND b.end_timesheet = 1 
                    AND b.plan_id = '${plan_id}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data[0].header_id,
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getOldHeaderTimesheetModel = async (req, transaction) => {
    const { machine_id } = req
    const sql = `SELECT 
                    MAX( a.header_id ) AS header_id
                FROM
                    mi.dbo.timesheet_item a
                    JOIN mi.dbo.timesheet_header b ON a.header_id = b.header_id
                WHERE
                    a.endTime IS NULL 
                    AND b.from_mi3 = 1
                    AND b.end_timesheet = 1 
                    AND b.machine_id = '${machine_id}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data[0].header_id,
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getPartnameSubModel = async (req, transaction) => {
    try {
        const { jobid, partname_id } = req
        const sql = `SELECT
            jobid,
            itid,
            partName,
            paperCategoryID,
            paperTypeName
        FROM mi.dbo.mi_item LEFT 
        JOIN mi.dbo.vw_paperCategory ON mi_item.paperCategoryID = vw_paperCategory.paperTypeID collate Thai_CI_AS
        WHERE
            jobid = '${jobid}'
        AND itid = '${partname_id}'
        GROUP BY
            jobid,
            itid,
            partName,
            paperCategoryID,
            paperTypeName`
        let result1 = (await connection.query(sql))[0][0]
        result1.success = true
        return result1
    } catch (err) {
        return {
            success: false
        }
    }

}

const insertSupCheckColorDetailModal = async (req, transaction) => {
    const { header_id, machine_id, shift_id, jobid, type_id, partname_id,
        partname, qty, type_wb, brand_wb, textname, ink, analog,
        shadow, num_powder, percent_powder, lot_wb, stickiness, lot_k,
        lot_c, lot_m, lot_y, lotWhile, leader, worker, topic1, topic2, topic3, topic4,
        uv1, uv2, uv3, uv4, uv5, lot_powder, brand_wb_choice, type_wb_choice, fm_id = 'FM 751-03-01 Rev.07' } = req
    try {
        const checklist_id_sql = `SELECT checklist_id FROM mi.dbo.checklist_timesheet_sub WHERE header_id = '${header_id}'`;
        let checklist_id_del = (await connection.query(checklist_id_sql))[0]

        if (checklist_id_del.length > 0) {
            const sql_del_timesheet_sub = `DELETE FROM mi.dbo.checklist_timesheet_sub WHERE header_id = '${header_id}'`;
            const sql_del_timesheet_sub_detail = `DELETE FROM mi.dbo.checklist_sub_detail WHERE checklist_id = '${checklist_id_del[0].checklist_id}'`;

            await connection.query(sql_del_timesheet_sub)
            await connection.query(sql_del_timesheet_sub_detail)
        }

        if (machine_id === '3605' || machine_id === 3605) {
            let sql = `INSERT INTO mi.dbo.checklist_timesheet_sub(
            header_id,machine_id,shift_id,job_id,partname_id,partname,quantity,
            typeWB,brandWB,textname,ink,analog,shadow,numPowder,percentPowder,
            worker_id,leader_id,uv1,uv2,uv3,uv4,uv5,
            lotWB,stickiness,lotK,lotC,lotM,lotY,lotWhile, lot_powder, brand_wb_choice, type_wb_choice, fm_id
            )VALUES(
            '${header_id}','${machine_id}','${shift_id}','${jobid}',
            '${partname_id}','${partname}','${qty.replace(/,/g, '')}',
            '${type_wb}','${brand_wb}','${textname}','${ink}',
            '${analog}','${shadow}','${num_powder}','${percent_powder}',
            '${worker}','${leader}','${uv1}','${uv2}','${uv3}','${uv4}','${uv5}',
            '${lot_wb}','${stickiness}','${lot_k}','${lot_c}','${lot_m}','${lot_y}','${lotWhile}', '${lot_powder}', '${brand_wb_choice}', ${type_wb_choice}, '${fm_id}'
            )`

            await connection.query(sql)
        } else {
            let sql = `INSERT INTO mi.dbo.checklist_timesheet_sub(
            header_id,machine_id,shift_id,job_id,partname_id,partname,quantity,
            typeWB,brandWB,textname,ink,analog,shadow,numPowder,percentPowder,
            worker_id,leader_id,
            lotWB,stickiness,lotK,lotC,lotM,lotY,lotWhile, lot_powder, brand_wb_choice, type_wb_choice, fm_id
            )VALUES(
            '${header_id}','${machine_id}','${shift_id}','${jobid}',
            '${partname_id}','${partname}','${qty.replace(/,/g, '')}',
            '${type_wb}','${brand_wb}','${textname}','${ink}',
            '${analog}','${shadow}','${num_powder}','${percent_powder}',
            '${worker}','${leader}',
            '${lot_wb}','${stickiness}','${lot_k}','${lot_c}','${lot_m}','${lot_y}','${lotWhile}', '${lot_powder}', '${brand_wb_choice}', ${type_wb_choice}, '${fm_id}'
            )`
            await connection.query(sql)
        }

        let sql_id = `SELECT max(checklist_id) AS maxid FROM mi.dbo.checklist_timesheet_sub`;
        let checklist_id = (await connection.query(sql_id))[0][0].maxid

        for (const item of topic1) {
            let sql_topic1 = `INSERT INTO mi.dbo.checklist_sub_detail (checklist_id,checklist_type_id,pantone,packing,mole)
						VALUES ('${checklist_id}','${item.topic_id}','${item.pantone}','${item.packing}','${item.mole}')`
            await connection.query(sql_topic1)
        }

        sql_papertype = `INSERT INTO mi.dbo.checklist_sub_detail (checklist_id,checklist_type_id,paper_type)
        VALUES ('${checklist_id}','${topic2.topic_id}','${topic2.papertype}')`
        await connection.query(sql_papertype)

        sql_thickpaper = `INSERT INTO mi.dbo.checklist_sub_detail (checklist_id,checklist_type_id,thick_paper)
        VALUES ('${checklist_id}','${topic3.topic_id}','${topic3.thickpaper}')`
        await connection.query(sql_thickpaper)

        for (let index = 0; index < topic4.length; index++) {
            // console.log(`${checklist_id}`, `${topic4[index]}`);
            let sql_topic4 = `INSERT INTO mi.dbo.checklist_sub_detail (checklist_id,checklist_type_id)
            VALUES ('${checklist_id}','${topic4[index]}')`
            await connection.query(sql_topic4)
        }

        return {
            success: true,
            data: 'บันทึกสำเร็จ'
        }
    } catch (err) {
        // console.log(err);
        return {
            success: false,
            data: err
        }
    }

}

const insertOkSheetModel = async (req, transaction) => {
    var {
        ok_sheet_id, type_id, header_id, ae_emp_id, ae_emp_name, analog_no, customer, density, ink, job_id, job_name, machine_id, machine_name, manager_emp_id,
        manager_emp_name, mole, num_powder, operator_id, operator_name, other, packing, partname, percent_powder, qa_emp_id, qa_name,
        shadow, status, std, supervisor_emp_id, supervisor_name, text_name, thick_paper, unit_color, wb_brand, wb_type, type_density, ae_array, sig,
        supervisor_emp_id_second, supervisor_name_second, doc_date, shift_id, mix_color_emp_id, mix_color_name
    } = req
    try {
        if (type_id == 34) {
            let sql_get_manager = `SELECT
                                        a.emp_id,
                                        b.emp_name,
                                        a.position
                                    FROM
                                        mi.dbo.checklist_inspector a
                                        LEFT JOIN HRM.dbo.vw_employee b ON a.emp_id = b.emp_id COLLATE Thai_CI_AS
                                    WHERE
                                        type_id = ${type_id} AND position = 'ผู้จัดการ'`
            let manager = (await connection.query(sql_get_manager))[0][0]
            if (ok_sheet_id === "" || ok_sheet_id === null) {
                const sql2 = `SELECT ISNULL( MAX ( SUBSTRING ( ok_sheet_number, 7, 4 ) ), 0 ) AS ok_id, 
                CONVERT(nvarchar(4), GETDATE(), 12) AS ym 
                FROM Production_Logistics.dbo.ok_sheet 
                WHERE SUBSTRING(ok_sheet_number,3,4) = CONVERT(nvarchar(4), GETDATE(), 12)`
                let rs = (await connection.query(sql2))[0]
                let ym = rs[0].ym
                let new_id = (parseInt(rs[0].ok_id) + 1).toString().padStart(4, '0')
                ok_sheet_number = `OK${ym}${new_id}`
                const sql_insert = `INSERT INTO Production_Logistics.dbo.ok_sheet(
                    ae_emp_id, ae_emp_name, machine_id, machine_name, job_id, job_name, part_name,
                    ink, operator_emp_id, operator_name, supervisor_emp_id, supervisor_name,
                    other, ok_sheet_number, timesheet_header_id, manager_emp_id, manager_name, status, sig,
                    doc_date, shift_id, supervisor_emp_id_second, supervisor_name_second, ok_doc_type_id
                )VALUES(
                    '${ae_emp_id}','${ae_emp_name}','${machine_id}','${machine_name}','${job_id}','${job_name}',
                    '${partname}','${ink}','${operator_id}','${operator_name}','${supervisor_emp_id}','${supervisor_name}',
                    '${other}','${ok_sheet_number}',${header_id}, '${manager_emp_id}', '${manager_emp_name}', 1, '${sig}',
                    '${doc_date}', ${shift_id}, '${supervisor_emp_id_second}', '${supervisor_name_second}', 2
                )`
                await connection.query(sql_insert)
            } else {
                const sql_update = `UPDATE Production_Logistics.dbo.ok_sheet
                SET ink = '${ink}',
                other = '${other}',
                operator_emp_id = '${operator_id}',
                operator_name = '${operator_name}',
                supervisor_emp_id = '${supervisor_emp_id}',
                supervisor_name = '${supervisor_name}',
                supervisor_emp_id_second = '${supervisor_emp_id_second}',
                supervisor_name_second = '${supervisor_name_second}',
                manager_emp_id = '${manager.emp_id}',
                manager_name = '${manager.emp_name}',
                timesheet_header_id = ${header_id}
                WHERE ok_sheet_id = ${ok_sheet_id}`
                await connection.query(sql_update)
            }

            const sql_lastInsert_ok_sheet = `SELECT *, CONVERT(VARCHAR(20), timestamp, 120) AS ok_datetime FROM Production_Logistics.dbo.ok_sheet WHERE timesheet_header_id = ${header_id}`
            // console.log("2227 = ", sql_lastInsert_ok_sheet);
            await connection.query(sql_lastInsert_ok_sheet)
                .then((data) => {
                    rs_ok_sheet_data = data[0][0]
                })
            return {
                success: true,
                data: rs_ok_sheet_data,
            }

        } else {
            const sql_old_ok_sheet_id = `SELECT MAX(ok_sheet_id) AS ok_sheet_id FROM Production_Logistics.dbo.ok_sheet WHERE timesheet_header_id = '${header_id}'`;
            let old_ok_sheet_id = (await connection.query(sql_old_ok_sheet_id))[0]

            if (old_ok_sheet_id[0].ok_sheet_id !== null) {
                const sql_del_ok_sheet_e_lab = `DELETE FROM Production_Logistics.dbo.ok_sheet_e_lab WHERE ok_sheet_id = '${old_ok_sheet_id[0].ok_sheet_id}'`;
                const sql_del_ok_sheet = `DELETE FROM Production_Logistics.dbo.ok_sheet WHERE timesheet_header_id = '${header_id}'`;

                await connection.query(sql_del_ok_sheet_e_lab)
                await connection.query(sql_del_ok_sheet)
            }

            const sql = `SELECT ISNULL( MAX ( SUBSTRING ( ok_sheet_number, 7, 4 ) ), 0 ) AS ok_id, 
        CONVERT(nvarchar(4), GETDATE(), 12) AS ym 
        FROM Production_Logistics.dbo.ok_sheet 
        WHERE SUBSTRING(ok_sheet_number,3,4) = CONVERT(nvarchar(4), GETDATE(), 12)`
            let rs = (await connection.query(sql))[0]
            let ym = rs[0].ym
            let new_id = (parseInt(rs[0].ok_id) + 1).toString().padStart(4, '0')
            let ok_id = `OK${ym}${new_id}`

            const sql_insert = `INSERT INTO Production_Logistics.dbo.ok_sheet(
            ae_emp_id, ae_emp_name, machine_id, machine_name, job_id, job_name, part_name, text_name,
            ink, wb_type, wb_brand, shadow, analog_no, mole, packing, thick_paper,
            std, density, unit_color, operator_emp_id, operator_name, 
            supervisor_emp_id, supervisor_name, manager_emp_id, manager_name,
            customer, other, num_powder, percent_powder,
            ok_sheet_number, status, type_density, qa_emp_id, qa_name, timesheet_header_id, sig,
                doc_date, shift_id, ok_doc_type_id, mix_color_emp_id, mix_color_name
        )VALUES(
            '${ae_emp_id}','${ae_emp_name}','${machine_id}','${machine_name}','${job_id}','${job_name}',
            '${partname}','${text_name}','${ink}','${wb_type}','${wb_brand}','${shadow}','${analog_no}',
            '${mole}','${packing}','${thick_paper}','${std}','${density}','${unit_color}','${operator_id}',
            '${operator_name}','${supervisor_emp_id}','${supervisor_name}','${manager_emp_id}',
            '${manager_emp_name}','${customer}','${other}','${num_powder}','${percent_powder}',
            '${ok_id}',${status},'${type_density}','${qa_emp_id}','${qa_name}',${header_id}, '${sig}',
                '${doc_date}', ${shift_id}, 1, '${mix_color_emp_id}', '${mix_color_name}'
        )`
            await connection.query(sql_insert)

            const sql_lastInsert_ok_sheet = `SELECT MAX(ok_sheet_id) AS ok_sheet_id FROM Production_Logistics.dbo.ok_sheet WHERE machine_id = '${machine_id}'`
            let rs_ok_sheet_id = await connection.query(sql_lastInsert_ok_sheet).then((data) => { return data[0][0].ok_sheet_id })
            // console.log(rs_ok_sheet_id)
            for (let item of ae_array) {
                var sql_insert_ok_sheet_e_lab = `INSERT INTO Production_Logistics.dbo.ok_sheet_e_lab(ok_sheet_id,topic,color,a_e,e_l,e_a,e_b)
                                                VALUES('${rs_ok_sheet_id}','${item.ae_topic}','${item.ae_color}','${item.ae_e}','${item.ae_l}','${item.ae_a}','${item.ae_b}')`
                await connection.query(sql_insert_ok_sheet_e_lab)
            }
            return {
                success: true,
                data: rs_ok_sheet_id,
            }
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }
}

const checkEmployeeDataModel = async (req, transaction) => {
    try {
        const sql = `SELECT
                    emp_id,
                    emp_firstname_th,
                    emp_lastname_th 
                FROM
                    HRM.dbo.hrm_employee 
                WHERE
                    emp_id = '${req.emp_id}'`
        let length = (await connection.query(sql))[1]
        let emp_data = (await connection.query(sql))[0][0]
        let success
        if (length > 0) {
            success = true
        } else if (length === 0) {
            success = false
        }

        return {
            success,
            emp_data
        }
    } catch (err) {
        return {
            success: false,
            emp_data: []
        }
    }

}

// update 21/06/2023 ปุ่มซ่อมเครื่องจักร
const getDocumentMaintenanceMachineModel = async (req, transaction) => {
    try {
        let data = {}
        const sql1 = `SELECT
                    CASE WHEN CONVERT(VARCHAR(16), GETDATE(), 120) BETWEEN CONVERT(VARCHAR(11), GETDATE(), 120)+'20:00' AND (CONVERT(VARCHAR(11), GETDATE(), 120)+'23:59') THEN '01'
                         WHEN CONVERT(VARCHAR(16), GETDATE(), 120) BETWEEN CONVERT(VARCHAR(11), GETDATE(), 120)+'00:00' AND (CONVERT(VARCHAR(11), GETDATE(), 120)+'08:00') THEN '11'
                         ELSE '22'
                    END AS assign_status`
        let assignStatus = (await connection.query(sql1))[0][0].assign_status

        let select = ", 0 AS count_worker"
        let where = ""
        if (assignStatus === '22') {
            select = ` ,(SELECT COUNT(*)
					    FROM (  SELECT emp_id
							    FROM MAINTENANCE_MACHINE.dbo.ma_worker
							    WHERE ma_id=a.ma_id
								GROUP BY emp_id) AS tbl1
							) AS count_worker `
            where = ` AND a.assign_status='1' `
        }
        const sql2 = `SELECT
                    null AS id
                    ,ma_id AS ma_id
                    ,ma_status
                    ,ma_id AS plan_id
                    ,CONVERT(VARCHAR(10), notify_datetime,120) AS plan_date
                    ,CASE WHEN pm_status='1' THEN 'PM'
                            ELSE 'แจ้งซ่อม'
                    END AS jobid
                    ,'(For Graph)' AS job_name
                    ,'PM_MAINTENANCE' AS doctype
                    ,'Maintenance' AS partname
                    ,null AS remark
                    ,CONVERT(NVARCHAR(200), a.ma_remark) AS detail
                    ,null AS shift_id
                    ,null AS priority
                    ${select}
                FROM MAINTENANCE_MACHINE.dbo.ma_request AS a
                WHERE 1=1
                            AND a.ma_status != '2'
                            AND a.acknowledge != '1'
                            AND a.machine_id = '${req}'
                            ${where}
                ORDER BY
                plan_date ASC,
                id ASC`
        // const sql3 = `  SELECT 
        //         machine_id,
        //         machine_name,
        //         type_id,
        //         type_name
        //     FROM mi.dbo.timesheet_machine WHERE machine_id = '${req}' `
        const sql3 = `SELECT
                        a.machine_id,
                        a.machine_name,
                        a.type_id,
                        b.type_name 
                    FROM
                        mi.dbo.machine a
                        INNER JOIN mi.dbo.machine_type b ON a.type_id = b.type_id
                    WHERE
                        a.machine_id = '${req}' `
        const sql4 = `EXEC mi.dbo.get_maintenance_machine_workers`

        data['plans'] = (await connection.query(sql2))[0]
        data['machine'] = (await connection.query(sql3))[0]
        data['workers'] = (await connection.query(sql4))[0]
        data.success = true
        return data
    } catch (err) {
        return {
            plans: [],
            machine: [],
            workers: [],
            success: false
        }
    }

}

const insertTimesheetMaintenanceMachineModel = async (req, transaction) => {
    try {
        const { obj } = req
        let data = {}
        const sql1 = `EXEC mi.dbo.new_timesheet_maintenance_machine_header @machine_id = '${obj.machine_id}', @ma_id = '${obj.ma_id}' `
        data['header_id'] = (await connection.query(sql1))[0][0].header_id

        let sql_time = `SELECT TOP 1 ma_id, time_number, confirm_status, ma_start_date   FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
        let time = (await connection.query(sql_time))[0][0]

        for (let worker of obj.workers) {
            let sql2 = `EXEC mi.dbo.new_timesheet_maintenance_machine_worker @header_id = ${data.header_id}, @emp_id = '${worker}'`
            await connection.query(sql2)

            let sql3 = `SELECT COUNT(emp_id) AS count_emp FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE emp_id = '${worker}' AND ma_id = '${obj.ma_id}'`
            let query_sql3 = (await connection.query(sql3))[0][0].count_emp

            if (query_sql3 <= 0) {
                let sql_insert_ma_worker = ` INSERT INTO MAINTENANCE_MACHINE.dbo.ma_worker(time_number, ma_id, emp_id) 
                                VALUES(1, '${obj.ma_id}', '${worker}') `
                await connection.query(sql_insert_ma_worker)
            } else {
                if (time.ma_start_date !== null && time.ma_start_date !== '') {
                    let sql_insert_ma_worker = ` INSERT INTO MAINTENANCE_MACHINE.dbo.ma_worker(time_number, ma_id, emp_id) 
                                VALUES(${time.time_number + 1}, '${obj.ma_id}', '${worker}') `
                    await connection.query(sql_insert_ma_worker)
                }
            }
        }
        data.success = true
        return data
    } catch (err) {
        return {
            success: false
        }
    }

}

const getMaintenanceMachineRequestWorkerModel = async (req, transaction) => {
    let data = {}
    const sql = `EXEC mi.dbo.get_maintenance_machine_ma_worker @ma_id = '${req}'`
    data['workers'] = (await connection.query(sql))[0]

    return data
}

const getTimesheetMaintenanceMachineModel = async (req, transaction) => {
    let data = {}
    const sql1 = `EXEC mi.dbo.get_timesheet_maintenance_machine_header @header_id = ${req}`
    data['header'] = (await connection.query(sql1))[0][0]

    const sql2 = `EXEC mi.dbo.update_confirm_status_ma_request @ma_id = '${data.header.ma_id}'`
    await connection.query(sql2)

    const sql3 = `EXEC mi.dbo.get_timesheet_maintenance_machine_item @header_id = ${req}`
    data['item'] = (await connection.query(sql3))[0]

    const sql4 = `EXEC mi.dbo.get_timesheet_maintenance_machine_worker @header_id = ${req}`
    data['worker'] = (await connection.query(sql4))[0]
    return data
}

const insertTimesheetMaintenanceMachineItemModel = async (req, transaction) => {
    const { obj } = req
    let data = {}
    // await updateEndtimeItemMaintenanceModel(obj.header_id)

    const sql0 = `EXEC mi.dbo.update_endtime_timesheet_maintenance_machine_item @header_id = ${obj.header_id}, @end_time = '${obj.end_time}'`
    await connection.query(sql0)

    const sql1 = `exec mi.dbo.new_timesheet_maintenance_machine_item @header_id = ${obj.header_id}, @process_id = 'maintenance', @start_time = '${obj.end_time}'`
    await connection.query(sql1)

    const sql2 = `EXEC mi.dbo.get_timesheet_maintenance_machine_item @header_id = ${obj.header_id}`
    data['item'] = (await connection.query(sql2))[0]

    const sql_get_ma_worker = `SELECT emp_id FROM mi.dbo.timesheet_maintenance_machine_worker WHERE	header_id = ${obj.header_id}`
    let workers = (await connection.query(sql_get_ma_worker))[0]
    let sql_time = `SELECT TOP 1 ma_id, time_number, confirm_status  FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
    let time = (await connection.query(sql_time))[0][0]
    // console.log(workers);
    for (let worker of workers) {
        if (time.confirm_status === 1) {
            // console.log(111);
            // ถ้า SDC confirm แล้ว
            // เพิ่มรอบใหม่
            let sql_insert = `INSERT INTO MAINTENANCE_MACHINE.dbo.ma_worker (ma_id, emp_id, ma_start_date, ma_start_time, time_number)
                            SELECT
                        '${obj.ma_id}' AS ma_id
                        ,'${worker.emp_id}' AS emp_id
                        ,CONVERT(VARCHAR(10), GETDATE(),120) AS ma_start_date
                        ,CONVERT(VARCHAR(5), GETDATE(),108) AS ma_start_time
                        ,'${Number(time.time_number) + 1}' AS time_number`
            await connection.query(sql_insert)
        } else { // ยังไม่ confirm
            // console.log(222);
            let sql_check = `SELECT TOP 1 * FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' AND emp_id='${worker.emp_id}' AND time_number='${time.time_number}' `
            let check_obj = (await connection.query(sql_check))[0][0]
            // console.log(check_obj);
            if (check_obj) {
                if (check_obj.ma_start_date !== '' && check_obj.ma_start_date !== null) {
                    let sql_insert_sub = `INSERT INTO MAINTENANCE_MACHINE.dbo.ma_worker (ma_id, emp_id, ma_start_date, ma_start_time, time_number)
                SELECT
                            '${obj.ma_id}' AS ma_id
                            ,'${worker.emp_id}' AS emp_id
                            ,CONVERT(VARCHAR(10), GETDATE(),120) AS ma_start_date
                            ,CONVERT(VARCHAR(5), GETDATE(),108) AS ma_start_time
                            ,'${Number(time.time_number)}' AS time_number`
                    await connection.query(sql_insert_sub)
                } else {
                    let sql_update = `UPDATE MAINTENANCE_MACHINE.dbo.ma_worker SET 
                                ma_id=tbl1.ma_id,
                                emp_id=tbl1.emp_id,
                                ma_start_date=tbl1.ma_start_date,
                                ma_start_time=tbl1.ma_start_time
                                FROM(
                                            SELECT
                                                        '${obj.ma_id}' AS ma_id
                                                        ,'${worker.emp_id}' AS emp_id
                                                        ,CONVERT(VARCHAR(10), GETDATE(),120) AS ma_start_date
                                                        ,CONVERT(VARCHAR(5), GETDATE(),108) AS ma_start_time
                                ) AS tbl1
                                WHERE 1=1
                                            AND ma_worker.ma_id = tbl1.ma_id 
                                            AND ma_worker.emp_id=tbl1.emp_id
                                            AND ma_worker.ma_end_date IS NULL
                                            AND ma_worker.ma_start_date IS NULL`
                    await connection.query(sql_update)
                }
            }

        }
    }


    return data
}

const updateEndtimeItemMaintenanceModel = async (req, transaction) => {
    const { obj } = req
    let data = {
        success: 0
    }
    const sql = `EXEC mi.dbo.update_endtime_timesheet_maintenance_machine_item @header_id = ${obj.header_id}, @end_time = '${obj.end_time}'`
    await connection.query(sql).then(() => {
        data['success'] = 1
    })

    const sql_get_ma_worker = `EXEC mi.dbo.get_timesheet_maintenance_ma_worker @ma_id = '${obj.ma_id}'`
    let workers = (await connection.query(sql_get_ma_worker))[0]

    const sql_get_ma_request = `SELECT *  FROM MAINTENANCE_MACHINE.dbo.ma_request WHERE ma_id='${obj.ma_id}'`
    let ma_request = (await connection.query(sql_get_ma_request))[0][0]

    const sql2 = `SELECT TOP 1 * FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
    let ma_worker = (await connection.query(sql2))

    if (Number(ma_worker[1]) > 0) {
        let service_charge_hour_rate = ""
        let total_service_charge = ""

        for (let worker of workers) {
            if (ma_worker[0][0].time_number == 1) {
                if (ma_request.ma_time_number >= 1 && (ma_request.confirm_by === "" || ma_request.confirm_by === null)) {
                    service_charge_hour_rate = '0.00'
                    total_service_charge = '0.00'
                } else {
                    service_charge_hour_rate = 'tbl1.service_charge_hour_rate'
                    total_service_charge = 'tbl1.total_service_charge'
                }
            } else {
                service_charge_hour_rate = '0.00'
                total_service_charge = '0.00'
            }

            let sql = `UPDATE MAINTENANCE_MACHINE.dbo.ma_worker 
                        SET 
                            ma_id=tbl1.ma_id,
                            emp_id=tbl1.emp_id,
                            ma_end_date=tbl1.ma_end_date,
                            ma_end_time=tbl1.ma_end_time,
                            total_hour=tbl1.total_hour,
                            service_charge_hour_rate=${service_charge_hour_rate},
                            total_service_charge=${total_service_charge}
                        FROM(
                                SELECT
                                        ma_id
                                        ,emp_id
                                        ,ma_start_date
                                        ,ma_start_time
                                        ,CONVERT(VARCHAR(10), GETDATE(),120) AS ma_end_date
                                        ,CONVERT(VARCHAR(5), GETDATE(),108) AS ma_end_time
                                        ,MAINTENANCE_MACHINE.dbo.get_hout(CONVERT(VARCHAR(10), ma_start_date)+' '+ma_start_time, GETDATE()) AS total_hour
                                        ,(SELECT wage_money FROM MAINTENANCE_MACHINE.dbo.wage) AS service_charge_hour_rate
                                        ,MAINTENANCE_MACHINE.dbo.get_wage( MAINTENANCE_MACHINE.dbo.get_hout(CONVERT(VARCHAR(10), ma_start_date)+' '+ma_start_time, GETDATE()) , (SELECT wage_money FROM MAINTENANCE_MACHINE.dbo.wage)) AS total_service_charge

                                FROM MAINTENANCE_MACHINE.dbo.ma_worker
                                WHERE ma_id='${obj.ma_id}'
                                            AND emp_id='${worker.emp_id}'
                                            AND ma_end_date IS NULL
                                            AND ma_start_date IS NOT NULL

                        ) AS tbl1
                        WHERE 1=1
                                    AND ma_worker.ma_id = tbl1.ma_id 
                                    AND ma_worker.emp_id=tbl1.emp_id
                                    AND ma_worker.ma_end_date IS NULL`

            await connection.query(sql)
        }

    }
    return data
}

const endMaintenanceMachineModel = async (req, transaction) => {
    const { obj } = req
    let data = {}
    const sql_worker = `EXEC mi.dbo.get_timesheet_maintenance_machine_worker @header_id = ${obj.header_id}`
    let workers_arr = (await connection.query(sql_worker))[0]

    const update_end_type = `   UPDATE mi.dbo.timesheet_maintenance_machine_header
                                SET endType = 0
                                WHERE header_id = ${obj.header_id}`
    await connection.query(update_end_type)

    const sql1 = `SELECT *  FROM MAINTENANCE_MACHINE.dbo.ma_request WHERE ma_id='${obj.ma_id}'`
    let ma_request = (await connection.query(sql1))[0][0]
    const sql2 = `SELECT TOP 1 * FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
    let ma_worker = (await connection.query(sql2))
    if (Number(ma_worker[1]) > 0) {
        let service_charge_hour_rate = ""
        let total_service_charge = ""

        for (let worker of workers_arr) {
            if (ma_worker[0][0].time_number == 1) {
                if (ma_request.ma_time_number >= 1 && (ma_request.confirm_by === "" || ma_request.confirm_by === null)) {
                    service_charge_hour_rate = '0.00'
                    total_service_charge = '0.00'
                } else {
                    service_charge_hour_rate = 'tbl1.service_charge_hour_rate'
                    total_service_charge = 'tbl1.total_service_charge'
                }
            } else {
                service_charge_hour_rate = '0.00'
                total_service_charge = '0.00'
            }

            let sql = `UPDATE MAINTENANCE_MACHINE.dbo.ma_worker 
                SET 
                    ma_id=tbl1.ma_id,
                    emp_id=tbl1.emp_id,
                    ma_end_date=tbl1.ma_end_date,
                    ma_end_time=tbl1.ma_end_time,
                    total_hour=tbl1.total_hour,
                    service_charge_hour_rate=${service_charge_hour_rate},
                    total_service_charge=${total_service_charge}
                FROM(
                        SELECT
                                ma_id
                                ,emp_id
                                ,ma_start_date
                                ,ma_start_time
                                ,CONVERT(VARCHAR(10), GETDATE(),120) AS ma_end_date
                                ,CONVERT(VARCHAR(5), GETDATE(),108) AS ma_end_time
                                ,MAINTENANCE_MACHINE.dbo.get_hout(CONVERT(VARCHAR(10), ma_start_date)+' '+ma_start_time, GETDATE()) AS total_hour
                                ,(SELECT wage_money FROM MAINTENANCE_MACHINE.dbo.wage) AS service_charge_hour_rate
                                ,MAINTENANCE_MACHINE.dbo.get_wage( MAINTENANCE_MACHINE.dbo.get_hout(CONVERT(VARCHAR(10), ma_start_date)+' '+ma_start_time, GETDATE()) , (SELECT wage_money FROM MAINTENANCE_MACHINE.dbo.wage)) AS total_service_charge

                        FROM MAINTENANCE_MACHINE.dbo.ma_worker
                        WHERE ma_id='${obj.ma_id}'
                                    AND emp_id='${worker.emp_id}'
                                    AND ma_end_date IS NULL

                ) AS tbl1
                WHERE 1=1
                            AND ma_worker.ma_id = tbl1.ma_id 
                            AND ma_worker.emp_id=tbl1.emp_id
                            AND ma_worker.ma_end_date IS NULL`

            await connection.query(sql)
        }
    }

    data['success'] = true
    return data
}

const updateMaStatusModel = async (req, transaction) => {
    let data = {}
    let sql = ` UPDATE MAINTENANCE_MACHINE.dbo.ma_request
                SET ma_status='1',
                    ma_complete_date = GETDATE()
                WHERE ma_id='${req}' `
    await connection.query(sql).then(() => {
        data['success'] = 1
    })

    return data
}

const checkMaEndTypeModel = async (req, transaction) => {
    let data = {}
    let sql = `SELECT TOP
                    1
                    header_id 
                FROM
                    mi.dbo.timesheet_maintenance_machine_header 
                WHERE
                    ma_id = '${req}' 
                    AND endType = 2
                ORDER BY
	                header_id DESC`
    let query = await connection.query(sql)
    if (query[1] > 0) {
        data['header_id'] = query[0][0].header_id
    } else {
        data['header_id'] = ""
    }

    return data
}

const deleteMaWorkerModel = async (req, transaction) => {
    let { obj } = req
    let data = {}
    let sql_time = `SELECT TOP 1 ma_id, time_number, confirm_status  FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
    let time = (await connection.query(sql_time))[0][0]

    let sql1 = `DELETE FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE emp_id = '${obj.emp_id}' AND ma_id = '${obj.ma_id}' AND time_number = '${time.time_number}' 
    AND worker_id IN ( SELECT TOP 1 worker_id FROM MAINTENANCE_MACHINE.dbo.ma_worker ORDER BY worker_id DESC )`
    let sql2 = `DELETE FROM mi.dbo.timesheet_maintenance_machine_worker WHERE header_id = ${obj.header_id} AND emp_id = '${obj.emp_id}'`
    await connection.query(sql1).then(() => {
        data['success'] = 1
    })

    await connection.query(sql2).then(() => {
        data['success'] = 1
    })

    return data
}

const checkMaWorkerModel = async (req, transaction) => {
    const { emp_id } = req
    let data = {}
    const sql = `EXEC mi.dbo.get_maintenance_machine_worker_by_empid @emp_id = '${emp_id}'`
    let emp_length = (await connection.query(sql))
    if (emp_length[1] > 0) {
        data['success'] = 0
    } else {
        data['success'] = 1
        data['emp_data'] = {
            emp_id: emp_id,
            emp_firstname_th: emp_length[0][0].firstname,
            emp_lastname_th: emp_length[0][0].lastname
        }
    }
    return data
}

const addMaWorkerModel = async (req, transaction) => {
    let { obj } = req
    let data = {}

    let sql_time = `SELECT TOP 1 * FROM MAINTENANCE_MACHINE.dbo.ma_worker WHERE ma_id='${obj.ma_id}' ORDER BY time_number DESC`
    let time = (await connection.query(sql_time))[0][0]

    let sql1 = `SELECT COUNT
                    ( emp_id ) AS count_emp
                FROM
                    MAINTENANCE_MACHINE.dbo.ma_worker 
                WHERE
                    emp_id = '${obj.emp_id}'
                    AND ma_id = '${obj.ma_id}'
                    ANd time_number = '${time.time_number}'`
    let count_rec = (await connection.query(sql1))[0][0].count_emp

    let sql2 = `SELECT COUNT ( emp_id ) AS count_emp FROM	mi.dbo.timesheet_maintenance_machine_worker WHERE	emp_id = '${obj.emp_id}' AND header_id = '${obj.header_id}'`
    let count_rec2 = (await connection.query(sql2))[0][0].count_emp

    if (count_rec <= 0) {
        let sql_add1 = `INSERT INTO MAINTENANCE_MACHINE.dbo.ma_worker(time_number, ma_id, emp_id)
                        VALUES('${time.time_number}', '${obj.ma_id}', '${obj.emp_id}')`
        await connection.query(sql_add1)
        data['success'] = 1
    } else {
        data['success'] = 0
    }

    if (count_rec2 <= 0) {
        let sql_add2 = `EXEC mi.dbo.new_timesheet_maintenance_machine_worker @header_id = ${obj.header_id}, @emp_id = '${obj.emp_id}'`
        await connection.query(sql_add2)
        data['success2'] = 1
    } else {
        data['success2'] = 0
    }

    data['obj'] = obj

    return data
}

const getChecklistOutsourceIdModel = async () => {
    let res = {}
    const cqp_code = (await connection.query(`EXEC mi.dbo.timesheet_get_checklist_outsouce_id`))[0][0].cqp_code
    res.cqp_code = cqp_code
    return res
}

const getChecklistPaperIdModel = async () => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.timesheet_get_checklist_paper_bf_printing_id`))[0][0].GeneratedID
    res.doc_code = doc_code
    return res
}

const getDocCheckListQcIdModel = async () => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.doc_check_list_qc_id`))[0][0].GeneratedID
    res.doc_code = doc_code
    return res
}

const getDocTimesheetCheckListQcIdModel = async (header_id, type_id) => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.doc_timesheet_checklist_qc @header_id=${header_id},@type_id=${type_id}`))[0][0]
    res.doc_code = doc_code.GeneratedID
    res.StatusSave = doc_code.StatusSave
    res.MaxID = doc_code.MaxID
    return res
}

const getChecklistOutsourceDetailNonUpdateModel = async (plan_id) => { //up to date
    try {
        let res = {}
        const sql = `SELECT
                    a.*,
                    ISNULL(b.quantity, 0) AS qty_plan,
                    c.emp_id AS worker_id,
                    c.emp_name AS worker_name,
                    'Checklist ตรวจสอบคุณภาพก่อนส่งผลิตจัดจ้างนอกบริษัท' AS doc_name
                FROM
                    mi.dbo.checklist_qc_outsource_timesheet_head a
                    LEFT JOIN mi.dbo.machine_planning b ON b.id = a.plan_id 
                    LEFT JOIN HRM.dbo.vw_employee c ON a.cqp_emp_id = c.emp_id COLLATE Thai_CI_AI
                WHERE
                    a.plan_id = ${plan_id}`
        await connection.query(sql)
            .then(async ([data]) => {
                res.head = data.length > 0 ? data[0] : {}
                res.detail = []
                if (data.length > 0) {
                    const sql_detail = `SELECT
                                        a.*,
                                        b.detail_name,
                                        b.checklist_group_id,
                                        c.checklist_group_name 
                                    FROM
                                        mi.dbo.checklist_qc_outsource_timesheet_detail a
                                        LEFT JOIN mi.dbo.checklist_detail b ON a.detail_id = b.detail_id
                                    LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        a.cqp_code = '${data[0].cqp_code}'`
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            res.detail = data_detail
                        })
                    const sql_outsource = `SELECT 
                                        NULL AS cqp_detail_id,
                                        '${data[0].cqp_code}' AS cqp_code,
                                        b.detail_id,
                                        NULL AS detail_value,
                                        '' AS detail_remark,
                                        b.detail_name,
                                        c.checklist_group_id,
                                        c.checklist_group_name
                                    FROM mi.dbo.checklist_detail b
                                        LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        b.checklist_group_id = 7`
                    await connection.query(sql_outsource)
                        .then(([data_outsource]) => {
                            for (const i of data_outsource) {
                                res.detail.push(i)
                            }
                        })
                    res.head.cqp_code = data[0].cqp_code
                }
            })
        res.success = true
        return res
    } catch (err) {
        return {
            head: "",
            detail: [],
            success: false
        }
    }

}

const getChecklistOutsourceDetail = async (plan_id) => { //up to date
    try {
        let res = {}

        const sql = `SELECT
                    a.*,
                    ISNULL(b.quantity, 0) AS qty_plan,
                    c.emp_id AS worker_id,
                    c.emp_name AS worker_name,
                    'Checklist ตรวจสอบคุณภาพก่อนส่งผลิตจัดจ้างนอกบริษัท' AS doc_name
                FROM
                    mi.dbo.checklist_qc_outsource_timesheet_head a
                    LEFT JOIN mi.dbo.machine_planning b ON b.id = a.plan_id 
                    LEFT JOIN HRM.dbo.vw_employee c ON a.cqp_emp_id = c.emp_id COLLATE Thai_CI_AI
                WHERE
                    a.plan_id = ${plan_id}`
        await connection.query(sql)
            .then(async ([data]) => {
                res.head = data.length > 0 ? data[0] : {}
                if (data.length === 0) {
                    const sql_head = `EXEC mi.dbo.timesheet_get_pallet_data @plan_id = ${plan_id}`
                    await connection.query(sql_head)
                        .then(([data_head]) => {
                            res.head = data_head.length > 0 ? data_head[0] : {}
                        })
                    res.head.cqp_code = ""
                } else {
                    const sql_head = `EXEC mi.dbo.timesheet_get_pallet_data @plan_id = ${plan_id}`
                    await connection.query(sql_head)
                        .then(([data_head]) => {
                            if (data_head.length > 0) {
                                res.head.total_qty_pallet = data_head[0].total_qty_pallet
                                res.head.trim_height = data_head[0].trim_height
                                res.head.count_pallet = data_head[0].count_pallet
                            }
                        })
                }
                res.detail = []
                if (data.length > 0) {
                    const sql_detail = `SELECT
                                        a.*,
                                        b.detail_name,
                                        b.checklist_group_id,
                                        c.checklist_group_name 
                                    FROM
                                        mi.dbo.checklist_qc_outsource_timesheet_detail a
                                        LEFT JOIN mi.dbo.checklist_detail b ON a.detail_id = b.detail_id
                                    LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        a.cqp_code = '${data[0].cqp_code}'`
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            res.detail = data_detail
                        })
                    const sql_outsource = `SELECT 
                                        NULL AS cqp_detail_id,
                                        '${data[0].cqp_code}' AS cqp_code,
                                        b.detail_id,
                                        NULL AS detail_value,
                                        '' AS detail_remark,
                                        b.detail_name,
                                        c.checklist_group_id,
                                        c.checklist_group_name
                                    FROM mi.dbo.checklist_detail b
                                        LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        b.checklist_group_id = 7`
                    await connection.query(sql_outsource)
                        .then(([data_outsource]) => {
                            for (const i of data_outsource) {
                                res.detail.push(i)
                            }
                        })
                    res.head.cqp_code = data[0].cqp_code
                }
                res.success = 1
                res.msg = "success"
            })
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }

}

const getChecklistMachineDetail = async (machine_id) => {
    try {
        let res = {}
        const sql = `SELECT TOP
                    1
                    a.checklist_id AS checklist_code,
                    d.checklist_id,
                    'แบบตรวจสอบการเตรียมความพร้อม' + e.doc_name AS doc_name,
                    a.shift_id,
                    CASE a.shift_id
                        WHEN 1 THEN 'กลางวัน'
                        WHEN 2 THEN 'กลางคืน'
                        ELSE '-'
                    END shift_name,
                    a.worker_id,
                    a.worker_name,
                    pos.pos_name worker_position,
                    a.leader_id,
                    a.leader_name,
                    a.leader_position,
                    CONVERT(NVARCHAR(20), a.created, 103) + ' ' + FORMAT(a.created, 'HH:mm') AS created,
                    b.jobid,
                    c.job_name,
                    b.partName,
                    a.machine_id,
                m.machine_name,
                a.fm_id
                FROM
                    mi.dbo.checklist_timesheet_head a
                    LEFT JOIN mi.dbo.machine_planning b ON a.plan_id = b.id
                    LEFT JOIN mi.dbo.mi c ON b.jobid = c.jobid
                    LEFT JOIN mi.dbo.machine m ON m.machine_id = a.machine_id
                    LEFT JOIN mi.dbo.checklist_machine_detail d ON a.machine_id = d.machine_id
                    LEFT JOIN mi.dbo.checklist_doc e ON d.checklist_id = e.checklist_id
                    LEFT JOIN HRM.dbo.hrm_employee emp ON emp.emp_id = a.worker_id COLLATE THAI_CI_AI 
                    LEFT JOIN HRM.dbo.hrm_position pos ON pos.pos_id = emp.position_id 
                WHERE
                    a.machine_id = ${machine_id}
                ORDER BY
                    a.checklist_id DESC `
        await connection.query(sql)
            .then(async ([data]) => {
                res.head = data.length > 0 ? data[0] : {}

                res.detail = []
                if (data.length > 0) {
                    const sql_detail = `SELECT
                                            a.checklist_remark AS detail_remark,
                                            a.checklist_val AS detail_value,
                                            b.detail_name,
                                            b.checklist_group_id,
                                            c.checklist_group_name 
                                        FROM
                                            mi.dbo.checklist_timesheet_detail a
                                            LEFT JOIN mi.dbo.checklist_detail b ON a.checklist_type_id = b.detail_id
                                            LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                        WHERE
                                            a.checklist_id = '${data[0].checklist_code}'`
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            res.detail = data_detail
                        })
                }
            })
        res.success = true
        return res
    } catch (err) {
        return {
            head: "",
            detail: [],
            success: false
        }
    }
}

const getChecklistQCHead = async (plan_id) => {
    try {
        let res = {}
        const sql = `SELECT 
                    a.qc_code
                FROM
                    mi.dbo.checklist_qc_timesheet_head a
                WHERE
                    a.plan_id = ${plan_id}`
        await connection.query(sql)
            .then(async ([data]) => {
                res.qc_code = data.length > 0 ? data[0].qc_code : ""
            })
        res.success = true
        return res
    } catch (err) {
        return {
            qc_code: "",
            success: false
        }
    }

}

const getChecklistQCDetail = async (plan_id) => {
    try {
        let res = {}
        const sql = `SELECT TOP
                    1 a.*,
                    b.machine_name,
                    c.partName,
                    c.shift_id,
                    CASE c.shift_id
                        WHEN 1 THEN 'กลางวัน'
                        WHEN 2 THEN 'กลางคืน'
                        ELSE ''
                    END	shift_name,
                    'รายงานตรวจสอบคุณภาพหน่วยงาน' + REPLACE(d.doc_name, 'เครื่อง', '') AS doc_name,
                    e.job_name,
                    f.emp_name AS worker_name,
                    c.quantity AS qty_paper_plan,
                    CAST(g.paperwid AS VARCHAR(20)) paperwid,
	                CAST(g.paperlen AS VARCHAR(20)) paperlen,
                    c.paper_cut,
                    c.paper_sheet,
                    ISNULL(i.qty, 0) book_detail_qty,
                    c.waste
                FROM
                        mi.dbo.checklist_qc_timesheet_head a
                        LEFT JOIN mi.dbo.machine b ON a.machine_id = b.machine_id
                        LEFT JOIN mi.dbo.machine_planning c ON a.plan_id = c.id
                        LEFT JOIN mi.dbo.checklist_doc d ON a.checklist_id = d.checklist_id
                        LEFT JOIN mi.dbo.mi e ON a.jobid = e.jobid
                        LEFT JOIN mi.dbo.vw_employee f ON f.emp_id = a.worker_id COLLATE Thai_CI_AS
                        LEFT JOIN mi.dbo.mi_item g ON g.itid = c.itid AND g.jobid = c.jobid 
                        LEFT JOIN mi.dbo.mi_item_paperUsage h ON h.jobid = c.jobid AND h.itid = c.itid
	                    LEFT JOIN PURCH.dbo.book_detail i ON i.book_number = c.cut_mr COLLATE Thai_CI_AS AND h.item_code = h.item_code  
                WHERE
                    a.plan_id = ${plan_id} 
                ORDER BY
                    a.qc_id DESC `
        await connection.query(sql)
            .then(async ([data]) => {
                res.head = data.length > 0 ? data[0] : {}
                res.detail = []
                if (data.length > 0) {
                    const sql_detail = `SELECT
                                        a.*,
                                        b.detail_name,
                                        b.checklist_group_id,
                                        c.checklist_group_name 
                                    FROM
                                        mi.dbo.checklist_qc_timesheet_detail a
                                        LEFT JOIN mi.dbo.checklist_detail b ON a.detail_id = b.detail_id 
                                        LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id
                                    WHERE
                                        qc_code = '${data[0].qc_code}'`
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            res.detail = data_detail
                        })
                }
            })
        res.success = true
        return res
    } catch (err) {
        return {
            head: "",
            detail: [],
            success: false
        }
    }

}

const manageChecklistOutsourceModel = async (req, transaction) => {
    const { head, detail, proc } = req
    var res = {
        success: 0,
    }

    head.cqp_code = proc === "add" ? (await getChecklistOutsourceIdModel()).cqp_code : head.cqp_code

    if (proc === "add") {
        var sql = `INSERT INTO mi.dbo.checklist_qc_outsource_timesheet_head (
            cqp_code,
            jobid,
            job_name,
            item_code,
            item_name,
            unit_id,
            unit_name,
            cqp_date,
            total_qty_pallet,
            trim_height,
            count_pallet,
            cqp_outsource_name,
            coat_choice,
            coat_detail,
            cqp_remark,
            cqp_emp_id,
            plan_id
            )
            VALUES (
                '${head.cqp_code}',
                '${head.jobid}',
                '${head.job_name}',
                '${head.item_code}',
                '${head.item_name}',
                ${head.unit_id},
                '${head.unit_name}',
                '${head.cqp_date}',
                '${head.total_qty_pallet}',
                ${head.trim_height},
                ${head.count_pallet},
                '${head.outsource_name}',
                ${head.coat_choice},
                '${head.coat_detail}',
                '${head.cqp_remark}',
                '${head.cqp_emp_id}',
                ${head.plan_id})`
        await connection.query(sql)
            .then(async () => {
                for (const item of detail) {
                    const sql_detail_insert = `INSERT INTO mi.dbo.checklist_qc_outsource_timesheet_detail (cqp_code, detail_id, detail_value, detail_remark) 
                    VALUES ('${head.cqp_code}', ${item.detail_id}, ${item.detail_value}, '${item.detail_remark}')`
                    await connection.query(sql_detail_insert)
                }
                res.success = 1
            })
            .catch(async (err) => {
                res.data = err
            })
    } else if (proc === 'edit') {
        var sql = `UPDATE mi.dbo.checklist_qc_outsource_timesheet_head 
                   SET cqp_outsource_name = '${head.outsource_name}',
                   coat_choice = ${head.coat_choice},
                   coat_detail = '${head.coat_detail}',
                   cqp_remark = '${head.cqp_remark}',
                   cqp_emp_id = '${head.cqp_emp_id}',
                   total_qty_pallet = '${head.total_qty_pallet}',
                   trim_height = '${head.trim_height}',
                   count_pallet = '${head.count_pallet}'
                   WHERE cqp_code = '${head.cqp_code}'`
        await connection.query(sql).then(async () => {
            for (const item of detail) {
                const sql_detail_update = `UPDATE mi.dbo.checklist_qc_outsource_timesheet_detail 
                SET detail_value = ${item.detail_value}, detail_remark = '${item.detail_remark}'
                WHERE cqp_code = '${head.cqp_code}' AND detail_id = '${item.detail_id}'`
                await connection.query(sql_detail_update)
            }
            res.success = 1
        }).catch((err) => {
            res.data = err
        })
        // res.data = req
    }

    return res
}

const insertChecklistPaperModel = async (req, transaction) => {
    const { head, detail, proc } = req
    console.log(head, detail, proc);
    var res = {
        success: 0,
    }

    head.doc_code = proc === "add" ? (await getChecklistPaperIdModel()).doc_code : head.doc_code
    // console.log(head.doc_code);

    if (proc === "add") {
        var sql = `INSERT INTO mi.dbo.checklist_paper_bf_printing_head (
            doc_code,
            checklist_id,
            type_id,
            jobid,
            unit_id,
            unit_name,
            plan_qty,
            acc_amt,
            worker_id,
            plan_id,
            leader_id,
            create_datetime,
            doc_remark
            )
            VALUES (
                '${head.doc_code}',
                3,
                35,
                '${head.jobid}',
                ${head.unit_id},
                'แผ่น',
                ${head.total_qty_pallet},
                ${head.accumulated_amt},
                '${head.cpbfp_worker}',
                ${head.plan_id},
                '${head.cpbfp_leader}',
                getdate(),
                '${head.doc_remark}')`
        await connection.query(sql)
            .then(async () => {
                if (detail.length > 0) {
                    for (const item of detail) {
                        const sql_insert_detail = `INSERT INTO mi.dbo.checklist_paper_bf_printing_detail (doc_code, pallet_id, qty, trim_height, doc_detail_value, doc_detail_cause, doc_detail_solution)
                    VALUES ('${head.doc_code}', '${item.pallet_code}', ${item.qty}, '${item.trim_height}', ${item.doc_detail_value}, '${item.doc_detail_cause}', '${item.doc_detail_solution}')`
                        await connection.query(sql_insert_detail)
                    }
                }

                res.success = 1
            })
            .catch(async (err) => {
                res.data = err
            })
    } else if (proc === 'edit') {
        var sql = `UPDATE mi.dbo.checklist_paper_bf_printing_head 
                   SET worker_id = '${head.cpbfp_worker}',
                   leader_id = '${head.cpbfp_leader}',
                   plan_qty = ${head.total_qty_pallet},
                   acc_amt = ${head.accumulated_amt},
                   doc_remark = '${head.doc_remark}'
                   WHERE doc_code = '${head.doc_code}'`
        await connection.query(sql).then(async () => {
            const sql_delete = `DELETE FROM mi.dbo.checklist_paper_bf_printing_detail WHERE doc_code = '${head.doc_code}'`
            await connection.query(sql_delete)
            for (const item of detail) {
                const sql_insert_detail = `INSERT INTO mi.dbo.checklist_paper_bf_printing_detail (doc_code, pallet_id, qty, trim_height, doc_detail_value, doc_detail_cause, doc_detail_solution)
                VALUES ('${head.doc_code}', '${item.pallet_code}', ${item.qty}, '${item.trim_height}', ${item.doc_detail_value}, '${item.doc_detail_cause}', '${item.doc_detail_solution}')`
                await connection.query(sql_insert_detail)
            }
            res.success = 1
        }).catch((err) => {
            res.data = err
        })
        // res.data = req
    }

    return res
}

const getChecklistPaperbfPrintModel = async (req, transaction) => {
    try {
        let res = {}
        res.detail = []
        const sql = `EXEC mi.dbo.timesheet_get_checklist_paper_bf_printing_data @plan_id = ${req}`
        await connection.query(sql)
            .then(([data]) => {
                res.head = data[0]
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        // res.detail = []
        // res.head = undefined
        console.log(res.head);
        if (res.head !== undefined) {
            const sql2 = `SELECT
        a.pallet_code,
        a.pallet_number,
        a.qty,
        ISNULL(a.trim_height, 0) AS trim_height,
        b.doc_detail_value,
        b.doc_detail_cause,
        b.doc_detail_solution
    FROM
        PL.dbo.tb_pallet a 
        LEFT JOIN mi.dbo.checklist_paper_bf_printing_detail b ON a.pallet_code = b.pallet_id COLLATE Thai_CI_AS AND b.doc_code = '${res.head.doc_code}'
    WHERE
        a.job_id = '${res.head.jobid}'
		AND a.next_process = 'Sheet'
        AND a.part_name = '${res.head.partname}'
    ORDER BY
        a.pallet_number DESC`
            await connection.query(sql2)
                .then(([data_detail]) => {
                    res.detail = data_detail
                }).catch((err) => {
                    res.success = 0
                    res.msg = err
                    return res
                })
        }

        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getChecklistProcessPrintingCode = async () => {
    let res = {}
    const cpp_code = (await connection.query(`EXEC mi.dbo.timesheet_get_checklist_process_printing_code`))[0][0].cpp_code
    res.cpp_code = cpp_code
    return res
}

const getChecklistProcessPrintingModel = async (req, transaction) => {
    let res = {}
    let { doc_date, jobid, shift_id, machine_id } = req;
    // oldsql
    // const sql = `SELECT
    //                 CONVERT(VARCHAR, a.created, 120) AS created,
    //                 a.docDate AS doc_date,
    //             CASE

    //                     WHEN a.end_timesheet != 0 THEN
    //                     NULL ELSE ( SELECT TOP 1 CONVERT(VARCHAR, endTime, 120) FROM mi.dbo.timesheet_item WHERE header_id = ${header_id} ORDER BY endTime DESC ) 
    //                 END AS ended,
    //                 b.* 
    //             FROM
    //                 mi.dbo.timesheet_header a
    //                 LEFT JOIN mi.dbo.checklist_process_printing b ON a.header_id = b.header_id 
    //             WHERE
    //                 a.header_id = ${header_id}`

    const sql = `EXEC mi.dbo.timesheet_get_checklist_process_printing_data @jobid = '${jobid}', @doc_date = '${doc_date}', @shift_id = ${shift_id}, @machine_id = '${machine_id}'`
    // console.log('3380 => ', sql);
    await connection.query(sql)
        .then(async ([data]) => {
            // console.log("3383 => ");
            res.data = data[0]
            var sql_sub1 = `SELECT tb_no, row, col FROM mi.dbo.checklist_process_printing_peed WHERE cpp_code = '${data[0].cpp_code}' AND tb_no = 1`
            var data_detail1 = await connection.query(sql_sub1)
            var sql_sub2 = `SELECT tb_no, row, col FROM mi.dbo.checklist_process_printing_peed WHERE cpp_code = '${data[0].cpp_code}' AND tb_no = 2`
            var data_detail2 = await connection.query(sql_sub2)
            var sql_sub3 = `SELECT tb_no, row, col FROM mi.dbo.checklist_process_printing_peed WHERE cpp_code = '${data[0].cpp_code}' AND tb_no = 3`
            var data_detail3 = await connection.query(sql_sub3)

            res.data.tb_peed1 = data_detail1 === undefined ? [] : data_detail1[0]
            res.data.tb_peed2 = data_detail2 === undefined ? [] : data_detail2[0]
            res.data.tb_peed3 = data_detail3 === undefined ? [] : data_detail3[0]
            res.success = 1
        }).catch((err) => {
            res.success = 0
            res.data = []
            res.msg = err
        })
    return res
}

const manageChecklistProcessPrintingModel = async (req, transaction) => {
    let res = {}
    let proc = ""
    var { cpp_code, jobid, job_name, plan_id, header_id, qty_plan, machine_id, shift_id, worker_id, worker_name
        , leader_id, leader_name, cpp_sig, speacial_color, cpp_unit_1, cpp_unit_2, cpp_unit_3, cpp_unit_4
        , cpp_unit_5, cpp_unit_6, cpp_unit_7, cpp_unit_8, cpp_thickness_rubber_cloth, cpp_paper_type
        , cpp_check_machine_oil, cpp_check_ready_machine, cpp_checking_print1_1, cpp_checking_print1_2
        , cpp_checking_print2, cpp_checking_print3_1, cpp_checking_print3_2, cpp_checking_print3_3
        , cpp_checking_print3_4, cpp_checking_print3_5, cpp_checking_print4_1, cpp_color2_1, cpp_color2_2
        , cpp_color2_3, cpp_color2_4, cpp_mockup_check3_1, cpp_mockup_check3_2, cpp_mockup_check3_3, cpp_mockup_check3_4
        , cpp_mockup_check3_5, cpp_other_exam, cpp_paper_unit, cpp_plate2_1, cpp_plate2_2, cpp_plate2_3
        , cpp_printing_process1, cpp_printing_process2, cpp_printing_process3, cpp_printing_process4
        , cpp_printing_process5, cpp_printing_process6, cpp_proof4_1, cpp_proof4_2, cpp_proof4_3
        , cpp_register1_1, cpp_register1_2, cpp_register1_3, cpp_temperature1, cpp_temperature2
        , cpp_temperature3, cpp_temperature4, cpp_temperature5, cpp_temperature6, speed = 0, peed_detail = [], per_sheets_printed, doc_date } = req

    if (cpp_code === "") {
        proc = "add"
        cpp_code = (await getChecklistProcessPrintingCode()).cpp_code
        var sql = `INSERT INTO mi.dbo.checklist_process_printing (
            cpp_code, jobid, job_name, plan_id, header_id, qty_plan, machine_id, shift_id, worker_id, worker_name
        , leader_id, leader_name, cpp_sig, speacial_color, cpp_unit_1, cpp_unit_2, cpp_unit_3, cpp_unit_4
        , cpp_unit_5, cpp_unit_6, cpp_unit_7, cpp_unit_8, cpp_thickness_rubber_cloth, cpp_paper_type
        , cpp_check_machine_oil, cpp_check_ready_machine, cpp_checking_print1_1, cpp_checking_print1_2
        , cpp_checking_print2, cpp_checking_print3_1, cpp_checking_print3_2, cpp_checking_print3_3
        , cpp_checking_print3_4, cpp_checking_print3_5, cpp_checking_print4_1, cpp_color2_1, cpp_color2_2
        , cpp_color2_3, cpp_color2_4, cpp_mockup_check3_1, cpp_mockup_check3_2, cpp_mockup_check3_3, cpp_mockup_check3_4
        , cpp_mockup_check3_5, cpp_other_exam, cpp_paper_unit, cpp_plate2_1, cpp_plate2_2, cpp_plate2_3
        , cpp_printing_process1, cpp_printing_process2, cpp_printing_process3, cpp_printing_process4
        , cpp_printing_process5, cpp_printing_process6, cpp_proof4_1, cpp_proof4_2, cpp_proof4_3
        , cpp_register1_1, cpp_register1_2, cpp_register1_3, cpp_temperature1, cpp_temperature2
        , cpp_temperature3, cpp_temperature4, cpp_temperature6, create_datetime, update_datetime
        , per_sheets_printed, speed, doc_date
            )
            VALUES ('${cpp_code}', '${jobid}', '${job_name}', ${plan_id}, ${header_id}, ${qty_plan}, '${machine_id}', ${shift_id}, '${worker_id}', '${worker_name}'
                , '${leader_id}', '${leader_name}', '${cpp_sig}', '${speacial_color}', ${cpp_unit_1}, ${cpp_unit_2}, ${cpp_unit_3}, ${cpp_unit_4}
                , ${cpp_unit_5}, ${cpp_unit_6}, ${cpp_unit_7}, ${cpp_unit_8}, '${cpp_thickness_rubber_cloth}', '${cpp_paper_type}'
                , ${cpp_check_machine_oil}, ${cpp_check_ready_machine}, ${cpp_checking_print1_1}, ${cpp_checking_print1_2}
                , ${cpp_checking_print2}, ${cpp_checking_print3_1}, ${cpp_checking_print3_2}, ${cpp_checking_print3_3}
                , ${cpp_checking_print3_4}, ${cpp_checking_print3_5}, ${cpp_checking_print4_1}, ${cpp_color2_1}, ${cpp_color2_2}
                , ${cpp_color2_3}, ${cpp_color2_4}, ${cpp_mockup_check3_1}, ${cpp_mockup_check3_2}, ${cpp_mockup_check3_3}, ${cpp_mockup_check3_4}
                , ${cpp_mockup_check3_5}, ${cpp_other_exam}, ${cpp_paper_unit}, ${cpp_plate2_1}, ${cpp_plate2_2}, ${cpp_plate2_3}
                , ${cpp_printing_process1}, ${cpp_printing_process2}, ${cpp_printing_process3}, ${cpp_printing_process4}
                , ${cpp_printing_process5}, ${cpp_printing_process6}, ${cpp_proof4_1}, ${cpp_proof4_2}, ${cpp_proof4_3}
                , ${cpp_register1_1}, ${cpp_register1_2}, ${cpp_register1_3}, ${cpp_temperature1}, ${cpp_temperature2}
                , ${cpp_temperature3}, ${cpp_temperature4}, ${cpp_temperature6}, getdate(), getdate()
                , '${per_sheets_printed}', ${speed}, '${doc_date}')`
        await connection.query(sql)
            .then(async () => {
                res.success = 1
            })
            .catch(async (err) => {
                res.success = 0
                res.data = err
            })
    } else {
        proc = "update"
        var sql2 = `UPDATE mi.dbo.checklist_process_printing 
        SET leader_id = '${leader_id}', leader_name = '${leader_name}'
        ,worker_id = '${worker_id}',worker_name = '${worker_name}'
        ,speacial_color = '${speacial_color}', cpp_paper_type = '${cpp_paper_type}'
        ,cpp_thickness_rubber_cloth = '${cpp_thickness_rubber_cloth}'
        ,cpp_unit_1 = ${cpp_unit_1},cpp_unit_2 = ${cpp_unit_2},cpp_unit_3 = ${cpp_unit_3}
        ,cpp_unit_4 = ${cpp_unit_4},cpp_unit_5 = ${cpp_unit_5},cpp_unit_6 = ${cpp_unit_6}
        ,cpp_unit_7 = ${cpp_unit_7},cpp_unit_8 = ${cpp_unit_8}
        ,cpp_check_machine_oil = ${cpp_check_machine_oil}
        ,cpp_check_ready_machine = ${cpp_check_ready_machine}
        ,cpp_checking_print1_1 = ${cpp_checking_print1_1}
        ,cpp_checking_print1_2 = ${cpp_checking_print1_2}
        ,cpp_checking_print2 = ${cpp_checking_print2}
        ,cpp_checking_print3_1 = ${cpp_checking_print3_1}
        ,cpp_checking_print3_2 = ${cpp_checking_print3_2}
        ,cpp_checking_print3_3 = ${cpp_checking_print3_3}
        ,cpp_checking_print3_4 = ${cpp_checking_print3_4}
        ,cpp_checking_print3_5 = ${cpp_checking_print3_5}
        ,cpp_checking_print4_1 = ${cpp_checking_print4_1}
        ,cpp_color2_1 = ${cpp_color2_1},cpp_color2_2 = ${cpp_color2_2}
        ,cpp_color2_3 = ${cpp_color2_3},cpp_color2_4 = ${cpp_color2_4}
        ,cpp_mockup_check3_1 = ${cpp_mockup_check3_1},cpp_mockup_check3_2 = ${cpp_mockup_check3_2}
        ,cpp_mockup_check3_3 = ${cpp_mockup_check3_3},cpp_mockup_check3_4 = ${cpp_mockup_check3_4}
        ,cpp_mockup_check3_5 = ${cpp_mockup_check3_5}
        ,cpp_other_exam = ${cpp_other_exam}
        ,cpp_paper_unit = ${cpp_paper_unit}
        ,cpp_plate2_1 = ${cpp_plate2_1}
        ,cpp_plate2_2 = ${cpp_plate2_2}
        ,cpp_plate2_3 = ${cpp_plate2_3}
        ,cpp_printing_process1 = ${cpp_printing_process1}
        ,cpp_printing_process2 = ${cpp_printing_process2}
        ,cpp_printing_process3 = ${cpp_printing_process3}
        ,cpp_printing_process4 = ${cpp_printing_process4}
        ,cpp_printing_process5 = ${cpp_printing_process5}
        ,cpp_printing_process6 = ${cpp_printing_process6}
        ,cpp_proof4_1 = ${cpp_proof4_1}
        ,cpp_proof4_2 = ${cpp_proof4_2}
        ,cpp_proof4_3 = ${cpp_proof4_3}
        ,cpp_register1_1 = ${cpp_register1_1}
        ,cpp_register1_2 = ${cpp_register1_2}
        ,cpp_register1_3 = ${cpp_register1_3}
        ,cpp_temperature1 = ${cpp_temperature1}
        ,cpp_temperature2 = ${cpp_temperature2}
        ,cpp_temperature3 = ${cpp_temperature3}
        ,cpp_temperature4 = ${cpp_temperature4}
        ,cpp_temperature6 = ${cpp_temperature6}
        ,cpp_sig = '${cpp_sig}'
        ,update_datetime = getdate()
        ,per_sheets_printed = '${per_sheets_printed}'
        ,speed = ${speed}
        WHERE cpp_code = '${cpp_code}'`
        await connection.query(sql2)
            .then(async () => {
                res.success = 1
                // var sql_sub = `EXEC mi.dbo.timesheet_update_peed_per_time @header_id = ${header_id}, @cpp_code = '${cpp_code}'`
                // connection.query(sql_sub)
            })
            .catch(async (err) => {
                res.success = 0
                res.data = err
            })
    }

    if (proc === "update") {
        var sql_del = `DELETE mi.dbo.checklist_process_printing_peed WHERE cpp_code = '${cpp_code}'`
        await connection.query(sql_del)
    }

    if (peed_detail.length > 0) {
        sql_detail = ""
        for (const obj of peed_detail) {
            sql_detail += `INSERT INTO mi.dbo.checklist_process_printing_peed (cpp_code, tb_no, row, col) VALUES ('${cpp_code}', ${obj.tb_no}, ${obj.row}, ${obj.col})`;
        }
        await connection.query(sql_detail)
            .then(async () => {
                res.success = 1
            }).catch(async (err) => {
                res.success = 0
                res.data = err
            })
    }
    if (res.success = 1) {
        // var sql_sub = `EXEC mi.dbo.timesheet_update_peed_per_time @header_id = ${header_id}, @cpp_code = '${cpp_code}'`
        // await connection.query(sql_sub)
    }

    return res
}

const getOkSheetWebModel = async (req, transaction) => {
    const { machine_id, doc_date, jobid, shift_id, sig } = req
    let res = {}
    res.success = 0;
    const sql = `SELECT 
                    b.*,
                    CONVERT(VARCHAR(20), b.timestamp, 120) AS ok_datetime
                FROM
                    mi.dbo.timesheet_header a
                    LEFT JOIN Production_Logistics.dbo.ok_sheet b ON a.header_id = b.timesheet_header_id 
                WHERE
                    b.machine_id = '${machine_id}'
                    AND b.job_id = '${jobid}'
                    AND b.doc_date = '${doc_date}'
                    AND b.shift_id = ${shift_id}
                    AND b.sig = '${sig}'`
    await connection.query(sql)
        .then(([data]) => {
            res.data = data.length > 0 ? data[0] : { ok_sheet_id: "" }
            res.success = 1
        }).catch((err) => {
            res.success = 0
            res.data = []
            res.msg = err
        })
    return res
}

const getChecklistQcmodels = async (req) => {

    //return req;
    try {
        let res = {}
        res.detail = [];
        res.head = []
        const sql = `SELECT
                    CONVERT(VARCHAR(30), A.create_datetime, 103) AS created,
                    A.doc_code,
                    A.jobid,
                    '(' + B.machine_id +') ' + C.machine_name AS machine,
                    B.partName,
                    B.shift_id,
                    CASE
                        WHEN B.shift_id= 1 THEN
                        'กลางวัน' ELSE 'กลางคืน' 
                    END AS shift,
                    A.sig,
                    emp.emp_firstname_th + ' ' + emp.emp_lastname_th AS worker_name,
                    lead.emp_firstname_th + ' ' + lead.emp_lastname_th AS leader_name,
                    CONVERT(VARCHAR(30), A.doc_date, 103) AS doc_date,
                    A.random_number_check,
                    A.plan_id,
                    A.worker_id,
                    A.leader_id,
                    ISNULL(B.quantity, 0) AS plan_qty,
                    A.subsig,
					A.id_head_list_qc
                FROM
                    mi.dbo.tb_doc_check_list_qc_head A
                    LEFT JOIN mi.dbo.machine_planning B ON B.id = A.plan_id
                    LEFT JOIN mi.dbo.machine C ON B.machine_id = C.machine_id
                    LEFT JOIN HRM.dbo.hrm_employee emp ON emp.emp_id = A.worker_id COLLATE THAI_CI_AI 
                    LEFT JOIN HRM.dbo.hrm_employee lead ON lead.emp_id = A.leader_id COLLATE THAI_CI_AI 
                WHERE A.jobid='${req.jobid}' AND A.sig='${req.sig}' AND A.shift_id = '${req.shift_id}'
                     AND A.doc_date = '${req.doc_date}' AND A.machine_id='${req.machine_id}' AND A.subsig='${req.subsig}'
                ORDER BY
                    A.doc_code DESC,
                    A.create_datetime DESC `;
        await connection.query(sql)
            .then(([data_head]) => {
                res.head = data_head
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        const sql2 = `
        DECLARE @tb_main TABLE
        (
            id_head_list_qc INT,
            id_list_qc INT,
            group_number_check VARCHAR(50),
            description VARCHAR(50),
            id_detail_list_qc INT
        )

        INSERT @tb_main
        SELECT 
        head.id_head_list_qc,
        detail.id_list_qc,
        STRING_AGG(detail.number_checklist,',') as number_checklist,
        detail.description,
        min(detail.id_detail_list_qc) as id_detail_list_qc 
        FROM mi.dbo.tb_doc_check_list_qc_head head
        LEFT JOIN mi.dbo.tb_doc_check_list_qc_detail detail 
        ON head.doc_code=detail.doc_code
        WHERE detail.doc_code='${res.head[0]?.doc_code}' 
        GROUP BY 
        head.id_head_list_qc,
        detail.id_list_qc,
        detail.description

        ---- เช็คว่ามีการบันทึกอื่นๆ ไปแล้วหรือยัง ----
        DECLARE @check_create_other INT
        SELECT @check_create_other=count(*) FROM @tb_main WHERE id_list_qc = 11
        if(@check_create_other > 0)
            BEGIN

                SELECT 
                    doc_list.list_qc_name,
                    doc_list.list_order,
                    doc_list.id_list_qc as id_list_qc_doc,
                    main.* 
                    FROM mi.dbo.tb_doc_check_list_qc doc_list
                    LEFT JOIN  @tb_main main ON 
                    main.id_list_qc = doc_list.id_list_qc
                    WHERE doc_list.is_active= 1
                UNION 
                SELECT 
                    list_qc_name,
                    list_order,
                    id_list_qc,
                    null,
                    null,
                    null,
                    null,
                    999999 from mi.dbo.tb_doc_check_list_qc WHERE id_list_qc=11
				    ORDER BY doc_list.list_order,main.id_detail_list_qc

                END
            ELSE
                BEGIN

                SELECT 
                    doc_list.list_qc_name,
                    doc_list.list_order,
                    doc_list.id_list_qc as id_list_qc_doc,
                    main.* 
                    FROM mi.dbo.tb_doc_check_list_qc doc_list
                    LEFT JOIN  @tb_main main ON 
                    main.id_list_qc = doc_list.id_list_qc
                    WHERE doc_list.is_active= 1
                    ORDER BY doc_list.list_order,main.id_detail_list_qc
                END `
        await connection.query(sql2)
            .then(([data_detail]) => {
                res.detail = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}


const insertDocChecklistQcModel = async (req, transaction) => {
    const { header, detail, proc } = req
    header.doc_code = proc === "add" ? (await getDocCheckListQcIdModel()).doc_code : header.doc_code
    let res = {};
    if (proc === "add") {
        var sql = `INSERT INTO mi.dbo.tb_doc_check_list_qc_head (
                    jobid,
                    plan_id,
                    sig,
                    doc_date,
                    shift_id,
                    machine_id,
                    random_number_check,
                    worker_id,
                    leader_id,
                    doc_code,
                    subsig
                    )
                    VALUES (
                    '${header.jobid}',
                    '${header.plan_id}',
                    '${header.sig}',
                    '${header.doc_date}',
                    '${header.shift_id}',
                    '${header.machine_id}',
                    '${header.random_number_check}', 
                    '${header.worker_id}',
                    '${header.leader_id}',
                    '${header.doc_code}',
                    '${header.subsig}')`;
        //console.log(sql);
        await connection.query(sql)
            .then(async () => {
                res.success = 1
            }).catch(async (err) => {
                res.success = 0
                res.data = err
            })

    } else if (proc === 'edit') {
        var sql = `UPDATE mi.dbo.tb_doc_check_list_qc_head 
                   SET 
                   worker_id = '${header.worker_id}',
                   leader_id = '${header.leader_id}',
                   subsig = ${header.subsig},
                   sig = ${header.sig},
                   random_number_check = '${header.random_number_check}',
                   shift_id = '${header.shift_id}',
                   plan_id = '${header.plan_id}',
                   jobid = '${header.jobid}',
                   doc_date = '${header.doc_date}',
                   update_datetime = GETDATE()
                   WHERE doc_code = '${header.doc_code}'`
        await connection.query(sql).then(async () => {
            var sql_del = `DELETE mi.dbo.tb_doc_check_list_qc_detail WHERE doc_code = '${header.doc_code}'`;
            await connection.query(sql_del)
            res.success = 1
        }).catch((err) => {
            res.data = err
        })
    }
    if (res.success == 1) {
        if (detail.length > 0) {
            var sql_detail_insert = "";

            for (const item of detail) {
                sql_detail_insert += `INSERT INTO mi.dbo.tb_doc_check_list_qc_detail (id_list_qc,number_checklist,description,id_head_list_qc,doc_code) 
                VALUES (${item.getIdListqc},${item.getNumberChecklist},'${item.discription_other.replace(/\'/g, "")}','','${header.doc_code}');`;
            }

            await connection.query(sql_detail_insert)
                .then(async () => {
                    res.success = 1
                }).catch(async (err) => {
                    res.success = 0
                    res.data = err
                })
        }
    }
    return res
}

const getChecklistQCDbChecklistDetailModel = async (req, header_id) => {
    //return req;
    let res = {};
    try {
        var wh = ''
        if (req === 'handwork_packaging') {
            // wh = ` AND checklist_id = (SELECT doc_id FROM mi.dbo.checklist_timesheet_head WHERE header_id = ${header_id}) `
            wh = ` AND checklist_id = (SELECT 
                        doc_id 
                    FROM mi.dbo.checklist_timesheet_head a
                        INNER JOIN mi.dbo.timesheet_header_handwork_packaging_logs b ON a.checklist_id = b.checklist_id
                    WHERE 
                        b.header_id = ${header_id}
                    GROUP BY  
                        a.doc_id)`
        }
        const sql = `;WITH tb_machine_detail
                AS (
                        SELECT checklist_id FROM mi.dbo.checklist_machine_detail WHERE machine_id='${req}'
                        ${req === 'handwork_packaging' ? wh : ''}
                ),
                tb_checklist_group_detail AS
                (
                        SELECT * FROM mi.dbo.checklist_group_detail  
                        WHERE checklist_id IN ( SELECT checklist_id FROM tb_machine_detail ) 
                        AND checklist_group_id  = 8 --อยู่ระหว่างการทำงาน
                ), tb_get_checklist_detail AS
                (
                        SELECT j.*,detail.detail_name FROM tb_checklist_group_detail j
                        LEFT JOIN mi.dbo.checklist_detail detail ON j.checklist_detail_id = detail.detail_id
                )
                
            SELECT * FROM tb_get_checklist_detail where is_active = 1`
        await connection.query(sql)
            .then(([data_detail]) => {
                res.detail = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        const sql_machine = `
        ;WITH tb_machine_detail
		AS (
						SELECT * FROM mi.dbo.checklist_machine_detail WHERE machine_id='${req}'
                        ${req === 'handwork_packaging' ? wh : ''} 
						
		),
		tb_checklist_group_detail AS
		(
						SELECT j.*,doc.doc_name FROM tb_machine_detail j
						LEFT JOIN mi.dbo.checklist_doc doc ON j.checklist_id = doc.checklist_id
		)
		
        SELECT * FROM tb_checklist_group_detail`
        await connection.query(sql_machine)
            .then(([data_detail]) => {
                res.checklist_doc = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getChecklistQCHistoryModel = async (header_id, machine_id) => {
    //return req;
    let res = {};
    try {
        const sql = `;WITH checklist_qc_head
                        AS (
                            SELECT * FROM mi.dbo.tb_timesheet_checklist_qc_head WHERE header_id='${header_id}' 
                        ), checklist_qc_head_detail AS
                        (
                            SELECT 
                                    head.*,
                                    detail.checklist_type_id,
                                    detail.checklist_doc_id,
                                    CASE
                                        WHEN ISNULL(detail.checklist_number,0) = 0 THEN '-'
                                        ELSE CONVERT(CHAR,detail.checklist_number)
                                    END AS checklist_number_show,
                                    detail.checklist_number,
                                    detail.checklist_remark,
                                    detail.description,
                                    detail.worker_id,
                                    detail.emp_created,
                                    detail.id AS id_detail,
                                    detail.created_date AS created_date_detail,
                                    detail.id_ts_checklist_head AS id_ts_checklist_head,
                                    CONVERT(VARCHAR(5),
                                    ISNULL(detail.time_problem,CONVERT(VARCHAR(5), detail.created_date, 108)), 
                                    108) as time_problem,
                                    detail.checklist_qc_step,
                                    detail.checklist_checkbox_edit
                            FROM checklist_qc_head  head
                            LEFT JOIN mi.dbo.tb_timesheet_checklist_qc_detail detail ON head.id=detail.id_ts_checklist_head
                        ), tb_get_checklist_detail AS
                        (
                            SELECT 
                                        j.*,
                                        emp.emp_firstname_th,
                                        emp.emp_lastname_th,
                                        emp_app.emp_firstname_th as app_emp_firstname_th ,
                                        emp_app.emp_lastname_th as app_emp_lastname_th,
                                        CONVERT(VARCHAR(5), j.created_date_detail, 108) as time_created,
                                        CASE
                                            WHEN j.checklist_type_id = 0 THEN j.description
                                            ELSE detail.detail_name
                                        END AS detail_name,
                                        in_spec.[position]
                                FROM checklist_qc_head_detail j
                                LEFT JOIN mi.dbo.checklist_detail detail ON j.checklist_type_id = detail.detail_id
                                LEFT JOIN HRM.dbo.hrm_employee emp ON j.worker_id=emp.emp_id collate Thai_CI_AS 
                                LEFT JOIN HRM.dbo.hrm_employee emp_app ON j.emp_approved=emp_app.emp_id collate Thai_CI_AS 
                                LEFT JOIN mi.dbo.checklist_inspector in_spec ON  j.emp_approved = in_spec.emp_id
                                AND j.type_id = in_spec.type_id AND in_spec.status = 1
                        )
                                    
                        SELECT 
                                j.*,
                                CONVERT(VARCHAR(10), j.doc_date, 103) AS doc_date_real,
                                FORMAT( j.created_date, 'dd/MM/yyyy HH:mm:ss') as create_real,
                                mi.job_name,
                                m.machine_name,
                                CASE
                                    WHEN j.shift_id = 1 THEN 'กลางวัน'
                                    ELSE 'กลางคืน'
                                END AS shift_name,
                                machine_planning.quantity,
                                doc.doc_name
                        FROM tb_get_checklist_detail j 
                        LEFT JOIN mi.dbo.machine m ON j.machine_id= m.machine_id
                        LEFT JOIN mi.dbo.mi mi ON j.jobid= mi.jobid 
                        LEFT JOIN mi.dbo.machine_planning ON machine_planning.id = j.plan_id
                        LEFT JOIN mi.dbo.checklist_doc doc ON j.checklist_doc_id=doc.checklist_id 
                        ORDER BY j.time_problem ASC `;

        await connection.query(sql)
            .then(([data_detail]) => {
                res.detail = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}


const getChecklistCaseInPDFModel = async (req) => {
    //return req;
    const { doc_date, shift_id, machine_id, jobid, plan_id, type_id } = req
    let res = {}; //      
    let sql = '';
    try {
        sql = `;WITH tb_checklist_timesheet_head 
                        AS (
                                SELECT * FROM mi.dbo.checklist_timesheet_head 
                                WHERE doc_date = '${doc_date}' AND shift_id = '${shift_id}' 
                                AND machine_id in (SELECT j.machine_id FROM (
                                    SELECT plan_id_group FROM mi.dbo.machine_planning WHERE id='${plan_id}'
                                )a LEFT JOIN mi.dbo.machine_planning j on a.plan_id_group=j.plan_id_group)
                                AND job_id = '${jobid}'
                        ),
                        tb_get_detail_checklist AS
                        (
                                SELECT 
                                        head.*,
                                        detail.checklist_type_id,
                                        detail.checklist_remark,
                                        detail.checklist_val,
                                        detail.cause_val,
                                        detail.solve_problems_val,
                                        ISNULL(detail.checklist_doc_id,0) as checklist_doc_id
                                FROM tb_checklist_timesheet_head head
                                LEFT JOIN mi.dbo.checklist_timesheet_detail detail ON head.checklist_id = detail.checklist_id
                        ),
                        tb_get_checklist_type_name AS
                        (
                                SELECT a.*,d.* FROM tb_get_detail_checklist  a
                                LEFT JOIN mi.dbo.checklist_detail d ON a.checklist_type_id = d.detail_id
                                
                        )

                        SELECT 
                                j.*,
                                CONVERT(VARCHAR(10), j.doc_date, 103) AS doc_date_real,
                                FORMAT( j.created, 'dd/MM/yyyy HH:mm:ss') as create_real,
                                mi.job_name,
                                m.machine_name,
                                CASE
                                    WHEN j.shift_id = 1 THEN 'กลางวัน'
                                    ELSE 'กลางคืน'
                                END AS shift_name
                        FROM tb_get_checklist_type_name j 
                        LEFT JOIN mi.dbo.machine m ON j.machine_id= m.machine_id
                        LEFT JOIN mi.dbo.mi mi ON j.job_id= mi.jobid ORDER BY j.created DESC `;

        await connection.query(sql)
            .then(async ([data_detail]) => {
                let main_solve_problems = [];
                //let main_solve_problems_obj = {};
                for (const item of data_detail) {
                    let main_solve_problems_obj = {};
                    if (item.checklist_val == 0) {
                        main_solve_problems_obj.detail_name = item.detail_name;
                        main_solve_problems_obj.cause_val = item.cause_val;
                        main_solve_problems_obj.solve_problems_val = item.solve_problems_val;
                        main_solve_problems.push(main_solve_problems_obj)
                    }

                }
                res.main_checklist = data_detail
                res.main_solve_problems = main_solve_problems
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        const sql_machine_detail = `;WITH tb_checklist_timesheet_head AS (
                            SELECT * FROM mi.dbo.checklist_machine_detail WHERE machine_id = '${machine_id}'
                        ),
                        tb_get_detail_checklist AS (
                            SELECT j.*,doc.doc_name FROM tb_checklist_timesheet_head j
                            LEFT JOIN mi.dbo.checklist_doc doc ON j.checklist_id=doc.checklist_id
                        )

                        SELECT * FROM tb_get_detail_checklist`;

        await connection.query(sql_machine_detail)
            .then(async ([data_detail]) => {
                res.checklist_machine_detail = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}



const getChecklistPDFModel = async (req) => {
    //return req;
    const { doc_date, shift_id, machine_id, jobid, plan_id, type_id } = req
    let res = {}; //      
    let sql = '';
    try {

        sql = `;WITH tb_checklist_timesheet_head 
                        AS (
                                SELECT * FROM mi.dbo.checklist_timesheet_head 
                                WHERE doc_date = '${doc_date}' AND shift_id = '${shift_id}' 
                                AND machine_id = '${machine_id}' AND job_id = '${jobid}'
                        ),
                        tb_get_detail_checklist AS
                        (
                                SELECT 
                                        head.*,
                                        detail.checklist_type_id,
                                        detail.checklist_remark,
                                        detail.checklist_val,
                                        detail.cause_val,
                                        detail.solve_problems_val,
                                        ISNULL(detail.checklist_doc_id,0) as checklist_doc_id
                                FROM tb_checklist_timesheet_head head
                                LEFT JOIN mi.dbo.checklist_timesheet_detail detail ON head.checklist_id = detail.checklist_id
                        ),
                        tb_get_checklist_type_name AS
                        (
                                SELECT a.*,d.* FROM tb_get_detail_checklist  a
                                LEFT JOIN mi.dbo.checklist_detail d ON a.checklist_type_id = d.detail_id
                                
                        )

                        SELECT 
                                j.*,
                                g.checklist_group_name,
                                CONVERT(VARCHAR(10), j.doc_date, 103) AS doc_date_real,
                                FORMAT( j.created, 'dd/MM/yyyy HH:mm:ss') as create_real,
                                mi.job_name,
                                m.machine_name,
                                CASE
                                    WHEN j.shift_id = 1 THEN 'กลางวัน'
                                    ELSE 'กลางคืน'
                                END AS shift_name
                        FROM tb_get_checklist_type_name j 
                        LEFT JOIN mi.dbo.machine m ON j.machine_id= m.machine_id
                        LEFT JOIN mi.dbo.mi mi ON j.job_id= mi.jobid
                        INNER JOIN mi.dbo.checklist_group g ON g.checklist_group_id = j.checklist_group_id  
                        ORDER BY j.created DESC `;

        await connection.query(sql)
            .then(async ([data_detail]) => {
                let main_solve_problems = [];
                for (const item of data_detail) {
                    let main_solve_problems_obj = {};
                    if (item.checklist_val == 0) {
                        main_solve_problems_obj.detail_name = item.detail_name;
                        main_solve_problems_obj.cause_val = item.cause_val;
                        main_solve_problems_obj.solve_problems_val = item.solve_problems_val;
                        main_solve_problems_obj.detail_id = item.detail_id;
                        main_solve_problems.push(main_solve_problems_obj)
                    }

                }
                res.main_checklist = data_detail
                res.main_solve_problems = main_solve_problems
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        const sql_machine_detail = `;WITH tb_checklist_timesheet_head AS (
                            SELECT * FROM mi.dbo.checklist_machine_detail WHERE machine_id = '${machine_id}'
                        ),
                        tb_get_detail_checklist AS (
                            SELECT j.*,doc.doc_name FROM tb_checklist_timesheet_head j
                            LEFT JOIN mi.dbo.checklist_doc doc ON j.checklist_id=doc.checklist_id
                        )

                        SELECT * FROM tb_get_detail_checklist`;

        await connection.query(sql_machine_detail)
            .then(async ([data_detail]) => {
                res.checklist_machine_detail = data_detail
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })

        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const insertTimesheetChecklistQcModel = async (req, transaction) => {
    const { head, detail } = req;
    let DocTimesheet = {};
    let res = {};
    let data = await getDocTimesheetCheckListQcIdModel(head.header_id, head.type_id);
    DocTimesheet.doc_code = (data).doc_code;
    DocTimesheet.StatusSave = (data).StatusSave;
    DocTimesheet.MaxID = (data).MaxID;

    if (DocTimesheet.StatusSave == "N") { //ใช้แยกว่าเป็นการบันทึกครั้งแรกหรือไม่ ยัง มี = Y ไม่มี = N

        var sql = `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_head (
        jobid,
        ${head.type_id == 49 ? 'handwork_plan_id' : 'plan_id'},
        doc_date,
        shift_id,
        machine_id,
        type_id,
        doc_code,
        header_id
        )
        VALUES (
        '${head.jobid}',
        '${head.plan_id}',
        '${head.doc_date}',
        '${head.shift_id}',
        '${head.machine_id}',
        '${head.type_id}',
        '${DocTimesheet.doc_code}',
        '${head.header_id}')`;
        //console.log(sql);
        await connection.query(sql)
            .then(async () => {
                res.success = 1
            }).catch(async (err) => {
                res.success = 0
                res.data = err
            })

        if (res.success == 1) {
            if (detail.length > 0) {
                var sql_detail_insert = "";
                var Max_id = (await connection.query(`SELECT MAX(id) as Max_id FROM mi.dbo.tb_timesheet_checklist_qc_head  WHERE type_id = ${head.type_id}`))[0][0].Max_id
                for (const item of detail) {
                    sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (checklist_type_id, checklist_number, checklist_remark, checklist_doc_id, description, worker_id, doc_code, emp_created, id_ts_checklist_head, time_problem) 
                    VALUES (${item.checklist_detail_id},${item.checklist_number},'${(item.remark_checklist == "" ? "-" : item.remark_checklist.replace(/\'/g, ""))}',${item.checklist_doc_id},'${item.discription.replace(/\'/g, "")}','${item.worker_id}','${DocTimesheet.doc_code}','${head.emp_created}','${Max_id}',GETDATE());`;
                }
                await connection.query(sql_detail_insert)
                    .then(async () => {
                        res.success = 1
                    }).catch(async (err) => {
                        res.success = 0
                        res.data = err
                    })
            }
        }
    }
    if (DocTimesheet.StatusSave == "Y") { //ใช้เช็คว่า ถ้ามีบันทึกส่วน head แล้ว ต่อไปให้บันทึก เฉพาะ detail
        if (detail.length > 0) {
            var sql_detail_insert = "";
            for (const item of detail) {
                sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (checklist_type_id, checklist_number, checklist_remark, checklist_doc_id, description, worker_id, doc_code, emp_created, id_ts_checklist_head, time_problem) 
                VALUES (${item.checklist_detail_id},${item.checklist_number},'${(item.remark_checklist == "" ? "-" : item.remark_checklist.replace(/\'/g, ""))}',${item.checklist_doc_id},'${item.discription.replace(/\'/g, "")}','${item.worker_id}','${DocTimesheet.doc_code}','','${DocTimesheet.MaxID}',GETDATE());`;
            }
            await connection.query(sql_detail_insert)  //{(item.remark_checklist==""?"-":item.remark_checklist.replace(/\'/g, ""))
                .then(async () => {
                    res.success = 1
                }).catch(async (err) => {
                    res.success = 0
                    res.data = err
                })
        }
    }

    return res
}

const insertChecklistQcDiecutModel = async (req, transaction) => {
    const { header_id, type_id, col_times_json, row_detail_json } = req;
    let res = {};

    try {
        // 1. Get qc_code
        const data = await getDocTimesheetCheckListQcIdModel(header_id, type_id);
        const qc_code = data?.doc_code || null;

        // 2. Call insert procedure
        // ใน sp มีระบุ revision ของเอกสาร
        // ใน sp มีระบุเลข fm ของเอกสาร
        const sql = `EXEC mi.dbo.sp_insert_checklist_qc_diecut_head
            @header_id = ${header_id},
            @qc_code = '${qc_code}',
            @col_times_json = '${col_times_json.replace(/'/g, "''")}',
            @row_detail_json = '${row_detail_json.replace(/'/g, "''")}'`; // escape single quote

        await connection.query(sql);

        // 3. Get data again after insert
        const inserted = await getChecklistQcDiecutHeadByHeaderId(header_id); // ← คุณต้องมีฟังก์ชันนี้ไว้ดึงข้อมูลล่าสุด
        const detail_inserted = await getChecklistQcDiecutDetailByHeaderId(header_id);
        res.success = 1;
        res.head = inserted;
        res.detail = detail_inserted || [];

    } catch (err) {
        res.success = 0;
        res.error = err;
    }

    return res;
};

const updateChecklistQcDiecutRowMasterModel = async (req, transaction) => {
    const { header_id, row_detail_json } = req;
    let res = {};

    try {
        const sql = `UPDATE mi.dbo.tb_timesheet_checklist_qc_head SET row_detail_json = '${row_detail_json}' WHERE header_id = ${header_id}`;
        await connection.query(sql);

        const inserted = await getChecklistQcDiecutHeadByHeaderId(header_id);
        const detail_inserted = await getChecklistQcDiecutDetailByHeaderId(header_id);
        res.success = 1;
        res.head = inserted;
        res.detail = detail_inserted || [];

    } catch (err) {
        res.success = 0;
        res.error = err;
    }

    return res;
};

const insertChecklistQcDiecutDetailModel = async (req, transaction) => {
    const { header_id, doc_code, type_id, detail } = req;
    let res = {};

    try {
        const sql_delete = `DELETE d
        FROM mi.dbo.tb_timesheet_checklist_qc_detail d
        INNER JOIN mi.dbo.tb_timesheet_checklist_qc_head h ON d.doc_code = h.doc_code AND h.header_id = ${header_id}
        WHERE h.header_id = ${header_id};`;

        await connection.query(sql_delete);

        // 3. Get data again after insert
        if (detail && detail.length > 0) {
            for (const d of detail) {
                const sql_insert = `
                    INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail
                    (id_ts_checklist_head, doc_code, checklist_type_id, description, col_time_text, checklist_number, col_shift_id, unique_id)
                    VALUES (
                        (SELECT id FROM mi.dbo.tb_timesheet_checklist_qc_head WHERE header_id = ${header_id}),
                        '${doc_code}',
                        ${d.detail_id},
                        N'${d.detail_name.replace(/'/g, "''")}',
                        '${d.time}',
                        ${d.value},
                        ${d.shift_id},
                        '${d.unique_id}'
                    );
                `;
                await connection.query(sql_insert);
            }
        }
        const inserted = await getChecklistQcDiecutHeadByHeaderId(header_id);
        const detail_inserted = await getChecklistQcDiecutDetailByHeaderId(header_id);
        res.head = inserted;
        res.detail = detail_inserted || [];
        res.success = 1;
    } catch (err) {
        res.success = 0;
        res.error = err;
    }

    return res;
};

const updateChecklistQcDiecutHeadModel = async (req, transaction) => {
    const { header_id, problem_qty, emp_approved, created_by, status_approved } = req;
    let res = {};

    try {
        const sql = `UPDATE mi.dbo.tb_timesheet_checklist_qc_head 
                    SET 
                    qc_qty = ${problem_qty},
                    emp_approved = '${emp_approved}',
                    created_by = ${created_by},
                    status_approved = ${status_approved},
                    date_approved = getdate()
                    WHERE header_id = ${header_id}`;
        await connection.query(sql);

        const inserted = await getChecklistQcDiecutHeadByHeaderId(header_id);
        const detail_inserted = await getChecklistQcDiecutDetailByHeaderId(header_id);
        res.success = 1;
        res.head = inserted;
        res.detail = detail_inserted || [];

    } catch (err) {
        res.success = 0;
        res.error = err;
    }

    return res;
};

async function getChecklistQcDiecutHeadByHeaderId(header_id) {
    const sql = `SELECT
                a.*,
                CASE a.shift_id
                    WHEN 1 THEN 'กะกลางวัน'
                    WHEN 2 THEN 'กะกลางคืน'
                    ELSE ''
                END shift_name,
                b.job_name,
                c.emp_firstname_th + ' ' + c.emp_lastname_th created_name,
                d.emp_firstname_th + ' ' + d.emp_lastname_th emp_approved_name,
                CONCAT(
                    FORMAT(a.doc_date, 'dd/MM/'),
                    YEAR(a.doc_date) + 543
                ) AS doc_date_th,
                CONCAT(
                    FORMAT(a.created_date, 'dd/MM/'),
                    YEAR(a.created_date) + 543,
                    ' ',
                    FORMAT(a.created_date, 'HH:mm')
                ) AS created_date_th
                FROM
                mi.dbo.tb_timesheet_checklist_qc_head a
                LEFT JOIN mi.dbo.mi b ON a.jobid = b.jobid
                LEFT JOIN hrm.dbo.hrm_employee c ON CAST(c.emp_id AS nvarchar(20)) = a.created_by COLLATE Thai_CI_AS
                LEFT JOIN hrm.dbo.hrm_employee d ON CAST(d.emp_id AS nvarchar(20)) = a.emp_approved COLLATE Thai_CI_AS
                WHERE
                a.header_id = ${header_id}`;
    const result = await connection.query(sql);
    return result[0];
}

async function getChecklistQcDiecutDetailByHeaderId(header_id) {
    const sql = `SELECT 
                    A.checklist_type_id AS detail_id, 
                    A.description AS detail_name, 
                    A.col_time_text AS time, 
                    A.checklist_number AS value,
                    A.col_shift_id AS shift_id,
                    A.unique_id
                FROM mi.dbo.tb_timesheet_checklist_qc_detail A
                JOIN mi.dbo.tb_timesheet_checklist_qc_head B ON A.id_ts_checklist_head = B.id AND header_id = ${header_id}
                WHERE header_id = ${header_id}`;
    const result = await connection.query(sql);
    return result[0];
}

const getChecklistQcDiecutModel = async (req, transaction) => {
    let res = {};
    const { header_id } = req;
    const inserted = await getChecklistQcDiecutHeadByHeaderId(header_id);
    const detail_inserted = await getChecklistQcDiecutDetailByHeaderId(header_id);
    res.success = 1;
    res.head = inserted;
    res.detail = detail_inserted || [];
    return res;
}


const insertTimesheetChecklistQcHistoryModel = async (req, transaction) => {
    //return req;
    const { id_head, dataNotDelete, dataUpdatetime, leader_id, leader_id2 } = req;
    let res = {};
    let sql_detail_delete = ``;
    if (dataNotDelete !== undefined) {//กรณี remove ข้อมูลไม่หมด
        sql_detail_delete = `DELETE FROM mi.dbo.tb_timesheet_checklist_qc_detail WHERE id_ts_checklist_head = '${id_head}' AND id NOT IN (${dataNotDelete});`;
        for (const item of dataUpdatetime) {
            let sqlUpdatetime = `UPDATE mi.dbo.tb_timesheet_checklist_qc_detail 
                SET 
                time_problem = FORMAT(GETDATE(), 'yyyy-MM-dd') + ' ' + '${item.time_problem}'
                WHERE id = '${item.getIdDetail}'`;
            await connection.query(sqlUpdatetime);
        }
    } else { //กรณี remove ข้อมูลหมดจะลบ head ด้วย
        sql_detail_delete = `DELETE FROM mi.dbo.tb_timesheet_checklist_qc_detail WHERE id_ts_checklist_head = '${id_head}';
                             DELETE FROM mi.dbo.tb_timesheet_checklist_qc_head WHERE id = '${id_head}';`;
    }
    await connection.query(sql_detail_delete)  //{(item.remark_checklist==""?"-":item.remark_checklist.replace(/\'/g, ""))
        .then(async () => {
            res.success = 1
        }).catch(async (err) => {
            res.success = 0
            res.data = err
        })
    if (leader_id !== "") { //เช็คอัพเดตผู้อนุมัติ
        var sql = `UPDATE mi.dbo.tb_timesheet_checklist_qc_head 
        SET 
        status_approved = 1,
        emp_approved = '${leader_id}',
        date_approved = GETDATE()
        WHERE id = '${id_head}'`
        await connection.query(sql).then(async () => {
            res.success = 1

            if (leader_id2 !== "") { //กรณีมีเคส handwork อนุมัติ 2 คน
                var sql = `UPDATE mi.dbo.tb_timesheet_checklist_qc_head 
                SET 
                emp_approved_2 = '${leader_id2}'
        WHERE id = '${id_head}'`
                await connection.query(sql).then(async () => {
                    res.success = 1
                }).catch((err) => {
                    res.data = err
                })
            }

        }).catch((err) => {
            res.data = err
        })
    }


    return res
}
const getMaterialCaseInModel = async (req) => {
    const { act_code, plan_id_group, header_id } = req;
    // return req;
    let res = {};

    try {
        const sql = `SELECT DISTINCT 
                         a.id as plan_id,
                         b.machine_id,
                         mi.dbo.fn_get_material_insert_casein(${header_id}) as material_insert
                     FROM mi.dbo.machine_planning a 
                     LEFT JOIN mi.dbo.machine_planning_activity_sub b ON b.act_code = a.act_code 
                     AND b.machine_id = a.machine_id
                     WHERE a.act_code ='${act_code}' AND a.plan_id_group ='${plan_id_group}'
                     AND a.machine_id NOT IN ('58021','58051') ORDER BY b.machine_id `;
        await connection.query(sql)
            .then(async ([data_detail]) => {
                let ArrayData = [];
                let sql_material = ''
                for (const item of data_detail) {
                    let data_array = [];
                    let inIdMaterial = [];
                    let name_machine = ""
                    switch (item.machine_id) {
                        case '5801':
                            inIdMaterial.push(7);
                            name_machine = "เครื่องผ่านกาว";
                            break;
                        case '5802':
                            inIdMaterial.push(1, 2, 3, 4, 5);
                            name_machine = "เครื่องเข้าเล่ม";
                            break;
                        default:
                            break;
                    }

                    sql_material = `SELECT DISTINCT
                             a.material_type_id,
                             case a.material_type_id
                             when 1 then 'ผ้ามุ้ง'
                             when 2 then 'Glue G966'
                             when 4 then 'ผ้าคิ้ว'
                             when 3 then 'กระดาษติดสัน'
                             when 5 then 'Glue Dynopac'
                             when 6 then 'Glue ฉีดข้าง'
                             when 7 then 'Glue RB'
                             end  as material_type_name  
                     FROM mi.dbo.timesheet_master_material a WHERE a.type_id = 5 AND a.material_type_id IN (${inIdMaterial})`
                    await connection.query(sql_material)
                        .then(async ([data_material]) => {
                            res.material = data_material;
                            for (const item_mat of data_material) {
                                sql_get_materail_detail = `
                                 ;WITH header_id_insert AS (
                                     SELECT * FROM mi.dbo.timesheet_header_material WHERE header_id = '${header_id}'
                                 ),timesheet_master_material_resual AS (
                                     SELECT  
                                         a.*,
                                         k.material_id as material_id_insert,
                                         k.qty1,
                                         k.qty2,
                                         k.qty3 
                                     FROM mi.dbo.timesheet_master_material a 
                                     LEFT JOIN header_id_insert k ON a.material_id = k.material_id
                                     WHERE a.type_id = 5 AND a.material_type_id = '${item_mat.material_type_id}'
                                 ) 
                                 SELECT * FROM timesheet_master_material_resual
                             `;
                                // await connection.query(`SELECT  * FROM mi.dbo.timesheet_master_material a WHERE a.type_id = 5 AND a.material_type_id = '${item_mat.material_type_id}' `)
                                await connection.query(sql_get_materail_detail)
                                    .then(async ([data_material_detail]) => {
                                        data_detail = {
                                            material_type_id: item_mat.material_type_id,
                                            material_type_name: item_mat.material_type_name,
                                            material_detail: data_material_detail
                                        }
                                        data_array.push(data_detail);
                                    }).catch((err) => {
                                        res.success = 0
                                        res.msg = err
                                        return res
                                    })

                            }
                        }).catch((err) => {
                            res.success = 0
                            res.msg = err
                            return res
                        })
                    data =
                    {
                        machine_id: item.machine_id,
                        name_machine_material: name_machine,
                        material_insert: item.material_insert,
                        data_array
                    }
                    ArrayData.push(data)
                }
                res.material = ArrayData;
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const InsertMaterialCaseInModel = async (req, transaction) => {
    let res = {};
    const { insert } = req
    const sql_plans_casein = `
     ;WITH get_group_head  AS (
             SELECT group_running FROM mi.dbo.timesheet_header WHERE header_id = '${insert[0].header_id}'
     ), main  AS
     (
         SELECT p.header_id,p.group_running FROM get_group_head  a
         Left OUTER JOIN mi.dbo.timesheet_header p ON a.group_running = p.group_running
     )
     SELECT * FROM main`;
    await connection.query(sql_plans_casein)
        .then(async ([data_detail]) => {
            let arrayIDitem = [];
            let sqlInsert = '';
            for (const item of data_detail) {

                sqlDeleteHeaderID = `DELETE FROM mi.dbo.timesheet_header_material where header_id = ${item.header_id} `
                await connection.query(sqlDeleteHeaderID)
                    .then(async ([data]) => {
                        for (const item_insert of insert) {
                            sqlInsert = `
                             INSERT INTO mi.dbo.timesheet_header_material (header_id,material_id, qty1,qty2,qty3,unit1,unit2,unit3,remark)
                                 VALUES (
                                 '${item.header_id}',
                                 '${item_insert.getMaterialID}',
                                 ${item_insert.qty1},
                                 ${item_insert.qty2},
                                 ${item_insert.qty3},
                                 'mm.',
                                 'mm.',
                                 'mm.',
                                 'Case In')`;
                            await connection.query(sqlInsert)
                                .then(([dataDetail]) => {
                                    res.success = true
                                    res.message = 'Success'
                                })
                                .catch((err) => {
                                    res.success = false
                                    res.message = err
                                    return res
                                })
                        }
                    });
            }
            res.idArrayCasein = data_detail;
        }).catch((err) => {
            res.success = false
            res.message = err
        })

    return res
}

const getMaterialAtInsertCaseInModel = async (req) => {
    const { header_id } = req;
    // return req;
    let res = {};
    try {
        const sql = `	DECLARE @resual VARCHAR(100)=''
         ;WITH header_id_insert AS (
             SELECT * FROM mi.dbo.timesheet_header_material WHERE header_id = '${header_id}'
         ),get_type_material AS (
             SELECT k.material_type_id,a.header_id FROM header_id_insert a 
             LEFT JOIN ( SELECT * FROM mi.dbo.timesheet_master_material WHERE type_id = 5 ) k ON a.material_id = k.material_id
         ) 
 
         SELECT 
             a.*,
             case a.material_type_id
                 when 1 then 'ผ้ามุ้ง'
                 when 2 then 'Glue G966'
                 when 4 then 'ผ้าคิ้ว'
                 when 3 then 'กระดาษติดสัน'
                 when 5 then 'Glue Dynopac'
                 when 6 then 'Glue ฉีดข้าง'
                 when 7 then 'Glue RB'
             end  as material_type_name  
         FROM get_type_material a`;
        await connection.query(sql)
            .then(async ([data_detail]) => {
                res.material = data_detail;
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getDateCheckTimesheetModel = async (req) => {
    const { doc_date } = req;
    // return req;
    let res = {};
    try {
        const sql = `DECLARE @CurrentDateTime DATETIME = GETDATE()
                    DECLARE @CurrentHour INT = DATEPART(HOUR, @CurrentDateTime)

                    SELECT CONVERT(VARCHAR(10),CASE
                        WHEN @CurrentHour >= 8 AND @CurrentHour <= 23 THEN @CurrentDateTime
                        ELSE DATEADD(DAY, -1, @CurrentDateTime) -- Subtract a day for times between 0:00 and 7:59
                    END,121) AS ResultDate;`;
        await connection.query(sql)
            .then(async ([data_detail]) => {
                res.dateCheckTimesheet = data_detail;
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getTimeEndTimesheetItemModel = async (req) => {
    const { id } = req;
    // return req;
    let res = {};
    try {
        const sql = `SELECT ISNULL(CONVERT ( VARCHAR(5),endTime, 108),'') as timeend FROM mi.dbo.timesheet_item WHERE id = ${id}`;
        await connection.query(sql)
            .then(async ([data_detail]) => {
                res.timeend = data_detail;
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getLotColorModel = async (req) => {
    const { ink_value } = req;
    // return req;
    let res = {};
    try {
        const sql = `DECLARE @ink_type NVARCHAR(50) = '${ink_value}';
                    ;WITH item_expire AS (
                    SELECT
                        MAX(id) AS id,
                        item_code
                    FROM
                        PURCH.dbo.item_expire 
                    WHERE
                        (
                        @ink_type = 'comax' AND item_code IN ('201A41', '201A42', '201A43', '201A40')
                        )
                        OR (
                        @ink_type = 'toka' AND item_code IN ('201A88', '201A87', '201A89', '201A90', '201A80')
                        )
                        OR (
                        @ink_type = 'flint' AND item_code IN ('201C02', '201C03', '201C01', '201A96')
                        )
                         OR (
                        @ink_type = 'flint Bio' AND item_code IN ('201C02', '201C03', '201C01', '201A96')
                        )
                    GROUP BY
                        item_code
                    ),
                    tb_lot_color AS (
                    SELECT a.item_code, b.lot_number
                    FROM item_expire a
                    INNER JOIN PURCH.dbo.item_expire b ON a.id = b.id
                    )
                    -- Optionally, if you want to insert into a table variable or temporary table, uncomment the following line:
                    -- INSERT INTO @result
                    SELECT 
                    CASE 
                    WHEN item_code IN ('201A41', '201A88', '201C02') THEN 'C'
                    WHEN item_code IN ('201A42', '201A87', '201C03') THEN 'M'
                    WHEN item_code IN ('201A43', '201A89', '201C01') THEN 'Y'
                    WHEN item_code IN ('201A40', '201A90', '201A96') THEN 'K'
                    WHEN item_code IN ('201A80') THEN 'W'
                    ELSE '-'
                    END color_lot,
                    item_code, 
                    lot_number 
                    FROM tb_lot_color;`;
        await connection.query(sql)
            .then(async ([data_detail]) => {
                res.lot_color = data_detail;
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const getWrappingPaperModel = async (req) => {
    const { header_id } = req;
    // return req;
    let res = {};
    const sql = `SELECT  * FROM mi.[dbo].[timesheet_wrapping_paper] WHERE header_id = '${header_id}'`;
    await connection.query(sql)
        .then(async ([data_detail]) => {
            res.wrapping_paper = data_detail;
            res.success = 1
            res.msg = "success"
        }).catch((err) => {
            res.success = 0
            res.msg = err
        })
    return res
}

const InsertWrappingPaperModel = async (req, transaction) => {
    let res = {};
    const { paper_type, paper_qty, paper_unit_price, header_id } = req
    sqlDeleteHeaderID = `DELETE FROM mi.dbo.timesheet_wrapping_paper where header_id = ${header_id}`
    await connection.query(sqlDeleteHeaderID)
        .then(async ([data]) => {
            sqlInsert = `INSERT INTO mi.[dbo].[timesheet_wrapping_paper] (type_paper, paper_qty, header_id,unit_price)  
                            VALUES
                            (${paper_type},${paper_qty},'${header_id}',${paper_unit_price});`;
            await connection.query(sqlInsert)
                .then(([dataDetail]) => {
                    res.success = true
                    res.message = 'Success'
                })
                .catch((err) => {
                    res.success = false
                    res.message = err
                })
        });
    return res
}

const getTimesheetWorkerModel = async (req) => {
    const { header_id, timesheet_item_id } = req;
    // return req;
    let res = {};
    res.timesheet_worker_default = [];
    const sql_get_default = `SELECT
            0 AS RecordID,
            0 AS item_worker_id,
            machine_id AS team_id,
            0 AS worker_si,
            0 AS worker_mou,
            0 AS worker_sub,
            getdate() as time_stamp,
            0 AS item_id,
            0 AS minute_diff,
            pt.team_name 
        FROM
        mi.dbo.timesheet_header p 
        LEFT JOIN mi.dbo.planning_team pt ON p.machine_id = pt.team_id 
        WHERE
        header_id = '${header_id}'`;
    await connection.query(sql_get_default)
        .then(async ([data_detail]) => {
            res.timesheet_worker_default = data_detail;
        })
    const sql = `;WITH timesheet_worker_group  AS (
                    SELECT RecordID,team_id,header_id  FROM mi.dbo.timesheet_worker WHERE header_id = '${header_id}' and RecordID='${timesheet_item_id}' GROUP BY RecordID,team_id,header_id 
                ), main  AS
                (
                    SELECT a.RecordID,a.header_id,p.*,pt.team_name FROM timesheet_worker_group  a
                    LEFT JOIN mi.dbo.timesheet_item_worker p ON a.RecordID = p.item_id and a.team_id=p.team_id
                    LEFT JOIN mi.dbo.planning_team pt ON p.team_id = pt.team_id 
                )
                 SELECT a.*,h.machine_id FROM main a
                LEFT JOIN (SELECT header_id,machine_id FROM mi.dbo.timesheet_header WHERE header_id = '${header_id}') h ON a.header_id=h.header_id
                ORDER BY 
                CASE 
                    WHEN h.machine_id = a.team_id THEN 1
                    ELSE 0
                END DESC,
                a.time_stamp ASC `;
    await connection.query(sql)
        .then(async ([data_detail]) => {
            res.timesheet_item_worker = data_detail;
            res.timesheet_worker = [];
            let sql2 = `WITH timesheet_worker AS(
                    SELECT
                        a.emp_id,
                        a.RecordID,
                        a.team_id
                    FROM
                        mi.[dbo].[timesheet_worker]  a
                    WHERE
                        a.header_id = '${header_id}' AND a.RecordID = '${timesheet_item_id}'   
                    ),main AS (
                        SELECT 
                        a.*,
                        CASE 
                            WHEN emp.contract_type NOT IN (3,4,5) THEN '1'  --si
                            WHEN emp.contract_type IN (3,4) THEN '2'  --mou
                            ELSE '0'
                        END status_contract,
                        emp.emp_firstname_th,
                        emp.emp_lastname_th
                        FROM timesheet_worker a
                        LEFT JOIN HRM.dbo.hrm_employee emp ON CAST(a.emp_id AS NVARCHAR(20))=CAST(emp.emp_id AS NVARCHAR(20))
                    )
                    SELECT * FROM main `;
            await connection.query(sql2)
                .then(async ([data_detail]) => {
                    res.timesheet_worker = data_detail;
                })

            res.success = 1
            res.msg = "success"
        }).catch((err) => {
            res.success = 0
            res.msg = err
        })
    return res
}

const InsertSelectTeamModel = async (req, transaction) => {
    let res = {};
    const { insert, timesheet_item_id, header_id } = req

    let sqlDeleteItemWorker = `DELETE FROM mi.dbo.timesheet_item_worker where item_id = '${timesheet_item_id}' `
    await connection.query(sqlDeleteItemWorker)

    let sqlDeleteWorker = `DELETE FROM mi.dbo.timesheet_worker where header_id = '${header_id}' AND RecordID = '${timesheet_item_id}' `
    await connection.query(sqlDeleteWorker)

    let arrayIDitem = [];
    let sqlInsert = '';

    for (const item_insert of insert) {
        sqlInsert = `
        INSERT INTO mi.dbo.timesheet_item_worker (team_id,worker_si,worker_mou,worker_sub,item_id,time_stamp)
            VALUES (
            '${item_insert.team_id}',
            ${item_insert.txtWorkerSi},
            ${item_insert.txtWorkerMou},
            ${item_insert.txtWorkerSub},
            '${timesheet_item_id}',
            Getdate()
            )`;
        await connection.query(sqlInsert)
            .then(async ([dataDetail]) => {
                for (const worker_insert of item_insert.Array_timesheet_worker) {
                    sqlInsertWorker = `
                        INSERT INTO mi.dbo.timesheet_worker (header_id, emp_id,RecordID,team_id,status_contract)
                        VALUES (
                        '${header_id}',
                        ${worker_insert.emp_id},
                        '${timesheet_item_id}',
                        '${item_insert.team_id}',
                        '${worker_insert.status_contract}'
                        )`;
                    await connection.query(sqlInsertWorker)
                        .then(([dataDetail]) => {
                            res.success = true
                            res.message = 'Success'
                        })
                        .catch((err) => {
                            res.success = false
                            res.message = err
                            return res
                        })
                }
            })
            .catch((err) => {
                res.success = false
                res.message = err
                return res
            })
    }


    return res
}

const getOldHeaderTimesheetHandWorkModel = async (req, transaction) => {
    const { machine_id, plan_id } = req //machine_id == team_id
    const sql = `SELECT 
                    MAX( a.header_id ) AS header_id
                FROM
                    mi.dbo.timesheet_item a
                    JOIN mi.dbo.timesheet_header b ON a.header_id = b.header_id
                WHERE
                    a.endTime IS NULL 
                    AND b.from_mi3 = 1 
                    AND b.end_timesheet = 1 
                    AND b.machine_id = '${machine_id}' AND b.handwork_plan_id = '${plan_id}'`
    return await connection.query(sql)
        .then(([data]) => {
            return {
                success: true,
                data: data[0].header_id,
            }
        })
        .catch((err) => {
            return {
                success: false,
                data: err
            }
        })
}

const getDataMasterProcessAndTypeModel = async (req) => {
    const { header_id, timesheet_item_id } = req;
    let res = {};
    res.timesheet_handwork_type = [];
    res.timesheet_handwork_process = [];
    const sql_get_default = `SELECT * FROM mi.dbo.timesheet_handwork_type`;
    await connection.query(sql_get_default)
        .then(async ([data_detail]) => {
            res.timesheet_handwork_type = data_detail;
        })
    const sql = `SELECT
                a.*,
                g.handwork_type_id 
                FROM
                mi.dbo.timesheet_handwork_process a
                LEFT JOIN ( 
                    SELECT handwork_type_id, 
                            handwork_process_id 
                    FROM mi.dbo.timesheet_handwork_group_detail 
                    GROUP BY 
                        handwork_type_id, handwork_process_id 
                ) g ON a.handwork_process_id = g.handwork_process_id`;
    await connection.query(sql)
        .then(async ([data_detail]) => {
            res.timesheet_handwork_process = data_detail;
            res.success = 1
            res.msg = "success"
        }).catch((err) => {
            res.success = 0
            res.msg = err
        })
    return res
}

const getChecklistPrepareHandworkModel = async (req) => {
    const { getSelectedType, getSelectedProcess, header_id } = req;
    let res = {};
    res.checklist_handwork = [];
    res.check_data = [];

    const sql_check = `SELECT  checklist_id  FROM  mi.dbo.checklist_timesheet_head a where a.handwork_type_id = '${getSelectedType}' AND a.handwork_process_id = '${getSelectedProcess}' AND header_id='${header_id}'`;
    await connection.query(sql_check)
        .then(async ([data_detail]) => {
            res.check_data = data_detail;
        })

    const sql = `WITH handwork_group_detail AS(
                SELECT
                    a.handwork_detail_id
                FROM
                    mi.dbo.timesheet_handwork_group_detail  a
                WHERE
                    a.handwork_type_id = '${getSelectedType}' AND a.handwork_process_id = '${getSelectedProcess}'   
                ),main AS (
                    SELECT 
                    a.*,
                    chk.detail_name,
                    chk.must_be_remarked
                    FROM handwork_group_detail a
                    LEFT JOIN mi.dbo.timesheet_handwork_checklist_detail chk ON chk.handwork_detail_id=a.handwork_detail_id
                )
                SELECT * FROM main a  ORDER BY a.handwork_detail_id`;
    await connection.query(sql)
        .then(async ([data_detail]) => {
            res.checklist_handwork = data_detail;
            res.success = 1
            res.msg = "success"
        }).catch((err) => {
            res.success = 0
            res.msg = err
        })
    return res
}

const getDocTimesheetCheckListHandWorkPrepareIdModel = async (header_id, type_id, handwork_type_id) => {
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.doc_timesheet_checklist_prepare_handwork @header_id=${header_id},@type_id=${type_id},@handwork_type_id=${handwork_type_id}`))[0][0]
    res.doc_code = doc_code.GeneratedID
    return res
}


const insertChecklistPrepareHandworkModel = async (req, transaction) => {
    const { head, detail } = req;
    let res = {};
    let data = await getDocTimesheetCheckListHandWorkPrepareIdModel(head.header_id, head.type_id, head.handwork_type_id);
    doc_code = data.doc_code;
    try {
        const sql_insert_head = `INSERT INTO mi.dbo.checklist_timesheet_head (machine_id,shift_id,worker_id,worker_name,from_mi3,handwork_plan_id,job_id,doc_date,doc_code,type_id,handwork_process_id,handwork_type_id,header_id)
        VALUES ('${head.team_id}','${head.shift_id}','${head.worker_id}','${head.worker_name}',1,${head.handwork_pland_id},'${head.job_id}','${head.doc_date}','${doc_code}',${head.type_id},${head.handwork_process_id},${head.handwork_type_id},${head.header_id})`
        await connection.query(sql_insert_head).then(async () => {
            const sql_head_id = `SELECT max(checklist_id) AS maxid FROM mi.dbo.checklist_timesheet_head`
            await connection.query(sql_head_id).then(async (value) => {
                let checklist_daily_id = value[0][0].maxid
                for (const item of detail) {

                    let sql_insert_detail = `INSERT INTO mi.dbo.checklist_timesheet_detail 
                        (checklist_id, checklist_type_id, checklist_remark, checklist_val,description) 
                        VALUES ('${checklist_daily_id}',
                        '${item.handwork_detail_id}',
                        '${item.remark_checklist_handwork === "" ? "-" : item.remark_checklist_handwork}',
                        ${item.getCheckedData},
                        '${item.description}'
                        )`
                    await connection.query(sql_insert_detail)
                }
            })
        })
        return {
            success: true,
            data: 'บันทึกสำเร็จ'
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }
}


const getChecklistPrepareHistoryModel = async (header_id) => {
    let res = {};
    let sql = `WITH handwork_group_detail AS (
                    SELECT
                        a.checklist_id,
                        a.worker_id,
                        a.worker_name,
                        CONVERT ( VARCHAR ( 5 ), a.created, 108 ) AS time_head_created,
                        a.handwork_plan_id,
                        a.handwork_process_id,
                        a.handwork_type_id,
                        a.header_id
                    FROM
                        mi.dbo.checklist_timesheet_head a 
                    WHERE
                        header_id = '${header_id}' 
                    ),
                    handwork_process_type AS ( 
                        SELECT
                        a.*,
                        type.handwork_type_name,
                        pro.handwork_process_name
                        FROM handwork_group_detail a
                        LEFT JOIN mi.dbo.timesheet_handwork_type type ON a.handwork_type_id=type.handwork_type_id
                        LEFT JOIN mi.dbo.timesheet_handwork_process pro ON a.handwork_process_id=pro.handwork_process_id
                    )
                    
                    SELECT a.* FROM handwork_process_type a ORDER BY time_head_created`
    await connection.query(sql)
        .then(async ([data_head]) => {
            res.data_head = data_head;
            let data_array = [];
            for (const item of data_head) {
                sql_detail = `WITH handwork_detail AS (
                                SELECT
                                    a.checklist_id,
                                    a.checklist_type_id,
                                    a.checklist_remark,
                                    a.checklist_val,
                                    a.description,
                                    CONVERT ( VARCHAR ( 5 ), a.created, 108 ) AS time_created 
                                FROM
                                    mi.dbo.checklist_timesheet_detail a 
                                WHERE
                                    checklist_id = '${item.checklist_id}'
                                ),
                                handwork_checklist_detail AS (
                                    SELECT 
                                        a.*,
                                        ch.detail_name
                                    FROM handwork_detail a 
                                    LEFT JOIN mi.dbo.timesheet_handwork_checklist_detail ch ON a.checklist_type_id = ch.handwork_detail_id
                                ) 
                                
                                SELECT a.* FROM handwork_checklist_detail a ORDER BY a.time_created`;
                await connection.query(sql_detail)
                    .then(async ([data_detail]) => {
                        data_array.push(...data_detail);
                    }).catch((err) => {
                        res.success = 0
                        res.msg = err
                        return res
                    })
            }
            res.detail = data_array;
        }).catch((err) => {
            res.success = 0
            res.msg = err
            return res
        })

    return res
}


const updateDeleteChecklistPrepareHandworkModel = async (req, transaction) => {
    const { delete_data, updateUser } = req;
    let res = {};
    try {
        if (delete_data && delete_data.length > 0) {
            for (const id of delete_data) {
                let sqlDeleteItem = `
                    DELETE FROM mi.dbo.checklist_timesheet_head where checklist_id = '${id}';
                    DELETE FROM mi.dbo.checklist_timesheet_detail where checklist_id = '${id}';
                `
                await connection.query(sqlDeleteItem)
            }
        }
        if (updateUser.leader_id != "") {
            let sqlUpdateItem = `UPDATE mi.dbo.checklist_timesheet_head
                                SET leader_id = '${updateUser.leader_id}',leader_name = '${updateUser.leader_name}',leader_position='${updateUser.leader_position}',datetime_leader_approved=GETDATE()
                                WHERE header_id = '${updateUser.header_id}';`
            await connection.query(sqlUpdateItem)
        }
        return {
            success: true,
            data: 'บันทึกสำเร็จ'
        }
    } catch (err) {
        return {
            success: false,
            data: err
        }
    }
}

const getDocTimesheetCheckListQcIdNewModel = async (header_id, type_id) => { //รูปแบบ doc_code 241100001
    let res = {}
    const doc_code = (await connection.query(`EXEC mi.dbo.doc_timesheet_checklist_qc_new @header_id=${header_id},@type_id=${type_id}`))[0][0]
    res.doc_code = doc_code.GeneratedID
    res.StatusSave = doc_code.StatusSave
    res.MaxID = doc_code.MaxID
    return res
}


const insertChecklistQcHandworkModel = async (req, transaction) => {
    const { head, detail } = req;
    let DocTimesheet = {};
    let res = {};
    let data = await getDocTimesheetCheckListQcIdNewModel(head.header_id, head.type_id); //รูปแบบ doc_code 241100001
    DocTimesheet.doc_code = (data).doc_code;
    DocTimesheet.StatusSave = (data).StatusSave;
    DocTimesheet.MaxID = (data).MaxID;

    if (DocTimesheet.StatusSave == "N") { //ใช้แยกว่าเป็นการบันทึกครั้งแรกหรือไม่ ยัง มี = Y ไม่มี = N

        var sql = `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_head (
        jobid,
        handwork_plan_id,
        doc_date,
        shift_id,
        machine_id,
        type_id,
        doc_code,
        header_id
        )
        VALUES (
        '${head.jobid}',
        '${head.handwork_pland_id}',
        '${head.doc_date}',
        '${head.shift_id}',
        '${head.team_id}',
        '${head.type_id}',
        '${DocTimesheet.doc_code}',
        '${head.header_id}')`;
        //console.log(sql);
        await connection.query(sql)
            .then(async () => {
                res.success = 1
            }).catch(async (err) => {
                res.success = 0
                res.data = err
            })

        if (res.success == 1) {
            if (detail.length > 0) {
                var sql_detail_insert = "";
                var Max_id = (await connection.query(`SELECT MAX(id) as Max_id FROM mi.dbo.tb_timesheet_checklist_qc_head  WHERE type_id = ${head.type_id}`))[0][0].Max_id
                for (const item of detail) {
                    sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (checklist_number,description,worker_id,doc_code,id_ts_checklist_head,time_problem,checklist_qc_step,checklist_checkbox_edit) 
                    VALUES (${item.qty_checklist_handwork},'${item.qc_problems.replace(/\'/g, "")}','${item.worker_id}','${DocTimesheet.doc_code}','${Max_id}',GETDATE(),'${(item.step_qc == "" ? "-" : item.step_qc.replace(/\'/g, ""))}',${item.checkbox_qc});`;
                }
                await connection.query(sql_detail_insert)
                    .then(async () => {
                        res.success = 1
                    }).catch(async (err) => {
                        res.success = 0
                        res.data = err
                    })
            }
        }
    }
    if (DocTimesheet.StatusSave == "Y") { //ใช้เช็คว่า ถ้ามีบันทึกส่วน head แล้ว ต่อไปให้บันทึก เฉพาะ detail
        if (detail.length > 0) {
            var sql_detail_insert = "";
            for (const item of detail) {
                sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (checklist_number,description,worker_id,doc_code,id_ts_checklist_head,time_problem,checklist_qc_step,checklist_checkbox_edit) 
                VALUES (${item.qty_checklist_handwork},'${item.qc_problems.replace(/\'/g, "")}','${item.worker_id}','${DocTimesheet.doc_code}','${DocTimesheet.MaxID}',GETDATE(),'${(item.step_qc == "" ? "-" : item.step_qc.replace(/\'/g, ""))}',${item.checkbox_qc});`;
            }
            await connection.query(sql_detail_insert)  //{(item.remark_checklist==""?"-":item.remark_checklist.replace(/\'/g, ""))
                .then(async () => {
                    res.success = 1
                }).catch(async (err) => {
                    res.success = 0
                    res.data = err
                })
        }
    }

    return res
}

const getHandworkSummaryModel = async (team_id) => {
    let res = {}
    const sql = `SELECT * FROM mi.dbo.timesheet_get_handwork_summary('${team_id}')`;
    const summary = (await connection.query(sql))[0]
    res.result = summary
    res.status = 1
    return res
}

const getFGNameModel = async (jobid) => { // ใช้สำหรับ checklist qc / ตรวจสอบคุณภาพของ กลุ่มตัวอย่าง
    let res = {}
    const sql = `SELECT fg_id, fg_name FROM mi.dbo.mi_fg WHERE jobid = '${jobid}'`;
    const fg_data = (await connection.query(sql))[0]
    res.result = fg_data
    res.status = 1
    return res
}

const getLotNumberByItemCodeModel = async (item_code) => { // ใช้สำหรับ get lot number ตาม item code
    let res = {}
    const sql = `SELECT lot_number FROM PURCH.dbo.fn_get_lot_number_last_use('${item_code}')`;
    const data = (await connection.query(sql))[0]
    // console.log(lot_number);
    res.result = data[0]
    res.status = 1
    return res
}

const getTimesheetCoatingDataModel = async () => { // ใช้สำหรับ get ข้อมูลน้ำยาเคลือบของปุ่ม Sup ตรวจสอบสี
    let res = {}
    let coatingData = {}
    const sql_coating_type = `SELECT coating_type_id, coating_type_name FROM mi.dbo.timesheet_coating_type WHERE active_status = 1 AND doc_type = 'sup_check_color'`;
    const coating_type = (await connection.query(sql_coating_type))[0]
    coatingData.type = coating_type

    const sql_coating_brand = `SELECT 
                                    A.brand_id, 
                                    A.item_code,
                                    C.item_name,
                                    A.coating_type_id
                                FROM mi.dbo.timesheet_coating_brand A
                                JOIN mi.dbo.timesheet_coating_type B ON A.coating_type_id = B.coating_type_id
                                JOIN PURCH.dbo.item C ON C.item_code = A.item_code COLLATE Thai_CI_AS
                                WHERE B.active_status = 1 AND B.doc_type = 'sup_check_color'`;
    const coating_brand = (await connection.query(sql_coating_brand))[0]
    coatingData.brand = coating_brand

    res.result = coatingData
    res.status = 1
    return res
}

const getTimesheetOKUVCoatingDataModel = async () => { // ใช้สำหรับ get ข้อมูลที่ใช้ใน OK UV coating
    let res = {}
    let coatingData = {}
    const sql_coating_type = `SELECT coating_type_id, coating_type_name, doc_type FROM mi.dbo.timesheet_coating_type WHERE active_status = 1 AND doc_type = 'ok_uv'`;
    const coating_type = (await connection.query(sql_coating_type))[0]
    coatingData.type = coating_type

    const sql_coating_brand = `SELECT 
                                    A.brand_id, 
                                    A.item_code,
                                    C.item_name,
                                    A.coating_type_id
                                FROM mi.dbo.timesheet_coating_brand A
                                JOIN mi.dbo.timesheet_coating_type B ON A.coating_type_id = B.coating_type_id
                                JOIN PURCH.dbo.item C ON C.item_code = A.item_code COLLATE Thai_CI_AS
                                WHERE B.active_status = 1 AND B.doc_type = 'ok_uv'`;
    const coating_brand = (await connection.query(sql_coating_brand))[0]
    coatingData.brand = coating_brand

    res.result = coatingData
    res.status = 1
    return res
}

const getTimesheetOKOPPCoatingDataModel = async () => { // ใช้สำหรับ get ข้อมูลที่ใช้ใน OK OPP coating
    let res = {}
    let coatingData = {}
    const sql_coating_type = `SELECT coating_type_id, coating_type_name, doc_type FROM mi.dbo.timesheet_coating_type WHERE active_status = 1 AND doc_type = 'ok_opp'`;
    const coating_type = (await connection.query(sql_coating_type))[0]
    coatingData.type = coating_type

    const sql_coating_brand = `SELECT 
                                    A.brand_id, 
                                    A.item_code,
                                    C.item_name,
                                    A.coating_type_id
                                FROM mi.dbo.timesheet_coating_brand A
                                JOIN mi.dbo.timesheet_coating_type B ON A.coating_type_id = B.coating_type_id
                                JOIN PURCH.dbo.item C ON C.item_code = A.item_code COLLATE Thai_CI_AS
                                WHERE B.active_status = 1 AND B.doc_type = 'ok_opp'`;
    const coating_brand = (await connection.query(sql_coating_brand))[0]
    coatingData.brand = coating_brand

    res.result = coatingData
    res.status = 1
    return res
}

const getTimesheetOKSpotUVCoatingDataModel = async () => { // ใช้สำหรับ get ข้อมูลที่ใช้ใน OK Spot UV coating
    let res = {}
    let coatingData = {}
    const sql_coating_type = `SELECT coating_type_id, coating_type_name, doc_type FROM mi.dbo.timesheet_coating_type WHERE active_status = 1 AND doc_type = 'ok_spot_uv'`;
    const coating_type = (await connection.query(sql_coating_type))[0]
    coatingData.type = coating_type

    const sql_coating_brand = `SELECT 
                                    A.brand_id, 
                                    A.item_code,
                                    C.item_name,
                                    A.coating_type_id
                                FROM mi.dbo.timesheet_coating_brand A
                                JOIN mi.dbo.timesheet_coating_type B ON A.coating_type_id = B.coating_type_id
                                JOIN PURCH.dbo.item C ON C.item_code = A.item_code COLLATE Thai_CI_AS
                                WHERE B.active_status = 1 AND B.doc_type = 'ok_spot_uv'`;
    const coating_brand = (await connection.query(sql_coating_brand))[0]
    coatingData.brand = coating_brand

    res.result = coatingData
    res.status = 1
    return res
}

const getDocTimesheetCheckListQcSampleIdNewModel = async (header_id, type_id, machine_id, checklist_id, doc_code) => { //รูปแบบ doc_code 241100001
    let res = {}
    var data
    if (doc_code !== "") {
        data = (await connection.query(`SELECT id FROM mi.dbo.tb_timesheet_checklist_qc_head WHERE doc_code = '${doc_code}'`))[0][0]
        res.doc_code = doc_code;
        res.StatusSave = "Y";
        res.MaxID = data.id
    } else {
        data = (await connection.query(`EXEC mi.dbo.doc_timesheet_checklist_qc_sample_new @header_id=${header_id}, @type_id=${type_id}, @machine_id='${machine_id}', @checklist_id=${checklist_id}`))[0][0]
        res.doc_code = data.GeneratedID
        res.StatusSave = data.StatusSave
        res.MaxID = data.MaxID
    }
    return res
}

const insertChecklistQcHandworkSampleModel = async (req, transaction) => {
    const { head, detail } = req; let DocTimesheet = {};
    let res = {};
    let data = await getDocTimesheetCheckListQcSampleIdNewModel(head.header_id, head.type_id, head.machine_id, head.checklist_id, head.doc_code); //รูปแบบ doc_code 241100001
    DocTimesheet.doc_code = (data).doc_code;
    DocTimesheet.StatusSave = (data).StatusSave;
    DocTimesheet.MaxID = (data).MaxID;


    if (DocTimesheet.StatusSave == "N") { //ใช้แยกว่าเป็นการบันทึกครั้งแรกหรือไม่ ยัง มี = Y ไม่มี = N
        var sql = `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_head (
                doc_code,
                checklist_id,
                checklist_name,
                fm_rev_id,
                doc_date,
                extent,
                fg_id,
                fg_name,
                header_id,
                jobid,
                emp_approved,
                status_approved,
                type_id,
                machine_id,
                handwork_plan_id,
                qc_qty,
                shift_id,
                created_by
            )
            VALUES (
            '${DocTimesheet.doc_code}',
            ${head.checklist_id},
            '${head.checklist_name}',
            '${head.fm_rev_id}',
            '${head.doc_date}',
            ${head.extent},
            ${head.fg_id},
            '${head.fg_name.replace(/'/g, "''")}',
            ${head.header_id},
            '${head.jobid}',
            '${head.leader_emp_id}',
            ${head.status_approved},
            ${head.type_id},
            '${head.machine_id}',
            '${head.handwork_plan_id}',
            ${head.qty},
            '${head.shift_id}',
            '${head.worker_emp_id}'
        );`;
        //console.log(sql);
        await connection.query(sql)
            .then(async () => {
                res.success = 1
            }).catch(async (err) => {
                res.success = 0
                res.data = err
            })

        if (res.success == 1) {
            if (detail.length > 0) {
                var sql_detail_insert = "";
                var Max_id = (await connection.query(`SELECT MAX(id) as Max_id FROM mi.dbo.tb_timesheet_checklist_qc_head  WHERE machine_id = '${head.machine_id}'`))[0][0].Max_id
                for (const item of detail) {
                    sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (doc_code, id_ts_checklist_head, checklist_type_id, description, checklist_remark, checklist_checkbox_worker, checklist_checkbox_leader, checklist_doc_id)
                        VALUES ('${DocTimesheet.doc_code}','${Max_id}', ${item.checklist_detail_id}, '${item.checklist_detail_name}', '${item.remark.replace(/\'/g, "''")}', ${item.worker_check}, ${item.leader_check}, ${head.checklist_id});`;
                }
                await connection.query(sql_detail_insert)
                    .then(async () => {
                        res.success = 1
                    }).catch(async (err) => {
                        res.success = 0
                        res.data = err
                    })
            }
        }
    }
    if (DocTimesheet.StatusSave == "Y") { //ใช้เช็คว่า ถ้ามีบันทึกส่วน head แล้ว ต่อไปให้บันทึก เฉพาะ detail
        if (detail.length > 0) {
            var sql_detail_insert = "";
            var sql_del = `DELETE mi.dbo.tb_timesheet_checklist_qc_detail WHERE doc_code = '${DocTimesheet.doc_code}'`
            await connection.query(sql_del);
            var sql_update_head = ` UPDATE mi.dbo.tb_timesheet_checklist_qc_head
                                    SET 
                                        status_approved = ${head.status_approved},
                                        emp_approved = '${head.leader_emp_id}',
                                        date_approved = getDate()
                                    WHERE 
                                        doc_code = '${DocTimesheet.doc_code}';`
            await connection.query(sql_update_head);
            for (const item of detail) {
                sql_detail_insert += `INSERT INTO mi.dbo.tb_timesheet_checklist_qc_detail (doc_code, id_ts_checklist_head, checklist_type_id, description, checklist_remark, checklist_checkbox_worker, checklist_checkbox_leader, checklist_doc_id)
                    VALUES ('${DocTimesheet.doc_code}','${DocTimesheet.MaxID}', ${item.checklist_detail_id}, '${item.checklist_detail_name}', '${item.remark.replace(/\'/g, "''")}', ${item.worker_check}, ${item.leader_check}, ${head.checklist_id});`;
            }
            await connection.query(sql_detail_insert)  //{(item.remark_checklist==""?"-":item.remark_checklist.replace(/\'/g, ""))
                .then(async () => {
                    res.success = 1
                }).catch(async (err) => {
                    res.success = 0
                    res.data = err
                })
        }
    }

    if (res.success === 1) {
        res.data = await getChecklistQCSampleHistoryModel(head.header_id);
    }
    return res
}

const getChecklistQCSampleHistoryModel = async (header_id) => {
    //return req;
    let res = {};
    try {
        const sql_head = `SELECT * 
                    FROM mi.dbo.fn_get_checklist_qc_handwork_sample_head('${header_id}')
                    ORDER BY created_datetime;`;

        await connection.query(sql_head)
            .then(async ([data_head]) => {
                res.data = !data_head ? [] : data_head;
                for (const item of res.data) {
                    const sql_detail = `SELECT * FROM mi.dbo.fn_get_checklist_qc_handwork_sample_detail('${item.doc_code}')`;
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            // เก็บข้อมูลลงใน data ของแต่ละรายการใน res.data
                            item.detail = !data_detail ? [] : data_detail;
                        });
                }
            }).catch((err) => {
                res.success = 0
                res.msg = err
                return res
            })
        res.success = 1
        res.msg = "success"
        return res
    } catch (err) {
        res.success = 0
        res.msg = err
        return res
    }
}

const deleteChecklistQcHandworkSampleModel = async (req, transaction) => {
    const { doc_code, header_id } = req;

    let res = {};
    var sql_del_head = `DELETE mi.dbo.tb_timesheet_checklist_qc_head WHERE doc_code = '${doc_code}'`;
    var sql_del_detail = `DELETE mi.dbo.tb_timesheet_checklist_qc_detail WHERE doc_code = '${doc_code}'`;
    //console.log(sql);
    await connection.query(sql_del_head)
        .then(async () => {
            res.success = 1
        }).catch(async (err) => {
            res.success = 0
            res.data = err
        });
    await connection.query(sql_del_detail)
        .then(async () => {
            res.success = 1
        }).catch(async (err) => {
            res.success = 0
            res.data = err
        });

    if (res.success === 1) {
        res.data = await getChecklistQCSampleHistoryModel(header_id);
    }
    return res
}

const getChecklistByQcCodeModel = async (req) => {
    const { qc_code } = req;
    let res = { success: 1, qc_code };

    try {
        const headData = (await connection.query(`SELECT * FROM mi.dbo.fn_get_checklist_qc_timesheet_head('${qc_code}')`))[0];
        const pivotData = (await connection.query(`EXEC mi.dbo.sp_get_checklist_qc_timesheet_pivot_detail @qc_code = '${qc_code}'`))[0];
        const beforeStartData = (await connection.query(`EXEC mi.dbo.sp_get_checklist_qc_timesheet_before_start @qc_code = '${qc_code}'`))[0];
        const problemDetailData = (await connection.query(`EXEC mi.dbo.sp_get_checklist_qc_timesheet_detail_with_problem @qc_code = '${qc_code}'`))[0];

        res.headData = headData;
        res.pivotData = pivotData;
        res.beforeStartData = beforeStartData;
        res.problemDetailData = problemDetailData;

    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }

    return res;
};

const insertOKCoatingModel = async (req) => {
    const { plan_id, machine_id, machine_name, doc_date, jobid, header_id, shift_id } = req;
    let res = { success: 1 };
    try {
        const sql = `EXEC Production_logistics.dbo.sp_insert_ok_coating_head
                        @plan_id = ${plan_id},
                        @machine_id = '${machine_id}',
                        @machine_name = '${machine_name}',
                        @jobid = '${jobid}',
                        @header_id = ${header_id},
                        @doc_date = '${doc_date}',
                        @shift_id = ${shift_id};`;
        const rs = await connection.query(sql);
        res.success = 1;
        res.data = rs[0] || [];
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }
    return res;
};

const getOKCoatingHeadModel = async (req) => {
    const { header_id } = req;
    let res = { success: 1, header_id };

    try {
        const headData = (await connection.query(`SELECT 
            ok_sheet_id,
            ok_sheet_number,
            machine_id,
            machine_name,
            job_id,
            job_name,
            ae_emp_id,
            ae_emp_name,
            ok_doc_type_id,
            doc_title,
            fm_id,
            part_name,
            gsm,
            paper_wid,
            paper_len,
            machinecat,
            process_name,
            item_code,
            item_name,
            doc_date,
            created_date,
            paper_size,
            shift_name,
            operator_emp_id,
            operator_name,
            supervisor_emp_id,
            supervisor_name,
            rev  
        FROM 
            Production_logistics.dbo.fn_get_ok_coating_head(${header_id});`))[0];
        res.headData = headData;
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }

    return res;
};

const getOKCoatingChecklistModel = async (ok_sheet_id) => {
    let res = { success: 1, ok_sheet_id };

    try {
        const detail = (await connection.query(`SELECT
                B.checklist_id,
                B.checklist_name,
                ISNULL(C.checklist_value, 1) checklist_value
            FROM Production_logistics.dbo.ok_sheet A
            LEFT JOIN Production_logistics.dbo.ok_doc_type_checklist B ON A.ok_doc_type_id = B.ok_doc_type_id
            LEFT JOIN Production_logistics.dbo.ok_coating_checklist C ON C.ok_sheet_id = A.ok_sheet_id
            WHERE 
                1=1
                AND A.ok_sheet_id = ${ok_sheet_id}
                AND B.is_active <> 0;`))[0];
        res.data = detail;
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }

    return res;
};

const getOKCoatingSupervisorModel = async () => {
    let res = { success: 1 };

    try {
        const data = (await connection.query(`SELECT * FROM Production_logistics.dbo.fn_get_supervisor('2670048');`))[0];
        res.data = data;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }

    return res;
};

const getOKCoatingNumberModel = async (header_id) => {
    let res = { success: 1 };

    try {
        const data = (await connection.query(`SELECT COUNT(*) count_ok_sheet_number FROM Production_logistics.dbo.ok_sheet WHERE timesheet_header_id = ${header_id};`))[0];
        res.data = data[0];
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }

    return res;
};

const updateOKCoatingHeadModel = async (ok_coating) => {
    const { ok_sheet_id, supervisor_emp_id, supervisor_name, operator_emp_id, operator_name } = ok_coating;
    let res = {};
    try {
        const sql = `UPDATE Production_logistics.dbo.ok_sheet
        SET supervisor_emp_id = '${supervisor_emp_id}',
        supervisor_name = '${supervisor_name}',
        operator_emp_id = '${operator_emp_id}',
        operator_name = '${operator_name}'
        WHERE ok_sheet_id = ${ok_sheet_id}`;
        await connection.query(sql);
        res.success = 1;
        res.ok_sheet_id = ok_sheet_id;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }
    return res;
};

const insertOKCoatingDetailModel = async (ok_sheet_id, ok_sheet_number, ok_coating_detail) => {
    let res = {};
    try {
        const sql_del = `DELETE Production_logistics.dbo.ok_coating_detail WHERE ok_sheet_id = ${ok_sheet_id};`
        await connection.query(sql_del);
        for (const item of ok_coating_detail) {
            let sql = `INSERT INTO Production_logistics.dbo.ok_coating_detail (
                            ok_sheet_id,
                            ok_sheet_number,
                            field_name,
                            field_value,
                            field_number_value,
                            field_label,
                            field_type
                        ) VALUES (
                            ${ok_sheet_id},
                            '${ok_sheet_number}',
                            '${item.field_name}',
                            '${item.field_value}',
                            ${item.field_number_value},
                            N'${item.field_label}',
                            '${item.field_type}'
                        );`
            await connection.query(sql);
        }
        res.success = 1;
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }
    return res;
};

const insertOKCoatingChecklistModel = async (ok_sheet_id, ok_sheet_number, ok_coating_checklist) => {
    let res = {};
    try {
        const sql_del = `DELETE Production_logistics.dbo.ok_coating_checklist WHERE ok_sheet_id = ${ok_sheet_id};`
        await connection.query(sql_del);
        for (const item of ok_coating_checklist) {
            let sql = `INSERT INTO Production_logistics.dbo.ok_coating_checklist (
                            ok_sheet_id,
                            ok_sheet_number,
                            checklist_id,
                            checklist_name,
                            checklist_value
                        ) VALUES (
                            ${ok_sheet_id},
                            '${ok_sheet_number}',
                            '${item.checklist_id}',
                            '${item.checklist_name}',
                            ${item.checklist_value}
                        );`
            await connection.query(sql);
        }
        res.success = 1;
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }
    return res;
};

const getOKCoatingDataModel = async (req) => {
    const { ok_sheet_id } = req;
    let res = { success: 1, ok_sheet_id };

    try {
        const head = (await connection.query(`SELECT 
                                                    ok_sheet_id,
                                                    ok_sheet_number,
                                                    machine_id,
                                                    machine_name,
                                                    job_id,
                                                    job_name,
                                                    ae_emp_id,
                                                    ae_emp_name,
                                                    ok_doc_type_id,
                                                    doc_title,
                                                    fm_id,
                                                    part_name,
                                                    gsm,
                                                    paper_wid,
                                                    paper_len,
                                                    machinecat,
                                                    process_name,
                                                    item_code,
                                                    item_name,
                                                    doc_date,
                                                    FORMAT (created_date, 'dd/MM/yyyy HH:mm:ss') AS created_date,
                                                    CAST (CAST (paper_wid AS FLOAT) AS NVARCHAR (20)) + '" x ' + CAST (CAST (paper_len AS FLOAT) AS NVARCHAR (20)) + '"' AS paper_size,
                                                    CASE
                                                        shift_id
                                                        WHEN 1 THEN
                                                        'กะกลางวัน'
                                                        WHEN 2 THEN
                                                        'กะกลางคืน'
                                                        ELSE
                                                        ''
                                                    END AS shift_name,
                                                    operator_emp_id,
                                                    operator_name,
                                                    supervisor_emp_id,
                                                    supervisor_name,
                                                    rev
                                                    FROM
                                                    Production_logistics.dbo.ok_sheet
                                                    WHERE
                                                    ok_sheet_id = ${ok_sheet_id};`))[0];
        res.head = head;

        const detail = (await connection.query(`SELECT 
                                                        field_name,
                                                        field_value,
                                                        field_number_value,
                                                        field_label,
                                                        field_type
                                                FROM Production_logistics.dbo.ok_coating_detail
                                                WHERE ok_sheet_id = ${ok_sheet_id};`))[0];
        res.detail = detail;

        const checklist = (await connection.query(`SELECT 
                                                        checklist_id,
                                                        checklist_name,
                                                        checklist_value
                                                FROM Production_logistics.dbo.ok_coating_checklist
                                                WHERE ok_sheet_id = ${ok_sheet_id};`))[0];
        res.checklist = checklist;
    } catch (error) {
        res.success = 0;
        res.error = error.message || error;
    }
    return res;
};


const getOKSheetHeadModel = async (ok_sheet_id) => {
    let res = { success: 1, ok_sheet_id };
    try {
        const data = (await connection.query(`SELECT * FROM Production_logistics.dbo.fn_get_ok_sheet(${ok_sheet_id});`))[0];
        res.data = data;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }
    return res;
};

const getOKSheetStdModel = async (ok_sheet_id) => {
    let res = { success: 1, ok_sheet_id };
    try {
        const data = (await connection.query(`SELECT * FROM Production_logistics.dbo.fn_get_ok_sheet_std(${ok_sheet_id});`))[0];
        res.data = data;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }
    return res;
};

const getOKSheetUnitColorDensityModel = async (ok_sheet_id) => {
    let res = { success: 1, ok_sheet_id };
    try {
        const data = (await connection.query(`SELECT A.unit_no, unit_color, density_value
FROM Production_logistics.dbo.fn_get_ok_sheet_unit_color(${ok_sheet_id}) A
JOIN Production_logistics.dbo.fn_get_ok_sheet_density(${ok_sheet_id}) B ON B.unit_no = A.unit_no;`))[0];
        res.data = data;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }
    return res;
};

const getOKSheetEColorModel = async (ok_sheet_id) => {
    let res = { success: 1, ok_sheet_id };
    try {
        const data = (await connection.query(`SELECT * FROM Production_logistics.dbo.fn_get_ok_sheet_e_color(${ok_sheet_id});`))[0];
        res.data = data;
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }
    return res;
};
const getPartInfoModel = async (req) => {
    const { plan_id } = req
    let res = { success: 1 };

    try {
        const data = (await connection.query(`SELECT * FROM mi.dbo.fn_get_part_info(${plan_id});`))[0];
        res.data = data[0];
    } catch (error) {
        res.success = 0;
        res.data = [];
        res.error = error.message || error;
    }

    return res;
};

const getChecklistPrepareMachineModel = async (req) => {
    const { checklist_id } = req
    try {
        let res = {}
        const sql = `SELECT TOP
                1
                a.doc_code AS checklist_code,
                d.checklist_id,
                'แบบตรวจสอบการเตรียมความพร้อม' + e.doc_name AS doc_name,
                a.shift_id,
                CASE a.shift_id
                    WHEN 1 THEN 'กลางวัน'
                    WHEN 2 THEN 'กลางคืน'
                    ELSE '-'
                END shift_name,
                a.worker_id,
                a.worker_name,
                pos.pos_name worker_position,
                a.leader_id,
                a.leader_name,
                a.leader_position,
                CONVERT(NVARCHAR(20), a.created, 103) + ' ' + FORMAT(a.created, 'HH:mm') AS created,
                CONVERT(NVARCHAR(20), a.doc_date, 103) doc_date,
                b.jobid,
                c.job_name,
                b.partName AS part_name,
                a.machine_id,
                m.type_id,
                m.machine_name,
                a.fm_id
            FROM
                mi.dbo.checklist_timesheet_head a
                LEFT JOIN mi.dbo.machine_planning b ON a.plan_id = b.id
                LEFT JOIN mi.dbo.mi c ON b.jobid = c.jobid
                LEFT JOIN mi.dbo.machine m ON m.machine_id = a.machine_id
                LEFT JOIN mi.dbo.checklist_machine_detail d ON a.machine_id = d.machine_id
                LEFT JOIN mi.dbo.checklist_doc e ON d.checklist_id = e.checklist_id
                LEFT JOIN HRM.dbo.hrm_employee emp ON emp.emp_id = a.worker_id COLLATE THAI_CI_AI 
				LEFT JOIN HRM.dbo.hrm_position pos ON pos.pos_id = emp.position_id 
            WHERE
                a.checklist_id = ${checklist_id}
            ORDER BY
                a.checklist_id DESC `
        await connection.query(sql)
            .then(async ([data]) => {
                res.head = data.length > 0 ? data[0] : {}
                res.extension = {}

                res.detail = []
                if (data.length > 0) {
                    const sql_extension = `SELECT * FROM mi.dbo.checklist_timesheet_extension WHERE checklist_id = '${checklist_id}'`
                    await connection.query(sql_extension)
                        .then(([data_extension]) => {
                            res.extension = data_extension || {}
                        })
                    const sql_detail = `SELECT
                                        a.checklist_remark AS detail_remark,
                                        a.checklist_val AS detail_value,
                                        b.detail_name,
                                        b.checklist_group_id,
                                        c.checklist_group_name
                                    FROM
                                        mi.dbo.checklist_timesheet_detail a
                                        LEFT JOIN mi.dbo.checklist_detail b ON a.checklist_type_id = b.detail_id
                                        LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        a.checklist_id = '${checklist_id}'`
                    await connection.query(sql_detail)
                        .then(([data_detail]) => {
                            res.detail = data_detail
                        })
                    const sql_detail_with_problem = `SELECT
                                        a.checklist_remark AS detail_remark,
                                        a.checklist_val AS detail_value,
                                        b.detail_name,
                                        b.checklist_group_id,
                                        c.checklist_group_name,
                                        a.cause_val AS detail_problem,
                                        a.solve_problems_val AS detail_solution
                                    FROM
                                        mi.dbo.checklist_timesheet_detail a
                                        LEFT JOIN mi.dbo.checklist_detail b ON a.checklist_type_id = b.detail_id
                                        LEFT JOIN mi.dbo.checklist_group c ON b.checklist_group_id = c.checklist_group_id 
                                    WHERE
                                        a.checklist_id = '${checklist_id}'
                                        AND a.checklist_val = 0`
                    await connection.query(sql_detail_with_problem)
                        .then(([data_detail]) => {
                            res.detail_with_problem = data_detail
                        })
                }
            })
        res.success = true
        return res
    } catch (err) {
        return {
            head: "",
            detail: [],
            extension: {},
            success: false
        }
    }
}

module.exports = {
    getChecklistPaperIdModel,
    getMachineTypeModel,
    getMachinesModel,
    getWorkersModel,
    getPlansCaseInModel,
    getPlansModel,
    getPaperStatusModel,
    clearWorkerModel,
    insertHeaderCaseInModel,
    insertHeaderModel,
    getHeaderModel,
    insertTimesheetItemModel,
    insertTimesheetItemCaseInModel,
    updateQuantityModel,
    updateQuantityCaseInModel,
    getRepairItemModel,
    insertRepairRequestModel,
    insertChecklistWarningModel,
    checkFirstShiftModel,
    checkFirstShiftHandworkPackagingModel,
    updateRepairRequestAgainModel,
    getTotalRunningModel,
    updateTimesheetItemCaseInModel,
    updateTimesheetItemModel,
    getDepartmentModel,
    getMachineByDepartmentModel,
    getOkLimitColorDetailModel,
    insertOkLimitColorModel,
    getProblemModel,
    getChecklistLongModel,
    insertChecklistWarningWithMaRequestModel,
    insertChecklistModel,
    deleteTimesheetModel,
    deleteTimesheetCaseInModel,
    updateEndtimeItemCaseInModel,
    updateEndtimeItemModel,
    insertInkUsageModel,
    getTableOtTypeModel,
    deleteRequestOtModel,
    insertRequestOtModel,
    getChecklistSupModel,
    getOkSheetDetailModel,
    getOldHeaderTimesheetModel,
    getOldHeaderTimesheetCaseInModel,
    getDetailSupCheckColorModel,
    getPartnameSubModel,
    insertSupCheckColorDetailModal,
    insertOkSheetModel,
    addWorkerModel,
    getEmployeeModel,
    removeWorkerModel,
    getCheckerModel,
    checkWorkerRequestOtModel,
    checkEmployeeDataModel,
    checkHeaderIdModel,
    getDocumentMaintenanceMachineModel,
    insertTimesheetMaintenanceMachineModel,
    getMaintenanceMachineRequestWorkerModel,
    getTimesheetMaintenanceMachineModel,
    insertTimesheetMaintenanceMachineItemModel,
    updateEndtimeItemMaintenanceModel,
    endMaintenanceMachineModel,
    updateMaStatusModel,
    deleteMaWorkerModel,
    addMaWorkerModel,
    checkMaWorkerModel,
    checkMaEndTypeModel,
    getWorkingStatusWorkerModel,
    summaryWorkingStatus,
    insertChecklistQCModel,
    getChecklistModel,
    getChecklistOutsourceDetail,
    getChecklistMachineDetail,
    getChecklistQCHead,
    getChecklistQCDetail,
    getChecklistOutsourceIdModel,
    manageChecklistOutsourceModel,
    getChecklistOutsourceDetailNonUpdateModel,
    deleteChecklistQCModel,
    updateApprovedEmpIDChecklistQCModel,
    getChecklistPaperbfPrintModel,
    insertChecklistPaperModel,
    updateStatusPalletModel,
    getChecklistProcessPrintingModel,
    manageChecklistProcessPrintingModel,
    getOkSheetWebModel,
    getChecklistQcmodels,
    insertDocChecklistQcModel,
    getChecklistQCDbChecklistDetailModel,
    insertTimesheetChecklistQcModel,
    getChecklistQCHistoryModel,
    insertTimesheetChecklistQcHistoryModel,
    getChecklistCaseInPDFModel,
    getChecklistPDFModel,
    getMachinesModelCaseInModel,
    getMaterialCaseInModel,
    InsertMaterialCaseInModel,
    getMaterialAtInsertCaseInModel,
    getDateCheckTimesheetModel,
    getTimeEndTimesheetItemModel,
    getLotColorModel,
    InsertWrappingPaperModel,
    getWrappingPaperModel,
    getMachinesModelHandWorkModel,
    getPlansHandWorkModel,
    getTeamIDModel,
    insertHeaderHandworkModel,
    getTimesheetWorkerModel,
    InsertSelectTeamModel,
    getOldHeaderTimesheetHandWorkModel,
    getDataMasterProcessAndTypeModel,
    getChecklistPrepareHandworkModel,
    insertChecklistPrepareHandworkModel,
    getChecklistPrepareHistoryModel,
    updateDeleteChecklistPrepareHandworkModel,
    insertChecklistQcHandworkModel,
    getHandworkSummaryModel,
    getFGNameModel,
    insertChecklistQcHandworkSampleModel,
    getDocTimesheetCheckListQcSampleIdNewModel,
    getChecklistQCSampleHistoryModel,
    deleteChecklistQcHandworkSampleModel,
    getChecklistMachines,
    getHandworkWorkers,
    getTimesheetCoatingDataModel,
    getTimesheetOKUVCoatingDataModel,
    getTimesheetOKOPPCoatingDataModel,
    getTimesheetOKSpotUVCoatingDataModel,
    getLotNumberByItemCodeModel,
    getChecklistByQcCodeModel,
    insertChecklistQcDiecutModel,
    insertChecklistQcDiecutDetailModel,
    updateChecklistQcDiecutRowMasterModel,
    updateChecklistQcDiecutHeadModel,
    getChecklistQcDiecutModel,
    insertOKCoatingModel,
    updateOKCoatingHeadModel,
    insertOKCoatingDetailModel,
    insertOKCoatingChecklistModel,
    getOKCoatingHeadModel,
    getOKCoatingChecklistModel,
    getOKCoatingSupervisorModel,
    getOKCoatingNumberModel,

    getOKCoatingDataModel,
    getOKSheetHeadModel,
    getOKSheetStdModel,
    getOKSheetUnitColorDensityModel,
    getOKSheetEColorModel,
    
    getPartInfoModel,
    getChecklistPrepareMachineModel
}
