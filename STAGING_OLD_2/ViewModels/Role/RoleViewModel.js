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
        viewModel = new RoleViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        //#region Association

        ko.attach('RoleMapModel', viewModel.RoleMapModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var RoleViewModel = function () {

        //#region Declarations
        var isRoleMapTableLoaded = false;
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
        //        { Text: 'Name', Value: '0|Name' },
        //        { Text: 'Parent Role Name', Value: '1|ParentRoleName' },
        //        { Text: 'Parent Role Code', Value: '1|ParentRoleCode' },
        //        { Text: 'Description', Value: '0|RecordDescription' },
        //        { Text: 'Code', Value: '0|Code' }
        //        //{ Text: 'Skin No', Value: '0|SkinNo' }
        //    ],
        //    FilterOperators: ko.observableArray(),
        //    StringOnlyFields: ['Name'
        //        , 'ParentRoleName'
        //        , 'ParentRoleCode'
        //        , 'RecordDescription'
        //        , 'Code'],
        //    NumericOnlyFields: ['SkinNo'],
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
            Code: ko.observable(),
            Name: ko.observable(),
            RecordDescription: ko.observable(),
            ParentRoleName: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.RoleMapModel = {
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
                , 'IsCodeActive'],
            Id: ko.observable(),
            Key: ko.observable(),
            ParentRole: ko.observable(),
            Name: ko.observable(),
            RecordDescription: ko.observable(),
            Code: ko.observable(),
            IsCodeActive: ko.observable(),
            //SkinNo: ko.observable(),
            ParentRoles: ko.observableArray(),
            TierRoles: ko.observable(),
            IsRoleTreeVisible: ko.observable(),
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
            Role: ko.observable(),
            Element: ko.observable(),
            Elements: ko.observableArray(),
            RawBinding: ko.observable(),
            Binding: ko.observable(),
            DisplayOrder: ko.observable(),
            IsPrimary: ko.observable(),
            //EffectivityDate: ko.observable(),
            //ExpirationDate: ko.observable(),
            IsRawBindingVisible: ko.observable(),
            IsElementTreeVisible: ko.observable(),
            TierElements: ko.observable(),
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
            InitializeRoleTable();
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

        

        self.MaintenanceModel.ParentRole.subscribe(function (data) {
            self.MaintenanceModel.TierRoles('');
            self.MaintenanceModel.IsRoleTreeVisible(false);
            var parameter = '';
            if (app.utils.notNullOrUndefined(data)) {
                if (app.utils.notNullOrUndefined(data.Id) && app.utils.notNullOrUndefined(data.Key)) {
                    parameter = (data.Id.toString() + '_' + data.Key);
                   
                }
                else {
                    parameter = data;
                }
                GetTierRole(parameter);
            }
        });

        self.MapMaintenanceModel.Element.subscribe(function (data) {
            self.MapMaintenanceModel.TierElements('');
            self.MapMaintenanceModel.IsElementTreeVisible(false);

            self.MapMaintenanceModel.RawBinding('');
            self.MapMaintenanceModel.IsRawBindingVisible(false);
            var parameter = '';
            if (app.utils.notNullOrUndefined(data)) {
                if (app.utils.notNullOrUndefined(data.Id) && app.utils.notNullOrUndefined(data.Key)) {
                    parameter = (data.Id.toString() + '_' + data.Key);
                }
                else {
                    parameter = data;
                }

                GetTierElement(parameter);
            }
        });

       
        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Role

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#roleMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetRoles();
            app.dialog.load('Add Role', '#roleMaintenance', 600, 393);
            self.MaintenanceModel.IsCodeActive(true);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Account/DeleteRole',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Role Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.RoleTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            GetRoles();            
            app.utils.ajax({
                url: '../../api/Account/GetRole',
                type: 'GET',
                async: false,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.MaintenanceModel.IsCodeActive(false);
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.ParentRole)
                        && app.utils.notNullOrUndefined(data.ParentRole.Id)
                        && app.utils.notNullOrUndefined(data.ParentRole.Key)) {
                        self.MaintenanceModel.ParentRole((data.ParentRole.Id + '_' + data.ParentRole.Key));
                    }
                    else {
                        self.MaintenanceModel.ParentRole(undefined);
                    }
                    app.dialog.load('Edit Role', '#roleMaintenance', 600, 393);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Account/UpdateAppRole' : '../../api/Account/CreateAppRole',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Role', response.Message);
                        if (response.IsSuccess) {
                            self.RoleTable.fnReloadAjax();
                            app.dialog.close('#roleMaintenance');
                        }                        
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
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
                        self.MaintenanceModel.ParentRoles(mapItem);
                    }
                    else {
                        self.MaintenanceModel.ParentRoles([]);
                    }
                }
            });
        }        

        function GetTierRole(role) {
            app.utils.ajax({
                url: '../../api/Account/GetTierRoles',
                type: 'GET',
                async: false,
                data: { parentId: role },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    RenderTier(data,true);
                }
            });
        }        

        //#endregion

        //#endregion

        //#region Role Map

        function GetItemMaps() {
            app.dialog.load('Role Permissions', '#roleMap', 850);
            if (!isRoleMapTableLoaded) {
                InitializeRoleMap();
                isRoleMapTableLoaded = true;
            }
            else {
                self.RoleMapTable.fnReloadAjax();
            }
        }

        function CancelAddingMapItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#roleMapMaintenance');
        }

        function DeleteMapItem(data) {
            if (confirm('Are you sure you want to remove this permission?')) {
                app.utils.ajax({
                    url: '../../api/Account/DeleteElementAuthority',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Permission Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.RoleMapTable.fnReloadAjax();
                    }

                });
            }
        }

        function AddMapItem() {
            GetElements();
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Permission', '#roleMapMaintenance', 850, 511);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            self.MapMaintenanceModel.Role(selectedData);
            self.MapMaintenanceModel.errors.showAllMessages(false);
            isMapEdit = false;
        }

        function EditMapItem(data) {
            GetElements();
            //app.module.shared.IsAdding(true);         
            if (app.utils.notNullOrUndefined(data.Role)
                && app.utils.notNullOrUndefined(data.Element)
                && app.utils.notNullOrUndefined(data.Role.Id)
                && app.utils.notNullOrUndefined(data.Role.Key)
                && app.utils.notNullOrUndefined(data.Element.Id)
                && app.utils.notNullOrUndefined(data.Element.Key)) {                
                app.utils.ajax({
                    url: '../../api/Account/GetRoleMap',
                    type: 'GET',
                    async: false,
                    data: { roleId: (data.Role.Id + '_' + data.Role.Key), elementId: (data.Element.Id + '_' + data.Element.Key), },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        app.utils.inheritDataModel(data, self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
                        self.MapMaintenanceModel.Element((data.Element.Id + '_' + data.Element.Key));
                        self.MapMaintenanceModel.Role((data.Role.Id + '_' + data.Role.Key));
                        app.dialog.load('Edit Permission', '#roleMapMaintenance', 850, 511);
                        isMapEdit = true;
                    }
                });
            }
        }

        function SaveMapItem() {
            ParseBinding();
            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Account/UpdateElementAuthority' : '../../api/Account/CreateElementAuthority',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Permission', response.Message);
                        if (response.IsSuccess) {
                            self.RoleMapTable.fnReloadAjax();
                            app.dialog.close('#roleMapMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetElements() {
            app.utils.ajax({
                url: '../../api/Reference/GetElements',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.DisplayName.replace("•",''),
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MapMaintenanceModel.Elements(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.Elements([]);
                    }
                }
            });
        }

        function GetTierElement(element) {
            app.utils.ajax({
                url: '../../api/Reference/GetTierElements',
                type: 'GET',
                async: false,
                data: { parentId: element },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    RenderTier(data, false);
                }
            });
        }

        function RenderBindings(raw) {
            var bindingProperties = raw.split(',');
            if (app.utils.notNullOrUndefined(bindingProperties) && bindingProperties.length > 0) {

                var bindings;
                if (app.utils.notNullOrUndefined(self.MapMaintenanceModel.Binding()) && app.utils.stringNotNullOrEmpty(self.MapMaintenanceModel.Binding())) {
                    bindings = self.MapMaintenanceModel.Binding().split(',');
                }

                var builder = '<ul>';
                $.each(bindingProperties, function (index, value) {
                    if (app.utils.notNullOrUndefined(bindings) && bindings.length > 0) {
                        if ($.inArray(value, bindings) == -1) {
                            builder = builder + '<li><input type="checkbox" class="binding" data-mapper="' + value + '">' + value.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                        }
                        else {
                            builder = builder + '<li><input type="checkbox" class="binding" data-mapper="' + value + '" checked>' + value.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                        }
                    }
                    else {
                        builder = builder + '<li><input type="checkbox" class="binding" data-mapper="' + value + '">' + value.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                    }
                });
                builder = builder + '</ul>'
                self.MapMaintenanceModel.IsRawBindingVisible(true);
                self.MapMaintenanceModel.RawBinding(builder);
            }
        }
        //#endregion

        //#endregion

        //#region Filter

        function FilterTable() {
            self.RoleTable.fnReloadAjax();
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
        //    self.RoleTable.fnReloadAjax();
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

        //#region Data Table

        function InitializeRoleTable() {
            self.RoleTable = $('#RoleTable').dataTable({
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
                sAjaxSource: '../../api/Account/GetRoleTableByFilter',
                aoColumns: [
                    { mDataProp: 'ParentRoleName' },
                    { mDataProp: 'Name' },
                    { mDataProp: 'RecordDescription' },
                    { mDataProp: 'Code' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                       { FilterName: "ParentRoleName", Value: app.utils.notNullOrUndefined(self.QueryModel.ParentRoleName()) ? self.QueryModel.ParentRoleName() : null },
                       { FilterName: "Name", Value: app.utils.notNullOrUndefined(self.QueryModel.Name()) ? self.QueryModel.Name() : null },
                       { FilterName: "RecordDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.RecordDescription()) ? self.QueryModel.RecordDescription() : null },
                       { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },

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
                        containerId: 'RoleTable'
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
                    ko.renderTemplate('RoleTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializeRoleMap() {
            self.RoleMapTable = $('#RoleMapTable').dataTable({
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
                sAjaxSource: '../../api/Account/GetRoleMapTableByFilter',
                aoColumns: [{ mDataProp: 'ElementName' },
                    { mDataProp: 'Binding' },
                    { mDataProp: 'DisplayOrder' },
                    { mDataProp: 'IsPrimary' }
                    //{ mDataProp: 'EffectivityDate' },
                    //{ mDataProp: 'ExpirationDate' },
                    //{ mDataProp: 'ExpirationDateString' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'id', value: selectedData });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'RoleMapTable'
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
                    ko.renderTemplate('RoleMapTableTemplate', data, null, row, "replaceChildren");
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
                    if (value.IsCurrent && app.utils.stringNotNullOrEmpty(value.BindingProperties)) {
                        RenderBindings(value.BindingProperties);
                    }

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

        function ParseBinding() {
            if (app.utils.notNullOrUndefined(self.MapMaintenanceModel.RawBinding()) && app.utils.stringNotNullOrEmpty(self.MapMaintenanceModel.RawBinding())) {
                var responses = $("input[class=binding]:checked");
                if (app.utils.notNullOrUndefined(responses) && responses.length > 0) {
                    var mappedItem = '';

                    $.each(responses, function (index, value) {
                        mappedItem = mappedItem + $(this).attr('data-mapper') + ',';
                    });

                    self.MapMaintenanceModel.Binding(mappedItem);
                }
            }
        }

        function RenderTier(raw, isRole) {
            if (app.utils.notNullOrUndefined(raw) && raw.length > 0) {
                var builder = RenderTree(raw);
                if (isRole) {
                    self.MaintenanceModel.TierRoles(builder);
                    self.MaintenanceModel.IsRoleTreeVisible(true);
                }
                else {
                    self.MapMaintenanceModel.TierElements(builder);
                    self.MapMaintenanceModel.IsElementTreeVisible(true);
                }
            }
        }

        //#endregion

        //#endregion
    };
})(this.app, jQuery);