const async = require('async');
const {distance, closest} = require('fastest-levenshtein');
const utils = require('../lib/utils');
const THRESHOLD = 0.6;
const REGEX_SPLIT_WORDS = /[\s.,-;_(){}\[\]\'\"\’]/;

/**
 * Add score property to each item in collection.
 * Use search string for evaluation
 *
 * @param {String} search string to evaluate.
 * @param {Object[]} coll collection to evaluate.
 * @param {String[]} fields on which evaluation take place.
 * @param {Integer} limit , n best candidates.
 * @param {Function} callback.
 */
function filterForCandidates(search, coll, fields, limit, callback) {
	//use async.whlist to use setImmediate (don't want to block the main loop)
	let count = 0;
	let result = [];
	async.whilst(
		() => count < coll.length,
		(callback) => {
			const scores = [];
			//examine items name using each words of query
			const items = utils.normalize(search).split(REGEX_SPLIT_WORDS);
			//concat fields all togethers
			let toCheck = '';
			fields.forEach(field => {
				toCheck += coll[count][field] + ' ';
			});
			toCheck.trim();

			items.forEach(item => {
				const candidate = closest(item, utils.normalize(toCheck).split(REGEX_SPLIT_WORDS));
				//set the score of the word if better than threshold
				const score = 1 - distance(candidate, item)/item.length;
				scores.push((score > THRESHOLD) ? score : 0);
			});

			const score = scores.reduce((sum, el) => sum + el, 0) / scores.length;
			result.push({ ...coll[count], score: score });

			async.setImmediate(() =>
				callback(null, count++)
			);
		},
		(err) => {
			if (err) {
				return callback(err, null);
			} else {
				result.sort( (a, b) => {
					if (a.score === b.score) {
						// sort on first fields, important when scores are the same
						return b[fields[0]] - a[fields[0]];
					}
					return a.score > b.score ? -1 : 1;
				});

				//case of search, limit to n items at a time
				const filteredResult = result.filter( item => item.score > THRESHOLD).slice(0, limit);
				callback(null, filteredResult);
			}
		});
}
module.exports.filterForCandidates = filterForCandidates;
