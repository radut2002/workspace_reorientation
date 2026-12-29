var fs = require('fs');
var path = require('path');
var _ = require('underscore');

//extract languagecode from item path
var extractLanguageCode = function(files, result) {
	result = [];
	_.each(files, function(file) {
		var folders = _.first(_.rest(file.split(path.sep), 1), 2);
		var languageCode = '';
		_.each(folders, function(folder, i) {
			if ( folder.length === 2) {
				languageCode += ((i === 1) ? '-' : '') + folder;
			}
		});
		if (languageCode !== '' && result.indexOf(languageCode) === -1){
			result.push(languageCode);
		}
	});
	return result;
};

// List all files in a directory recursively in a synchronous fashion
var walkSync = function(dir, filelist) {
	filelist = filelist || [];
	if (fs.existsSync(dir)) {
		files = fs.readdirSync(dir);
		//Files first
		_.each(files, function(file) {
			if (!fs.statSync(path.join(dir, file)).isDirectory()) {
				filelist.push(path.join(dir, file));
			}
		});
		//directories second
		_.each(files, function(file) {
			if (fs.statSync(path.join(dir, file)).isDirectory()) {
				filelist = walkSync(path.join(dir, file), filelist);

			}
		});
	}
	return filelist;
};

//concat files keys, first file is main then others will overwrite existing keys
var concatfiles = function(files, result) {
	result = {};
	//first file
	if (files && files.length && fs.existsSync(files[0])){
		result = JSON.parse(fs.readFileSync(files[0], 'utf8'));
		//then for each file
		_.each(files, function(file) {
			// for each file if key doest not exist we add if existing we replace
			if (fs.existsSync(file)) {
				try {
					var fileContent = JSON.parse(fs.readFileSync(file, 'utf8'));
					_.extend(result, fileContent);
				} catch (err) {
					console.log('An error was encountered while trying to read/parse the content of "' + file + '".');
					console.log('ERROR: ' + err);
					process.exit(1); // Exit process with an error.
				}
			}

		});
	}
	return result;
};

//Main function will create one file per language code merging what is found in i18n folder
var createLanguageFiles = function(dirToExplore, destination) {
	console.log('Creating language files, from "' + dirToExplore + '" to "' + destination + '"...');
	var filelist = walkSync(dirToExplore);
	console.log('Found ' + filelist.length + ' source file(s)...');
	var languageCodeList = extractLanguageCode(filelist);
	console.log('Found ' + languageCodeList.length + ' language code(s)...');
	_.each(languageCodeList, function(code) {
		console.log('...' + code + ':');
		var language = code.substring(0,2);
		var country = (code.length > 2) ? code.substring(3,5) : '';
		//get only the files that fit with the languageCode
		if (country === ''){
			var toConcat = _.filter(filelist, function(file){
				var folders = _.first(_.rest(file.split(path.sep), 1), 2);
				return folders[0] === language && folders[1].length > 2;
			});
		} else {
			var toConcat = _.filter(filelist, function(file){
				var folders = _.first(_.rest(file.split(path.sep), 1), 2);
				return (folders[0] === language && folders[1].length > 2) || (folders[0] === language && folders[1] === country);
			});
		}
		var result = concatfiles(toConcat);
		// save to destination directory.
		if (!fs.existsSync(destination)){
			fs.mkdirSync(destination);
		}
		var fileTosave = path.join(destination, code + '.json');
		var keyCount = Object.keys(result).length;
		fs.writeFileSync(fileTosave.toLowerCase(), JSON.stringify(result, null, 2));
		console.log('Translation file: ' + fileTosave + ' (' + keyCount + ' strings) created with success.');
	});
};

//Do the call
if (process.argv.length <= 3) {
	console.log("Usage: " + __filename + " path/to/source/directory path/to/destination/directory");
	process.exit(1);
}
var directoryToExplore = process.argv[2];
var folderDestination = process.argv[3];
createLanguageFiles(directoryToExplore, folderDestination);


