var nodemailer = require("nodemailer");
const Email = require('email-templates');

//use api_key if defined, user pwd otherwise
var options = (process.env.SENDGRID_API_KEY) ?
	{
		service: 'sendgrid',
		auth: {
			user: 'apikey',
			pass: process.env.SENDGRID_API_KEY
		},
	} :
	{
		service: 'sendgrid',
		auth: {
			user: process.env.MAIL_USER,
			pass: process.env.MAIL_PASS
		}
	};
var transporter = nodemailer.createTransport(options);

const email = new Email({
	message: {
		from: process.env.MAIL_FROM
	},
	transport: transporter,
	htmlToText: false //Will use template we define for text  (text.pug of template folder)
});

module.exports.sendEmail = function(user, template, locals, callback){
	email
		.send({
			template: template,
			message: {
				to: user.email
			},
			locals: locals
		})
		.then(function(value) {
			// fulfillment
			callback(null, 'done');
		})
		.catch(function(error) {
			console.log(error);
			callback(error, null);
		});
};