const { logEmailModel } = require('./email.models')

const logEmail = async (req)=>{
    const res = await logEmailModel(req);
    return res;
}

module.exports = {
    logEmail
}