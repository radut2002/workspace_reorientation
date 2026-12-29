const mongoose = require('mongoose');
const logger = require('../lib/logger');
const Exclusion_bloc = mongoose.model('Exclusion_bloc');
const complaintManager = require('../lib/complaintManager');

/**
 * Gets localized exclusion blocks, optionally including the related complaints.
 *
 * @param {String} locale Language to use to select localized content.
 * @param {boolean} includeChildren If true, will also gather related complaints of matched exclusion blocs.
 * @param {function} callback Callback - returns an array of object which each is a bloc details.
 */
module.exports.getAllExclusionBlockDetails = (locale, includeChildren, callback) => {
	function processResult(err, exclusionBlocks) {
		if (err) {
			logger.error("[Exclusion_Blocks] Database error: " + err);

			return callback(err);
		}

		// Localize results.
		const localizedBlocks = exclusionBlocks.map(block => {
			const localizedBlock = Object.assign(
				{ blocId: block.blocId },
				block.language instanceof Map ? block.language.get(locale) : block.language[locale]
			);

			if (block.complaints) {
				localizedBlock.complaints = block.complaints.map(complaint =>
					complaintManager.localizeComplaint(complaint, locale)
				);
			}

			return localizedBlock;
		});

		callback(null, localizedBlocks);
	}

	if (!includeChildren) {
		Exclusion_bloc.find(processResult).lean();
	} else {
		Exclusion_bloc.aggregate([
			{
				$lookup: {
					from: 'complaints',
					localField: 'blocId',
					foreignField: 'exclusionBlocs',
					as: 'complaints'
				}
			},
			{
				$sort: {
					'blocId': 1,
					'complaints.complaintId': 1
				}
			}
		], processResult);
	}
};
