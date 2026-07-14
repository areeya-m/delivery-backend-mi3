const connection = require('../config/connection')

const permission = (req, res, next)=>{
    if(!true){
        return res.json({
            success: false, 
            message: 'Not allowed.'
        })
    }
    next()
}
/*
const userPermission = async (req, res)=>{
    let sql = null
    const { project_id, emp_id, group_user } = req
    sql = `SELECT USER_MENU.* FROM DR_DO.dbo.USER_AUTHORIZE 
        INNER JOIN DR_DO.dbo.USER_MENU ON USER_MENU.MENU_ID = USER_AUTHORIZE.MENU_ID
        WHERE USER_AUTHORIZE.USER_GROUP_ID = ${group_user}`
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

    SELECT
        project.project_id,
        project.project_name,
        project.project_db_name,
        group_user.group_user_id,
        group_user_member.user_id,
        group_user_member.emp_id
    FROM AUTHEN.dbo.project
    INNER JOIN AUTHEN.dbo.group_user ON group_user.project_id = project.project_id
    INNER JOIN AUTHEN.dbo.group_user_member ON group_user_member.group_user_id = group_user.group_user_id
    WHERE project.project_id = 1097
    AND group_user.group_user_id = 1353
    AND group_user_member.emp_id = '2563006'

    if(!true){
        return res.json({
            success: false, 
            message: 'Not allowed.'
        })
    }
}
*/

// user permisson from db
const userActionPermission = [false, true, true]

const isInsertPermission = ()=>{
    return userActionPermission[0];
}

const isUpdatePermission = ()=>{
    return userActionPermission[1];
}

const isDeletePermission = ()=>{
    return userActionPermission[2];
}

module.exports = {
    permission, isInsertPermission, isUpdatePermission, isDeletePermission
}