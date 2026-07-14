const Router = require('express').Router()
const controllers = require('./upload.controllers')
const services = require('./upload.services')
const path = require('path')

Router.post("/dr_template_upload", services.upload.single('dr-import'), async (req, res) =>{
    const data = await controllers.readDRTemplate(req.file.path)
    res.send(data).status(200)
})

Router.get('/file_download/:file_name', async (req, res) => {
    const data = await controllers.getAttachFile(req)
    const filePath = path.join(__dirname, '../../') + '/uploads/' + req.params.file_name
    data[0].isImage ? res.sendFile(filePath) : res.download(filePath)
})

Router.post("/file_upload", services.upload.single('file_attach'), async (req, res) =>{
    const data = await controllers.saveAttachFile(req)
    res.send(data).status(200)
})

Router.get('/ex_import', async (req, res) => {
    const filePath = path.join(__dirname, '../../') + '/uploads/dr-import/DR-Template.xlsx'
    res.download(filePath)
})

Router.delete("/file_remove/:id", async (req, res) =>{
    const data = await controllers.deleteAttachFile(req)
    res.send(data).status(200)
})

module.exports = Router