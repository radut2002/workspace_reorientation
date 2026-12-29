//Fonction pour vérifier le rôle requis
//Le nouveau système permet de passer plusieur rôles en paramètre de cette fonction (array)
//et donc d'avoir une meilleure granularité des permissions

const logger = require('../lib/logger');

//Enums
const roleTypes = {
	ADMIN: 'admin',
	GESTIONNAIREETABLISSEMENT: 'gestEtablissement',
	PROFILSTATISTICS: 'profilStatistics',
	GESTIONNAIREINSTALLATION: 'gestInstallation',
	GESTIONNAIRECLINIC: 'gestClinic',
	AGENTCLINIC: 'agtClinic',
	INFSEARCH: 'infSearch',
	INFTRIAGE: 'infTriage',
	TRIAGEREADONLY: 'triageReadOnly',
	UNSET: 'unset'
};
exports.roleTypes = roleTypes;

exports.requireRole = function(roles) {
	return function(req, res, next) {

		var wrongRoles = [];
		//Fonction utilitaires//////
		//Check if role is passed in the param array
		function isARequiredRole(roleToCheck) {
			return (roles.indexOf(roleToCheck) > -1);
		}
		///////////////////////////
		//On vérifie qu'il y a bien un utilisateur en session
		if (req.session.user ){
			var sessionUserRole = req.session.user.role;
			var sessionUserLocation = req.session.user.lieuPratique;
			logger.info("[Authorization] Checking infos for... " + req.session.user.email + " | Lieu: " + sessionUserLocation + " | Role: " + sessionUserRole );

			//Vérification que les champs soient remplis
			if (sessionUserRole != null && sessionUserLocation != null){
				// On vérifie d'abord si on est admin, si c'est le cas, il passe.
				/////////////////////////////////////////////////////
				// Role: admin
				// Desc: Full access
				// Other roles allowed for this: NONE.
				////////////////////////////////////////////////////
				if (sessionUserRole === roleTypes.ADMIN){
					return next();
				}

				/////////////////////////////////////////////////////
				// Role: gestEtablissement
				// Desc: Access to management features (search rdv, some statistics, etc)
				// Other roles allowed for this: admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.GESTIONNAIREETABLISSEMENT)){
					if (sessionUserRole === roleTypes.GESTIONNAIREETABLISSEMENT){
						return next();
					} else {
						wrongRoles.push(roleTypes.GESTIONNAIREETABLISSEMENT);
					}
				}

				/////////////////////////////////////////////////////
				// Role: gestStatitics
				// Desc: Gestionnaire that can only access statistics of an establishement.
				// Other roles allowed for this: admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.PROFILSTATISTICS)) {
					if (sessionUserRole === roleTypes.PROFILSTATISTICS || sessionUserRole === roleTypes.GESTIONNAIREETABLISSEMENT) {
						return next();
					} else {
						wrongRoles.push(roleTypes.PROFILSTATISTICS);
					}
				}

				/////////////////////////////////////////////////////
				// Role: gestInstallation
				// Desc: Access to management features (search rdv, some statistics, etc)
				// Other roles allowed for this: admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.GESTIONNAIREINSTALLATION)){
					if (sessionUserRole === roleTypes.GESTIONNAIREINSTALLATION){
						return next();
					} else{
						wrongRoles.push(roleTypes.GESTIONNAIREINSTALLATION);
					}
				}

				/////////////////////////////////////////////////////
				// Role: gestClinic
				// Desc: Access to management features (search rdv, some statistics, etc)
				// Other roles allowed for this: admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.GESTIONNAIRECLINIC)){
					if (sessionUserRole === roleTypes.GESTIONNAIRECLINIC){
						return next();
					} else{
						wrongRoles.push(roleTypes.GESTIONNAIRECLINIC);
					}
				}

				/////////////////////////////////////////////////////
				// Role: infSearch
				// Desc: Same as a regular triage inf, but with the option to search rdv by id
				// Other roles allowed for this: gestInstallation, admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.INFSEARCH)){
					if (sessionUserRole === roleTypes.INFSEARCH || sessionUserRole === roleTypes.GESTIONNAIREINSTALLATION ){
						return next();
					} else{
						wrongRoles.push(roleTypes.INFSEARCH);
					}
				}
				/////////////////////////////////////////////////////
				// Role: infTriage
				// Desc: Regular inf in an hospital (triage)
				// Other roles allowed for this: infSearch, gestInstallation, admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.INFTRIAGE)){
					if (sessionUserRole === roleTypes.INFTRIAGE || sessionUserRole === roleTypes.INFSEARCH || sessionUserRole === roleTypes.GESTIONNAIREINSTALLATION ){
						return next();
					} else{
						wrongRoles.push(roleTypes.INFTRIAGE);
					}
				}

				/////////////////////////////////////////////////////
				// Role: triageReadOnly
				// Desc: triage read only (triage)
				// Other roles allowed for this: infSearch, infTriage, gestInstallation, admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.TRIAGEREADONLY)){
					if (sessionUserRole === roleTypes.TRIAGEREADONLY ||sessionUserRole === roleTypes.INFTRIAGE || sessionUserRole === roleTypes.INFSEARCH || sessionUserRole === roleTypes.GESTIONNAIREINSTALLATION ){
						return next();
					} else{
						wrongRoles.push(roleTypes.INFTRIAGE);
					}
				}

				/////////////////////////////////////////////////////
				// Role: agtClinic
				// Desc: clinic administrative agent that can only view their own schedule
				// Other roles allowed for this: gestClinic, admin.
				////////////////////////////////////////////////////
				if (isARequiredRole(roleTypes.AGENTCLINIC)){
					if (sessionUserRole === roleTypes.AGENTCLINIC || sessionUserRole === roleTypes.GESTIONNAIRECLINIC ){
						return next();
					} else{
						wrongRoles.push(roleTypes.AGENTCLINIC);
					}
				}
			}
			//Erreur: rôle ou lieu vide
			else{
				logger.error("[Authorization] ERROR: failed empty check for user: " + req.session.user.email);
				return next("forbidden");
			}

			//Tous les check de rôles sont fait, aucun valide? erreur
			if (wrongRoles.length){
				//Log missing roles for call
				logger.error("[Authorization] Check failed: User has wrong role, " + wrongRoles.join(" or " ) + " is required, current user role is " + sessionUserRole);
			} else {
				logger.error("[Authorization] Check failed: User has wrong role or perhaps Non-existing role?");
			}
			return next("forbidden");
		}
		//Erreur: aucune session set?
		else{
			logger.error("[Authorization] ERROR: no session set?");
			res.send(403).end();
		}
	}
};
