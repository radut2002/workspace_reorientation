const { exec } = require("child_process");

exec("compat --recursive --target public/scripts --ignoreFeatures html", (error, stdout, stderr) => {
	if (error) {
		console.log(`error: ${error.message}`);
		return;
	}
	if (stderr) {
		console.log(`stderr: ${stderr}`);
		return;
	}
	console.log(`stdout: ${stdout}`);
	//check if stdout contains the word `errors`
	if (stdout.indexOf('errors') !== -1 ) {
		process.exitCode = 1;
	}
});