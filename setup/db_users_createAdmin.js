//This script will create an application user admin, giving it access to everything.

//This part can be used in the script directly, but as the database might be anywhere, it is better to specify it directly in the mongo command (ex: --port YYYYY)
//db = connect("localhost:27000/test"); //database server infos, 'server:port/databaseName'
//db.auth('local','localpassword'); //used to auth, first param is 'username', second is 'password'

//Documents definition
var adminUser = {
    "email": "admin@logibec.com",
    "nom": "User",
    "prenom": "Super",
    "password": "$2a$10$IZtQ6HRWsqFfxAznr9Xoh.NV9vggPza9hsRzkEE7iw3tqQOCpAjbe",
    "telephone": "(000) 000-0000 #",
    "activated": true,
    "lieuPratique": "00",
    "role": "admin",
    "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
    "__v": 0
}

printjson(db.users.insert(adminUser));