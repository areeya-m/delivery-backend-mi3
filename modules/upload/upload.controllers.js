const uploadModels = require('./upload.models')
const uploadServices = require('./upload.services')
const deliveryControllers = require('../delivery/delivery.controllers')

const getAttachFile = async (req)=>{
    const res = await uploadModels.getAttachFileModel(req)
    if(req.params){
        const extension = await uploadServices.setFileExtension(req.params.file_name)
        res[0].isImage = await uploadServices.setMethodResponse(extension)
    }
    return res
}

const saveAttachFile = async (req)=>{
    const save = await uploadModels.saveAttachFileModel(req)
    const res = await uploadModels.getAttachFileModel(req)
    return res
}

const deleteAttachFile = async (req)=>{
    const file = await uploadModels.getAttachFileModel(req)
    const res = await uploadServices.removeFile(...file)
    const db = res.success ? await uploadModels.deleteAttachFileModel(...file) : Promise.resolve(true)
    return res
}

const readDRTemplate = async(filePath)=>{
    
    const jsonDR = await uploadServices.readDRTemplate(filePath)
    const res = await deliveryControllers.importTempDR(jsonDR)
    return {
        success: res.success,
        imported: res.imported,
        data: res.data,
    }
}

module.exports = {
    getAttachFile, saveAttachFile, deleteAttachFile, readDRTemplate
}