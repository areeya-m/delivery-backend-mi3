const connection = require('../../config/connection')

const getAttachFileModel = async (req)=>{
    let top = ""
    let where_clause = ""
    if(req.method === "POST"){
        top = `TOP 1`
    }
    if(req.method === "GET" && req.query.dr_number){
        where_clause = `AND dr_number = '${req.query.dr_number}'`
    }
    if(req.method === "GET" && req.params.file_name){
        where_clause = `AND file_name = '${req.params.file_name}'`
    }
    if(req.method === "DELETE" && req.params.id){
        where_clause = `AND id = ${req.params.id}`
    }
    const sql = `
        SELECT ${top} * FROM DR_DO.dbo.tb_dr_attachment WHERE 1=1 ${where_clause} ORDER BY created DESC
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

const saveAttachFileModel = async (req, transaction) => {
    const sql = `
        INSERT INTO DR_DO.dbo.tb_dr_attachment (dr_number, file_name, original_name, file_path)
        VALUES ( '${req.body.dr_number !== "AUTO" ? req.body.dr_number : ''}', '${req.file.filename}', N'${decodeURIComponent(req.body.original_filename)}',  N'${req.file.destination}${req.file.filename}' )
    `
    return await connection.query(sql, {transaction})
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return false
    })
}

const updateAttachFileModel = async (req, transaction) => {
    let sql = ""
    req.file_id.forEach(id =>{
        sql += `
            UPDATE DR_DO.dbo.tb_dr_attachment
            SET dr_number = '${req.dr_number}'
            WHERE id = ${id}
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

const deleteAttachFileModel = async (req)=>{
    const sql = ` DELETE DR_DO.dbo.tb_dr_attachment WHERE id = ${req.id} `
    return await connection.query(sql)
    .then(()=>{
        return true
    })
    .catch((err)=>{
        return {
            success: false,
            message: err
        }
    })
}

module.exports = {
    getAttachFileModel, saveAttachFileModel, updateAttachFileModel, deleteAttachFileModel
}