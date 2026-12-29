var AuthController = function () {

	/** jQuery selector for workplace select. */
	var workPlaceSelectSelector = '#workplace-select';

	/** jQuery selector for region select. */
	var regionSelectSelector = '#region-select';

	/** jQuery selector for opt group hospital select. */
	var optGroupHospitalSelector = '#opt-group-hospital';

	/** jQuery selector for opt group clinic select. */
	var optGroupClinicSelector = '#opt-group-clinic';

	/** jQuery selector for login form. */
	var loginFormSelector = '.login-form';

	/** jQuery selector for forget password form. */
	var forgetPasswordFormSelector = '.forget-form';

	/** jQuery selector for registration form. */
	var registrationFormSelector = '.register-form';

	/** jQuery selector for check if recaptcha On. */
	var isDoRecaptchaResponseSelector = '.g-do-recaptcha';

	var _handleTagsInput = function () {
		if (!jQuery().tagsInput) {
			return;
		}
		$('#tags_1').tagsInput({
			width: 'auto',
			'onAddTag': function () {
				//alert(1);
			}
		});
		$('#tags_2').tagsInput({
			width: 300
		});
	};

	var _handleInputMasks = function () {
		$("#mask_phone").inputmask('mask', {
			mask: __phoneNumberMask
		}); //specifying fn & options
		$("#extension").inputmask('Regex', {
			regex: __extensionRegEx
		}); //Only numbers, max 5
	};

	var _handlePasswordStrengthChecker = function () {
		var initialized = false;
		var input = $("#password_strength");

		input.keydown(function () {
			if (initialized === false) {
				// set base options
				input.pwstrength({
					raisePower: 1.4,
					minChar: 8,
					verdicts: ["Weak", "Normal", "Medium", "Strong", "Very Strong"],
					scores: [17, 26, 40, 50, 60]
				});

				// add your own rule to calculate the password strength
				input.pwstrength("addRule", "demoRule", function (options, word, score) {
					return word.match(/[a-z].[0-9]/) && score;
				}, 10, true);

				// set as initialized
				initialized = true;
			}
		});
	};

	var _isUserRegionInRegions = function(){
		if (__currentRegion && __currentRegion.regionCode){
			return !!__places.clinics.concat(__places.hospitals).filter(function(item){
				return (item.region && item.region.countryCode === __currentRegion.countryCode && item.region.regionCode === __currentRegion.regionCode);
			}).length
		} else {
			return false;
		}
	};

	var _buildWorkPlaceSelect = function(places, workPlaceSelectSelector){
		//clean up
		$(workPlaceSelectSelector).children('option, optgroup').remove();
		//rebuild
		$(workPlaceSelectSelector).append(
			'<option value=""></option>'
		);
		['hospitals','clinics'].forEach(function (key, index) {
			var label, id;
			if (index === 0 ) {
				label = __i18n.hospitalsLabel;
				id = "opt-group-hospital";
			} else {
				label = __i18n.clinicsLabel;
				id = "opt-group-clinic";
			}

			$(workPlaceSelectSelector).append(
				'<optgroup id="' + id +'" label="' + label + ' (' + places[key].length + '/' + places[key].length + ')"</optgroup>'
			);

			for (var j = 0; j < places[key].length; j++) {
				var place = places[key][j];
				var selector = (place.placeType === 'hospital') ? optGroupHospitalSelector:optGroupClinicSelector;
				$(selector).append(
					'<option value="' + place.placeId + '">' + escapeHTML(place.description) + '</option>'
				);
			}
		});

		$(workPlaceSelectSelector).select2().trigger('change');
	}

	var _handleRegionSelect = function() {
		if(__hasRegions){
			$(regionSelectSelector).select2({
				theme: 'bootstrap',
				width: '100%',
				containerCssClass: 'form-control',
				"language": {
					"noResults": function(){
						return __i18n.authNoResultsFound;
					}
				}
			}).on('select2:select', function (e) {
				var filteredPlaces;
				var regionCode = e.params.data.id;
				if(regionCode !== ''){
					filteredPlaces = {clinics: [], hospitals:[]};
					filteredPlaces.hospitals = __places.hospitals.filter(function(item){
						return item.region && item.region.regionCode === regionCode;
					});
					filteredPlaces.clinics = __places.clinics.filter(function(item){
						return item.region && item.region.regionCode === regionCode;
					});
				} else {
					filteredPlaces = JSON.parse(JSON.stringify(__places));
				}
				_buildWorkPlaceSelect(filteredPlaces, workPlaceSelectSelector);
				setupWorkplaceSelect(workPlaceSelectSelector);
				setFuseSearchData(filteredPlaces);
			});

			//select based on user currentRegion
			if (_isUserRegionInRegions()){
				$(regionSelectSelector).trigger({ type:'select2:select', params:{data:{id: __currentRegion.regionCode}}});
				$(regionSelectSelector).val(__currentRegion.regionCode).trigger('change');
			} else {
				$(regionSelectSelector).val("ALL").trigger('change');
			}

		}
	}

	//make submit function available in the global scope
	window.onLoginSubmit = function(token) {
		_onSubmit(loginFormSelector);
	};

	window.onPasswordSubmit = function(token) {
		_onSubmit(forgetPasswordFormSelector);
	};

	window.onRegistrationSubmit = function(token) {
		_onSubmit(registrationFormSelector);
	};

	var _onSubmit = function(selector){
		$(isDoRecaptchaResponseSelector).val(__isCaptchaValidation);
		$(selector)[0].submit();
	}

	return {
		//main function to initiate the module
		init: function () {
			_handleTagsInput();
			_handleInputMasks();
			_handlePasswordStrengthChecker();
			setupWorkplaceSelect(workPlaceSelectSelector);
			setFuseSearchData(__places);
			_handleRegionSelect();
		}
	};
}();

$(document).ready(function () {
	AuthController.init();
	SiteRedirectController.init();
});
