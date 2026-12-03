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
        viewModel = new DiscountPlanViewModel();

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

    var DiscountPlanViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;

        var projectArray;
        var projectCollection;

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
            //ProjectCode: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            DiscountValue: ko.observable(),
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
            Project: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
            //Projects: ko.observable(),
            Projects: ko.observableArray(),
            DiscountValue: ko.observable().extend({ number: true }),
            IsAmount: ko.observable(),
            IsPercent: ko.observable(),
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
            InitializeDropdowns();
            InitializeDiscountPlanTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions


        self.MaintenanceModel.IsAmount.subscribe(function (data) {
            if (data == true) {
                self.MaintenanceModel.IsPercent(false);
            }
        });

        self.MaintenanceModel.IsPercent.subscribe(function (data) {
            if (data == true) {
                self.MaintenanceModel.IsAmount(false);
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#discountPlanMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.dialog.load('Add Discount Plan', '#discountPlanMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteDiscountPlan',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Discount Plan Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.DiscountPlanTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlan',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.Project)
                        && app.utils.notNullOrUndefined(data.Project.Id)
                        && app.utils.notNullOrUndefined(data.Project.Key)) {
                        self.MaintenanceModel.Project((data.Project.Id + '_' + data.Project.Key));

                        if (data.IsAmount) {
                            self.MaintenanceModel.DiscountValue(data.DiscountValue.toCurrency(2, '.', ','));
                        }

                        if (data.EffectiveTo == '0001-01-01T00:00:00') {
                            self.MaintenanceModel.EffectiveTo('');
                        } else {
                            self.MaintenanceModel.EffectiveTo(app.utils.formatDate(data.EffectiveTo));
                        }
                    }
                    else {
                        self.MaintenanceModel.Project(undefined);
                    }



                    self.MaintenanceModel.EffectiveFrom(app.utils.formatDate(data.EffectiveFrom));
                    app.dialog.load('Edit Discount Plan', '#discountPlanMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateDiscountPlan' : '../../api/Reference/CreateDiscountPlan',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Discount Plan', response.Message);
                        if (response.IsSuccess) {
                            self.DiscountPlanTable.fnReloadAjax();
                            app.dialog.close('#discountPlanMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        //function GetProjects() {
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetProjectsForMasterFile',
        //        type: 'GET',
        //        async: true,
        //        dataType: 'json',
        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            var mapItem = $.map(data, function (item) {
        //                return result = {
        //                    Text: item.Code + ' - ' + item.Description,
        //                    Value: (item.Id + '_' + item.Key)
        //                };
        //            });
        //            if (mapItem.length > 0) {
        //                mapItem.unshift({ Text: 'Choose', Value: undefined });
        //                self.MaintenanceModel.Projects(mapItem);
        //            }
        //            else {
        //                self.MaintenanceModel.Projects([]);
        //            }
        //        }
        //    });
        //}
        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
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
                        self.MaintenanceModel.Projects(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Projects([]);
                    }
                }
            });
        }

        function GetProjectList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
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

        function GetProjectsForFilter(projects) {
            if (app.utils.notNullOrUndefined(projects)) {
                var collection = projects.where(function (element) {
                    return element.Code != "HO";
                });

                var mapItem = $.map(collection.raw(), function (item) {
                    return result = {
                        Text: item.Code + ' - ' + item.Description,
                        Value: item.Code
                    };
                });
                if (mapItem.length > 0) {
                    self.QueryModel.Projects(mapItem);
                } else {
                    self.QueryModel.Projects([]);
                }
            } else {
                self.QueryModel.Projects([]);
            }
        }

        function InitializeDropdowns() {
            projectArray = GetProjectList();
            projectCollection = new Dinqyjs.Collection(projectArray);
            GetProjectsForFilter(projectCollection);

        }




        //#endregion

        //#endregion        

        //#region Filter

        function ResetFilterControlValues() {
            self.FilterModel.FilterField(undefined);
            self.FilterModel.FilterOperator(undefined);
            self.FilterModel.FilterValue(undefined);
            self.FilterModel.FilterAddedValue(undefined);
            self.FilterModel.FilterConcatenator(undefined);
        }

        //function ClearFilter() {
        //    app.utils.clearDataModel(self.FilterModel, self.FilterModel.ExceptionList);
        //    self.FilterModel.FilterList([]);
        //    self.FilterModel.IsFilterControlVisible(true);
        //}

        //function MapFilter() {
        //    self.FilterModel.Filters(undefined);

        //    $.each(self.FilterModel.FilterList(), function (index, item) {
        //        if (app.utils.notNullOrUndefined(item)) {
        //            var str = app.utils.stringNotNullOrEmpty(item.OtherValue) ? (item.Value + '#' + item.OtherValue + '*') : (item.Value + '*');
        //            self.FilterModel.Filters(index > 0
        //                ? self.FilterModel.Filters()
        //                    + item.WithAssociation + '|'
        //                    + item.Field + '_'
        //                    + item.Operator + '#'
        //                    + str
        //                    + item.Concatenator + ';'
        //                : item.WithAssociation + '|'
        //                    + item.Field + '_'
        //                    + item.Operator + '#'
        //                    + str
        //                    + item.Concatenator + ';'
        //                );
        //        }
        //    });
        //}

        //function FilterItem() {
        //    self.DiscountPlanTable.fnReloadAjax();
        //}

        //function RemoveFilterItem(obj) {
        //    if (app.utils.notNullOrUndefined(obj)) {
        //        var selectedItem = ko.utils.arrayFilter(self.FilterModel.FilterList(), function (item) {
        //            return item.Id == obj.Id;
        //        });

        //        if (app.utils.notNullOrUndefined(selectedItem)) {
        //            self.FilterModel.FilterList.remove(selectedItem[0]);
        //            MapFilter();
        //        }
        //    }
        //}

        function FilterTable() {
            self.DiscountPlanTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeDiscountPlanTable() {
            self.DiscountPlanTable = $('#DiscountPlanTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetDiscountPlanTableByFilter',
                aoColumns: [
                    { mDataProp: 'Project' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'DiscountValue' },
                    { mDataProp: 'EffectiveFrom' },
                    { mDataProp: 'EffectiveTo' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                        { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                        { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                        { FilterName: "DiscountValue", Value: app.utils.notNullOrUndefined(self.QueryModel.DiscountValue()) ? self.QueryModel.DiscountValue() : null },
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
                        containerId: 'DiscountPlanTable'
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

                    if (data.IsAmount) {
                        data.DiscountValue = data.DiscountValue.toCurrency(2, '.', ',');
                    }

                    ko.renderTemplate('DiscountPlanTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);