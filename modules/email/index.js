const Router = require('express').Router()
const { transporter, options } = require('../../config/email')
const { logEmail } = require('./email.controllers')


Router.get('/test_send', async (req, res)=>{
    const mailOptions = {
        from: options.email,
        to: "programmer@sirivatana.co.th", //concat string
        subject: "ทดสอบส่ง Email",
        html: "<h1>Send Email ....</h1>",
        attachments: []
    }
    const data = await logEmail(mailOptions)
    transporter.sendMail(mailOptions)
    .then((info) => {
        res.json({ 
            status: '200',
            info: info.response,
            inserted: data,
        });
    })
    .catch((error) => {
        console.error(error)
    });
 
});

Router.post('/send', async (req, res)=>{
    const { to, subject, body, attachments } = req.body
    const mailOptions = {
        from: options.email,
        to: to.toString(),
        subject: subject,
        html: body,
        attachments: attachments
    }
    const data = await logEmail(mailOptions)
    transporter.sendMail(mailOptions)
    .then((info) => {
        res.json({ 
            status: '200',
            info: info.response,
            inserted: data,
        });
    })
    .catch((error) => {
        console.error(error)
    });
 
});

module.exports = Router
