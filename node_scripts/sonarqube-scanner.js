#!/usr/bin/env node
// Default locale: "en_CA", source code encoding: "UTF-8"
const sonarqube = require('sonarqube-scanner');
const config = require('dotenv').config();

sonarqube({
	serverUrl: process.env.SONAR_URL,
	token: process.env.SONAR_LOGIN,
	options: {
		"sonar.projectKey": "reorientation",
		"sonar.projectName": "reorientation",
		"sonar.sourceEncoding": "UTF-8",
		"sonar.sources": "app.js, lib/, routes/, public/scripts, db/migrations",
		"sonar.javascript.lcov.reportPaths": "test/reports/coverage/lcov.info",
		"sonar.exclusions": "test/automated/**, test/reports/**",
		"sonar.coverage.exclusions": "test/**, views/**, public/scripts/**, db/**",
        "sonar.cpd.exclusions": " db/migrations/**, test/automated/**",
        "sonar.scm.disabled": "true"
	}
});