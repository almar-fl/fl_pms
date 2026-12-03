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
        viewModel = new LotViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.validatedObservable(viewModel.LotPriceModel);
        ko.attach('LotPriceModel', viewModel.LotPriceModel);
        ko.attach('UploadModel', viewModel.UploadModel);
        ko.attach('DownloadModel', viewModel.DownloadModel);
        ko.validatedObservable(viewModel.POCModel);
        ko.attach('POCModel', viewModel.POCModel);

        //#endregion

        viewModel.Init();


    });

    //#endregion


    //$("#tableButtons .upload").replaceWith("<div class='btn-group' role='group'>" +
    //    "<button type='button' class='btn btn-primary dropdown-toggle' data-toggle='dropdown' aria-expanded='false'>" +
    //    "Upload" +
    //    "<span class='caret'></span></button>" +
    //    "<ul class='dropdown-menu' role='menu'>" +
    //    "<li><a href='#' data-bind='click: UploadLot'>Lot</a></li>" +
    //    "<li><a href='#' data-bind='click: UploadLotPrice'>Lot Price</a></li>" +
    //    "</ul>" +
    //    "</div>");


    //$("#tableButtons .download").replaceWith("<div class='btn-group' role='group'>" +
    //    "<button type='button' class='btn btn-primary dropdown-toggle' data-toggle='dropdown' aria-expanded='false'>" +
    //    "Download" +
    //    "<span class='caret'></span></button>" +
    //    "<ul class='dropdown-menu' role='menu'>" +
    //    "<li><a href='#' data-bind='click: DownloadLot'>Lot</a></li>" +
    //    "<li><a href='#' data-bind='click: DownloadLotPrice'>Lot Price</a></li>" +
    //    "</ul>" +
    //    "</div>");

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
    var moduleName = 'Lot';
    var isFirstLoad = false;
    var isLotPriceUpload = false;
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

    var LotViewModel = function () {

        //#region Declarations
        var isLotMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var isDataLoaded = true;
        var lotNumber = null;
        var projectComposedId;

        var landOwnerArray;
        var landOwnerCollection;

        var projectArray;
        var projectCollection;

        var phaseArray;
        var phaseCollection;

        var sectorArray;
        var sectorCollection;

        var blockArray;
        var blockCollection;

        var lotClassArray;
        var lotClassCollection;

        var lotStatusArray;
        var lotStatusCollection;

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
            UploadLot: function () {
                moduleName = "Lot";
                UploadFile();
            },
            UploadLotPrice: function () {
                moduleName = "LotPrice";
                UploadFile();
            },
            DownloadLot: function () {
                DownloadLot('Lot');
            },
            UpdateLotPrice: function () {
                //DownloadLot('LotPrice');
                ShowLotPrice();
            },
            UpdatePOC: function () {
                UpdatePOC();
            },
            ShowImportLotPrice: function () {
                moduleName = "ImportLotPrice";
                UploadFile();
            }

        };
        self.UploadModel = {

            Close: function () {
                CloseImportDialog();
            }

        };

        self.ImportLotPriceModel = {
            Close: function () {
                //$('.progress-bar').removeClass('progress-bar-success').addClass('progress-bar-info');
                //$('#progressBar').hide();
                //$('#excelErrorBody').hide();
                //$('#errortbody').empty();
                //$(message).empty();
                //self.LotTable.fnReloadAjax();

                //app.dialog.close('#uploadLotPriceDialog');
            }
        };

        self.QueryModel = {
            LotNumber: ko.observable(),
            Description: ko.observable(),
            TotalPrice: ko.observable(),
            NumberOfLots: ko.observable(),
            EffectiveDateFrom: ko.observable(),
            EffectiveDateTo: ko.observable(),
            LotStatus: ko.observable(),
            LotClass: ko.observable(),
            Block: ko.observable(),
            Sector: ko.observable(),
            Phase: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            LandOwner: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                isFirstLoad = false;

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

            LotNumber: ko.observable().extend({ required: true }),
            NumberOfLots: ko.observable().extend({ required: true, number: true }),
            TotalPrice: ko.observable(0).extend({ required: true, number: true, numeric: 2 }),
            InventoryDiscount: ko.observable(0).extend({ required: true, number: true }),
            NetTotalPrice: ko.observable(),
            LotStatus: ko.observable(),
            LotStatusName: ko.observable(),
            LotStatuses: ko.observableArray(),
            LotClass: ko.observable().extend({ required: true }),
            LotClassCode: ko.observable(),
            LotClasses: ko.observableArray(),
            Block: ko.observable().extend({ required: true }),
            Blocks: ko.observableArray(),
            BlockCode: ko.observable(),
            Sector: ko.observable().extend({ required: true }),
            Sectors: ko.observableArray(),
            SectorCode: ko.observable(),
            Phase: ko.observable().extend({ required: true }),
            Phases: ko.observableArray(),
            PhaseCode: ko.observable(),
            Project: ko.observable().extend({ required: true }),
            Projects: ko.observableArray(),
            ProjectCode: ko.observable(),
            LandOwner: ko.observable().extend({ required: true }),
            LandOwners: ko.observableArray(),
            LotDescription: ko.observable(),
            IsBlockSelected: ko.observable(),
            EffectiveDateFrom: ko.observable(),
            EffectiveDateTo: ko.observable(),
            PercentageOfCompletion: ko.observable(),
            Remarks: ko.observable(),

            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        self.LotPriceModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Projects: ko.observableArray(),
            Project: ko.observable().extend({ required: true }),
            Phases: ko.observableArray(),
            Phase: ko.observable(),
            Sectors: ko.observableArray(),
            Sector: ko.observable(),
            Blocks: ko.observableArray(),
            Block: ko.observable(),
            LotClasses: ko.observableArray(),
            LotClass: ko.observable(),
            LotNumber: ko.observable(),
            LotPrice: ko.observable(),
            EffectiveDateFrom: ko.observable(),
            InventoryDiscount: ko.observable(),

            Cancel: function () {
                CancelAddingLotPriceItem();
            },
            Save: function () {
                SaveLotPriceItem();
            }
        };

        self.POCModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Projects: ko.observableArray(),
            Project: ko.observable().extend({ required: true }),
            Phases: ko.observableArray(),
            Phase: ko.observable().extend({ required: true }),
            Sectors: ko.observableArray(),
            Sector: ko.observable().extend({ required: true }),
            PercentageOfCompletion: ko.observable().extend({ required: true, number: true, numeric: 2 }),
            Cancel: function () {
                app.dialog.close('#pOCMaintenance');
            },
            Save: function () {
                SavePOC();
            }
        };



        //#endregion

        //#region Methods

        self.Init = function () {
            GetProjectsForFilter();

            GetAllDatasForDropdown();

            isFirstLoad = true;

            InitializeLotTable();

        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.LotPriceModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                var project = projectCollection.first(function (element) {
                    return element.Code === parameter;
                });
                projectComposedId = project.Id + '_' + project.Key;
                self.LotPriceModel.Phases(GetPhasesDropdown(project.Id, project.Key, false));
            } else {
                self.LotPriceModel.Phases([]);
                self.LotPriceModel.Sectors([]);
                self.LotPriceModel.Blocks([]);
            }
        });

        self.LotPriceModel.Phase.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var phase = phaseCollection.first(function (element) {
                    return element.Code === parameter;
                });
                self.LotPriceModel.Sectors(GetSectorDropdown(phase.Id, phase.Key, false));
            } else {
                self.LotPriceModel.Sectors([]);
                self.LotPriceModel.Blocks([]);
            }
        });

        self.POCModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                var project = projectCollection.first(function (element) {
                    return element.Code === parameter;
                });
                projectComposedId = project.Id + '_' + project.Key;
                self.POCModel.Phases(GetPhasesDropdown(project.Id, project.Key, false));
            } else {
                self.POCModel.Phases([]);
                self.POCModel.Sectors([]);
            }
        });

        self.POCModel.Phase.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var phase = phaseCollection.first(function (element) {
                    return element.Code === parameter;
                });
                self.POCModel.Sectors(GetSectorDropdown(phase.Id, phase.Key, false));
            } else {
                self.POCModel.Sectors([]);
            }
        });

        self.LotPriceModel.Sector.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var sectors = sectorCollection.first(function (element) {
                    return element.Code === parameter;
                });

                self.LotPriceModel.Blocks(GetBlockDropdown(sectors.Id, sectors.Key, false));
            } else {
                self.LotPriceModel.Blocks([]);
            }

        });


        self.MaintenanceModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var project = projectCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                self.MaintenanceModel.LandOwners(GetLandOwnerDropdown(project.Id, project.Key));
                self.MaintenanceModel.Phases(GetPhasesDropdown(project.Id, project.Key, true));
            }

        });

        self.MaintenanceModel.Phase.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var current = phaseCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.PhaseCode(current.Code);
                self.MaintenanceModel.Sectors(GetSectorDropdown(current.Id, current.Key, true));

                LotDescription();
            }

        });
        self.MaintenanceModel.LotNumber.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {


                LotDescription();
            }

        });
        self.MaintenanceModel.Sector.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var current = sectorCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.SectorCode(current.Code);
                self.MaintenanceModel.Blocks(GetBlockDropdown(current.Id, current.Key, true));
                LotDescription();
            }

        });

        self.MaintenanceModel.Block.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var current = blockCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.BlockCode(current.Code);
                LotDescription();
            }

        });

        self.MaintenanceModel.LotClass.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && isDataLoaded === true) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var current = lotClassCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                self.MaintenanceModel.LotClassCode(current.Code);
                LotDescription();
            }

        });
        self.MaintenanceModel.TotalPrice.subscribe(function (data) {
            var totalPrice = app.utils.notNullOrUndefined(data) ? data : 0;
            var discount = app.utils.notNullOrUndefined(self.MaintenanceModel.InventoryDiscount()) ? self.MaintenanceModel.InventoryDiscount() : 0;


            NetTotalPrice(totalPrice, discount);

        });

        self.MaintenanceModel.InventoryDiscount.subscribe(function (data) {
            var totalPrice = app.utils.notNullOrUndefined(self.MaintenanceModel.TotalPrice()) ? self.MaintenanceModel.TotalPrice() : 0;
            var discount = app.utils.notNullOrUndefined(data) ? data : 0;



            NetTotalPrice(totalPrice, discount);
        });
        //#endregion

        //#region Private Methods        

        //#region Model Related
        function NetTotalPrice(tp, id) {


            self.MaintenanceModel.NetTotalPrice((tp - id).toCurrency(2, '.', ','));

        }

        //#region Lot

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#lotMaintenance');
        }

        function CloseImportDialog(obj) {
            if (!obj) {
                $('.progress-bar').removeClass('progress-bar-success').addClass('progress-bar-info');
                $('#progressBar').hide();
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                $(message).empty();
                self.LotTable.fnReloadAjax();
            }

            app.dialog.close('#uploadDialog');
        }

        function CloseDownloadDialog() {

            app.dialog.close('#downloadDialog');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            isEdit = false;


            app.dialog.load('Add Lot', '#lotMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);


            self.MaintenanceModel.errors.showAllMessages(false);
            var dateNow = moment().format('MM/DD/YYYY');
            self.MaintenanceModel.EffectiveDateFrom(dateNow);
            self.MaintenanceModel.EffectiveDateTo(dateNow);

            self.MaintenanceModel.Projects(GetProjectDropdown());
            self.MaintenanceModel.LotClasses(GetLotClassDropdown(true));
            self.MaintenanceModel.LotStatuses(GetLotStatusDropdown());
            self.MaintenanceModel.LotStatus(GetStatus('Available').ComposedId);

        }

        function SetStatusAvailable(data) {
            app.utils.ajax({
                url: '../../api/Reference/SetStatusAvailable',
                type: 'POST',
                async: true,
                data: ko.toJSON(data),
                dataType: 'json',
            }, function (response) {
                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Change Lot Status', response.Message);
                if (response.IsSuccess) {
                    self.LotTable.fnReloadAjax();
                }

            });
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Lot Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.LotTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);


            isDataLoaded = false;
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            isEdit = true;
            self.MaintenanceModel.Projects(GetProjectDropdown());
            self.MaintenanceModel.LotClasses(GetLotClassDropdown(true));
            self.MaintenanceModel.LotStatuses(GetLotStatusDropdown());
            app.utils.ajax({
                url: '../../api/Reference/GetLot',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: data.ProjectCode },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    self.MaintenanceModel.LandOwners(GetLandOwnerDropdown(data.Project.Id, data.Project.Key));
                    self.MaintenanceModel.Phases(GetPhasesDropdown(data.Project.Id, data.Project.Key));
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.EffectiveDateFrom(app.utils.formatDate(data.EffectiveDateFrom));




                    if (data.EffectiveDateTo == '0001-01-01T00:00:00') {
                        self.MaintenanceModel.EffectiveDateTo('');
                    } else {
                        self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    }

                    if (app.utils.notNullOrUndefined(data.LandOwner)) {
                        self.MaintenanceModel.LandOwner((data.LandOwner.Id + '_' + data.LandOwner.Key));
                    }

                    isDataLoaded = true;

                    self.MaintenanceModel.Project((data.Project.Id + '_' + data.Project.Key));
                    self.MaintenanceModel.Phase((data.Phase.Id + '_' + data.Phase.Key));
                    self.MaintenanceModel.Sector((data.Sector.Id + '_' + data.Sector.Key));
                    self.MaintenanceModel.Block((data.Block.Id + '_' + data.Block.Key));
                    self.MaintenanceModel.LotStatus((data.LotStatus.Id + '_' + data.LotStatus.Key));
                    self.MaintenanceModel.LotClass((data.LotClass.Id + '_' + data.LotClass.Key));
                    self.MaintenanceModel.LandOwner(data.LandOwner.Id + '_' + data.LandOwner.Key)
                    app.dialog.load('Edit Lot', '#lotMaintenance', 600);
                }
            });
        }

        function SaveItem() {

            if (self.MaintenanceModel.isValid()) {

                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateLot' : '../../api/Reference/CreateLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Lot', response.Message);
                        if (response.IsSuccess) {
                            self.LotTable.fnReloadAjax();
                            app.dialog.close('#lotMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        function UploadFile() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Upload Excel File', '#uploadDialog', 800);

        }

        function DownloadFile() {
            app.dialog.load('Download Template', '#downloadDialog', 800);

        }

        function DownloadLot(obj) {
            if (obj == 'Lot') {
                window.location = '../Private/DownloadExcel';
            } else if (obj == 'LotPrice') {
                window.location = '../Private/DownloadLotPriceExcel';
            }

        }

        function LotDescription() {

            var phase = app.utils.notNullOrUndefined(self.MaintenanceModel.PhaseCode()) ? self.MaintenanceModel.PhaseCode() : "-";
            var sector = app.utils.notNullOrUndefined(self.MaintenanceModel.SectorCode()) ? self.MaintenanceModel.SectorCode() : "-";
            var block = app.utils.notNullOrUndefined(self.MaintenanceModel.BlockCode()) ? self.MaintenanceModel.BlockCode() : "-";
            var lotNo = app.utils.notNullOrUndefined(self.MaintenanceModel.LotNumber()) ? self.MaintenanceModel.LotNumber() : "-";
            var lotClass = app.utils.notNullOrUndefined(self.MaintenanceModel.LotClassCode()) ? self.MaintenanceModel.LotClassCode() : "-";

            self.MaintenanceModel.LotDescription(phase + '/' + sector + block + '/' + lotNo + ' ' + lotClass);

        }


        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return element.Code;
                }).distinct().map(function (element) {
                    return { Text: element, Value: element }
                });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    switch (module) {
                        case "GetPhases":
                            self.LotPriceModel.Phases(newCollection.raw());
                            self.POCModel.Phases(newCollection.raw());
                            break;
                        case "GetSectors":
                            self.LotPriceModel.Sectors(newCollection.raw());
                            self.POCModel.Sectors(newCollection.raw());
                            break;
                        case "GetBlocks":
                            self.LotPriceModel.Blocks(newCollection.raw());
                            break;
                        case "GetLotClasses":
                            self.LotPriceModel.LotClasses(newCollection.raw());
                            break;
                    }
                }
                else {
                    switch (module) {
                        case "GetPhases":
                            self.LotPriceModel.Phases([]);
                            self.POCModel.Phases([]);
                            break;
                        case "GetSectors":
                            self.LotPriceModel.Sectors([]);
                            self.POCModel.Sectors([]);
                            break;
                        case "GetBlocks":
                            self.LotPriceModel.Blocks([]);
                            break;
                        case "GetLotClasses":
                            self.LotPriceModel.LotClasses([]);;
                            break;
                    }
                }
            }
        }

        //#endregion

        //#region Lot Price

        function CancelAddingLotPriceItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#lotPriceMaintenance');
        }


        function ShowLotPrice() {
            app.utils.clearDataModel(self.LotPriceModel, self.LotPriceModel.ExceptionList);
            self.LotPriceModel.errors.showAllMessages(false);

            GetProjects();
            self.LotPriceModel.LotClasses(GetLotClassDropdown(false));
            app.dialog.load('Update Lot Price', '#lotPriceMaintenance', 600);


        }

        function UpdatePOC() {
            app.utils.clearDataModel(self.POCModel, self.POCModel.ExceptionList);
            self.POCModel.errors.showAllMessages(false);

            GetProjects();
            app.dialog.load('Update Percentage of Completion', '#pOCMaintenance', 600);


        }

        function SaveLotPriceItem() {
            if (self.LotPriceModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateLotPrice',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.LotPriceModel, self.LotPriceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating Lot Price', response.Message);
                        if (response.IsSuccess) {
                            self.LotTable.fnReloadAjax();
                            app.dialog.close('#lotPriceMaintenance');
                        }
                    }
                });
            } else {
                self.LotPriceModel.errors.showAllMessages();
            }

        }

        function SavePOC() {
            if (self.POCModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdatePOC',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.POCModel, self.POCModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating Percentage of Completion', response.Message);
                        if (response.IsSuccess) {
                            app.dialog.close('#pOCMaintenance');
                        }
                    }
                });
            } else {
                self.POCModel.errors.showAllMessages();
            }

        }

        //#endregion

        //#region Association

        //function GetLotClasses() {
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetLotClasses',
        //        type: 'GET',
        //        async: true,
        //        dataType: 'json',

        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            var mapItem = $.map(data, function (item) {
        //                return result = {
        //                    Text: item.Code,
        //                    Value: (item.Id + '_' + item.Key)
        //                };
        //            });
        //            if (mapItem.length > 0) {
        //                mapItem.unshift({ Text: 'Choose', Value: undefined });
        //                self.MaintenanceModel.LotClasses(mapItem);
        //            }
        //            else {
        //                self.MaintenanceModel.LotClasses([]);
        //            }
        //        }
        //    });
        //}

        function GetLotClasses() {
            app.utils.ajax({
                url: '../../api/Reference/GetLotClassesForMasterFile',
                type: 'GET',
                async: true,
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
                        self.MaintenanceModel.LotClasses(mapItem);
                    }
                    else {
                        self.MaintenanceModel.LotClasses([]);
                    }
                }
            });
        }

        function GetLotClass(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetLotClass',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                var parameter;
                var code;
                var idKey;
                if (app.utils.notNullOrUndefined(data)) {

                    code = data.Code;
                } else {

                    code = data.Code;
                }

                lotClassCode = code;

                self.MaintenanceModel.LotClassCode(code);


            });
        }

        function GetBlocks() {
            app.utils.ajax({
                url: '../../api/Reference/GetBlocks',
                type: 'GET',
                async: true,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MaintenanceModel.Blocks(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Blocks([]);
                    }
                }
            });
        }

        function GetBlock(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetBlock',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                var parameter;
                var code;
                var idKey;
                if (app.utils.notNullOrUndefined(data)) {
                    idKey = data.Id.toString() + '_' + data.Key;
                    parameter = data.Sector.Id.toString() + '_' + data.Sector.Key;
                    code = (data.Code + ' -' + data.Description);
                    blockCode = data.Code;
                } else {
                    parameter = data;
                    code = (data.Code + ' -' + data.Description);
                    blockCode = data.Code;

                }
                self.MaintenanceModel.Block(idKey);
                self.MaintenanceModel.BlockCode(code);


                GetSector(parameter);
            });
        }

        function GetSector(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetSector',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                var parameter;
                var code;
                var idKey;
                if (app.utils.notNullOrUndefined(data)) {
                    idKey = data.Id.toString() + '_' + data.Key;
                    parameter = data.Phase.Id.toString() + '_' + data.Phase.Key;
                    code = (data.Code + ' - -' + data.Description);
                    sectorCode = data.Code;
                } else {
                    parameter = data;
                }
                self.MaintenanceModel.Sector(idKey);
                self.MaintenanceModel.SectorCode(code);
                GetPhase(parameter);
                LotDescription();


            });
        }

        function GetPhase(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetPhase',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                var parameter;
                var code;
                var idKey;
                if (app.utils.notNullOrUndefined(data)) {
                    idKey = data.Id.toString() + '_' + data.Key;
                    parameter = data.Project.Id.toString() + '_' + data.Project.Key;
                    code = (data.Code + ' -' + data.Description);
                    phaseCode = data.Code;
                } else {
                    parameter = data;
                    code = data;
                    phaseCode = data;
                }

                self.MaintenanceModel.Phase(idKey);
                self.MaintenanceModel.PhaseCode(code);
                GetProject(parameter);
                LotDescription();
            });
        }

        function GetProject(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetProject',
                type: 'GET',
                async: true,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                var code;
                var idKey;
                if (app.utils.notNullOrUndefined(data)) {
                    idKey = data.Id.toString() + '_' + data.Key;
                    code = (data.Code + ' -' + data.Description);

                } else {
                    code = data;
                }
                self.MaintenanceModel.Project(idKey);
                self.MaintenanceModel.ProjectCode(code);
            });
        }

        function GetStatus(name) {
            var item = lotStatusCollection.first(function (element) {
                return element.Name === name;
            });

            return item;

        }

        function GetLotStatuses() {

            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: true,
                data: { typeCode: 'LOT_STATUS' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    //var mapItem = $.map(data, function (item) {
                    //    return result = {
                    //        Text: item.Name,
                    //        Value: (item.Id + '_' + item.Key)
                    //    };
                    //});
                    //if (mapItem.length > 0) {
                    //    mapItem.unshift({ Text: 'Choose', Value: undefined });
                    //    self.MaintenanceModel.LotStatuses(mapItem);
                    //}
                    //else {
                    //    self.MaintenanceModel.LotStatuses([]);
                    //}
                    if (!isEdit) {
                        GetStatus('Available');
                    }

                    lotStatusArray = data;
                    lotStatusCollection = new Dinqyjs.Collection(lotStatusCollection);
                }
            });

        }

        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: item.Code
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.LotPriceModel.Projects(mapItem);
                        self.POCModel.Projects(mapItem);
                    }
                    else {
                        self.LotPriceModel.Projects([]);
                        self.POCModel.Projects([]);
                    }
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

        function GetList(url) {
            var items = [];
            app.utils.ajax({
                url: url,
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetListPerProject(url, project) {
            var items = [];
            app.utils.ajax({
                url: url,
                type: 'GET',
                data: { project: project },
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetListForStatus() {

            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: false,
                data: { typeCode: 'LOT_STATUS' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    items = data;
                }
            });
            return items;
        }

        function GetAllDatasForDropdown() {
            projectArray = GetList('../../api/Reference/GetProjectsForMasterFile');
            projectCollection = new Dinqyjs.Collection(projectArray);

            lotClassArray = GetList('../../api/Reference/GetLotClassesForMasterFile');
            lotClassCollection = new Dinqyjs.Collection(lotClassArray);

            lotStatusArray = GetListForStatus();
            lotStatusCollection = new Dinqyjs.Collection(lotStatusArray);
        }

        function GetProjectDropdown() {
            var items = projectCollection;

            var selectedProjects = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedProjects = mapItem;
            } else {

                selectedProjects = [];
            }

            return selectedProjects;
        }

        function GetPhasesDropdown(id, key, isForLotModel) {

            phaseArray = isForLotModel == true ? GetListPerProject('../../api/Reference/GetPhases', self.MaintenanceModel.Project()) : GetListPerProject('../../api/Reference/GetPhases', projectComposedId);
            phaseCollection = new Dinqyjs.Collection(phaseArray);

            if (phaseCollection.raw() == null) return [];
            var selectedItems = [];

            var mapItem = $.map(phaseCollection.raw(), function (item) {
                if (isForLotModel == true) {
                    return result = {
                        Text: item.Code + ' - ' + item.Description,
                        Value: (item.Id + '_' + item.Key)
                    };
                } else {
                    return result = {
                        Text: item.Code + ' - ' + item.Description,
                        Value: item.Code
                    };
                }
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedItems = mapItem;
            } else {

                selectedItems = [];
            }

            return selectedItems;
        }


        function GetLandOwnerDropdown(id, key) {

            landOwnerArray = GetListPerProject('../../api/Reference/GetLandOwners', self.MaintenanceModel.Project());
            landOwnerCollection = new Dinqyjs.Collection(landOwnerArray);

            if (landOwnerCollection.raw() == null) return [];
            var selectedItems = [];

            var mapItem = $.map(landOwnerCollection.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedItems = mapItem;
            } else {

                selectedItems = [];
            }

            return selectedItems;
        }

        function GetSectorDropdown(id, key, isForLotModel) {

            sectorArray = isForLotModel == true ? GetListPerProject('../../api/Reference/GetSectors', self.MaintenanceModel.Project()) : GetListPerProject('../../api/Reference/GetSectors', projectComposedId);
            sectorCollection = new Dinqyjs.Collection(sectorArray);

            var newCollection = sectorCollection.map(function (element) {
                return element.Code;
            }).distinct().map(function (element) {
                return { Text: element, Value: element }
            });


            if (sectorCollection.raw() == null) return [];
            var selectedItems = [];


            if (isForLotModel) {

                var mapItem = $.map(sectorCollection.raw(), function (item) {
                    if (item.Phase.Id == id && item.Phase.Key == key) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    }
                });

                if (mapItem.length > 0) {
                    mapItem.unshift({ Text: 'Choose', Value: undefined });
                    selectedItems = mapItem;
                } else {
                    selectedItems = [];
                }
            }

            if (!isForLotModel) {
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    selectedItems = newCollection.raw();
                } else {
                    selectedItems = [];
                }
            }



            return selectedItems;
        }

        function GetBlockDropdown(id, key, isForLotModel) {

            blockArray = isForLotModel == true ? GetListPerProject('../../api/Reference/GetBlocks', self.MaintenanceModel.Project()) : GetListPerProject('../../api/Reference/GetBlocks', projectComposedId);
            blockCollection = new Dinqyjs.Collection(blockArray);
            var newCollection = blockCollection.ascending(function (x) { return parseInt(x.Code) }).map(function (element) {
                return element.Code;
            }).distinct().map(function (element) {
                return { Text: element, Value: element }
            });

            if (blockCollection.raw() == null) return [];
            var selectedItems = [];

            if (isForLotModel) {
                var mapItem = $.map(blockCollection.ascending(function (x) { return parseInt(x.Code) }).raw(), function (item) {
                    if (item.Sector.Id == id && item.Sector.Key == key) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    }
                });



                if (mapItem.length > 0) {
                    mapItem.unshift({ Text: 'Choose', Value: undefined });
                    selectedItems = mapItem;
                } else {

                    selectedItems = [];
                }
            }

            if (!isForLotModel) {
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    selectedItems = newCollection.raw();
                } else {
                    selectedItems = [];
                }
            }


            return selectedItems;
        }

        function GetLotClassDropdown(isForLotModel) {
            var items = lotClassCollection;
            var selectedItems = [];

            var mapItem = $.map(items.raw(), function (item) {
                if (isForLotModel) {
                    return result = {
                        Text: item.Code + ' - ' + item.Description,
                        Value: (item.Id + '_' + item.Key)
                    };
                } else {
                    return result = {
                        Text: item.Code + ' - ' + item.Description,
                        Value: item.Code
                    };
                }
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedItems = mapItem;
            } else {

                selectedItems = [];
            }

            return selectedItems;
        }



        function GetLotStatusDropdown() {
            var items = lotStatusCollection;

            var selectedItems = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Name,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedItems = mapItem;
            } else {

                selectedItems = [];
            }

            return selectedItems;
        }
        //#endregion

        //#endregion        

        //#region Filter
        function FilterTable() {
            self.LotTable.fnReloadAjax();

        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeLotTable() {
            self.LotTable = $('#LotTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetLotTableByFilter',
                aoColumns: [
                { mDataProp: 'LotDescription' },
                { mDataProp: 'LotNumber' },
                { mDataProp: 'NumberOfLots' },
                { mDataProp: 'TotalPrice' },
                { mDataProp: 'EffectiveDateFrom' },
                { mDataProp: 'EffectiveDateTo' },
                 { mDataProp: 'LotStatusName' },
                 { mDataProp: 'LotClassCode' },
                 { mDataProp: 'BlockCode' },
                 { mDataProp: 'SectorCode' },
                 { mDataProp: 'PhaseCode' },
                 { mDataProp: 'LandOwnerCode' },
                 { mDataProp: 'ProjectCode' }],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                       { FilterName: "LotNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.LotNumber()) ? self.QueryModel.LotNumber() : null },
                       { FilterName: "LotDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                       { FilterName: "TotalPrice", Value: app.utils.notNullOrUndefined(self.QueryModel.TotalPrice()) ? self.QueryModel.TotalPrice() : null },
                       { FilterName: "NumberOfLots", Value: app.utils.notNullOrUndefined(self.QueryModel.NumberOfLots()) ? self.QueryModel.NumberOfLots() : null },
                       { FilterName: "EffectiveDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateFrom()) ? self.QueryModel.EffectiveDateFrom() : null },
                       { FilterName: "EffectiveDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateTo()) ? self.QueryModel.EffectiveDateTo() : null },
                       { FilterName: "LotStatusName", Value: app.utils.notNullOrUndefined(self.QueryModel.LotStatus()) ? self.QueryModel.LotStatus() : null },
                       { FilterName: "LotClassCode", Value: app.utils.notNullOrUndefined(self.QueryModel.LotClass()) ? self.QueryModel.LotClass() : null },
                       { FilterName: "BlockCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Block()) ? self.QueryModel.Block() : null },
                       { FilterName: "SectorCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Sector()) ? self.QueryModel.Sector() : null },
                       { FilterName: "PhaseCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Phase()) ? self.QueryModel.Phase() : null },
                       { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                       { FilterName: "LandOwnerCode", Value: app.utils.notNullOrUndefined(self.QueryModel.LandOwner()) ? self.QueryModel.LandOwner() : null },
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
                        containerId: 'LotTable'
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

                    data.SetStatusAvailable = function (data) {
                        SetStatusAvailable(data);
                    };

                    if (data.LotStatusName == 'Booked') {
                        data.IsBooked = true;
                    } else {
                        data.IsBooked = false;
                    };

                    data.EffectiveDateFrom = app.utils.formatDate(data.EffectiveDateFrom);
                    data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);

                    data.TotalPrice = data.TotalPrice.toCurrency(2, '.', ',');
                    data.InventoryDiscount = data.InventoryDiscount.toCurrency(2, '.', ',');
                    data.NetTotalPrice = data.NetTotalPrice.toCurrency(2, '.', ',');

                    ko.renderTemplate('LotTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion
        //#endregion
    };

    //#endregion
})(this.app, jQuery);