(function (app, $) {

    $(function () {
        var viewModel = {};
        viewModel = new LotListViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('UploadModel', viewModel.UploadModel);

        //#endregion

        viewModel.Init();

    });

    $('#progressBar').hide();
    $('#excelErrorBody').hide();
    $('#start-import').hide();

    $('#start-import').on('click', function () {
        startImport(filePath);
    });

    var fileName = '';
    var isCompleted = false;
    var interval = null;
    var message = $('#Message');
    var percent;
    var filePath;
    var uploadOngoing = false;
    var isFirstLoad = false;
    var moduleName = 'ImportLotPrice';

    var csrfToken = $("input[name='__RequestVerificationToken']").val();
    Dropzone.options.dropzoneForm = {
        clickable: "#start-upload",
        previewsContainer: "#previews",
        createImageThumbnails: false,
        headers: {
            __RequestVerificationToken: csrfToken
        },
        uploadMultiple: false,
        init: function () {
            this.on("sending", function (file, xhr, formData) {
                $('#progressBar').show();
                $(message).append('<div class="alert alert-info text-center" role="alert"><strong>Uploading Excel....</strong></div>');
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                formData.append('module', moduleName);
                uploadOngoing = true;
            });
            this.on("complete", function (data) {
                var res = JSON.parse(data.xhr.responseText);
                fileName = res.fileName;
                filePath = res.filePath;
                $('#Message').empty();
                startValidation(filePath);
                //checkValidation(fileName);
                uploadOngoing = true;
            });

            this.on("totaluploadprogress", function (progress) {
                document.querySelector(".progress-bar").style.width = progress.toFixed(2) + "%";
                $('#totalProgress').text(progress.toFixed(2) + "%");
            });
        }
    };

    //#region -- Validation --

    function checkValidation(name) {

        var next = false;
        app.utils.ajax({
            url: '../Private/CheckValidation',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: name },
        }, function (data) {


            percent = data.NumberOfItems == 0 ? 0 : ((data.RowsCompleted * 100) / data.NumberOfItems).toFixed(2);
            document.querySelector(".progress-bar").style.width = percent + "%";
            $('.progress-bar').prop('aria-valuenow', percent);
            $('#totalProgress').text(percent + "%");

            $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validating Excel.</strong> ' + data.Message + ' </div>');
            if ((data.IsCompleted && data.IsSuccess)) {
                $(message).empty();
                $('#Message').append('<span class="col-lg-12 col-sm-12 col-md-12 text-center">' + data.Message + '</span><br /><div class="alert alert-warning text-center" role="alert">Validation Complete. Do you want to continue importing?</div>');
                $('#start-import').show();
                $('#start-upload').hide();
                $('#closeButton').show();
                next = false;

            } else if (data.IsCompleted && !data.IsSuccess) {

                GetValidationErrors(name);
                $('#start-upload').show();
                $('#closeButton').show();
                next = false;
            } else {
                next = true;
            }


        });
        if (next) {

            checkValidation(fileName);

        }
    }

    function startValidation(obj) {
        $('#start-upload').hide();
        $('#closeButton').hide();
        app.utils.ajax({
            url: '../Private/ValidateExcel',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { filePath: obj, module: moduleName },
        }, function (data) {

            if (data.IsSuccess) {
                $(message).empty();
                $('.progress-bar').removeClass('progress-bar-info').addClass('progress-bar-warning');
                setTimeout(checkValidation(fileName), 2000);
                //checkValidation(fileName);
            }

        });
    }

    function GetValidationErrors(obj) {
        app.utils.ajax({
            url: '../../api/Reference/GetExcelValidationErrors',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: obj },
        }, function (data) {

            $('#progressBar').hide();

            $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validation Complete!</strong>. Errors detected.</div>');
            var mapItem = $.map(data, function (item) {
                return result = {
                    RowNumber: item.RowNumber,
                    Message: item.Message
                };
            });
            var dataArr = sortResults(mapItem, 'RowNumber', true);


            $.each(dataArr, function (index, value) {

                $('#errortbody').append('<tr><td>' + value.RowNumber + '</td><td>' + value.Message + '</td></tr>');


            });
            $('#excelErrorBody').show();



        });
    }

    //#endregion

    function sortResults(arr, prop, asc) {
        arr = arr.sort(function (a, b) {
            if (asc) return (a[prop] > b[prop]) ? 1 : ((a[prop] < b[prop]) ? -1 : 0);
            else return (b[prop] > a[prop]) ? 1 : ((b[prop] < a[prop]) ? -1 : 0);
        });
        return arr;
    }

    //#region Import

    function startImport(obj) {
        $('#start-import').hide();
        $('#closeButton').hide();
        app.utils.ajax({
            url: '../Private/ImportExcel',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { filePath: obj, module: moduleName },
        }, function (data) {

            if (data.IsSuccess) {
                $('.progress-bar').removeClass('progress-bar-warning').addClass('progress-bar-success');
                setTimeout(checkImportStatus(fileName), 2000);
                //checkImportStatus();
            }

        });
    }

    function checkImportStatus(name) {
        var next = false;
        app.utils.ajax({
            url: '../Private/CheckImport',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: name },
        }, function (data) {

            percent = data.NumberOfItems == 0 ? 0 : ((data.RowsCompleted * 100) / data.NumberOfItems).toFixed(2);

            document.querySelector(".progress-bar").style.width = percent + "%";

            $('.progress-bar').prop('aria-valuenow', percent);

            $('#totalProgress').text(percent + "%");

            $('#Message').html('<div class="alert alert-success text-center" role="alert"><strong>Importing Excel.</strong> ' + data.Message + ' </div>');

            if ((data.IsCompleted && data.IsSuccess)) {

                $('#Message').html('<span class="col-lg-12 col-sm-12 col-md-12 text-center">' + data.Message + '</span><br /><div class="alert alert-success text-center" role="alert"><strong>Import Successful!</strong></div>');
                $('#start-import').hide();
                $('#start-upload').show();
                $('#closeButton').show();

                next = false;
                uploadOngoing = false;
            } else {
                next = true;
            }


        });
        if (next) {
            checkImportStatus(fileName);
        }
    }

    //#endregion

    var LotListViewModel = function () {
        var self = this;

        self.IndexModel = {
            ShowImportLotPrice: function () {
                UploadFile();
            },
            SyncPrice: function () {
                SyncLotPrice();
            }
        };
        self.UploadModel = {
            Close: function () {
                CloseImportDialog();
            }
        };

        self.QueryModel = {
            EffectivityDates: ko.observableArray([]),
            EffectivityDate: ko.observable(),
            Projects: ko.observableArray([]),
            Project: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                isFirstLoad = false;

                FilterTable();
            }
        };

        self.QueryModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetEffectivityDates(data);
            }
        });

        self.Init = function () {
            isFirstLoad = true;
            GetProjectsForFilter();

            InitializeLotPriceListTable();
        };

        function FilterTable() {
            self.LotPriceListTable.fnReloadAjax();
        }

        function GetProjectsForFilter() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var projects = new Dinqyjs.Collection(data).where(function (element) {
                        return element.Code != 'HO';
                    });
                    var mapItem = $.map(projects.raw(), function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: item.Code
                        };
                    });
                    if (mapItem.length > 0) {
                        self.QueryModel.Projects(mapItem);
                    }
                    else {
                        self.QueryModel.Projects([]);
                    }
                }
            });
        }

        function GetEffectivityDates(projectCode) {
            app.utils.ajax({
                url: '../../api/Reference/GetEffectivityDatesBy',
                type: 'GET',
                async: false,
                data: { projectCode: projectCode },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: app.utils.formatDate(item),
                            Value: app.utils.formatDate(item)
                        };
                    });
                    if (mapItem.length > 0) {
                        self.QueryModel.EffectivityDates(mapItem);
                    }
                    else {
                        self.QueryModel.EffectivityDates([]);
                    }
                }
            });
        }

        function CloseImportDialog(obj) {
            if (!obj) {
                $('.progress-bar').removeClass('progress-bar-success').addClass('progress-bar-info');
                $('#progressBar').hide();
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                $(message).empty();

                FilterTable();
            }

            app.dialog.close('#uploadDialog');
        }

        function UploadFile() {
            app.dialog.load('Upload Excel File', '#uploadDialog', 800);
        }

        function SyncLotPrice() {
          
            app.utils.ajax({
                url: '../../api/Reference/SyncLotPrice',
                type: 'POST',
                async: true,
                //data: ko.toJSON(),
                data: ko.toJSON(self.QueryModel.Project()),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Lot Price Syncing', response.Message);
                    if (response.IsSuccess) {
                        self.LotPriceListTable.fnReloadAjax();
                    }
                    //app.module.shared.IsAdding(false);
                }
            });
        }

        function InitializeLotPriceListTable() {
            self.LotPriceListTable = $('#LotPriceListTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetLotPriceListTableByFilter',
                aoColumns: [
                { mDataProp: 'EffectivityDate' },
                { mDataProp: 'EffectivityDate' },
                { mDataProp: 'PhaseCode' },
                { mDataProp: 'SectorCode' },
                { mDataProp: 'LotClassCode' },
                { mDataProp: 'LotPrice' },
                { mDataProp: 'Discount' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                       { FilterName: "EffectivityDate", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectivityDate()) ? self.QueryModel.EffectivityDate() : null },
                       { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                       { FilterName: "IsFirstLoad", Value: isFirstLoad }
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });

                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'LotPriceListTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.LotPrice = data.LotPrice.toCurrency(2, '.', ',');
                    data.Discount = data.Discount.toCurrency(2, '.', ',');
                    data.EffectivityDate = app.utils.formatDate(data.EffectivityDate);

                    ko.renderTemplate('LotPriceListTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }
    };

})(this.app, jQuery);