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
        viewModel = new TaxSetupViewModel();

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

    var TaxSetupViewModel = function () {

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
            Code: ko.observable(),
            Description: ko.observable(),
            ProjectCode: ko.observable(),
            PercentValue: ko.observable(),
            EffectiveFrom: ko.observable(),
            EffectiveTo: ko.observable(),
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
            Description: ko.observable(),
            PercentValue: ko.observable().extend({number:true}),
            EffectiveFrom: ko.observable(),
            EffectiveTo: ko.observable(),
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
            InitializeTaxSetupTable();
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
            app.dialog.close('#taxSetupMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Tax Setup', '#taxSetupMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteTaxSetup',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Penalty Setup Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.TaxSetupTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            app.utils.ajax({
                url: '../../api/Reference/GetTaxSetup',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                 
                    self.MaintenanceModel.EffectiveFrom(app.utils.formatDate(data.EffectiveFrom));
                    if (data.EffectiveTo == '0001-01-01T00:00:00') {
                        self.MaintenanceModel.EffectiveTo('');
                    } else {
                        self.MaintenanceModel.EffectiveTo(app.utils.formatDate(data.EffectiveTo));
                    }

                    app.dialog.load('Edit Tax Setup', '#taxSetupMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateTaxSetup' : '../../api/Reference/CreateTaxSetup',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Tax Setup', response.Message);
                        if (response.IsSuccess) {
                            self.TaxSetupTable.fnReloadAjax();
                            app.dialog.close('#taxSetupMaintenance');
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
            self.TaxSetupTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeTaxSetupTable() {
            self.TaxSetupTable = $('#TaxSetupTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetTaxSetupTableByFilter',
                aoColumns: [
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'PercentValue' },
                    { mDataProp: 'EffectiveFrom' },
                    { mDataProp: 'EffectiveTo' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                      { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                      { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                      { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.ProjectCode()) ? self.QueryModel.ProjectCode() : null },
                      { FilterName: "PercentValue", Value: app.utils.notNullOrUndefined(self.QueryModel.PercentValue()) ? self.QueryModel.PercentValue() : null },
                      { FilterName: "EffectiveFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveFrom()) ? self.QueryModel.EffectiveFrom() : null },
                      { FilterName: "EffectiveTo", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveTo()) ? self.QueryModel.EffectiveTo() : null },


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
                        containerId: 'TaxSetupTable'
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

                 

                    data.EffectiveFrom = app.utils.formatDate(data.EffectiveFrom);
                    data.EffectiveTo = app.utils.formatDate(data.EffectiveTo);

                    ko.renderTemplate('TaxSetupTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);