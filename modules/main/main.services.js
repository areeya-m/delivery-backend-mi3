const setLastedNumber = async (req)=>{
    let obj = { docPrefix: '', colName: '', tableName: '', dbName: '', otherWHEREClaus: '' }
    switch(req){
        case 'DR':
            obj.docPrefix = 'DR'
            obj.colName = 'dr_number'
            obj.tableName = 'tb_dr_head'
            obj.dbName = 'DR_DO'
            obj.otherWHEREClaus = `AND LEFT(dr_number, 2) = ''DR''`
        break
        case 'DO':
            obj.docPrefix = 'DO'
            obj.colName = 'do_number'
            obj.tableName = 'tb_do_head'
            obj.dbName = 'DR_DO'
            obj.otherWHEREClaus = `AND LEFT(do_number, 2) = ''DO''`
        break
        case 'EPD':
            obj.docPrefix = 'EPD'
            obj.colName = 'comp_id'
            obj.tableName = 'employeed_car_company'
            obj.dbName = 'mi'
            obj.otherWHEREClaus = `WHERE comp_id <> ''SIRI''`
        break
        case 'SUB':
            obj.docPrefix = 'SUB'
            obj.colName = 'vhid'
            obj.tableName = 'vehicle'
            obj.dbName = 'mi'
            obj.otherWHEREClaus = `WHERE vhid LIKE ''SUB%''`
        break
        case 'ROUTE':
            obj.docPrefix = 'R'
            obj.colName = 'route_id'
            obj.tableName = 'tb_do_vehicle'
            obj.dbName = 'DR_DO'
            obj.otherWHEREClaus = ''
        break
    }
    return obj
}

module.exports = {
    setLastedNumber
}