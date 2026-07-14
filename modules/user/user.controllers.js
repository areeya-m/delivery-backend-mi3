const models = require('./user.models')
const services = require('./user.services')

const saveUser = async (req)=>{
    let userData = await models.getUserModel(req)
    if(typeof userData !== 'undefined'){
            userData = { ...userData,
                authen_mi3: userData.emp_id === userData.emp_id_mi3 ? true : false,
                project: await models.getProjectModel(userData.emp_id),
                badge: 16,
                notifications: [
                    {
                        "message": "5 new messages",
                        "time": "3 mins"
                    },
                    {
                        "message": "8 friend requests",
                        "time": "12 hours"
                    },
                    {
                        "message": "3 new reports",
                        "time": "2 days"
                    }
                ]
            }
    }
    return userData
}

const getProject = async (req)=>{
    //const resMenu = await models.getMenuModel(req)
    //console.log(resMenu)
    const menu = await services.setMenu(req)
    const resMaster = await models.getMasterModel(req)
    let master_data = []
    if(resMaster.length > 0){
        for(let item of resMaster){
            master_data.push({
                master_id: item.master_id,
                master_tb_name: item.tb_master_name,
                master_description: item.master_description,
                master_data: await models.getMasterDataModel({
                    project_id: req.project_id,
                    project_db: req.project_db,
                    tb_master_name: item.tb_master_name,
                })
            })
        }
    }
    return { 
        menu: menu, 
        master: master_data 
    }
}

const getMasterUser = async (req)=>{
    const res = await models.getMasterUserModel(req)
    return res
}

const datalistUser = async (req)=>{
    const res = await models.datalistUserModel(req)
    return res
}

module.exports = {
    saveUser, getProject, getMasterUser, datalistUser
}