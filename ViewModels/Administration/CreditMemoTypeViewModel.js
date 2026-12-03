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
        viewModel = new CreditMemoTypeViewModel();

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

    var CreditMemoTypeViewModel = function () {

        //#region Declarations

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
            IsActive: ko.observable(),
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
            InitializeCreditMemoTypeTable();
        };

        //#endregion        

        //#endregion

        //#region Subscriptions

        //self.FilterModel.FilterField.subscribe(function (data) {
        //    var raws = [];
        //    self.FilterModel.IsFilterOperatorActive(app.utils.stringNotNullOrEmpty(data));

        //    if (app.utils.stringNotNullOrEmpty(data)) {
        //        if (data == 'Blank') {
        //            self.FilterModel.FilterValue('Blank');
        //        }

        //        $.each(app.constants.filterOperators, function (index, item) {
        //            if (item.ValidDataType == 'all') {
        //                raws.push({ Text: item.Text, Value: item.Value });
        //            }

        //            if ($.inArray(data.substring(2, data.length), self.FilterModel.NumericOnlyFields) > -1) {
        //                if (item.ValidDataType == 'numeric') {
        //                    raws.push({ Text: item.Text, Value: item.Value });
        //                }
        //            }

        //            if ($.inArray(data.substring(2, data.length), self.FilterModel.StringOnlyFields) > -1) {
        //                if (item.ValidDataType == 'string') {
        //                    raws.push({ Text: item.Text, Value: item.Value });
        //                }
        //            }
        //        });
        //    }
        //    if (raws.length > 0) {
        //        self.FilterModel.FilterOperators(raws);
        //    }
        //});

        //self.FilterModel.FilterOperator.subscribe(function (data) {
        //    self.FilterModel.IsFilterValueActive(app.utils.stringNotNullOrEmpty(data));
        //    if (app.utils.stringNotNullOrEmpty(data)) {
        //        if (data == 'Between') {
        //            self.FilterModel.IsFilterValueVisible(true);
        //            self.FilterModel.IsFilterAddedValueVisible(true);
        //        }
        //        else if (data == 'Blank') {
        //            self.FilterModel.IsFilterValueVisible(false);
        //            self.FilterModel.IsFilterAddedValueVisible(false);
        //        }
        //        else {
        //            self.FilterModel.IsFilterValueVisible(true);
        //            self.FilterModel.IsFilterAddedValueVisible(false);
        //        }
        //    }
        //});

        //self.FilterModel.FilterValue.subscribe(function (data) {
        //    self.FilterModel.IsFilterConcatenatorActive(app.utils.stringNotNullOrEmpty(data));
        //});

        //self.FilterModel.FilterConcatenator.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        if (app.utils.stringNotNullOrEmpty(self.FilterModel.FilterField())
        //            && app.utils.stringNotNullOrEmpty(self.FilterModel.FilterOperator())
        //            && app.utils.stringNotNullOrEmpty(self.FilterModel.FilterValue())) {

        //            if (data == '^') {
        //                self.FilterModel.IsFilterControlVisible(false);
        //            }
        //            var ctr = app.utils.notNullOrUndefined(self.FilterModel.FilterList()) ? self.FilterModel.FilterList().length + 1 : 1;
        //            self.FilterModel.FilterList.push(
        //                {
        //                    Id: ctr,
        //                    Field: self.FilterModel.FilterField().substring(2, self.FilterModel.FilterField().length),
        //                    WithAssociation: self.FilterModel.FilterField().substring(0, 1) == 1 ? "1" : "0",
        //                    Operator: self.FilterModel.FilterOperator(),
        //                    Value: self.FilterModel.FilterValue(),
        //                    OtherValue: app.utils.notNullOrUndefined(self.FilterModel.FilterAddedValue()) ? self.FilterModel.FilterAddedValue() : '',
        //                    Concatenator: self.FilterModel.FilterConcatenator()
        //                });

        //            MapFilter();

        //            ResetFilterControlValues();
        //        }
        //    }
        //});

        //self.FilterModel.Filters.subscribe(function (data) {
        //    self.FilterModel.IsClearVisible(app.utils.stringNotNullOrEmpty(data));
        //});

        //#endregion

        //#region Private Methods

        //#region Filter

        function FilterTable() {
            self.CreditMemoTypeTable.fnReloadAjax();
        }

        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#creditMemoTypeMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Credit Memo Type', '#creditMemoTypeMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Description + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteCreditMemoType',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Credit Memo Type Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.CreditMemoTypeTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);            
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoType',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    app.dialog.load('Edit Credit Memo Type', '#creditMemoTypeMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateCreditMemoType' : '../../api/Reference/CreateCreditMemoType',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Credit Memo Type', response.Message);
                        if (response.IsSuccess) {
                            self.CreditMemoTypeTable.fnReloadAjax();
                            app.dialog.close('#creditMemoTypeMaintenance');
                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Data Table

        function InitializeCreditMemoTypeTable() {
            self.CreditMemoTypeTable = $('#CreditMemoTypeTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetCreditMemoTypeTableByFilter',
                aoColumns: [{ mDataProp: 'Code' },
                    { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                          { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                          { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },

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
                        containerId: 'CreditMemoTypeTable'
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

                    ko.renderTemplate('CreditMemoTypeTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);