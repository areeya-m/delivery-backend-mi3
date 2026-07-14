const nodemailer = require('nodemailer')

const options = {
	email: 'mi-mail-robot@sirivatana.onmicrosoft.com',
	pass: 'Qol99124'
}

const transporter = nodemailer.createTransport({
	host: 'smtp.office365.com',
	port: 25,
	auth: {
		user: options.email,
		pass: options.pass
	}
	/*,
	secure: false,
	secureConnection: false,
	rateDelta: 3000,
	rateLimit: 1,
	tls: {
		ciphers:'SSLv3'
	}
	*/
})

module.exports = {
	transporter, options
}
