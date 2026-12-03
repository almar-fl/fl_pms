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
        viewModel = new CollectorViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        //#region Association

        ko.attach('CollectorDetailModel', viewModel.CollectorDetailModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CollectorViewModel = function () {

        //#region Declarations
        var isCollectorDetailTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var isMapEdit = false;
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
            Project: ko.observable(),
            Projects: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.CollectorDetailModel = {
            Add: function () {
                AddMapItem();
            }
        }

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
            Project: ko.observable().extend({ required: true }),
            Projects: ko.observableArray(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        self.MapMaintenanceModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Collector: ko.observable(),
            CollectorName: ko.observable(),
            HiredDate: ko.observable(),
            ResignationDate: ko.observable(),
            IsActive: ko.observable(),
            Pda: ko.observable(),
            Pdas: ko.observable(),
            Cancel: function () {
                CancelAddingMapItem();
            },
            Save: function () {
                SaveMapItem();
            }
        };


        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeDropdowns();
            InitializeCollectorTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions


        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Maintenance Care Fund

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#collectorMaintenance');
        }

        function AddItem() {
            GetProjects();
            app.dialog.load('Add Collector', '#collectorMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.Projects(GetProjects());
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteCollector',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {

                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Collector Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.CollectorTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(item) {
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetCollector',
                type: 'GET',
                async: true,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.Project)
                        && app.utils.notNullOrUndefined(data.Project.Id)
                        && app.utils.notNullOrUndefined(data.Project.Key)) {
                        self.MaintenanceModel.Project((data.Project.Id + '_' + data.Project.Key));
                    }
                    else {
                        self.MaintenanceModel.Project(undefined);
                    }
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    app.dialog.load('Edit Collector', '#collectorMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateCollector' : '../../api/Reference/CreateCollector',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Collector', response.Message);
                        if (response.IsSuccess) {
                            self.CollectorTable.fnReloadAjax();
                            app.dialog.close('#collectorMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Collector Detail

        function GetItemMaps() {
            app.dialog.load('Collector Details', '#collectorDetail', 800);
            if (!isCollectorDetailTableLoaded) {
                InitializeCollectorDetailTable();
                isCollectorDetailTableLoaded = true;
            }
            else {
                self.CollectorDetailTable.fnReloadAjax();
            }
        }

        function CancelAddingMapItem() {
            app.dialog.close('#collectorDetailMaintenance');
        }

        function AddMapItem() {
            GetPdas();
            app.dialog.load('Add Collector Details', '#collectorDetailMaintenance', 600);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            self.MapMaintenanceModel.Collector(selectedData);
            self.MapMaintenanceModel.errors.showAllMessages(false);
            isMapEdit = false;
        }

        function EditMapItem(item) {
            GetPdas();
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetail',
                type: 'GET',
                async: true,
                data: {
                    //maintenanceCareFundId: (item.MaintenanceCareFund.Id + '_' + item.MaintenanceCareFund.Key),
                    id: item.ComposedId
                },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
                    self.MapMaintenanceModel.Collector((item.Collector.Id + '_' + item.Collector.Key));

                    if (data.PdaIdName != '-') {
                        self.MapMaintenanceModel.Pda((item.Pda.Id + '_' + item.Pda.Key));
                    }

                    self.MapMaintenanceModel.ResignationDate(app.utils.formatDate(data.ResignationDate));
                    self.MapMaintenanceModel.HiredDate(app.utils.formatDate(data.HiredDate));

                    if (data.ResignationDate == '0001-01-01T00:00:00') {
                        self.MapMaintenanceModel.ResignationDate('');
                    } else {
                        self.MapMaintenanceModel.ResignationDate(app.utils.formatDate(data.ResignationDate));
                    }

                    app.dialog.load('Edit Collector Detail', '#collectorDetailMaintenance', 600);
                    isMapEdit = true;

                }
            });
        }

        function DeleteMapItem(data) {
            if (confirm('Are you sure you want to remove this item?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteCollectorDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Collector Detail Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.CollectorDetailTable.fnReloadAjax();
                    }

                });
            }
        }

        function SaveMapItem() {
            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Reference/UpdateCollectorDetail' : '../../api/Reference/CreateCollectorDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Collector Detail', response.Message);
                        if (response.IsSuccess) {
                            self.CollectorDetailTable.fnReloadAjax();
                            app.dialog.close('#collectorDetailMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Filter
        function FilterTable() {
            self.CollectorTable.fnReloadAjax();
        }
        //function ResetFilterControlValues() {
        //    self.FilterModel.FilterField(undefined);
        //    self.FilterModel.FilterOperator(undefined);
        //    self.FilterModel.FilterValue(undefined);
        //    self.FilterModel.FilterAddedValue(undefined);
        //    self.FilterModel.FilterConcatenator(undefined);
        //}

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
        //    self.CollectorTable.fnReloadAjax();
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
        //#endregion

        //#endregion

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

        //function GetProjectList() {
        //    var items = [];
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetProjectsForMasterFile',
        //        type: 'GET',
        //        async: false,
        //        dataType: 'json',

        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {

        //            if (data.length > 0) {
        //                items = data;
        //            } else {
        //                items = [];
        //            }
        //        }
        //    });
        //    return items;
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

        function GetPdas() {
            app.utils.ajax({
                url: '../../api/Reference/GetPdas',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.PdaId,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MapMaintenanceModel.Pdas(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.Projects([]);
                    }
                }
            });

        }

        //function InitializeDropdowns() {
        //    projectArray = GetProjectList();
        //    projectCollection = new Dinqyjs.Collection(projectArray);
        //}

        //#endregion

        //#region Data Table

        function InitializeCollectorTable() {
            self.CollectorTable = $('#CollectorTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetCollectorTableByFilter',
                aoColumns: [
                    { mDataProp: 'Code' },
                    { mDataProp: 'Project' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                          { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                          { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },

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
                        containerId: 'CollectorTable'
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

                    data.GetMaps = function (data) {
                        if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(data.ComposedId)) {
                            selectedData = data.ComposedId;
                        }
                        GetItemMaps();
                    };
                    ko.renderTemplate('CollectorTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializeCollectorDetailTable() {
            self.CollectorDetailTable = $('#CollectorDetailTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetCollectorDetailTableByFilter',
                aoColumns: [
                    { mDataProp: 'CollectorName' },
                    { mDataProp: 'HiredDate' },
                    { mDataProp: 'ResignationDate' },
                    { mDataProp: 'IsActive' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'id', value: selectedData });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'CollectorDetailTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.Delete = function (data) {
                        DeleteMapItem(data);
                    };

                    data.Edit = function (data) {
                        EditMapItem(data);
                    };
                    data.HiredDate = app.utils.formatDate(data.HiredDate);

                    ko.renderTemplate('CollectorDetailTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#endregion


    };
})(this.app, jQuery);