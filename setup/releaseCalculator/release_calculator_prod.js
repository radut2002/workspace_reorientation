// This is used to count the real amount of production releases.
//
// 2 initial releases are added in (code + config)
// Every (other) releases before november 6th 2018 are excluded, as it was part of testing and DR practice
// For prod, configuration changes beside warning messages display are counted in, as it is technically a deployed change.

// ===CONFIGURATION===
const env = "CI";		//Set it to "PROD" or "CI"
//Input your Heroku releases payload response here. File names bellow must match the matching payload file that you saved.
let excludedDescriptions, releasesResponse, startingDate;
switch (env) {
	case "CI":
		releasesResponse = require('./responseCi.json');
		excludedDescriptions = ['Rollback','config vars','Attach','Detach','APP_WARNING_MSG'];	//As we play around with config vars too much, they are excluded here, although they do trigger a redeploy.
		startingDate = new Date("2018-03-01T00:00:00Z");	//For CI, since march 1st 2018
		break;
	case "PROD":
	default:
		releasesResponse = require('./responseProd.json');
		excludedDescriptions = ['Rollback','Attach','Detach','APP_WARNING_MSG'];
		startingDate = new Date("2018-11-06T00:00:00Z");	//For prod, since november 6th 2018
		break;
}

let amountOfReleases = 0;
let amountOfConfigChanges = 0;
let amountOfRealDeploy = 0;

releasesResponse.forEach(function(r) {
	var currentReleaseNumber = r.version;
	var currentDescription = r.description;
	var currentDate = new Date(r.updated_at);

	if (currentDescription && (excludedDescriptions.some(d=> currentDescription.includes(d)) || currentDate < startingDate)){
		amountOfConfigChanges++;
	}
	else {
		amountOfRealDeploy++;
		console.log("Release: " + currentDescription + " Updated on: " + currentDate + " To version: " + currentReleaseNumber);
	}
	amountOfReleases++;
});

//A first deploy + first configuration setting setup should be counted in.
amountOfRealDeploy = amountOfRealDeploy + 2;
amountOfConfigChanges = amountOfConfigChanges - 2;

console.log("Total amount of releases: " + amountOfReleases);
console.log("Total config changes: " + amountOfConfigChanges);
console.log("Total real code deploys: " + amountOfRealDeploy);