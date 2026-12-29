const async = require('async');
const crypto = require('crypto');
require('dotenv').config();
const logger = require('../lib/logger');
const mongoose = require('mongoose');
const Report = mongoose.model('Report');
const ReorientationError = require('../lib/ReorientationError');
const errorCodes = require('../lib/errorCodes');
const utils = require('../lib/utils');
const dateFormat = require('../lib/utilsDate').dateFormat;
const fs = require('fs');
const path = require('path');
const exclusionBlocManager = require('../lib/exclusionBlocManager');
const complaintManager = require('../lib/complaintManager');
const complaintCategories = require('../lib/complaintCategories');
const rdvManager = require('../lib/rdvManager');
const Docxtemplater = require('docxtemplater');
const PizZip  = require('pizzip');
const moment = require('moment-timezone');
const api2pdf = require('api2pdf');
const he = require('he'); //HTML entity encoder/decoder


/**
 * Prepare doc content and return it.
 *
 * @param {any} content Document template.
 * @param {any} data Data to inject in the document.
 */
function prepareDocument(content, data) {
	const zip = new PizZip(content);
	const doc = new Docxtemplater(zip, {
		paragraphLoop: true,
		linebreaks: false
	});
	return (doc);
}

/**
 * Handles requests to download the whole medical algorithm as a Word (DOCX) file.
 *
 * @param {Request} req Express' request obejct.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.complaintExport = (req, res, next) => {
	const locale = req.query.locale || req.i18n.getLocale();
	const excludeCIs = (req.query.excludeCIs === undefined || req.query.excludeCIs.toLowerCase() === 'false' ? false : true);
	const withoutCIs = excludeCIs ? '-' + req.i18n.__('_COMMOM_WITHOUTCIS') : '' ;

	async.parallel([
		function obtainExclusionBlocks(callback) {
			exclusionBlocManager.getAllExclusionBlockDetails(locale, true, callback);
		},
		function obtainComplaints(callback) {
			complaintManager.getLocalizedComplaints(locale, callback);
		}
	], (err, results) => {
		let i, j;
		const appName = process.env.NEW_RELIC_APP_NAME;
		if (appName === undefined || appName === null) {
			logger.error('[Exports] Missing or empty env variable: New_RELIC_APP_NAME');
			const e = new Error('Export error: Bad configuration.');
			e.status = 500;
			next(e);
		} else if (!appName.includes("-local") && !appName.includes("-ci")){
			res.status(404);
			next();
		}
		else {
			if (err) {
				logger.error(`[Exports] Unable to obtain complaints or exclusion blocs: ${err}`);
				err.status = 500;
				next(err);
			} else {
				// prepare data, have CIs in an object easier for doc.render, also and Complaint Category
				const exclusionBlocs = results[0].filter(bloc => bloc.blocId !== 7 && bloc.blocId !== 8);
				const complaints = results[1];

				for (i = 0; i < exclusionBlocs.length; i++) {
					exclusionBlocs[i].childComplaints = [];
					for (j = 0; j < exclusionBlocs[i].complaints.length; j++) {
						exclusionBlocs[i].childComplaints.push({complaintName: he.decode(exclusionBlocs[i].complaints[j].name+'\n')})
					}
				}

				for(i = 0; i < complaints.length; i++) {
					complaints[i].categoryName = complaintCategories.getCategoryName(complaints[i].complaintId, req.i18n);
					complaints[i].contreIndications = [];
					for(j = 0; j < complaints[i].CIs.length; j++) {
						complaints[i].contreIndications.push({name: he.decode(complaints[i].CIs[j]+'\n')})
					}
				}

				const data = { complaints: complaints, blocs: exclusionBlocs, hasCIs: !excludeCIs };
				try {
					// Load template.
					const filePathTemplate = './templates/complaint';
					const content = fs.readFileSync(
						path.resolve(filePathTemplate, `template_all_complaints-${locale}.docx`), 'binary');
					//prepare, render document
					const doc = prepareDocument(content);
					doc.render(data);

					res.type('docx')
						.set(
							'Content-Disposition',
							'attachment; filename="complaints'+ withoutCIs + '-' + locale + '.docx"')
						.send(doc.getZip().generate({ type: 'nodebuffer' }));
				} catch (error) {
					const e = {
						message: error.message,
						name: error.name,
						stack: error.stack,
						properties: error.properties
					};
					logger.error(`[Exports] Unhandled error: ${JSON.stringify({ error: e })}`);
					// The error thrown here contains additional information when logged with JSON.stringify (it contains a property object).
					e.status = 500;
					next(e);

					return;
				}
			}
		}
	});
};

/**
 * Gets if the server is able to produce _PDF_ documents.
 */
function canProducePdf() {
	return process.env.API2PDF_KEY != null && process.env.API2PDF_KEY.length !== 0
}
exports.canProducePdf = canProducePdf;

/**
 * Handles requests to get an _HTML_ version of the daily clinic appointment report.
 *
 * Required parameters:
 * - `clinicId` (path) Requested clinic ID.
 * - `date` (query) Requested date. Defaults to today.
 *
 * Responds with the resulting report in _HTML_ format.
 *
 * @param {req} req Express request object.
 * @param {res} res Express response object.
 * @param {Function} next Express middleware
 */
exports.getHtmlAppointmentReport = (req, res, next) => {
	const clinicId = req.params.clinicId;
	const timezone = req.user.institution.timezone;
	const dates = getDayInterval(req.query.date, timezone);
	const locale = req.i18n.getLocale().toLowerCase().slice(0,2);

	rdvManager.getByRdvsByClinicIdForDateInterval(clinicId, dates.from, dates.to, req.user.role, req.i18n, timezone, (err, events) => {
		if (err) {
			logger.error(`[RDV] An error occurred while generating HTML appointment report for clinic "${clinicId}". Error: ${err}`);

			return next(err);
		}

		res.render('dailyClinicReport.pug', {
			generated: moment.tz(timezone).locale(locale).format(dateFormat[locale].longDateFormatWithTime),
			appointments: events
		});
	});
}

/**
 * Handles requests to get a _Word_ (_DOCX_) version of the daily clinic appointment report.
 *
 * Required parameters:
 * - `clinicId` (path) Requested clinic ID.
 * - `date` (query) Requested date. Defaults to today.
 *
 * Responds with the resulting _Word_ file using a `Content-Disposition` of `attachment` (which most browser will
 * offer to download).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.getDocxAppointmentReport = (req, res, next) => {
	const clinicId = req.params.clinicId;
	const timezone = req.user.institution.timezone;
	const dates = getDayInterval(req.query.date, req.user.institution.timezone);

	buildDocxAppointmentReport(clinicId, dates.from, dates.to, req.user.role, req.i18n, timezone, (err, docx) => {
		if (err) {
			logger.error(`[RDV] An error occurred while generating appointment report for clinic "${clinicId}". Error: ${err}`);

			return next(err);
		}

		res.type('docx')
			.set(
				'Content-Disposition',
				`attachment; filename="${dates.from.format('YYYY-MM-DD')}-rapport-reorientation-${clinicId}.docx"`)
			.send(docx);
	});
}

/**
 * Handles requests to get a _PDF_ version of the daily clinic appointment report.
 *
 * Required parameters:
 * - `clinicId` (path) Requested clinic ID.
 * - `date` (query) Requested date. Defaults to today.
 *
 * First a _DOCX_ version of the report is generated and stored in the database with a TTL of 5 minutes and a
 * cryprographically secure random token; then a request is sent to the _PDF_ conversion provider, `api2pdf`. Upon
 * success, the resulting document is fetched and returned to the requester.
 *
 * Responds with the resulting _PDF_ file using a `Content-Disposition` of `attachment` (which most browser will offer to
 * download).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware
 */
exports.getPdfAppointmentReport = (req, res, next) => {
	const clinicId = req.params.clinicId;
	const dates = getDayInterval(req.query.date, req.user.institution.timezone);
	const tzid = req.user.institution.timezone;

	async.waterfall([
		function buildReport(callback) {
			buildDocxAppointmentReport(clinicId, dates.from, dates.to, req.user.role, req.i18n, tzid, callback);
		}, function saveReport(docx, callback) {
			const report = new Report({
				generated:  moment.tz(tzid),
				token: crypto.randomBytes(10).toString('hex'),
				name: dates.from.format('YYYY-MM-DD') + '-rapport-reorientation-' + clinicId,
				docx: docx
			});
			report.save(callback);
		}, function sendConversionRequest(reportDoc, callback) {
			if (!canProducePdf()) {
				logger.warn('[RDV] Skipping PDF conversion because api2pdf key is not configured.');
				callback(null, reportDoc, null);
			} else {
				const url = `${req.protocol}://${req.hostname}/reports/${reportDoc._id}?token=${reportDoc.token}`;
				const api2pdfClient = new api2pdf(process.env.API2PDF_KEY);
				api2pdfClient.libreofficeConvert(url, false, reportDoc.name + '.pdf').then(
					function onConversion(result) {
						callback(null, reportDoc, result);
					}, function onError(result) {
						logger.error('[RDV] api2pdf conversion ERROR: ' + JSON.stringify(result));

						callback(new ReorientationError(
							errorCodes.ExternalError,
							`Error while converting report to PDF using external "api2pdf" service. Reason: ${result.error}`,
							'Erreur lors de la conversion du rapport en PDF',
							401
						));
					}
				);
			}
		}, function fetchConvertedReport(reportDoc, conversionResult, callback) {
			if (conversionResult != null && conversionResult.success) {
				logger.info('[RDV] Fetching PDF report from external service at "' + conversionResult.pdf + '"');

				utils.httpsGet(conversionResult.pdf, (err, pdf) => {
					if (err) return callback(err);

					callback(null, {
						type: 'pdf',
						name: reportDoc.name + '.pdf',
						content: pdf
					});
				});
			} else {
				callback(null, {
					type: 'docx',
					name: reportDoc.name + '.docx',
					content: reportDoc.docx
				});
			}
		}
	], (err, result) => {
		if (err) {
			res.render('message.pug', {
				title: req.i18n.__('_ERR_SORRY_ELLIPSIS'),
				lead: req.i18n.__('_ERR_PDF_GENERATION_LEAD'),
				message: req.i18n.__('_ERR_PDF_GENERATION_MESSAGE'),
				actions: [{
					href: `/reports/byClinic/${clinicId}/html?date=${dates.from.format('YYYY-MM-DD')}`,
					icon: 'fa-desktop',
					label: req.i18n.__('_ERR_DISPLAY_ON_SCREEN')
				}, {
					href: `/reports/byClinic/${clinicId}/docx?date=${dates.from.format('YYYY-MM-DD')}`,
					icon: 'fa-file-word-o',
					label: req.i18n.__('_ERR_DOWNLOAD_WORD')
				}],
				showCloseButton: true
			});
		} else {
			res.type(result.type)
				.set(
					'Content-Disposition',
					'attachment; filename="' + result.name)
				.send(result.content);
		}
	});
}

/**
 * Handles requests to get a previously generated _Word_ (_DOCX_) report from the database.
 *
 * Required parameters:
 * - `reportId` (path) Requested report ID.
 * - `token` (query) Security token (required).
 *
 * The report is returned with a `Content-Disposition` of `attachment` (which most browsers offer to download).
 */
exports.getReportById = function(req, res, next) {

	// See if we can find the requested report (by its ID and security token).
	Report.findOne({ _id: req.params.reportId, token: req.query.token }, function(err, report) {

		if (err || !report) return next(err || new ReorientationError(
			errorCodes.NoSuchReport,
			'Can not find requested report',
			'Le rapport demandé n\'a pu être trouvé',
			404
		));

		res.type('docx')
			.set('Content-Disposition', 'attachment; filename="' + report.name + '.docx"')
			.send(report.docx);

	});
}

/**
 * Gets an interval object (`{ from: Moment, to: Moment }`) which represents the interval that surrounds the
 * specified `date`'s day.
 *
 * @param {Moment} date An optional date, defaults to `now`.
 * @param {String} tzid Timezone.
 * @returns An interval object (with `from` and `to` properties, both instances of `Moment`) which matches the
 * begginning and the end of `date`'s day.
 */
function getDayInterval(date, tzid) {
	if (date && moment.tz(date, tzid).isValid()) {
		return {
			from: moment.tz(date, tzid).startOf('day'),
			to: moment.tz(date, tzid).endOf('day')
		};
	} else {
		return {
			from: moment.tz(tzid).startOf('day'),
			to: moment.tz(tzid).endOf('day')
		};
	}
}

/**
 * Builds an appointment report for a clinic in _Word_ (_DOCX_) format using a template and calls back with a
 * `Buffer`.
 *
 * @param {String} clinicId ID of the clinic for which the report is requested.
 * @param {Date} dateFrom DateFrom of the interval to select appointments.
 * @param {Date} dateTo DateTo of the interval to select appointments.
 * @param {String} userRole Current user's role.
 * @param {Object} i18n Localizer instance.
 * @param {String} tzid Timezone.
 * @param {Function} Function called back with the resulting report (Buffer) or error.
 */
function buildDocxAppointmentReport(clinicId, dateFrom, dateTo, userRole, i18n, tzid, callback) {
	rdvManager.getByRdvsByClinicIdForDateInterval(clinicId, dateFrom, dateTo, userRole, i18n, tzid, (err, events) => {
		if (err) return callback(err);

		try {
			// loop in events.rdvs for suspectedCovid
			events.map(event => {
				if (event.rdvs){
					event.rdvs.map(rdv => {
						rdv.suspectedCovidMessage = (rdv.suspectedCovid) ? i18n.__('_CONFIRMRDV_PATIENT_COVID_MSG') : '';
						rdv.hasReferrer = !!(rdv.referrerFirstName && rdv.referrerLastName);
						return rdv;
					});
				}

				return event;
			});

			const locale = i18n.getLocale().slice(0, 2);
			const data = {
				generated: moment.tz(tzid).locale(locale).format(dateFormat[locale].longDateFormatWithTime),
				appointments: events
			};
			const templatePath = path.resolve(`./templates/appointment/template_clinic_appointments.${locale}.docx`);
			const content = fs.readFileSync(templatePath, 'binary');
			//prepare, render document
			const doc = prepareDocument(content);
			doc.render(data);
			const buffer = doc.getZip().generate({ type: 'nodebuffer' });

			callback(null, buffer);
		} catch (error) {
			logger.error(`[RDV] An unexpected error occurred while building appointment report for clinic "${clinicId}"`);

			callback(error);
		}
	});
}
