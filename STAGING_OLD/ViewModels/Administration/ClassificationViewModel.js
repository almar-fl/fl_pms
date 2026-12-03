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
        viewModel = new ClassificationViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('FilterModel', viewModel.FilterModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ClassificationViewModel = function () {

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

        self.FilterModel = {
            FilterList: ko.observableArray(),
            Filters: ko.observable(),
            IsClearVisible: ko.observable(false),
            IsFilterControlVisible: ko.observable(true),
            IsFilterAddedValueVisible: ko.observable(false),
            IsFilterValueVisible: ko.observable(false),
            IsFilterOperatorActive: ko.observable(false),
            IsFilterValueActive: ko.observable(false),
            IsFilterConcatenatorActive: ko.observable(false),
            FilterField: ko.observable(),
            FilterOperator: ko.observable(),
            FilterConcatenator: ko.observable(),
            FilterValue: ko.observable(),
            FilterAddedValue: ko.observable(),
            FilterFields: [{ Text: 'Choose', Value: undefined },
                { Text: 'Code', Value: '0|Code' },
                { Text: 'Description', Value: '0|Description' }],
            FilterOperators: ko.observableArray(),
            StringOnlyFields: ['Code', 'Description'],
            ExceptionList: ['Clear'
                , 'Filter'
                , 'ExceptionList'
                , 'IsClearVisible'
                , 'FilterFields'
                , 'IsFilterAddedValueVisible'
                , 'IsFilterControlVisible'
                , 'StringOnlyFields'
                , 'NumericOnlyFields'
                , 'FilterList'],
            Clear: function () {
                ClearFilter();
            },
            RemoveFilter: function (obj) {
                RemoveFilterItem(obj);
            },
            Filter: function () {
                FilterItem();
            }
        };

        self.MaintenanceModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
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
            InitializeClassificationTable();
        };

        //#endregion        

        //#endregion

        //#region Subscriptions

        self.FilterModel.FilterField.subscribe(function (data) {
            var raws = [];
            self.FilterModel.IsFilterOperatorActive(app.utils.stringNotNullOrEmpty(data));

            if (app.utils.stringNotNullOrEmpty(data)) {
                if (data == 'Blank') {
                    self.FilterModel.FilterValue('Blank');
                }

                $.each(app.constants.filterOperators, function (index, item) {
                    if (item.ValidDataType == 'all') {
                        raws.push({ Text: item.Text, Value: item.Value });
                    }

                    if ($.inArray(data.substring(2, data.length), self.FilterModel.NumericOnlyFields) > -1) {
                        if (item.ValidDataType == 'numeric') {
                            raws.push({ Text: item.Text, Value: item.Value });
                        }
                    }

                    if ($.inArray(data.substring(2, data.length), self.FilterModel.StringOnlyFields) > -1) {
                        if (item.ValidDataType == 'string') {
                            raws.push({ Text: item.Text, Value: item.Value });
                        }
                    }
                });
            }
            if (raws.length > 0) {
                self.FilterModel.FilterOperators(raws);
            }
        });

        self.FilterModel.FilterOperator.subscribe(function (data) {
            self.FilterModel.IsFilterValueActive(app.utils.stringNotNullOrEmpty(data));
            if (app.utils.stringNotNullOrEmpty(data)) {
                if (data == 'Between') {
                    self.FilterModel.IsFilterValueVisible(true);
                    self.FilterModel.IsFilterAddedValueVisible(true);
                }
                else if (data == 'Blank') {
                    self.FilterModel.IsFilterValueVisible(false);
                    self.FilterModel.IsFilterAddedValueVisible(false);
                }
                else {
                    self.FilterModel.IsFilterValueVisible(true);
                    self.FilterModel.IsFilterAddedValueVisible(false);
                }
            }
        });

        self.FilterModel.FilterValue.subscribe(function (data) {
            self.FilterModel.IsFilterConcatenatorActive(app.utils.stringNotNullOrEmpty(data));
        });

        self.FilterModel.FilterConcatenator.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (app.utils.stringNotNullOrEmpty(self.FilterModel.FilterField())
                    && app.utils.stringNotNullOrEmpty(self.FilterModel.FilterOperator())
                    && app.utils.stringNotNullOrEmpty(self.FilterModel.FilterValue())) {

                    if (data == '^') {
                        self.FilterModel.IsFilterControlVisible(false);
                    }
                    var ctr = app.utils.notNullOrUndefined(self.FilterModel.FilterList()) ? self.FilterModel.FilterList().length + 1 : 1;
                    self.FilterModel.FilterList.push(
                        {
                            Id: ctr,
                            Field: self.FilterModel.FilterField().substring(2, self.FilterModel.FilterField().length),
                            WithAssociation: self.FilterModel.FilterField().substring(0, 1) == 1 ? "1" : "0",
                            Operator: self.FilterModel.FilterOperator(),
                            Value: self.FilterModel.FilterValue(),
                            OtherValue: app.utils.notNullOrUndefined(self.FilterModel.FilterAddedValue()) ? self.FilterModel.FilterAddedValue() : '',
                            Concatenator: self.FilterModel.FilterConcatenator()
                        });

                    MapFilter();

                    ResetFilterControlValues();
                }
            }
        });

        self.FilterModel.Filters.subscribe(function (data) {
            self.FilterModel.IsClearVisible(app.utils.stringNotNullOrEmpty(data));
        });

        //#endregion

        //#region Private Methods

        //#region Filter

        function MapFilter() {
            self.FilterModel.Filters(undefined);

            $.each(self.FilterModel.FilterList(), function (index, item) {
                if (app.utils.notNullOrUndefined(item)) {
                    var str = app.utils.stringNotNullOrEmpty(item.OtherValue) ? (item.Value + '#' + item.OtherValue + '*') : (item.Value + '*');
                    self.FilterModel.Filters(index > 0
                        ? self.FilterModel.Filters()
                            + item.WithAssociation + '|'
                            + item.Field + '_'
                            + item.Operator + '#'
                            + str
                            + item.Concatenator + ';'
                        : item.WithAssociation + '|'
                            + item.Field + '_'
                            + item.Operator + '#'
                            + str
                            + item.Concatenator + ';'
                        );
                }
            });
        }

        function ResetFilterControlValues() {
            self.FilterModel.FilterField(undefined);
            self.FilterModel.FilterOperator(undefined);
            self.FilterModel.FilterValue(undefined);
            self.FilterModel.FilterAddedValue(undefined);
            self.FilterModel.FilterConcatenator(undefined);
        }

        function ClearFilter() {
            app.utils.clearDataModel(self.FilterModel, self.FilterModel.ExceptionList);
            self.FilterModel.FilterList([]);
            self.FilterModel.IsFilterControlVisible(true);
        }

        function FilterItem() {
            self.ClassificationTable.fnReloadAjax();
        }

        function RemoveFilterItem(obj) {
            if (app.utils.notNullOrUndefined(obj)) {
                var selectedItem = ko.utils.arrayFilter(self.FilterModel.FilterList(), function (item) {
                    return item.Id == obj.Id;
                });

                if (app.utils.notNullOrUndefined(selectedItem)) {
                    self.FilterModel.FilterList.remove(selectedItem[0]);
                    MapFilter();
                }
            }
        }

        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#ClassificationMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Classification', '#ClassificationMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteClassification',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Classification Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ClassificationTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);            
            app.utils.ajax({
                url: '../../api/Reference/GetClassification',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    app.dialog.load('Edit Classification', '#ClassificationMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateClassification' : '../../api/Reference/CreateClassification',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Classification', response.Message);
                        if (response.IsSuccess) {
                            self.ClassificationTable.fnReloadAjax();
                            app.dialog.close('#ClassificationMaintenance');
                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Data Table

        function InitializeClassificationTable() {
            self.ClassificationTable = $('#ClassificationTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetClassificationTableByFilter',
                aoColumns: [{ mDataProp: 'Code' },
                    { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'filters', value: self.FilterModel.Filters() });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'ClassificationTable'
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

                    ko.renderTemplate('ClassificationTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);