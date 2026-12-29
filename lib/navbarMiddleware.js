/**
 * Created by veadon01 on 2018-08-03.
 * Load the required clinics based on role of current user
 * add clinics to req object
 */
const roleTypes = require('./roles').roleTypes;
const placeManager = require('./placeManager');
const placeTypes = require('./placeTypes');
const select = { name: 1, placeId: 1, _id: 0 };
const sort = { placeId: 1 };

/**
 * add required clinics for NavBar rendering.
 * @param {req} req Express request object.
 * @param {res} res Express request object.
 * @param {next} next Express request object.
 */
module.exports = function (req, res, next) {

	// Make the currently requested path available in templates. This is used to highlight menu items.
	res.locals.requestPath = req.path;

	//case of Admin, load all active clinics
	if (req.session.user.role === roleTypes.ADMIN) {
		placeManager.getPlacesByTypes([placeTypes.clinic], select, sort, (err, places) => {
			if (err) {
				next(err);
			} else {
				res.locals.navBarClinics = places;
				next();
			}
		});
		//case of AGENTCLINIC or GESTIONNAIRECLINIC, load lieuPratique(clinic)
	} else if (req.session.user.role === roleTypes.AGENTCLINIC || req.session.user.role === roleTypes.GESTIONNAIRECLINIC) {
		placeManager.getPlaceById(req.session.user.lieuPratique, select, req.i18n, (err, place) => {
			if (err) {
				next(err);
			} else {
				res.locals.navBarClinics = [place];
				next();
			}
		});
	} else {
		//Do nothing
		next();
	}
}
