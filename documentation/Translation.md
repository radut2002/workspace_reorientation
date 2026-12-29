[TOC]

# Translation, multi-language support

## How to add

All tranlations files are located under the `i18n/` folder.

This is a two level hierarchy.

First level is the language. (two letters named folders, language code, e.g. `fr`, `en`, `it`...)

Second level is the country. (two letters named folders, country code, e.g. `CA`, `US`, `BE`...)

At the second level, only specifics translations for the country are listed in those files.


## File naming

Name of the file should be meaningful and include the language code and optionally the country code

Example: `auth.fr.json` and `auth.en.json`

Example, in case of a country: `auth.fr-CA.json` and `auth.en-US.json`


## Key naming

Name of keys used in our tranlations files should be meaningful and include a prefix.

Keys always start with an underscore (`_`) and subsequent words are separated with
underscores.

The first word represents the context: template name, application section, message type (`ERR` for
general error messages or `INFO` for general information/success messages).

Example: `_AUTH_CONNECTION_TITLE` is the key for the "title" of "connection" in the context of
the "auth" page/template.


## Configuration

If you ever need to add a language, update `lib/supportedLocales.js`.


## Translation in template (pug) files

Translations are as simple as: `#{ __('_AUTH_CONNECTION_TITLE') }`

See https://github.com/jeresig/i18n-node-2 for samples.


## npm scripts

There is an _npm_ script to generate the compiled translation files from `i18n/` to `locales/`.

You may run the `createLanguageFiles` _npm_ script and see the result.

However, there are `prestart` and `pretest` scripts that do the same, so simply doing a `npm start` or `npm test` will automatically trigger the `createLanguageFiles` script.
