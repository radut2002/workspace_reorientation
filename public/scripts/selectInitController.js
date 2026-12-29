var SelectInitController = function () {

	var reformatComplementaryComplaints = function () {
		$('.complementary-cis').each(function () {
			$(this).parent().replaceWith($(this));
		});
	}

	return {
		init: function () {
			reformatComplementaryComplaints();
		}
	}
}();

$(document).ready(function () {
	SelectInitController.init();
});
