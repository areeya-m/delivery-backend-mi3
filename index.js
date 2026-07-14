const express = require('express')
const app = express()
const cors = require('cors')
const path = require('path')
const bodyParser = require('body-parser')
const config = require('config')
const data = config.get('data')
const PORT = config.get('data').PORT
const moment = require('moment')
// const LocalStorage = require('node-localstorage').LocalStorage
// localStorage = new LocalStorage('./scratch')

const { authentication } = require('./permission/authentication')
const permission = require('./permission/permission')
const mainModule = require('./modules/main')
const uploadModule = require('./modules/upload')
const emailModule = require('./modules/email')
const userModule = require('./modules/user')
const deliveryModule = require('./modules/delivery')
const timesheetModule = require('./modules/timesheet')
const plModule = require('./modules/pl')
const schedulerModule = require('./modules/scheduler')
const masterPlanModule = require('./modules/masterplans')
const { applyCatchError, errorHandler } = require('./includes/handle.error')

app.locals = { data }
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'public'))
app.use(express.json())
app.use(cors())
app.use(express.static(path.join(__dirname, 'public')))
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({
    extended: true,
    limit: '10mb',          // เพิ่มขนาดข้อมูลสูงสุด
    parameterLimit: 100000    // เพิ่มจำนวนพารามิเตอร์ที่รองรับ
}))
app.use(authentication)
app.set('trust proxy', true)

applyCatchError(timesheetModule)
applyCatchError(deliveryModule)

app.use("/main", mainModule)
app.use("/upload", uploadModule)
app.use('/email', emailModule)
app.use("/user", userModule)
app.use("/delivery", deliveryModule)
app.use("/timesheet", timesheetModule)
app.use('/timesheet/templates', express.static(path.join(__dirname, 'modules', 'timesheet', 'templates')));
app.use("/pl", plModule)
app.use("/scheduler", schedulerModule)
app.use("/masterplans", masterPlanModule)
app.use(errorHandler)


app.get("/", (req, res)=>{
    res.send('API-MI3 Connected')
})

app.listen(PORT, ()=>{
    console.log('server is running on '+PORT)
})