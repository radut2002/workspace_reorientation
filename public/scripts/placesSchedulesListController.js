/**
 * Client-side JavaScript for place management page.
 * Requires a `__i18n` object.
 */
var PlacesSchedulesListController = function () {

	/** jQuery selector for the schedules-list-table. */
	var schedulesListTableSelector = '#schedules-list-table';

	/** jQuery selector for the schedule delete icon. */
	var scheduleDeleteIconSelector = '.schedule-delete-icon';

	/** jQuery selector for the schedule preview icon. */
	var schedulePreviewIconSelector = '.schedule-preview-icon';

	/** jQuery selector for the delete schedule modal body. */
	var modalDeleteScheduleBodySelector = '#modal-delete-schedule-body';

	/** jQuery selector for the schedules-list-portlet. */
	var schedulesListWholePortletSelector = '#schedules-list-whole-portlet';

	var pencilIcon = '<i class="fa fa-pencil">';
	var calendarIcon = '<i class="fa fa-calendar">';
	var infinite = '&infin;';
	var colPreviewIndex = 4;

	/**
	 * Necessary for the render of the rows. If there is a planned hours available, it
	 * is the one that needs to be deleted first (before the schedules).
	 */
	var _isPlannedHoursAvailable = false;

	//prepare data for table
	var _initData = function (data) {
		_isPlannedHoursAvailable = false;

		return data.map(function (item, idx) {
			var now = moment();
			var dateFrom = (item.dateFrom && item.isSchedule) ? moment(item.dateFrom).format(dateFormat[__i18n.locale].shortDateTimeFormat) : moment(item.effectiveDate).format(dateFormat[__i18n.locale].shortDateTimeFormat);
			var dateTo = (item.dateTo && item.isSchedule) ? moment(item.dateTo).format(dateFormat[__i18n.locale].shortDateTimeFormat) : '-';
			var approvalAt = (item.approvalAt && item.isSchedule) ? moment(item.approvalAt).format(dateFormat[__i18n.locale].shortDateTimeFormat) : '-';

			var isPastSchedule = moment(item.dateTo).isBefore(now);
			var isCurrentSchedule = now.isBetween(moment(item.dateFrom), moment(item.dateTo));
			var canDeleteSchedule = moment(item.dateFrom).isAfter(now.add(1, 'day').startOf('day') );

			//first item set dateFrom to infinite
			if (idx === 0) {
				dateTo = infinite;
			}

			//second item, set dateFrom to infinite if item 0 is a plannedHours
			if ((idx === 1 && item.isSchedule && !data[0].isSchedule)) {
				dateTo = infinite;
			}

			//lastschedule, set dateFrom to infinite
			if (idx === data.length - 1 && item.isSchedule) {
				dateFrom = infinite;
			}

			// Will tell if there is a planned hours in the data.
			if (!item.isSchedule) {
				_isPlannedHoursAvailable = true;
			}

			return {
				_id: item._id,
				isSchedule: item.isSchedule,
				isCurrentSchedule: isCurrentSchedule,
				isPastSchedule: isPastSchedule,
				canDeleteSchedule: canDeleteSchedule,
				dateFrom: dateFrom,
				dateTo: dateTo,
				approvalAt: approvalAt
			}
		});
	}

	//add formattedData to table
	var _setSchedulesListFromResult = function (data) {
		var schedulesListTable = $(schedulesListTableSelector).DataTable();
		var formatedData = _initData(data);
		schedulesListTable.clear().rows.add(formatedData, true).draw();
	}

	/**
	 * Renders the current cell.
	 *
	 * @param {HTMLElement} td HTML element that represents the current cell.
	 * @param {Object} cellData Cell data.
	 * @param {Object} rowData Row data.
	 * @param {HTMLElement} row HTML element that represents the current row.
	 * @param {HTMLElement} col HTML element that represents the current column.
	 */
	var renderCell = function (td, cellData, rowData, row, col) {
		var now = moment();
		// Set first column icon.
		if (col === 0) {
			$(td).html(rowData.isSchedule ? calendarIcon : pencilIcon);
		}
		//set click event on preview button.
		var dateToPreview = (rowData.isCurrentSchedule) ? now.format(dateFormat[__i18n.locale].shortDateTimeFormat) : moment(rowData.dateFrom, dateFormat[__i18n.locale].shortDateTimeFormat).format(dateFormat[__i18n.locale].shortDateTimeFormat);
		_enablePreviewScheduleIcon(td, dateToPreview);

		// Bigger infinite sign in the table.
		if ((col === 1 && rowData.dateFrom === infinite) || (col === 2 && rowData.dateTo === infinite)) {
			$(td).css('line-height', '20px');
			$(td).css('font-size', '26px');
		}

		if (col !== 0 && !rowData.isSchedule) { // Set plannedHours in italic.
			$(td).css('font-style', 'italic');
			_removePreviewScheduleIcon(td, col);
			_enableDeleteScheduleIcon(td, rowData);
		} else if (rowData.isCurrentSchedule) {	// Set current schedule in bold.
			$(td).css('font-weight', 700);
			_removeDeleteScheduleIcon(td);
		} else if (rowData.isPastSchedule) {	// Set past schedule in gray.
			$(td).css('color', '#A9A9A9');
			_removeDeleteScheduleIcon(td);
			_removePreviewScheduleIcon(td, col);
		} else {
			if ((__userRole === __roleTypes.ADMIN || __userRole === __roleTypes.GESTIONNAIREETABLISSEMENT) && rowData.canDeleteSchedule) {
				if (rowData.dateTo === infinite && !_isPlannedHoursAvailable) {	// Enable only the last schedule.
					_enableDeleteScheduleIcon(td, rowData);
				} else {
					_disableDeleteScheduleIcon(td);
				}
			} else {
				_removeDeleteScheduleIcon(td);
			}
		}
	}

	/**
	 * Removes the preview button of a plannedHours.
	 *
	 * @param {HTMLElement} td Current table cell.
	 * @param {col} col index Current table cell.
	 */
	var _removePreviewScheduleIcon = function (td, col) {
		var previewIcon = $(td).children(schedulePreviewIconSelector);

		if (previewIcon) {
			previewIcon.remove();
			if (col === colPreviewIndex) {
				$(td).text('-')
			}

			previewIcon.addClass('cant-preview-schedule');
			previewIcon.removeClass('can-preview-schedule');
		}
	}

	/**
	 * Removes the delete button of a schedule.
	 *
	 * @param {HTMLElement} td Current table cell.
	 */
	var _removeDeleteScheduleIcon = function (td) {
		var deleteIcon = $(td).children(scheduleDeleteIconSelector);

		if (deleteIcon) {
			deleteIcon.tooltip('destroy');
			deleteIcon.replaceWith('-');
		}
	}

	/**
	 * Disables the delete button of a schedule.
	 *
	 * @param {HTMLElement} td Current table cell.
	 */
	var _disableDeleteScheduleIcon = function (td) {
		var deleteIcon = $(td).children(scheduleDeleteIconSelector);

		if (deleteIcon) {
			deleteIcon.tooltip('destroy');
			deleteIcon.attr({title: __i18n.schedulesCantDeleteTooltip}).tooltip({"html": true, "container": "body"});
			deleteIcon.addClass('cant-delete-schedule');
			deleteIcon.removeClass('can-delete-schedule');
		}
	}

	/**
	 * Enables the delete button of a schedule.
	 *
	 * @param {HTMLElement} td Current table cell.
	 * @param {Object} dateFrom The row's data.
	 */
	var _enableDeleteScheduleIcon = function (td, rowData) {
		var deleteIcon = $(td).children(scheduleDeleteIconSelector);

		if (deleteIcon) {
			deleteIcon.tooltip('destroy');
			deleteIcon.removeClass('cant-delete-schedule');
			deleteIcon.addClass('can-delete-schedule');

			deleteIcon.on('click', function (event) {
				_showDeleteScheduleModal(rowData);
			});
		}
	}

	/**
	 * Enables the preview button of a schedule.
	 *
	 * @param {HTMLElement} td Current table cell.
	 * @param {Moment} date The date to preview.
	 */
	var _enablePreviewScheduleIcon = function (td, date) {
		var previewIcon = $(td).children(schedulePreviewIconSelector);

		if (previewIcon) {
			previewIcon.removeClass('cant-preview-schedule');
			previewIcon.addClass('can-preview-schedule');

			_handlePreviewButtonClick(previewIcon, date);
		}
	}

	/**
	 * Handles a click on a preview schedule button.
	 *
	 * @param {jQueryElement} previewIcon The jQuery preview icon element.
	 * @param {Moment} date The date to preview.
	 */
	var _handlePreviewButtonClick = function (previewIcon, date) {
		previewIcon.on('click', function (event) {
			toggleVisibility(false, PlacesInstitutionController.configurationPanelSelector);
			toggleVisibility(true, PlacesPreviewController.scheduleListBackButtonSelector);

			var previewDate = moment(date, dateFormat[__i18n.locale].shortDateTimeFormat).format(dateFormat[__i18n.locale].shortDateFormat).toString();
			$(PlacesPreviewController.datePickerIdSelector).datepicker('setDate', previewDate);

			PlacesPreviewController.loadClinicInfos();

			scrollToElement(PlacesPreviewController.previewSchedulePanelSelector);
		});
	}

	/**
	 * Shows the delete schedule modal. User will have to confirm the deletion.
	 *
	 * @param {Object} dateFrom The row's data.
	 */
	var _showDeleteScheduleModal = function (rowData) {
		var modalDeleteScheduleContent = $(modalDeleteScheduleBodySelector).clone(true).html();
		modalDeleteScheduleContent = modalDeleteScheduleContent.replace('%date', rowData.dateFrom);

		var modal = bootbox.dialog({
			title: __i18n.schedulesModalDeleteTitle,
			message: modalDeleteScheduleContent,
			buttons: {
				cancel: {
					label: __i18n.commonCancel,
					className: "btn-default pull-left",
					callback: function () {
						return;
					}
				},
				delete: {
					label: __i18n.commonDelete,
					className: "btn green-haze pull-right delete-schedule-btn",
					callback: function (event) {
						if ($(modal).find('i').length === 0) {	// "Disables" button's click event so the user can't force click the button.
							$(event.target).html('<i class="fa fa-spinner fa-pulse" />');
							_deleteScheduleOrPlannedHours(rowData, modal);
						}

						return false;	// Keeps the modal open.
					}
				}
			}
		});
	}

	/**
	 * Deletes a schedule or planned hours, depending on the row.
	 *
	 * @param {Object} rowData Data of the complete row.
	 * @param {Object} modal The current modal - Used to close it when the call is successful (or fails).
	 */
	var _deleteScheduleOrPlannedHours = function (rowData, modal) {
		var baseUrl = rowData.isSchedule ? '/deleteSchedule/' : '/deletePlannedHours/';
		var clinicId = PlacesInstitutionController.getSelectedClinicInfos().clinicPlaceId;

		$.ajax({
			type: 'DELETE',
			url: baseUrl + clinicId + '/' + rowData._id.toString(),
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: 'json',
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			modal.modal('hide');
			_setSchedulesListFromResult(data);
			// Set Schedules dropDown
			PlacesConfigBaseScheduleController.initBaseScheduleSelect(data);
			toastr.success(__i18n.schedulesModalDeleteSuccessMessage, __i18n.schedulesModalDeleteTitle);
		}).fail(function (xhr) {
			modal.modal('hide');

			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		});
	}

	/**
	 * Initialises the datatable with the desired columns.
	 */
	var _initSchedulesListTable = function () {
		var schedulesListTable = $(schedulesListTableSelector);
		var cols = [
			{
				data: 'isSchedule',
				title: "",
				default: "",
				width: '5%',
				className: 'center-text'
			},
			{
				data: 'dateFrom',
				title: __i18n.schedulesStartDate,
				default: ""
			},
			{
				data: 'dateTo',
				title: __i18n.schedulesEndDate,
				default: ""
			},
			{
				data: 'approvalAt',
				title: __i18n.schedulesApprovedDate,
				default: ""
			},
			{
				title: __i18n.schedulesPreview,
				defaultContent: '<i class="fa fa-eye schedule-preview-icon" />',
				className: 'center-text'
			}
		];

		var columnDefinitions = [
			{
				orderable: false,
				width: '5%',
				createdCell: renderCell,
				targets: [0]
			}, {
				orderable: false,
				createdCell: renderCell,
				targets: [1, 2, 3, 4]
			}];

		// The "Delete Schedule" column only available for gestionnaire etablissement and gestInstall (for plannedHours).
		if (__userRole === __roleTypes.ADMIN || __userRole === __roleTypes.GESTIONNAIREETABLISSEMENT || __userRole === __roleTypes.GESTIONNAIREINSTALLATION) {
			cols.push({
				title: __i18n.commonDelete,
				defaultContent: '<i class="fa fa-trash schedule-delete-icon" />',
				className: 'center-text'
			});
			columnDefinitions[1].targets.push(5);
		}
		//set
		schedulesListTable.DataTable({
			bFilter: false,
			bInfo: false,
			bPaginate: false,
			bSortable: false,
			ordering: false,
			order: [[ 1, "desc" ]],
			language: {
				emptyTable: __i18n.previewEmptyTableMessage,
				loadingRecords: __i18n.dataLoading,
			},
			columns: cols,
			columnDefs: columnDefinitions,
			autoWidth: false
		});
	}

	/**
	 * Inits the schedules list by making an AJAX call that retrieves the schedules and the planned hours for a clinic.
	 *
	 * @param {String} clinicId The selected clinic ID.
	 */
	var initSchedulesListTable = function (clinicId) {
		$.ajax({
			type: 'GET',
			url: '/getSchedulesForClinic/' + clinicId,
			headers: {'x-csrf-token': $(CSRF_SELECTOR).attr('content')},
			dataType: 'json',
			xhrFields: {withCredentials: true}
		}).done(function (data) {
			_setSchedulesListFromResult(data);
			//Set Schedules dropDown
			PlacesConfigBaseScheduleController.initBaseScheduleSelect(data);
		}).fail(function (xhr) {
			if (xhr.status !== 401) {
				toastr.error(xhr.responseJSON.message, xhr.responseJSON.type);
			}
		});
	}

	return {
		init: function () {
			_initSchedulesListTable();
		},
		initSchedulesListTable: initSchedulesListTable,
		schedulesListWholePortletSelector: schedulesListWholePortletSelector
	}
}();

