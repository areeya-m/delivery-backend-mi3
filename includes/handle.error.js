const fs = require('fs')
const moment = require('moment')

const catchError = (handler) => {
    return async (req, res, next) => {
        try {
            console.log("check error")
            await handler(req, res, next);
        } catch (error) {
            next(error);
        }
    };
};

const applyCatchError = (router) => {
    router.stack.forEach((layer) => {
        if (layer.route) {
            layer.route.stack.forEach((stack) => {
                stack.handle = catchError(stack.handle);
            });
        }
    });
};

const errorHandler = (err, req, res, next) => {
    const text = [moment().format('DD/MM/YYYY HH:mm:ss'), err?.toString(), `${JSON.stringify(err)}`]
    fs.writeFile('./logs/logs.txt', text?.join(' #### ') + '\n', { encoding: 'utf8', flag: 'a' }, function () { })
    res.status(500).json({ success: false, data: [], message: err })
}

module.exports = {
    applyCatchError,
    errorHandler
}