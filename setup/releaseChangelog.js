//This file handles the release and changelog updates
console.log('[ACS] Generating new Unreleased block in the changelog...');

var fs = require('fs');
var changelogPath = 'CHANGELOG.md';
var unreleasedTag = '## Released changes';
var unreleasedLocation;
var currentDate = (new Date()).toJSON().slice(0, 19).replace(/T.+/, '');
var currentVersion = JSON.parse(fs.readFileSync('package.json', 'utf8')).version;
console.log('[ACS] Next version: ',currentVersion);
var textToInsert = '\n\n## ['+ currentVersion +'] - '+ currentDate +'\n### Changes\n* **Changed** : --INSERT YOUR CHANGES HERE--';

fs.readFile(changelogPath, function read(err, data) {
	if (err) {
		throw err;
	}

	var dataString = data.toString();
	if(dataString.indexOf(unreleasedTag) >= 0){
		unreleasedLocation = dataString.indexOf(unreleasedTag) + unreleasedTag.length;
		console.log('[ACS] Inserting a new change at position: ', unreleasedLocation);
	}
	var fileContentBefore = dataString.substring(0, unreleasedLocation);
	var fileContentAfter = dataString.substring(unreleasedLocation);

	var fileWrite = fs.openSync(changelogPath,'r+');
	fs.writeSync(fileWrite, fileContentBefore);
	fs.writeSync(fileWrite, textToInsert);
	fs.writeSync(fileWrite, fileContentAfter);
	fs.closeSync(fileWrite);
	console.log('[ACS] Release done! Don\'t forget to specify your changes in CHANGELOG.md!');
});
