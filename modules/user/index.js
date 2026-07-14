const Router = require('express').Router()
const { saveUser, getProject, getMasterUser, datalistUser } = require('./user.controllers')

Router.post("/saveuser", async (req, res)=>{
    const data = await saveUser(req.body)
    res.send(data).status(200)
})

Router.get("/getproject", async (req, res)=>{
    const data = await getProject(req.query)
    res.send(data).status(200)
})

Router.get("/master/user", async (req, res)=>{
    const data = await getMasterUser(req.query)
    res.send(data).status(200)
})

Router.get("/datalist/user", async (req, res)=>{
    const data = await datalistUser(req.query)
    res.send(data).status(200)
})

module.exports = Router;