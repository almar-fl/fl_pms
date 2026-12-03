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
        viewModel = new PdaViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var PdaViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            }
        };

        self.QueryModel = {
            PdaId: ko.observable(),
            PdaSerialNumber: ko.observable(),
            BirPermitNumber: ko.observable(),
            EffectiveDateFrom: ko.observable(),
            EffectiveDateTo: ko.observable(),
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
            Code: ko.observable(),
            PdaId: ko.observable(),
            PdaSerialNumber: ko.observable(),
            BirPermitNumber: ko.observable(),
            Min: ko.observable(),
            PrinterModel: ko.observable(),
            PrinterSerial: ko.observable(),
            IsActive: ko.observable(false),
            EffectiveDateFrom: ko.observable(),
            EffectiveDateTo: ko.observable(),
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
            InitializePdaTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions


        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#pdaMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add PDA', '#pdaMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.PdaId + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeletePda',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'PDA Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.PdaTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            app.utils.ajax({
                url: '../../api/Reference/GetPda',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                 
                    self.MaintenanceModel.EffectiveDateFrom(app.utils.formatDate(data.EffectiveDateFrom));
                    if (data.EffectiveDateTo == '0001-01-01T00:00:00') {
                        self.MaintenanceModel.EffectiveDateTo('');
                    } else {
                        self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    }

                    app.dialog.load('Edit PDA', '#pdaMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdatePda' : '../../api/Reference/CreatePda',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving PDA', response.Message);
                        if (response.IsSuccess) {
                            self.PdaTable.fnReloadAjax();
                            app.dialog.close('#pdaMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.PdaTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializePdaTable() {
            self.PdaTable = $('#PdaTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetPdaTableByFilter',
                aoColumns: [
                    { mDataProp: 'PdaId' },
                    { mDataProp: 'PdaSerialNumber' },
                    { mDataProp: 'BirPermitNumber' },
                    { mDataProp: 'EffectiveDateFrom' },
                    { mDataProp: 'EffectiveDateTo' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "PdaId", Value: app.utils.notNullOrUndefined(self.QueryModel.PdaId()) ? self.QueryModel.PdaId() : null },
                    { FilterName: "PdaSerialNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PdaSerialNumber()) ? self.QueryModel.PdaSerialNumber() : null },
                    { FilterName: "BirPermitNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.BirPermitNumber()) ? self.QueryModel.BirPermitNumber() : null },
                    { FilterName: "EffectiveDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateFrom()) ? self.QueryModel.EffectiveDateFrom() : null },
                    { FilterName: "EffectiveDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateTo()) ? self.QueryModel.EffectiveDateTo() : null },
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
                        containerId: 'PdaTable'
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

                 

                    data.EffectiveDateFrom = app.utils.formatDate(data.EffectiveDateFrom);
                    data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);

                    ko.renderTemplate('PdaTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);