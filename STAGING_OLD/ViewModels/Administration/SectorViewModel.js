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
        viewModel = new SectorViewModel();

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

    var SectorViewModel = function () {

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
            }
        };

        self.QueryModel = {
            Code: ko.observable(),
            Description: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            PhaseCode: ko.observable(),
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
            Phase: ko.observable(),
            Code: ko.observable().extend({ required: true }),
            Description: ko.observable(),
            Phases: ko.observable(),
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
            InitializeSectorTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.MaintenanceModel.Phase.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetPhase(parameter);
            } else {
                self.MaintenanceModel.Project('');
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#sectorMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetPhases();
            app.dialog.load('Add Sector', '#sectorMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteSector',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Sector Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.SectorTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            GetPhases();
            app.utils.ajax({
                url: '../../api/Reference/GetSector',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: data.ProjectCode },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.Phase)
                        && app.utils.notNullOrUndefined(data.Phase.Id)
                        && app.utils.notNullOrUndefined(data.Phase.Key)) {
                        self.MaintenanceModel.Phase((data.Phase.Id + '_' + data.Phase.Key));
                    }
                    else {
                        self.MaintenanceModel.Phase(undefined);
                    }

                    app.dialog.load('Edit Sector', '#sectorMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateSector' : '../../api/Reference/CreateSector',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Sector', response.Message);
                        if (response.IsSuccess) {
                            self.SectorTable.fnReloadAjax();
                            app.dialog.close('#sectorMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetPhases() {
            app.utils.ajax({
                url: '../../api/Reference/GetPhasesByProject',
                type: 'GET',
                data: { projectCode: self.QueryModel.Project() },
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
                        self.MaintenanceModel.Phases(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Phases([]);
                    }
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
            self.SectorTable.fnReloadAjax();
        }

        //#endregion

        //#region Data Table

        function InitializeSectorTable() {
            self.SectorTable = $('#SectorTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetSectorTableByFilter',
                aoColumns: [
                    { mDataProp: 'PhaseCode' },
                    { mDataProp: 'ProjectCode' },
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
                        containerId: 'SectorTable'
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

                    ko.renderTemplate('SectorTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);