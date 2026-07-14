const { isExpired, setUser } = require('../modules/user/user.services')

const authentication = (req, res, next)=>{
    if(isExpired(req.headers) === false){
        return res.json({
            success: false, 
            message: 'Not login.'
        })
    }
    console.log('Authened')
    next()
}

module.exports = {
    authentication
}