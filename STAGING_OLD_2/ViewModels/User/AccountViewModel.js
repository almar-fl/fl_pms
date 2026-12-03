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
        viewModel = new AccountViewModel();
         
        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        //#region Association

        ko.attach('AccountMapModel', viewModel.AccountMapModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var AccountViewModel = function () {

        //#region Declarations
        var isAccountMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var isMapEdit = false;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            }
        };

        //self.FilterModel = {
        //    FilterList: ko.observableArray(),
        //    Filters: ko.observable(),
        //    IsClearVisible: ko.observable(false),
        //    IsFilterControlVisible: ko.observable(true),
        //    IsFilterAddedValueVisible: ko.observable(false),
        //    IsFilterValueVisible: ko.observable(false),
        //    IsFilterOperatorActive: ko.observable(false),
        //    IsFilterValueActive: ko.observable(false),
        //    IsFilterConcatenatorActive: ko.observable(false),
        //    FilterField: ko.observable(),
        //    FilterOperator: ko.observable(),
        //    FilterConcatenator: ko.observable(),
        //    FilterValue: ko.observable(),
        //    FilterAddedValue: ko.observable(),
        //    FilterFields: [{ Text: 'Choose', Value: undefined },
        //        { Text: 'User Name', Value: '0|UserName' },
        //        { Text: 'First Name', Value: '0|FirstName' },
        //        { Text: 'Middle Name', Value: '0|MiddleName' },
        //        { Text: 'Last Name', Value: '0|LastName' },
        //        { Text: 'Project Code', Value: '1|ProjectCode' }],
        //    FilterOperators: ko.observableArray(),
        //    StringOnlyFields: ['UserName'
        //        , 'FirstName'
        //        , 'MiddleName'
        //        , 'LastName'],     
        //    ExceptionList: ['Clear'
        //        , 'Filter'
        //        , 'ExceptionList'
        //        , 'IsClearVisible'
        //        , 'FilterFields'
        //        , 'IsFilterAddedValueVisible'
        //        , 'IsFilterControlVisible'
        //        , 'StringOnlyFields'
        //        , 'NumericOnlyFields'
        //        , 'FilterList'],
        //    Clear: function () {
        //        ClearFilter();
        //    },
        //    RemoveFilter: function (obj) {
        //        RemoveFilterItem(obj);
        //    },
        //    Filter: function () {
        //        FilterItem();
        //    }
        //};

        self.QueryModel = {
            Project: ko.observable(),
            Projects: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            LastName: ko.observable(),
            UserName: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.AccountMapModel = {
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
            AccountStatus: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            LastName: ko.observable(),
            UserName: ko.observable(),
            EmailAddress: ko.observable(),
            //IsVerified: ko.observable(),
            //EffectivityDate: ko.observable(),
            //ExpirationDate: ko.observable(),
            AccountStatuses: ko.observableArray(),
            ProjectCodes: ko.observableArray(),
            ProjectCode: ko.observable(),
            BirthDate: ko.observable(),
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
            Account: ko.observable(),
            Role: ko.observable(),
            Location: ko.observable(),
            TierLocations: ko.observable(),
            TierRoles: ko.observable(),
            IsPrimary: ko.observable(),
            //SkinNo: ko.observable(),
            //EffectivityDate: ko.observable(),
            //ExpirationDate: ko.observable(),
            Roles: ko.observableArray(),
            Locations: ko.observableArray(),
            IsLocationTreeVisible: ko.observable(),
            IsRoleTreeVisible: ko.observable(),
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
            GetProjectsForFilter();

            if (self.QueryModel.Project() != "-") {
                InitializeAccountTable();
            }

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
        //    self.FilterModel.IsClearVisible(app.utils.stringNotNullOrEmpty(data))
        //});

        //self.MapMaintenanceModel.Role.subscribe(function (data) {
        //    self.MapMaintenanceModel.TierRoles('');
        //    self.MapMaintenanceModel.IsRoleTreeVisible(false);
        //    var parameter = '';
        //    if (app.utils.notNullOrUndefined(data)) {
        //        if (app.utils.notNullOrUndefined(data.Id) && app.utils.notNullOrUndefined(data.Key)) {
        //            parameter = (data.Id.toString() + '_' + data.Key);
        //        }
        //        else {
        //            parameter = data;
        //        }

        //        GetTierRole(parameter);
        //    }
        //});

        self.MapMaintenanceModel.Location.subscribe(function (data) {
            self.MapMaintenanceModel.TierLocations('');
            self.MapMaintenanceModel.IsLocationTreeVisible(false);

            var parameter = '';
            if (app.utils.notNullOrUndefined(data)) {
                if (app.utils.notNullOrUndefined(data.Id) && app.utils.notNullOrUndefined(data.Key)) {

                    parameter = (data.Id.toString() + '_' + data.Key);

                }
                else {
                    parameter = data;
                }

                GetTierLocation(parameter);
            }            
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Account

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#accountMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Account', '#accountMaintenance', 600, 546);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;

            GetAccountStatuses();
            GetProjects();
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Account/DeleteAccount',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Account Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.AccountTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(item) {
            //app.module.shared.IsAdding(true);
            GetAccountStatuses();
            GetProjects();
            app.utils.ajax({
                url: '../../api/Account/GetAccount',
                type: 'GET',
                async: false,
                data: { id: item.ComposedId, projectCode: item.ProjectCode },
                dataType: 'json',
            }, function (data) {
                console.log(data);
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.AccountStatus((item.AccountStatus.Id + '_' + item.AccountStatus.Key));
                    self.MaintenanceModel.ProjectCode(item.ProjectCode);

                    self.MaintenanceModel.BirthDate(app.utils.formatDate(data.BirthDate));
                    app.dialog.load('Edit Account', '#accountMaintenance', 600, 546);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Account/UpdateAccount' : '../../api/Account/CreateAccount',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Account', response.Message);
                        if (response.IsSuccess) {
                            self.AccountTable.fnReloadAjax();
                            app.dialog.close('#accountMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetAccountStatuses() {
            app.utils.ajax({
                url: '../../api/Reference/GetMasterFileReferences',
                type: 'GET',
                async: false,
                data: { typeCode: 'ACCT_STATUS' },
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
                        self.MaintenanceModel.AccountStatuses(mapItem);
                    }
                    else {
                        self.MaintenanceModel.AccountStatuses([]);
                    }
                }
            });

        }

        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Code)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MaintenanceModel.ProjectCodes(mapItem);
                    }
                    else {
                        self.MaintenanceModel.ProjectCodes([]);
                    }
                }
            });

        }

        //#endregion

        //#endregion

        //#region Account Map

        function GetItemMaps() {
            app.dialog.load('User Role', '#accountMap', 600);
            if (!isAccountMapTableLoaded) {
                InitializeAccountMap();
                isAccountMapTableLoaded = true;
            }
            else {
                self.AccountMapTable.fnReloadAjax();
            }
        }

        function CancelAddingMapItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#accountMapMaintenance');
        }

        function AddMapItem() {
            GetRoles();
            GetLocations();
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add User Role', '#accountMapMaintenance', 550, 234);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            //GetUserMap(selectedData);
            self.MapMaintenanceModel.Account(selectedData);
            self.MapMaintenanceModel.errors.showAllMessages(false);
            isMapEdit = false;
        }

        function DeleteMapItem(data) {
            if (confirm('Are you sure you want to remove this user role?')) {
                app.utils.ajax({
                    url: '../../api/Account/DeleteAccountMap',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'User Role Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.AccountMapTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditMapItem(item) {
            GetRoles();
            GetLocations();
            //app.module.shared.IsAdding(true);
            if (app.utils.notNullOrUndefined(item.Account)
                && app.utils.notNullOrUndefined(item.Role)
                && app.utils.notNullOrUndefined(item.Account.Id)
                && app.utils.notNullOrUndefined(item.Account.Key)
                && app.utils.notNullOrUndefined(item.Location.Id)
                && app.utils.notNullOrUndefined(item.Location.Key)
                && app.utils.notNullOrUndefined(item.Role.Id)
                && app.utils.notNullOrUndefined(item.Role.Key)) {

                app.utils.ajax({
                    url: '../../api/Account/GetAccountMap',
                    type: 'GET',
                    async: true,
                    data: {
                        accountId: (item.Account.Id + '_' + item.Account.Key),
                        roleId: (item.Role.Id + '_' + item.Role.Key),
                        locationId: (item.Location.Id + '_' + item.Location.Key),
                    },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        app.utils.inheritDataModel(data, self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
                        self.MapMaintenanceModel.Role((item.Role.Id + '_' + item.Role.Key));
                        self.MapMaintenanceModel.Location((item.Location.Id + '_' + item.Location.Key));
                        self.MapMaintenanceModel.Account((item.Account.Id + '_' + item.Account.Key));
                        app.dialog.load('Edit User Role', '#accountMapMaintenance', 550, 234);
                        isMapEdit = true;

                    }
                });
            }
        }

        function SaveMapItem() {
            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Account/UpdateAccountMap' : '../../api/Account/CreateAccountMap',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving User Role', response.Message);
                        if (response.IsSuccess) {
                            self.AccountMapTable.fnReloadAjax();
                            app.dialog.close('#accountMapMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetRoles() {
            app.utils.ajax({
                url: '../../api/Account/GetRoles',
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
                        self.MapMaintenanceModel.Roles(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.Roles([]);
                    }
                }
            });
        }

        function GetTierRole(role) {
            app.utils.ajax({
                url: '../../api/Account/GetTierRoles',
                type: 'GET',
                async: true,
                data: { parentId: role },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    RenderTier(data, true);
                }
            });
        }

        function GetLocations() {
            app.utils.ajax({
                url: '../../api/Reference/GetLocations',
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
                        self.MapMaintenanceModel.Locations(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.Locations([]);
                    }
                }
            });
        }

        function GetTierLocation(location) {
            app.utils.ajax({
                url: '../../api/Reference/GetTierLocations',
                type: 'GET',
                async: true,
                data: { parentId: location },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    RenderTier(data, false);
                }
            });
        }

        function GetUserMap(id) {
            app.utils.ajax({
                url: '../../api/Account/GetUserMapBy',
                type: 'GET',
                async: true,
                data: { accountId: id  },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.MapMaintenanceModel.UserMap(data.ComposedId);
                }
            });
        }

        //#endregion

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
        //    self.AccountTable.fnReloadAjax();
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
                InitializeAccountTable();
            }

        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeAccountTable() {
            self.AccountTable = $('#AccountTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bDestroy: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Account/GetAccountTableByFilter',
                aoColumns: [
                    { mDataProp: 'FirstName' },
                    { mDataProp: 'MiddleName' },
                    { mDataProp: 'LastName' },
                    { mDataProp: 'UserName' },
                    { mDataProp: 'ProjectCode' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "FirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "MiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "LastName", Value: app.utils.notNullOrUndefined(self.QueryModel.LastName()) ? self.QueryModel.LastName() : null },
                        { FilterName: "UserName", Value: app.utils.notNullOrUndefined(self.QueryModel.UserName()) ? self.QueryModel.UserName() : null },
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
                        containerId: 'AccountTable'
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

                    data.BirthDate = app.utils.formatDate(data.BirthDate);
                    data.EffectivityDate = app.utils.formatDate(data.EffectivityDate);
                    data.ExpirationDate = app.utils.formatDate(data.ExpirationDate);

                    ko.renderTemplate('AccountTableTemplate', data, null, row, "replaceChildren");
                    return row;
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
                    var projects = new Dinqyjs.Collection(data);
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

        function InitializeAccountMap() {
            self.AccountMapTable = $('#AccountMapTable').dataTable({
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
                sAjaxSource: '../../api/Account/GetAccountMapTableByFilter',
                aoColumns: [{ mDataProp: 'Role' },
                    { mDataProp: 'Account' },
                    //{ mDataProp: 'Location' },
                    { mDataProp: 'RoleName' },
                    //{ mDataProp: 'LocationName' },
                    { mDataProp: 'IsPrimary' },
                    { mDataProp: 'SkinNo' },
                    { mDataProp: 'EffectivityDate' },
                    { mDataProp: 'ExpirationDate' },
                    { mDataProp: 'ExpirationDateString' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'id', value: selectedData });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'AccountMapTable'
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

                    data.EffectivityDate = app.utils.formatDate(data.EffectivityDate);
                    data.ExpirationDate = app.utils.formatDate(data.ExpirationDate);

                    ko.renderTemplate('AccountMapTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#region Common
        function RenderTree(raw) {
            var builder = '<ul class="tree">';
            var ctr = 0;
            $.each(raw, function (index, value) {
                if (app.utils.notNullOrUndefined(value)) {
                    if (ctr == value.Level) {
                        builder = builder + (value.IsCurrent ? '<li  class="current">' : '<li>') + value.Name + '</li>'
                    }
                    else {
                        ctr = value.Level;
                        builder = builder + '<li><ul>' + (value.IsCurrent ? '<li  class="current">' : '<li>') + value.Name + '</li>';
                    }

                    if (index == (raw.length - 1)) {
                        builder = builder + '</ul></li>'
                    }
                }
            });
            builder = builder + '</ul>';
            return builder;
        }

        function RenderTier(raw, isRole) {
            if (app.utils.notNullOrUndefined(raw) && raw.length > 0) {
                var builder = RenderTree(raw);
                if (isRole) {
                    self.MapMaintenanceModel.TierRoles(builder);
                    self.MapMaintenanceModel.IsRoleTreeVisible(true);
                }
                else {
                    self.MapMaintenanceModel.TierLocations(builder);
                    self.MapMaintenanceModel.IsLocationTreeVisible(true);
                }
            }
        }

        //#endregion

        //#endregion
    };
})(this.app, jQuery);