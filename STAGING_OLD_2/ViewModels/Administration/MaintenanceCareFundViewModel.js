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
        viewModel = new MaintenanceCareFundViewmodel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        //#region Association

        ko.attach('MaintenanceCareFundDetailModel', viewModel.MaintenanceCareFundDetailModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var MaintenanceCareFundViewmodel = function () {

        //#region Declarations
        var isMaintenanceCareFundDetailTableLoaded = false;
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
            Description: ko.observable(),
            //ProjectCode: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            PhaseCode: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.MaintenanceCareFundDetailModel = {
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
                , 'isValid'
                , 'IsSectorDescriptionShown'],
            Id: ko.observable(),
            Key: ko.observable(),
            SectorIds: ko.observableArray(),
            Code: ko.observable(),
            Description: ko.observable(),
            Sectors: ko.observable(),
            Project: ko.observable(),
            //Projects: ko.observable(),
            Projects: ko.observableArray(),
            Phase: ko.observable(),
            Phases: ko.observable(),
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
            MaintenanceCareFund: ko.observable(),
            Value: ko.observable(),
            EffectiveFrom: ko.observable(),
            EffectiveTo: ko.observable(),
            IsAmount: ko.observable(),
            IsPercent: ko.observable(),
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
            if (self.QueryModel.Project() != "-") {
                InitializeMaintenanceCareFundTable();
            }
            //InitializeMaintenanceCareFundTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

       

        self.MapMaintenanceModel.IsAmount.subscribe(function (data) {
            if (data == true) {
                self.MapMaintenanceModel.IsPercent(false);
            }
        });

        self.MapMaintenanceModel.IsPercent.subscribe(function (data) {
            if (data == true) {
                self.MapMaintenanceModel.IsAmount(false);
            }
        });


        self.MaintenanceModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetPhases(parameter);
            }
        });

        self.MaintenanceModel.Phase.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetSectors(parameter);
            }
        });
        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Maintenance Care Fund

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#maintenanceCareFundMaintenance');
        }

        function AddItem() {
            app.dialog.load('Add Maintenance Care Fund', '#maintenanceCareFundMaintenance', 700);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            GetProjects();

            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteMaintenanceCareFund',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {

                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Maintenance Care Fund Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.MaintenanceCareFundTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(item) {
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            GetProjects();

            app.utils.ajax({
                url: '../../api/Reference/GetMaintenanceCareFund',
                type: 'GET',
                async: true,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    GetSectorMaintenanceCareFundsByMaintenanceCareFund(item.ComposedId);
                    self.MaintenanceModel.Project((data.Project.Id + '_' + data.Project.Key));
                    self.MaintenanceModel.Phase((data.Phase.Id + '_' + data.Phase.Key));
                    app.dialog.load('Edit Maintenance Care Fund', '#maintenanceCareFundMaintenance', 600);

                    isEdit = true;

                   

                }
            });
        }

        function SaveItem() {
            ParseBinding();
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateMaintenanceCareFund' : '../../api/Reference/CreateMaintenanceCareFund',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Maintenance Care Fund', response.Message);
                        if (response.IsSuccess) {
                            self.MaintenanceCareFundTable.fnReloadAjax();
                            app.dialog.close('#maintenanceCareFundMaintenance');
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
        //        async: false,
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

        function GetPhases(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetPhasesBySelectedProject',
                type: 'GET',
                data: { project: id },
                async: false,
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
                        self.MaintenanceModel.Phases(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Phases([]);
                    }
                }
            });
        }

        function GetSectors(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetSectorsByPhase',
                type: 'GET',
                data: { phase: id, projectId: self.QueryModel.Project() },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    SetSectors(data, false);
                } else {
                    self.MaintenanceModel.Sectors('<label> No sector for this project. </label>');
                }
            });
        }

        function GetSectorMaintenanceCareFundsByMaintenanceCareFund(maintenanceCareFund) {
            var returnitems = [];
            app.utils.ajax({
                url: '../../api/Reference/GetSectorMaintenanceCareFundsByMaintenanceCareFund',
                type: 'GET',
                data: { maintenanceCareFund: maintenanceCareFund },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $.each(data, function (index, value) {
                        var composedId = value.Sector.Id + '_' + value.Sector.Key;
                        returnitems.push(composedId);
                        self.MaintenanceModel.SectorIds(returnitems);
                    });

                }
            });
        }

        function SetSectors(raw) {
            $.each(raw, function (index, value) {
                if (app.utils.notNullOrUndefined(value)) {
                    if (app.utils.stringNotNullOrEmpty(value.Code)) {
                        RenderSectors(raw);
                    }
                }
            });

        }

        function RenderSectors(raw) {

            var sectorIds;
            if (app.utils.notNullOrUndefined(self.MaintenanceModel.SectorIds()) && app.utils.stringNotNullOrEmpty(self.MaintenanceModel.SectorIds())) {
                sectorIds = self.MaintenanceModel.SectorIds();
            }
            var builder = '<ul>';
            $.each(raw, function (index, value) {
                if (app.utils.notNullOrUndefined(sectorIds) && sectorIds.length > 0) {
                    if ($.inArray(value.ComposedId, sectorIds) == -1) {
                        builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '">' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                    }
                    else {
                        builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '" checked>' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                    }
                }
                else {
                    builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '">' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                }
            });
            builder = builder + '</ul>';
            self.MaintenanceModel.Sectors(builder);
        }

        function ParseBinding() {
            //if (app.utils.notNullOrUndefined(self.MaintenanceModel.Projects()) && app.utils.stringNotNullOrEmpty(self.MaintenanceModel.Projects())) {
            var responses = $("input[class=binding]:checked");
            if (app.utils.notNullOrUndefined(responses) && responses.length > 0) {
                var mappedItem = '';

                $.each(responses, function (index, value) {
                    mappedItem = mappedItem + $(this).attr('data-mapper') + ',';
                });

                self.MaintenanceModel.SectorIds(mappedItem);
            }
            //}
        }

        //#endregion

        //#endregion

        //#region Maintenance Care Fund Detail

        function GetItemMaps() {
            app.dialog.load('Maintenance Care Fund Details', '#maintenanceCareFundDetail', 800);
            if (!isMaintenanceCareFundDetailTableLoaded) {
                InitializeMaintenanceCareFundDetailTable();
                isMaintenanceCareFundDetailTableLoaded = true;
            }
            else {
                self.MaintenanceCareFundDetailTable.fnReloadAjax();
            }
        }

        function CancelAddingMapItem() {
            app.dialog.close('#maintenanceCareFundDetailMaintenance');
        }

        function AddMapItem() {
            app.dialog.load('Add Maintenance Care Fund Details', '#maintenanceCareFundDetailMaintenance', 600);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            self.MapMaintenanceModel.MaintenanceCareFund(selectedData);
            self.MapMaintenanceModel.errors.showAllMessages(false);
            isMapEdit = false;
        }

        function EditMapItem(item) {

            if (app.utils.notNullOrUndefined(item.MaintenanceCareFund)
                && app.utils.notNullOrUndefined(item.MaintenanceCareFund.Id)
                && app.utils.notNullOrUndefined(item.MaintenanceCareFund.Key)) {

                app.utils.ajax({
                    url: '../../api/Reference/GetMaintenanceCareFundDetail',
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
                        self.MapMaintenanceModel.MaintenanceCareFund((item.MaintenanceCareFund.Id + '_' + item.MaintenanceCareFund.Key));

                        self.MapMaintenanceModel.EffectiveFrom(app.utils.formatDate(data.EffectiveFrom));

                        if (data.EffectiveTo == '0001-01-01T00:00:00') {
                            self.MapMaintenanceModel.EffectiveTo('');
                        } else {
                            self.MapMaintenanceModel.EffectiveTo(app.utils.formatDate(data.EffectiveTo));
                        }

                        if (data.IsAmount == true) {
                            self.MapMaintenanceModel.Value(data.Value.toCurrency(2, '.', ','));
                        }

                        app.dialog.load('Edit Maintenance Care Fund Detail', '#maintenanceCareFundDetailMaintenance', 600);
                        isMapEdit = true;

                    }
                });
            }
        }

        function DeleteMapItem(data) {
            if (confirm('Are you sure you want to remove this mapping?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteMaintenanceCareFundDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Maintenance Care Fund Detail Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.MaintenanceCareFundDetailTable.fnReloadAjax();
                    }

                });
            }
        }

        function SaveMapItem() {
            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Reference/UpdateMaintenanceCareFundDetail' : '../../api/Reference/CreateMaintenanceCareFundDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Maintenance Care Fund Detail', response.Message);
                        if (response.IsSuccess) {
                            self.MaintenanceCareFundDetailTable.fnReloadAjax();
                            app.dialog.close('#maintenanceCareFundDetailMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Filter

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
        //    self.MaintenanceCareFundTable.fnReloadAjax();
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
            if (self.QueryModel.Project() != "-") {     
                    InitializeMaintenanceCareFundTable();          
            }

        
        }

        //#endregion

        //#endregion

        //#region Data Table

        function InitializeMaintenanceCareFundTable() {
                 self.MaintenanceCareFundTable = $('#MaintenanceCareFundTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bDestroy: true,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetMaintenanceCareFundTableByFilter',
                aoColumns: [
                    { mDataProp: 'PhaseCode' },
                    { mDataProp: 'Project' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                      { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                      { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                      { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                      { FilterName: "PhaseCode", Value: app.utils.notNullOrUndefined(self.QueryModel.PhaseCode()) ? self.QueryModel.PhaseCode() : null },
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
                        containerId: 'MaintenanceCareFundTable'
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
                    data.GetMaps = function (data) {
                        if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(data.ComposedId)) {
                            selectedData = data.ComposedId;
                        }
                        GetItemMaps();
                    };
                    ko.renderTemplate('MaintenanceCareFundTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializeMaintenanceCareFundDetailTable() {
            self.MaintenanceCareFundDetailTable = $('#MaintenanceCareFundDetailTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetMaintenanceCareFundDetailTableByFilter',
                aoColumns: [
                    { mDataProp: 'Value' },
                    { mDataProp: 'EffectiveFrom' },
                    { mDataProp: 'EffectiveTo' },
                    { mDataProp: 'IsAmount' },
                    { mDataProp: 'IsPercent' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'id', value: selectedData });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'MaintenanceCareFundDetailTable'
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

                    data.EffectiveFrom = app.utils.formatDate(data.EffectiveFrom);
                    data.EffectiveTo = app.utils.formatDate(data.EffectiveTo);

                    if (data.IsAmount == true) {
                        data.Value = data.Value.toCurrency(2, '.', ',');
                    }
                    ko.renderTemplate('MaintenanceCareFundDetailTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#endregion


    };
})(this.app, jQuery);