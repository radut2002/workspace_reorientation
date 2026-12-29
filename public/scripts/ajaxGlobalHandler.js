var AjaxGlobalHandler = function () {

	var handleAjaxError = function() {
		$( document ).ajaxError(function( event, xhr, settings ) {
			//test xhr status 401 Unautheticated=> page reload
			if (xhr.status === 401) {
				window.location.reload();
			}
		});
	}

	return {
		//main function to initiate the module
		init: function () {
			handleAjaxError();
		}
	};

}();

jQuery(document).ready(function () {
	AjaxGlobalHandler.init();
});



