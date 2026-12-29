# Automated Language Translator Detection

## Context

Some clients are using the [built-in Google Translate](https://support.google.com/chrome/answer/173424?co=GENIE.Platform%3DDesktop&hl=en) feature of their Google Chrome navigator. This **can cause problems and security breaches** by badly translating pieces of the application. Specific terms, such as in the medical algorithm, need to be translated correctly. We also want to ensure everything is valid and can be processed in the back-end, such as dates.

## Our Solution

### Observer

We added an observer that checks if the user is using the built-in Google Translate feature. When the user activates the built-in translator, a warning (pop-up) shows up. The warning explains why the user shouldn't use the built-in translator and why he should use the application language translator.

### Non-blocking warning

The user has the choice of disabling the built-in Google Translate feature and use the application language translator. The user can also ignore the warning and keep using the built-in Google Translate feature, but the warning will be shown after each page refresh.

### Code

The code down below is in a front-end controller.

```javascript
function _handleBuiltInTranslator() {
		var observer = new MutationObserver(function (event) {
			if (document.documentElement.className.match('translated')) {
                // Translator is active!
                // Write actions here. We did put code to show our modal here.
			}
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class'],
			childList: false,
			characterData: false
		});
	}
```

A [MutationObserver](https://developer.mozilla.org/fr/docs/Web/API/MutationObserver) is used to intercept DOM's changes.

The `.observe(...)` function registers an instance of the observer. Therefore, every DOM's mutations will be notified.

## References
Our code was inspired from the suggestion of a user on StackOverflow : https://stackoverflow.com/questions/4887156/detecting-google-chrome-translation

