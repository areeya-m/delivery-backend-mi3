const models = require('./user.models')
const services = require('./user.services')

const saveUser = async (req)=>{
    const res = await services.setUser(req)
    return res
}

const getProject = async (req)=>{
    const res = await services.setProject(req)
    return res
}

/*
const insertTb = async (req)=>{
    const res = await insertTbModel(req)
    return res
}

const insertTb2 = async (req)=>{
    const res = await insertTb2Model(req)
    return res
}
*/

module.exports = {
    saveUser, getProject
}