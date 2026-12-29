/**
 * Category Group
 */
const complaintCategories = [
	{
		id: 100,
		key: "_SELECTCATEGORY_DERMATOLOGICAL"
	},
	{
		id: 200,
		key: "_SELECTCATEGORY_GASTROINTESTINAL"
	},
	{
		id: 300,
		key: "_SELECTCATEGORY_OBSTETRIC"
	},
	{
		id: 400,
		key: "_SELECTCATEGORY_MICROBIOLOGY"
	},
	{
		id: 500,
		key: "_SELECTCATEGORY_MUSCULOSKELETAL"
	},
	{
		id: 600,
		key: "_SELECTCATEGORY_NEPHROLOGY"
	},
	{
		id: 700,
		key: "_SELECTCATEGORY_OPHTHALMOLOGY"
	},
	{
		id: 800,
		key: "_SELECTCATEGORY_EAR_NOSE_THROAT"
	},
	{
		id: 900,
		key: "_SELECTCATEGORY_RESPIRATORY"
	},
	{
		id: 1000,
		key: "_SELECTCATEGORY_PSYCHIATRIC"
	},
	{
		id: 1100,
		key: "_SELECTCATEGORY_GENITOURINARY"
	},
	{
		id: 1200,
		key: "_SELECTCATEGORY_MISCELLANEOUS"
	},
	{
		id: 1300,
		key: "_SELECTCATEGORY_P5"
	}
];

/**
 * Gets the localized category name where the specified complaint (identified by its ID) belongs.
 * @param {String} complaintId The ID of the complaint for which we want to know the corresponding category name.
 * @param {String} i18n Localizer instance.
 */
module.exports.getCategoryName = function getCategoryName(complaintId, i18n) {
	let categoryName;
	let anotherCategory;
	if (complaintId !== null && !isNaN(parseInt(complaintId))) {

		let categoryId = 100 * Math.floor(complaintId / 100);

		for (let i = 0; i < complaintCategories.length; i++){
			if (categoryId === complaintCategories[i].id){
				categoryName = i18n.__(complaintCategories[i].key);
			}
		}

		//Particular case for "Infection Urinaire"
		if (complaintId === 602) {
			anotherCategory = complaintCategories.find(c => c.id === 1100);
			if (anotherCategory !== undefined) {
				categoryName = categoryName + ' / ' + i18n.__(anotherCategory.key);
			}
		}
		//Particular case for "Syndrôme d'allure grippale"
		if (complaintId === 401) {
			anotherCategory = complaintCategories.find(c => c.id === 900);
			if (anotherCategory !== undefined) {
				categoryName = categoryName + ' / ' + i18n.__(anotherCategory.key);
			}
		}
		return categoryName;

	}
	return '';
}
