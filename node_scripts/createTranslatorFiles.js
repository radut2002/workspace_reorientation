/*
 * This script generates JSON files directed at translators and notes directed at developers.
 *
 * It aims at supporting the translation process for the application by analysing compiled language files and
 * identifying missing or superfluous messages in different languages. It uses a "baseLanguage" (default is "fr") as
 * "source of truth" and then compares it with the other compiled files.
 */

const fs = require('fs');
const path = require('path');
var _ = require('underscore');
// Some cute banner, because we don't care it's 2019.
console.log('');
console.log('***************************************************');
console.log('***   createTranslatorFiles.js Utility script   ***');
console.log('***************************************************');
console.log('');


if (process.argv.length <= 3) {
	console.log('ERR Invalid argument count.\n');
	console.log('--- Usage:\n');
	console.log('  > node createTranslatorFiles.js source destination [baseLanguage]\n');
	console.log('    Where:');
	console.log('    - source       is the path to the directory where compiled translation files');
	console.log('                   are found.');
	console.log('    - destination  is the path to the directory where translation reports will');
	console.log('                   be generated.');
	console.log('    - baseLanguage is the language to use as "base", i.e. source of truth.');
	console.log('                   OPTIONAL, defaults to `fr`.\n');
	process.exit(1);
}

try {
	createTranslatorFiles(process.argv[2], process.argv[3], process.argv[4])

} catch (err) {
	console.log('ERR Un unhandled error occurred:\n    ' + err);
	process.exit(1);
}

// List all files in a directory recursively in a synchronous fashion
function walkSync (dir, filelist) {
	filelist = filelist || [];
	if (fs.existsSync(dir)) {
		files = fs.readdirSync(dir);
		_.each(files, function (file) {
			if (fs.statSync(path.join(dir, file)).isDirectory()) {
				filelist = walkSync(path.join(dir, file), filelist);
			}
			else {
				filelist.push(path.join(dir, file));
			}
		});
	}
	return filelist;
};

// Walk files for duplicate
function detectDuplicateInResult(source, destination, languages) {

	console.log('--- Exploring language files for duplicates, from "' + source + '"...');
	var filelist = walkSync(source);
	const duplicate = languages.reduce((o, key) => Object.assign(o, {[key]: []}), {});
	let code = '';
	let duplicateCount = 0;
	languages.forEach(sourceLanguage => {
		filelist.forEach(file => {
			code = path.basename(file, path.extname(file));
			if (code === sourceLanguage) {
				var fileContent = JSON.parse(fs.readFileSync(file, 'utf8'));
				var output = Object.entries(fileContent).map(([key, value]) => ({key, value}));
				output.sort(function (a, b) {
					if (a.value < b.value) {
						return -1;
					}
					if (a.value > b.value) {
						return 1;
					}
					return 0;
				});
				//check for duplicate, exact match
				let count = 0;
				for (var i = 1; i < output.length; i++) {
					if (output[i - 1].value === output[i].value) {
						duplicate[code].push(output[i - 1]);
						duplicate[code].push(output[i]);
						count += 2;
					}
				}
				duplicateCount += count;
			}
		});
	});
	//check if key is in all language code if not remove
	var result = [];
	if(languages.length > 1){
		var firstLanguageCodeDuplicates = duplicate[languages[0]];
		for (var i = 1; i < languages.length; i++){
			var otherLanguageCodeDuplicates = duplicate[languages[i]];
			_.each(firstLanguageCodeDuplicates, function(ele_a) {
				var entry = _.find(otherLanguageCodeDuplicates, function(ele_b) {return ele_a.key == ele_b.key;});
				if (entry) result.push(entry);
			});
		}
	} else {
		result = duplicate[languages[0]];
	}
	console.log(`    - Found "${result.length}" duplicate(s).`);

	let outdir = path.join(destination);
	if (duplicateCount !== 0) {
		let readme =
			'\n\nTo developers:\n\n' +
			`The resulting file contains duplicated keys.\n` +
			`The following entries should be moved to the common i18n files to avoid duplicated keys` +
			`\n- ${ JSON.stringify(result, null, 2) }`;
		fs.writeFileSync(path.join(outdir, 'readme.txt'), readme);
	}
}


function createTranslatorFiles(source, destination, sourceLanguage) {
	let languages = [];
	let matchTodo = /^\[TO.{3}\].*$/i;
	// Default source language is french.
	if (!sourceLanguage) sourceLanguage = 'fr';

	// Validate parameters.
	let bail = 0;
	if (!fs.existsSync(source) || !fs.statSync(source).isDirectory()) {
		console.log('ERR: "' + source + '" can\'t be found or is not a directroy');
		bail++;
	}

	let sourceLanguageFile = path.join(source, sourceLanguage + '.json');
	if (!fs.existsSync(sourceLanguageFile || !fs.statSync(sourceLanguageFile).isFile())) {
		console.log('ERR: Expected source language file not found');
		console.log('     ' + sourceLanguageFile);
		bail++;
	}

	if (fs.existsSync(destination) && !fs.statSync(destination).isDirectory()) {
		console.log('ERR: Destination (if it exists) should be a directory');
		bail++;
	}

	if (bail !== 0) {
		process.exit(bail);
	}

	// Create base destination directory if it doesn't exist yet.
	if (!fs.existsSync(destination)) {
		fs.mkdirSync(destination);
	}

	console.log('--- Using "' + sourceLanguageFile + '" as source language file.');

	// Read source language file.
	let sourceMessages = JSON.parse(fs.readFileSync(sourceLanguageFile));
	let sourceKeys = Object.keys(sourceMessages);

	console.log('--- Found ' + sourceKeys.length + ' message(s) in source language file.');

	let translatedFiles = fs.readdirSync(source);

	console.log('--- Found ' + translatedFiles.length + ' compiled language file(s) (including the source file)');

	translatedFiles.forEach(translatedFile => {

		let code = path.basename(translatedFile, path.extname(translatedFile));
		languages.push(code);
		if (code !== sourceLanguage) {
			console.log('--- Processing "' + translatedFile + '":');

			let translatedMessages = JSON.parse(fs.readFileSync(path.join(source, translatedFile)));
			let translatedKeys = Object.keys(translatedMessages);

			console.log('    - Found ' + translatedKeys.length + ' key(s).');

			let missingKeys = [];
			let superfluousKeys = [];
			sourceKeys.forEach(key => {
				if (!translatedMessages.hasOwnProperty(key)) {
					missingKeys.push(key);
				}
				else if (
					typeof(translatedMessages[key]) === 'string' && translatedMessages[key].match(matchTodo)
				) {
					// If the key exists, test if it starts with "[TO XX]" (where XX is some language code), add it if so.
					missingKeys.push(key);
				}
				else if (typeof(translatedMessages[key]) === 'object') {
					// Check sub object (one level only).
					Object.keys(translatedMessages[key]).forEach(subkey => {
						if (
							typeof(translatedMessages[key][subkey]) === 'string' &&
							translatedMessages[key][subkey].match(matchTodo)
						) {
							missingKeys.push(key);
						}
					})
				}
			});
			translatedKeys.forEach(key => {
				if (!sourceMessages.hasOwnProperty(key)) {
					superfluousKeys.push(key);
				}
			});

			console.log(
				'    - There are ' + missingKeys.length + ' missing key(s) and ' +
				superfluousKeys.length + ' superfluous key(s).'
			);

			if (missingKeys.length === 0 && superfluousKeys.lenght === 0) {
				console.log(`    - Nothing more to do to translate from "${ sourceLanguage }" to "${ code }".`);
				console.log('      Current translations are top notch!');
				return;
			}

			let outdir = path.join(destination, sourceLanguage + '-to-' + code);
			if (!fs.existsSync(outdir)) {
				fs.mkdirSync(outdir);
			}

			let readme = 'INFORMATION\n\n' +
				`Translation status report from "${ sourceLanguage }" to "${ code }".`;

			if (missingKeys.length !== 0) {
				let missingMessages = {};
				missingKeys.forEach(key => {
					missingMessages[key] = sourceMessages[key];
				});
				let outfile = path.join(outdir, sourceLanguage + '.json');
				fs.writeFileSync(outfile, JSON.stringify(missingMessages, null, 2));

				readme +=
					'\n\nTo translators:\n\n' +
					`All messages found in "${ outfile }" have no corresponding translations in the "${ code }" language.\n` +
					'Please provide missing translations.';

				console.log('    - Original messages for missing translations were written');
				console.log('      in "' + outfile + '".');
			}

			if (superfluousKeys.length !== 0) {
				readme +=
					'\n\nTo developers:\n\n' +
					`The original "${ translatedFile }" contains superfluous messages.\n` +
					`The following messages should be removed from the "${ code }" language files as they do not appear in the source language:` +
					`\n- ${ superfluousKeys.join('\n- ') }`;
			}

			fs.writeFileSync(path.join(outdir, 'readme.txt'), readme);

			console.log('    - A "readme.txt" was generated.');
		}
	});

	console.log('--- Process completed successfully.');
	console.log('--- Please see "' + destination + path.sep + '" for the result.');

	detectDuplicateInResult(process.argv[2], process.argv[3], languages);
}
