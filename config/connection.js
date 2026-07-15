const { Sequelize } = require('sequelize')
const connection = new Sequelize('mi', 'timesheet_mi2', 'Mi@admin', {
    host: '192.168.5.10',
    dialect: 'mssql',
	logging: false,
    pool: {
        max: 5,
        min: 0,
        idle: 10000
   }
})

module.exports = connection