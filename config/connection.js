const { Sequelize } = require('sequelize')
const connection = new Sequelize('AUTHEN', 'mi', 'miadmin', {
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