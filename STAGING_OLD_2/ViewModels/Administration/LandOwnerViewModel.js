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
        viewModel = new LandOwnerViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('FilterModel', viewModel.FilterModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('QueryModel', viewModel.QueryModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var LandOwnerViewModel = function () {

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
            Project: ko.observable(),
            Projects: ko.observable(),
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
                , 'isValid'
                , 'IsTownOrCityDescriptionShown'
                , 'IsProvinceDescriptionShown'
                , 'IsBarangayDescriptionShown'
                , 'IsCountryDescriptionShown'],
            Id: ko.observable(),
            Key: ko.observable(),
            Project: ko.observable().extend({ required: true }),
            Code: ko.observable().extend({ required: true }),
            Description: ko.observable(),
            Projects: ko.observableArray(),
            DevShare: ko.observable().extend({ required: true }),
            LOShare: ko.observable().extend({ required: true }),
            EffectiveDateFrom: ko.observable().extend({ required: true }),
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
            InitializeDropdowns();
            InitializeLandOwnerTable();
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
            app.dialog.close('#landOwnerMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.dialog.load('Add Land Owner', '#landOwnerMaintenance', 800);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            self.MaintenanceModel.Projects(GetProjects());

            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteLandOwner',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Land Owner Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.LandOwnerTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetLandOwner',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: data.ProjectCode },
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
                    //self.MaintenanceModel.Projects(GetProjects());

                    //data.EffectiveDateFrom = app.utils.formatDate(data.EffectiveDateFrom);
                    //data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);

                    //app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    self.MaintenanceModel.EffectiveDateFrom(app.utils.formatDate(data.EffectiveDateFrom));
                    self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));

                    if (data.EffectiveDateTo == '0001-01-01T00:00:00') {
                        self.MaintenanceModel.EffectiveDateTo('');
                    } else {
                        self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    }

                    app.dialog.load('Edit Land Owner', '#landOwnerMaintenance', 800);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateLandOwner' : '../../api/Reference/CreateLandOwner',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Land Owner', response.Message);
                        if (response.IsSuccess) {
                            self.LandOwnerTable.fnReloadAjax();
                            app.dialog.close('#landOwnerMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association



        //function GetProjects() {
        //    var items = projectCollection;

        //    var selectedProjects = [];

        //    var mapItem = $.map(items.raw(), function (item) {
        //        return result = {
        //            Text: item.Code + ' - ' + item.Description,
        //            Value: (item.Id + '_' + item.Key)
        //        };
        //    });
        //    if (mapItem.length > 0) {
        //        mapItem.unshift({ Text: 'Choose', Value: undefined });
        //        selectedProjects = mapItem;
        //    } else {

        //        selectedProjects = [];
        //    }

        //    return selectedProjects;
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

        function FilterTable() {
            self.LandOwnerTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeLandOwnerTable() {
            self.LandOwnerTable = $('#LandOwnerTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetLandOwnerTableByFilter',
                aoColumns: [

                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'Project' },
                    { mDataProp: 'DevShare' },
                    { mDataProp: 'LOShare' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                        { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                        { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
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
                        containerId: 'LandOwnerTable'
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

                    ko.renderTemplate('LandOwnerTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);