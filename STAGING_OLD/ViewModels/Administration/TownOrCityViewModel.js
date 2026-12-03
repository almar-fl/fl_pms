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
        viewModel = new TownOrCityViewModel();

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

    var TownOrCityViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;

        var provinceArray;
        var provinceCollection;

        var districtArray;
        var districtCollection;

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
            Province: ko.observable(),
            District: ko.observable(),
            Projects: ko.observable(),
            Project: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };


        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'Cancel', 'errors', 'isAnyMessageShown', 'isValid', 'IsDescriptionShown'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Province: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
            Provinces: ko.observableArray(),
            District: ko.observable(),
            Districts: ko.observableArray(),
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

            InitializeTownOrCityTable();

            $('#Code').keyup(function () {
                var val = $(this).val();
                $(this).val(val.toUpperCase());
            })
        };

        //#endregion

        //#endregion

        //#region Subscriptions


        self.MaintenanceModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {

                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentProvince = provinceCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key));
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#townOrCityMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);

            app.dialog.load('Add Town Or City', '#townOrCityMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);
            console.log(districtArray);

            self.MaintenanceModel.Provinces(GetProvinces());

            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: '../../api/Reference/DeleteTownOrCity',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Town or City Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.TownOrCityTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);

            app.utils.ajax({
                url: '../../api/Reference/GetTownOrCity',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.Provinces(GetProvinces());

                    if (app.utils.notNullOrUndefined(data.Province)
                        && app.utils.notNullOrUndefined(data.Province.Id)
                        && app.utils.notNullOrUndefined(data.Province.Key)) {
                        self.MaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));

                    }
                    else {
                        self.MaintenanceModel.Province(undefined);

                    }

                    if (app.utils.notNullOrUndefined(data.District)
                        && app.utils.notNullOrUndefined(data.District.Id)
                        && app.utils.notNullOrUndefined(data.District.Key)) {
                        self.MaintenanceModel.District((data.District.Id + '_' + data.District.Key));
                    }


                    app.dialog.load('Edit Town or City', '#townOrCityMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateTownOrCity' : '../../api/Reference/CreateTownOrCity',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Town or City', response.Message);
                        if (response.IsSuccess) {
                            self.TownOrCityTable.fnReloadAjax();
                            app.dialog.close('#townOrCityMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetProvinces() {
            var items = provinceCollection.ascending(function (element) {
                return element.Description;
            });;

            var selectedProvinces = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedProvinces = mapItem;
            } else {

                selectedProvinces = [];
            }

            return selectedProvinces;
        }

        function GetProvinceList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetProvincesByProject',
                type: 'GET',
                data: { projectCode: self.QueryModel.Project() },
                async: false,
                dataType: 'json'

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


        function GetDistricts(id, key) {
            var items = districtCollection.where(function (element) {
                return element.Province.Id === id && element.Province.Key === key;
            });

            var selectedDistricts = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedDistricts = mapItem;
            } else {

                selectedDistricts = [];
            }

            return selectedDistricts;
        }

        function GetDistrictList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetDistrictsByProject',
                type: 'GET',
                data: { projectCode: self.QueryModel.Project() },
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
        //#endregion

        //#endregion        

        //#region Filter


        function FilterTable() {
            self.TownOrCityTable.fnReloadAjax();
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

        //#region Data Table

        function InitializeTownOrCityTable() {
            self.TownOrCityTable = $('#TownOrCityTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetTownOrCityTableByFilter',
                aoColumns: [

                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'ProvinceDescription' },
                    { mDataProp: 'DistrictCode' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                        { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                        { FilterName: "ProvinceDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.Province()) ? self.QueryModel.Province() : null },
                        { FilterName: "DistrictCode", Value: app.utils.notNullOrUndefined(self.QueryModel.District()) ? self.QueryModel.District() : null },
                        { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null }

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
                        containerId: 'TownOrCityTable'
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


                    ko.renderTemplate('TownOrCityTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);