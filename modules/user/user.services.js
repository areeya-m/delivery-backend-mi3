const models = require('./user.models')

const isExpired = async (req)=>{
    const { user_account, authen } = req
    if(authen !== 'login'){
        if(user_account == "" || user_account === undefined){
            return false
        }
    }
    return true
}

const setUser = async (req)=>{
    let userData = ""
    const resUser = await models.getUserModel(req)
    if(resUser !== undefined){
        const resProject = await models.getProjectModel(resUser.emp_id)
        userData = {
            ... resUser,
            project: resProject,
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

const setProject = async (req)=>{
    const resMenu = await setMenu(req)
    const resMaster = await setMasterData(req)
    const res = { 
        menu: resMenu, 
        master: resMaster 
    }
    return res
}

const setMenu = async (req)=>{
    const resMenu = await models.getMenuModel(req)
    const menu_st = resMenu.filter((item)=>{ return item.menu_parent === 0 })
    let menu = []
    menu_st.forEach((parent) => {
        const menu_nd = resMenu.filter((item)=>{ return item.menu_parent === parent.menu_id })
        if(menu_nd.length > 0){
            let child_array = []
            menu_nd.forEach((child) => {
                child_array.push({
                    id: child.menu_id,
                    title: child.menu_name,
                    link: child.menu_link,
                })
            })
            menu.push({
                id: parent.menu_id, 
                title: parent.menu_name,
                link: child_array
            })
        }else{
            menu.push({
                id: parent.menu_id, 
                title: parent.menu_name,
                link: parent.menu_link,
                icon: parent.menu_icon,
            })
        }
    })
    return menu
}

const setMasterData = async (req)=>{
    let master_data = []
    const resMaster = await models.getMasterModel(req)
    for(let item of resMaster){
        const resMasterData = await models.getMasterDataModel({
            project_id: req.project_id,
            project_db: req.project_db,
            tb_master_name: item.tb_master_name,
        })
        master_data.push({
            master_id: item.master_id,
            master_tb_name: item.tb_master_name,
            master_description: item.master_description,
            master_data: resMasterData
        })
    }
    return master_data
}

module.exports = {
    isExpired, setUser, setProject, setMenu, setMasterData
}