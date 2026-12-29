/**
 * Replace all vowels (and n) in a string for regex pattern insensitive to accents.
 *
 * @param {String} search
 */
function replaceVowel(search) {
	return search
		.replace(new RegExp(/[aäâàáãAÄÂÀÁÃ]/g), '[aäâàáãAÄÂÀÁÃ]')
		.replace(new RegExp(/[cçCÇ]/g), '[cçCÇ]')
		.replace(new RegExp(/[eëêèéEËÊÈÉ]/g), '[eëêèéEËÊÈÉ]')
		.replace(new RegExp(/[iïîìíIÏÎÌÍ]/g), '[iïîìíIÏÎÌÍ]')
		.replace(new RegExp(/[oöôòóõOÖÔÒÓÕ]/g), '[oöôòóõOÖÔÒÓÕ]')
		.replace(new RegExp(/[uüûùúUÜÛÙÚ]/g), '[uüûùúUÜÛÙÚ]')
		.replace(new RegExp(/[yÿýYŸÝ]/g), '[yÿýYŸÝ]')
		.replace(new RegExp(/[nñNÑ]/g), '[nñNÑ]');
}
module.exports.replaceVowel = replaceVowel;
