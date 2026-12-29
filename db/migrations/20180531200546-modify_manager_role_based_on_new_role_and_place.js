'use strict';
var async = require('async');
var roles = require('../../lib/roles');
var roleTypes = roles.roleTypes;

function getRoleForPlace(placeId){
    switch(placeId) {
        case "00":
            return roleTypes.GESTIONNAIREETABLISSEMENT;
        case "01":
            return roleTypes.GESTIONNAIREINSTALLATION;
        case "02":
            return roleTypes.GESTIONNAIRECLINIC;
        case "03":
            return roleTypes.GESTIONNAIRECLINIC;
        case "04":
            return roleTypes.GESTIONNAIRECLINIC;
        case "05":
            return roleTypes.GESTIONNAIREINSTALLATION;
        case "06":
            return roleTypes.GESTIONNAIRECLINIC;
        case "07":
            return roleTypes.GESTIONNAIRECLINIC;
        case "08":
            return roleTypes.GESTIONNAIRECLINIC;
        case "09":
            return roleTypes.GESTIONNAIREINSTALLATION;
        case "10":
            return roleTypes.GESTIONNAIRECLINIC;
        case "11":
            return roleTypes.GESTIONNAIRECLINIC;
        default:
            return "";
    }
}

module.exports = {

    up: function (db, next) {
        async.waterfall([
            function getGestionnaireUsers(callback) {
                const cursor = db.collection('users').find({role : {$eq: 'gestionnaire'}}, {});

                cursor.toArray().then(users => callback(null, users));
            },
            function updateUsers(users, callback) {

                var i = 0;
                async.whilst(
                    function () {
                        return (i < users.length);
                    },
                    function (callback){
                        var newRole = getRoleForPlace(users[i].lieuPratique);
                        //reassign gestEtablissement lieuPratique from «00» to «12»
                        if (users[i].lieuPratique === '00'){
                            users[i].lieuPratique = '12'
                        }

                        db.collection('users').update(
                            { email : {$eq: users[i].email }},
                            { $set: { 'role': newRole, 'lieuPratique': users[i].lieuPratique  } },
                            { upsert: false, strict: false },
                            callback
                        );
                        i++;
                    }, callback
                );
            }
        ], next);
  },

    down: function (db, next) {
        async.parallel([
            function revertGestionnaireEtablissement(callback) {
                db.collection('users').update(
                    {
                        $and: [
                            {role: {$eq: roleTypes.GESTIONNAIREETABLISSEMENT }},
                            {lieuPratique: {$eq:  "12"}}
                        ]
                    },
                    {$set: {'role': 'gestionnaire', 'lieuPratique': '00'}},
                    {multi: true, strict: false},
                    callback
                );
            },
            function revertOtherGestionnaire(callback) {
                db.collection('users').update(
                    {
                        $and: [
                            {role: {$in: [roleTypes.GESTIONNAIRECLINIC, roleTypes.GESTIONNAIREINSTALLATION]}},
                            {lieuPratique: {$in: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"]}}
                        ]
                    },
                    {$set: {'role': 'gestionnaire'}},
                    {multi: true, strict: false},
                    callback
                );
            }
        ], next);
    }
};