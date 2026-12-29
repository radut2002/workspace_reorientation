/**
 * Common file for the Select2 widget. 
 * As of today, the widget is used in the `auth` and `userLocationChangeRequest` page.
 */

 
/**
 * 
 */
var fuse;

/**
 * 
 */
var splitIntoWordsDelimiters = /[\'\-\s.:;-?!~,`"&|()<>{}\[\]]/;

/**
 * 
 */
var options = {
	shouldSort: true,
	includeScore: true,
	threshold: 0.35,
	maxPatternLength: 32,
	minMatchCharLength: 3,
	id: 'placeId',
	keys: [
		"keywords"
	]
};

var setFuseSearchData = function (data) {
	fuse = new Fuse(initPlacesData(data), options);
}

var initPlacesData = function (data) {
	//concat clinics and hospitals
    var places = data.clinics.concat(data.hospitals);
    
	//normalize fields on which we search(see options for list of fields to normalize)
	places.forEach(function (place) {
		//have unique values of name and description within a keywords collection
		var keywords = (normalize(place.name.trim()) + ' ' + normalize(place.description.trim())).split(splitIntoWordsDelimiters);
		place.keywords = keywords.filter(function (item, pos) {
			return keywords.indexOf(item) === pos && item.length;
		});
	});

	return places;
};

/**
 * 
 */
function fuseSearch(params, data) {
	// If there are no search terms, return all of the data
	if ($.trim(params.term) === '') {
		return data;
	}

	// Do not display the item if there is no 'text' property
	if (typeof data.text === 'undefined') {
		return null;
	}
	//do a fuse search first (one per words find in params.term), keep result to compare with data, result is an array of placeID (see options)
	var tempResult = [];
	var result = [];
	var ids = [];
	var toSearchArr = normalize(params.term.trim()).split(splitIntoWordsDelimiters);

	for (var i = 0; i < toSearchArr.length; i++) {

		if (i === 0) {
			result = fuse.search(toSearchArr[i]).map(function (x) {
				return { item: x.item, score: x.score };
			});
		} else {
			tempResult = fuse.search(toSearchArr[i]).map(function (x) {
				return { item: x.item, score: x.score };
			});
			//intersect tempResult with result based on item (placeId)
			result = Enumerable.from(tempResult).where(function (x) {
				return Enumerable.from(result).any(function (y) {
					return x.item === y.item;
				});
			}).toArray();
		}
	}

	ids = result.map(function (x) {
		return x.item
	});

	if (data.children && data.children.length && result.length) {

		var filteredData = data.children.filter(function (x) {
			var index = ids.indexOf(x.id);
			if (index > -1) {
				x.score = result[index].score;
				return true;
			}
			return false;
		});

		var modifiedData = $.extend({}, data, true);
		modifiedData.text = modifiedData.text.substring(0, modifiedData.text.lastIndexOf(' ')) + ' (' + filteredData.length + '/' + data.children.length + ')';
		modifiedData.children = filteredData.sort(function (a, b) { return a.score - b.score });
		return modifiedData;
	}
	// Return `null` if the term should not be displayed
	return null;
}

/**
 * 
 */
function setupWorkplaceSelect(selector) {
	var selectorSelect2 = selector || '.select2';

	if ($(selectorSelect2).hasClass("select2-hidden-accessible")) {
		$(selectorSelect2).select2('destroy');
	}

	$(selectorSelect2).select2({
		theme: 'bootstrap',
		width: '100%',
		containerCssClass: 'form-control',
		matcher: fuseSearch,
		placeholder: __i18n.authPlacePlaceholder,
		"language": {
			"noResults": function(){
				return __i18n.authNoResultsFound;
			}
		},
		escapeMarkup: function (markup) {
			return markup;
		}
	});
}
