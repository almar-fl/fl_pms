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
        viewModel = new ElementViewModel();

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

    var ElementViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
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
                { Text: 'Parent Element Name', Value: '1|ParentElementName' },
                { Text: 'Name', Value: '0|Name' },
                { Text: 'Display Name', Value: '0|DisplayName' },
                { Text: 'Description', Value: '0|RecordDescription' },
                { Text: 'Menu?', Value: '0|IsMenu' },
                { Text: 'Binding Properties', Value: '0|BindingProperties' },
                { Text: 'Custom Css Style', Value: '0|CustomCssStyle' },
                { Text: 'Custom Css Class', Value: '0|CustomCssClass' },
                { Text: 'Path', Value: '0|Path' },
                { Text: 'External Service?', Value: '0|IsExternalService' },
                { Text: 'Service Parameters', Value: '0|ServiceParameters' }],
            FilterOperators: ko.observableArray(),
            StringOnlyFields: ['ParentElementName'
                , 'Name'
                , 'DisplayName'
                , 'RecordDescription'
                , 'BindingProperties'
                , 'CustomCssStyle'
                , 'CustomCssClass'
                , 'Path'
                , 'ServiceParameters'],
            NumericOnlyFields: ['IsExternalService','IsMenu'],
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

        self.ElementMapModel = {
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
            //ComposedId: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable(),
            ParentElement: ko.observable(),
            Name: ko.observable(),
            RecordDescription: ko.observable(),
            DisplayName: ko.observable(),
            BindingProperties: ko.observable(),
            CustomCssStyle: ko.observable(),
            CustomCssClass: ko.observable(),
            Path: ko.observable(),
            IsMenu : ko.observable(),
            IsExternalService: ko.observable(),
            IsServiceParametersVisible: ko.observable(),
            ServiceParameters: ko.observable(),
            ParentElements: ko.observableArray(),
            TierElements: ko.observable(),
            IsElementTreeVisible: ko.observable(),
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
            InitializeElementTable();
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
            self.FilterModel.IsClearVisible(app.utils.stringNotNullOrEmpty(data))
        });

        self.MaintenanceModel.ParentElement.subscribe(function (data) {
            self.MaintenanceModel.TierElements('');
            self.MaintenanceModel.IsElementTreeVisible(false);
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

        self.MaintenanceModel.IsExternalService.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.MaintenanceModel.IsServiceParametersVisible(data);
            }
        });
        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#elementMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetElements();
            app.dialog.load('Add Module', '#elementMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteElement',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Module Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ElementTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            GetElements();            
            app.utils.ajax({
                url: '../../api/Reference/GetElement',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.ParentElement)
                        && app.utils.notNullOrUndefined(data.ParentElement.Id)
                        && app.utils.notNullOrUndefined(data.ParentElement.Key)) {
                        self.MaintenanceModel.ParentElement((data.ParentElement.Id + '_' + data.ParentElement.Key));
                    }
                    else {
                        self.MaintenanceModel.ParentElement(undefined);
                    }

                    app.dialog.load('Edit Module', '#elementMaintenance', 600, 723);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateElement' : '../../api/Reference/CreateElement',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Module', response.Message);
                        if (response.IsSuccess) {
                            self.ElementTable.fnReloadAjax();
                            app.dialog.close('#elementMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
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
                            Text: item.Name,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MaintenanceModel.ParentElements(mapItem);
                    }
                    else {
                        self.MaintenanceModel.ParentElements([]);
                    }
                }
            });
        }

        function GetTierElement(element) {
            app.utils.ajax({
                url: '../../api/Reference/GetTierElements',
                type: 'GET',
                async: true,
                data: { parentId: element },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    RenderTier(data);
                }
            });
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

        function ClearFilter() {
            app.utils.clearDataModel(self.FilterModel, self.FilterModel.ExceptionList);
            self.FilterModel.FilterList([]);
            self.FilterModel.IsFilterControlVisible(true);
        }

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

        function FilterItem() {
            self.ElementTable.fnReloadAjax();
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

        //#endregion

        //#region Data Table

        function InitializeElementTable() {
            self.ElementTable = $('#ElementTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetElementTableByFilter',
                aoColumns: [{ mDataProp: 'ComposedId' },
                    { mDataProp: 'ParentElementName' },
                    { mDataProp: 'Name' },
                    { mDataProp: 'RecordDescription' },
                    { mDataProp: 'DisplayName' },
                    { mDataProp: 'IsMenu' },
                    { mDataProp: 'BindingProperties' },
                    { mDataProp: 'CustomCssStyle' },
                    { mDataProp: 'CustomCssClass' },
                    { mDataProp: 'Path' },
                    { mDataProp: 'IsExternalService' },
                    { mDataProp: 'ServiceParameters' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'filters', value: self.FilterModel.Filters() });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'ElementTable'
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
                    ko.renderTemplate('ElementTableTemplate', data, null, row, "replaceChildren");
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

        function RenderTier(raw) {
            if (app.utils.notNullOrUndefined(raw) && raw.length > 0) {
                self.MaintenanceModel.TierElements(RenderTree(raw));
                self.MaintenanceModel.IsElementTreeVisible(true);
            }
        }

        //#endregion

        //#endregion
    };
})(this.app, jQuery);