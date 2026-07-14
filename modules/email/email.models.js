const connection = require('../../config/connection')

const logEmailModel = async (req, transaction)=>{
    const log_email = JSON.stringify(req); 
    return await connection.query(
        `INSERT INTO AUTHEN.dbo.tb_log_email (log) VALUES ( N'${log_email}')`, 
        {transaction}
    )
    .then((data)=>{
        return true;
    })
    .catch((err)=>{
        return false;
    })
}

module.exports = { logEmailModel }