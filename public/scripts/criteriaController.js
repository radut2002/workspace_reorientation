// Controlleur de critères et contre indications
var CriteriaController = function() {
	var handleDisplaySV = function()
	{
		$('.displaySV').click(function(){
			$('#signesVitaux').toggle();
			$('#displaySV-text, #hideSV-text').toggleClass('hidden');
		});
	}

	return {
		//main function to initiate the module
		init: function () {
			handleDisplaySV();
		}
	};
}();

jQuery(document).ready(function () {
	CriteriaController.init();
});