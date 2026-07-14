const multer = require('multer')
const moment = require('moment')
const path = require('path')
const XLSX = require('xlsx')
const fs = require('fs')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
            if(file.fieldname == 'file_attach'){
                cb(null, 'uploads/')
            }
            if(file.fieldname == 'dr-import'){
                cb(null, 'uploads/dr-import/')
            }
        },
    filename: async (req, file, cb) => {
        if(file.fieldname == 'file_attach'){
            const uniqueFilename = await setUniqueFileName()
            const extension = await setFileExtension(file.originalname)
            //const uniqueFilename = Date.now() + '-' + Math.round(Math.random() * 1E9)
            cb(null, uniqueFilename + extension)
        }
        if(file.fieldname == 'dr-import'){
            const extension = await setFileExtension(file.originalname)
            cb(null, file.originalname + extension)
        }
    }
})

const upload = multer({ storage })
const setFileExtension = async (req)=> (path.extname(req))
const setMethodResponse = async (req)=> ( ['.jpg','.jpeg','.png','.gif'].includes(req) )
const setUniqueFileName = async ()=> (moment().format('YYYYMMDD_HHmmss'))

const removeFile = async (file) => {
    if(!file.file_path){
        return {
            success: false,
            message: 'Error! Missing file path.'
        }
    }
    return new Promise((res, rej) => {
        fs.unlink(file.file_path, (error) => {
            if(error){
                res({
                    success: false,
                    message: `Error! Can't remove this file.`
                })//console.log("unlink", file.file_path, error)
            }else{
                res({
                    success: true,
                    message: 'File removed.'
                })
            }
        })
    })
}
const readDRTemplate = async (filePath) => {
    
    try {
        const objKeyData = [
            'job_id', 'delivery_type_id', 'request_work_type_id', 'dr_item_name', 'dr_item_quantity',
            'delivery_date', 'delivery_time', 'delivery_place', 'contact_person', 'contact_number',
            'with_invoice', 'remark', 'created_emp_id'
        ]
        const jsonDataWS = []
        const workbook = XLSX.readFile(filePath)
        for(let i = 0; i < workbook.SheetNames.length; i++){
            const sheetName = workbook.SheetNames[i]
            const sheet = workbook.Sheets[sheetName]
            let jsonData = XLSX.utils.sheet_to_json(sheet)
            jsonData = jsonData.map(row => {
                const cleanedRow = {}
                Object.keys(row).forEach((key, index) => {
                    cleanedRow[objKeyData[index]] = row[key].toString()
                })
                return cleanedRow
            })
            jsonDataWS.push({
                work_sheet_tab: i + 1,
                work_sheet_tab_name: sheetName,
                work_sheet_data: jsonData
            })
        }
        return jsonDataWS
    } catch (error) {
        throw new Error(`Error processing Excel file: ${error.message}`)
    }
}

module.exports = {
    upload,
    removeFile, setFileExtension, setMethodResponse, setUniqueFileName,
    readDRTemplate
}