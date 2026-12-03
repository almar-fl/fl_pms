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
        viewModel = new PenaltySetupViewModel();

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

    var PenaltySetupViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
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
            Percentage: ko.observable(),
            EffectiveFrom: ko.observable(),
            EffectiveTo: ko.observable(),
            Projects: ko.observable(),
            Project: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.PenaltySetupMapModel = {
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
            Project: ko.observable(),
            ProjectCode: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
            Percentage: ko.observable(),
            EffectiveFrom: ko.observable(),
            EffectiveTo: ko.observable(),
            Projects: ko.observableArray(),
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
            //GetProjectsForFilter();
            InitializePenaltySetupTable();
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
            app.dialog.close('#PenaltySetupMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.dialog.load('Add Penalty Setup', '#PenaltySetupMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: '../../api/Reference/DeletePenaltySetup',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Penalty Setup Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.PenaltySetupTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetPenaltySetup',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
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

                    self.MaintenanceModel.EffectiveFrom(app.utils.formatDate(data.EffectiveFrom));
                    self.MaintenanceModel.EffectiveTo(app.utils.formatDate(data.EffectiveTo));

                    app.dialog.load('Edit Penalty Setup', '#PenaltySetupMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdatePenaltySetup' : '../../api/Reference/CreatePenaltySetup',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving PenaltySetup', response.Message);
                        if (response.IsSuccess) {
                            self.PenaltySetupTable.fnReloadAjax();
                            app.dialog.close('#PenaltySetupMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function InitializeDropdowns() {
            projectArray = GetProjectList();
            projectCollection = new Dinqyjs.Collection(projectArray);
            GetProjectsForFilter(projectCollection);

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


        //function GetProjectsForFilter() {
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetProjectsForMasterFile',
        //        type: 'GET',
        //        async: false,
        //        dataType: 'json',
        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            var projects = new Dinqyjs.Collection(data).where(function (element) {
        //                return element.Code != 'HO';
        //            });
        //            var mapItem = $.map(projects.raw(), function (item) {
        //                return result = {
        //                    Text: item.Code + ' - ' + item.Description,
        //                    Value: item.Code
        //                };
        //            });
        //            if (mapItem.length > 0) {
        //                self.QueryModel.Projects(mapItem);
        //            }
        //            else {
        //                self.QueryModel.Projects([]);
        //            }
        //        }
        //    });
        //}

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


        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.PenaltySetupTable.fnReloadAjax();
        }
       
        //#endregion

        //#endregion

        //#region Data Table

        function InitializePenaltySetupTable() {
            self.PenaltySetupTable = $('#PenaltySetupTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetPenaltySetupTableByFilter',
                aoColumns: [{ mDataProp: 'ProjectCode' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'Project' },
                    { mDataProp: 'Percentage' },
                    { mDataProp: 'EffectiveFrom' },
                    { mDataProp: 'EffectiveTo' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                       { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                       { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                       { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
                       { FilterName: "Percentage", Value: app.utils.notNullOrUndefined(self.QueryModel.Percentage()) ? self.QueryModel.Percentage() : null },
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
                        containerId: 'PenaltySetupTable'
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

                    data.EffectiveFrom = app.utils.formatDate(data.EffectiveFrom);
                    data.EffectiveTo = app.utils.formatDate(data.EffectiveTo);

                    ko.renderTemplate('PenaltySetupTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);