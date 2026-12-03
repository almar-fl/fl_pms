(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new BlockViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('UploadModel', viewModel.UploadModel);
        //#endregion

        viewModel.Init();
    });

    //#endregion


    $('#progressBar').hide();
    $('#excelErrorBody').hide();
    $('#start-import').hide();

    $('#start-import').on('click', function () {
        startImport(filePath);
    });

    //#region -- Upload --

    //#region -- Variable Declaration --
    var fileName = '';
    var isCompleted = false;
    var interval = null;
    var message = $('#Message');
    var percent;
    var filePath;
    var uploadOngoing = false;
    var moduleName = 'Block';
    //#endregion

    //#region -- Dropzone/Upload Function --
    //File Upload response from the server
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



    //#endregion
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

    //#endregion 

    //#region function

    function sortResults(arr, prop, asc) {
        arr = arr.sort(function (a, b) {
            if (asc) return (a[prop] > b[prop]) ? 1 : ((a[prop] < b[prop]) ? -1 : 0);
            else return (b[prop] > a[prop]) ? 1 : ((b[prop] < a[prop]) ? -1 : 0);
        });
        return arr;
    }



    //#endregion
    //#region Models

    var BlockViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            },
            Upload: function () {
                UploadFile();
            },
            Download: function () {
                DownloadFile();
            }
        };

        self.UploadModel = {
            Close: function () {
                CloseImportDialog();
            }
        };

        self.QueryModel = {
            Code: ko.observable(),
            Description: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            SectorCode: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.MaintenanceModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Sector: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
            Sectors: ko.observable(),
            Phase: ko.observable(),
            Project: ko.observable(),
            ProjectCode: ko.observable(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            GetProjectsForFilter();
            InitializeBlockTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.MaintenanceModel.Sector.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetSector(parameter);
            } else {
                self.MaintenanceModel.Phase('');
                self.MaintenanceModel.Project('');

            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element
        function CloseImportDialog(obj) {
            if (!obj) {
                $('.progress-bar').removeClass('progress-bar-success').addClass('progress-bar-info');
                $('#progressBar').hide();
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                $(message).empty();
                self.BlockTable.fnReloadAjax();
            }

            app.dialog.close('#uploadDialog');
        }

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#blockMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Block', '#blockMaintenance', 700);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
            GetSectors();

        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteBlock',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Block Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.BlockTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);

            GetSectors();
            app.utils.ajax({
                url: '../../api/Reference/GetBlock',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.Sector)
                        && app.utils.notNullOrUndefined(data.Sector.Id)
                        && app.utils.notNullOrUndefined(data.Sector.Key)) {
                        self.MaintenanceModel.Sector((data.Sector.Id + '_' + data.Sector.Key));
                    }
                    else {
                        self.MaintenanceModel.Sector(undefined);
                    }

                    app.dialog.load('Edit Block', '#blockMaintenance', 700);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateBlock' : '../../api/Reference/CreateBlock',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Block', response.Message);
                        if (response.IsSuccess) {
                            self.BlockTable.fnReloadAjax();
                            app.dialog.close('#blockMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetSectors() {
            app.utils.ajax({
                url: '../../api/Reference/GetSectorsByProject',
                type: 'GET',
                async: false,
                data: { projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MaintenanceModel.Sectors(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Sectors([]);
                    }
                }
            });
        }

        function GetSector(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetSector',
                type: 'GET',
                data: { id: id, projectCode: self.QueryModel.Project() },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    GetPhase(data.Phase.Id + '_' + data.Phase.Key);
                }
            });
        }

        function GetPhase(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetPhase',
                type: 'GET',
                data: { id: id, projectCode: self.QueryModel.Project() },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.MaintenanceModel.Phase(data.Code + ' - ' + data.Description);
                    GetProject(data.Project.Id + '_' + data.Project.Key);
                }
            });
        }

        function GetProject(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetProject',
                type: 'GET',
                data: { id: id },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.MaintenanceModel.Project(data.Code + ' - ' + data.Description);
                    self.MaintenanceModel.ProjectCode(data.Code);
                }
            });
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
        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.BlockTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeBlockTable() {
            self.BlockTable = $('#BlockTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetBlockTableByFilter',
                aoColumns: [
                    { mDataProp: 'SectorCode' },
                    { mDataProp: 'ProjectCode' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                       { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                       { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                       { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                       { FilterName: "SectorCode", Value: app.utils.notNullOrUndefined(self.QueryModel.SectorCode()) ? self.QueryModel.SectorCode() : null },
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
                        containerId: 'BlockTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    ko.renderTemplate('BlockTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#region Manage Excel

        function DownloadFile() {
            window.location = '../Private/DownloadBlockExcel';
        }

        function UploadFile() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Import Block', '#uploadDialog', 800);

        }

        //#endregion

        //#endregion
    };
    //#endregion
})(this.app, jQuery);