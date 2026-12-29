//This script will create a user to connect to the database. It has all roles (dbadmin) for all collections
db.createUser(
	{
		user: "local",
		pwd: "localpassword",
		roles: []
	}
);