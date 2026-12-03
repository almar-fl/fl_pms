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
        viewModel = new IntermentPackageViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('FilterModel', viewModel.FilterModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('QueryModel', viewModel.QueryModel);


        ko.attach('IntermentPackageMapModel', viewModel.IntermentPackageMapModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);
        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var IntermentPackageViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var isMapEdit = false;
        var isTableLoaded = false;
        var selectedMapId = '';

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
            Name: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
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
                ],
            Id: ko.observable(),
            Key: ko.observable(),
            Project: ko.observable().extend({ required: true }),
            Name: ko.observable().extend({ required: true }),
            IsActive: ko.observable(),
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
            IntermentPackage: ko.observable().extend({ required: true }),
            IntermentPackageItem: ko.observable().extend({ required: true }),
            Price: ko.observable(1).extend({ required: true }),
            IntermentPackages: ko.observableArray(),
            IntermentPackageItems: ko.observableArray(),
            Cancel: function () {
                app.dialog.close('#intermentPackageMapMaintenance');
            },
            Save: function () {
                SaveMapItem();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeDropdowns();
            InitializeIntermentPackageTable();
        };

        self.IntermentPackageMapModel = {
            Add: function () {
                AddMapItem();
            }
        }

        //#endregion

        //#endregion

        //#region Subscriptions

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function AddMapItem() {
            GetItems();
          
            app.dialog.load('Add Package Item', '#intermentPackageMapMaintenance', 600);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            self.MapMaintenanceModel.errors.showAllMessages(false);
            self.MapMaintenanceModel.IntermentPackage(selectedMapId);
            isMapEdit = false;
        }


        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#intermentPackageMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetProjects();
            app.dialog.load('Add Interment Package', '#intermentPackageMaintenance', 800);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            self.MaintenanceModel.Projects(GetProjects());

            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteIntermentPackage',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Interment Package Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.IntermentPackageTable.fnReloadAjax();
                    }

                });
            }
        }

        function GetItems() {
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentPackageItems',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Name,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MapMaintenanceModel.IntermentPackageItems(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.IntermentPackageItems([]);
                    }
                }
            });
        }

        function EditItem(data) {
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentPackage',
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
                    }
                    else {
                        self.MaintenanceModel.Project(undefined);
                    }

                    app.dialog.load('Edit Interment Package', '#intermentPackageMaintenance', 800);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateIntermentPackage' : '../../api/Reference/CreateIntermentPackage',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Interment Package', response.Message);
                        if (response.IsSuccess) {
                            self.IntermentPackageTable.fnReloadAjax();
                            app.dialog.close('#intermentPackageMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        function SaveMapItem() {

            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Reference/UpdateIntermentPackageMap' : '../../api/Reference/CreateIntermentPackageMap',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Package Item', response.Message);
                        if (response.IsSuccess) {
                            self.IntermentPackageMapTable.fnReloadAjax();
                            app.dialog.close('#intermentPackageMapMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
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

        function GetItemMaps() {
            app.dialog.load('Package Items', '#intermentPackageMap', 1200);
            if (!isTableLoaded) {
                InitializeIntermentPackageMapTable();
                isTableLoaded = true;
            } else {
                self.IntermentPackageMapTable.fnReloadAjax();
            }
            
        }

        function EditMapItem(item) {
            if (app.utils.notNullOrUndefined(item)) {
                GetItems();

                app.utils.ajax({
                    url: '../../api/Reference/GetIntermentPackageMap',
                    type: 'GET',
                    async: true,
                    data: {
                        id: item.ComposedId
                    },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        app.utils.inheritDataModel(data, self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
                        self.MapMaintenanceModel.IntermentPackage((item.IntermentPackage.Id + '_' + item.IntermentPackage.Key));
                        self.MapMaintenanceModel.IntermentPackageItem((item.IntermentPackageItem.Id + '_' + item.IntermentPackageItem.Key));
                        app.dialog.load('Edit Package Item', '#intermentPackageMapMaintenance', 600);
                        isMapEdit = true;

                    }
                });
            }
        }
        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.IntermentPackageTable.fnReloadAjax();
        }

        function FilterMapTable() {
            self.IntermentPackageMapTable.fnReloadAjax();
        }

        //#endregion

        //#endregion

        //#region Data Table

        function InitializeIntermentPackageTable() {
            self.IntermentPackageTable = $('#IntermentPackageTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetIntermentPackageTableByFilter',
                aoColumns: [

                    { mDataProp: 'Name' },
                    { mDataProp: 'IsActive' },
                    { mDataProp: 'Project' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Name", Value: app.utils.notNullOrUndefined(self.QueryModel.Name()) ? self.QueryModel.Name() : null },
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
                        containerId: 'IntermentPackageTable'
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
                        selectedMapId = data.ComposedId;
                        GetItemMaps()
                    }

                    ko.renderTemplate('IntermentPackageTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializeIntermentPackageMapTable() {
            self.IntermentPackageMapTable = $('#IntermentPackageMapTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetIntermentPackageMapTableByFilter',
                aoColumns: [

                    { mDataProp: 'Price' },
                    { mDataProp: 'Price' },
                    { mDataProp: 'Price' },
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "IntermentPackage", Value: app.utils.notNullOrUndefined(selectedMapId) ? selectedMapId : null }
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
                        containerId: 'IntermentPackageMapTable'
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
                        EditMapItem(data);
                    };


                    ko.renderTemplate('IntermentPackageMapTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);