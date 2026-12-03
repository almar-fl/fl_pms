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
        viewModel = new BarangayViewModel();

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

    var BarangayViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;

        var provinceArray;
        var provinceCollection;
        var townOrCityArray;
        var townOrCityCollection;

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
            PostalCode: ko.observable(),
            TownOrCity: ko.observable(),
            District: ko.observable(),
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
                , 'HasDistricts'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Province: ko.observable().extend({ required: true }),
            TownOrCity: ko.observable().extend({ required: true }),
            PostalCode: ko.observable().extend({ required: true, number: true, digit: true }),
            Code: ko.observable().extend({ required: true }),
            Description: ko.observable(),
            Provinces: ko.observableArray(),
            TownOrCities: ko.observableArray(),
            Districts: ko.observableArray(),
            District: ko.observable(),
            HasDistricts: ko.observable(false),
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

            InitializeBarangayTable();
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
               
                self.MaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
            }
        });

        self.MaintenanceModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {

                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentTownOrCity = townOrCityCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });


                var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                if (typeof districts !== 'undefined' && districts.length > 0) {
                    self.MaintenanceModel.HasDistricts(true);

                    self.MaintenanceModel.Districts(districts);
                } else {
                    self.MaintenanceModel.HasDistricts(false);

                    self.MaintenanceModel.Districts([]);
                }

            }
        });

        $('#Code').keyup(function () {
            var val = $(this).val();
            $(this).val(val.toUpperCase());
        })

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#BarangayMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);

            app.dialog.load('Add Barangay', '#BarangayMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);


            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            townOrCityArray = GetTownOrCityList();
            townOrCityCollection = new Dinqyjs.Collection(townOrCityArray);

            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);

            self.MaintenanceModel.Provinces(GetProvinces());
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: '../../api/Reference/DeleteBarangay',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Barangay Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.BarangayTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);

            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            townOrCityArray = GetTownOrCityList();
            townOrCityCollection = new Dinqyjs.Collection(townOrCityArray);

            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);

            app.utils.ajax({
                url: '../../api/Reference/GetBarangay',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                self.MaintenanceModel.Provinces(GetProvinces());
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    if (app.utils.notNullOrUndefined(data.Province)
                       && app.utils.notNullOrUndefined(data.Province.Id)
                       && app.utils.notNullOrUndefined(data.Province.Key)) {
                        self.MaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));
                    }
                    else {
                        self.MaintenanceModel.Province(undefined);
                    }

                    if (app.utils.notNullOrUndefined(data.TownOrCity)
                        && app.utils.notNullOrUndefined(data.TownOrCity.Id)
                        && app.utils.notNullOrUndefined(data.TownOrCity.Key)) {
                        self.MaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));
                    }
                    else {
                        self.MaintenanceModel.TownOrCity(undefined);
                    }
                    isEdit = true;
                    app.dialog.load('Edit Barangay', '#BarangayMaintenance', 600);
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateBarangay' : '../../api/Reference/CreateBarangay',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Barangay', response.Message);
                        if (response.IsSuccess) {
                            self.BarangayTable.fnReloadAjax();
                            app.dialog.close('#BarangayMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetProvinces() {
            var items = provinceCollection.ascending(function (e) {
                return e.Description;
            });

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
                data: {projectCode: self.QueryModel.Project()},
                type: 'GET',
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

        function GetTownOrCities(id, key) {
            var items = townOrCityCollection.where(function (element) {
                console.log(element);

                return element.Province.Id === id && element.Province.Key === key;
            }).ascending(function (e) {
                return e.Description;
            });


            var selectedTownOrCities = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedTownOrCities = mapItem;
            } else {

                selectedTownOrCities = [];
            }

            return selectedTownOrCities;
        }

        function GetTownOrCityList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetTownOrCitiesByProject',
                data: { projectCode: self.QueryModel.Project() },
                type: 'GET',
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

        function GetDistricts(id, key, type) {

            var items = districtCollection.where(function (element) {
                switch (type) {
                    case 'Province':
                        return element.Province.Id === id && element.Province.Key === key;
                        break;
                    case 'TownOrCity':
                        if (app.utils.notNullOrUndefined(element.TownOrCity)) {
                            return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
                        } else
                            return false;
                        break;

                };
                return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
            }).ascending(function (e) {
                return e.Description;
            });

            var selectedDistricts = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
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
                data: { projectCode: self.QueryModel.Project() },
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
        //#endregion

        //#endregion        

        //#region Filter
        function FilterTable() {
            self.BarangayTable.fnReloadAjax();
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

        function InitializeBarangayTable() {
            self.BarangayTable = $('#BarangayTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetBarangayTableByFilter',
                aoColumns: [
                { mDataProp: 'ProvinceDescription' },
                    { mDataProp: 'DistrictCode' },
                    { mDataProp: 'TownOrCityDescription' },
                    { mDataProp: 'PostalCode' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                      { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                      { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                      { FilterName: "ProvinceDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.Province()) ? self.QueryModel.Province() : null },
                      { FilterName: "PostalCode", Value: app.utils.notNullOrUndefined(self.QueryModel.PostalCode()) ? self.QueryModel.PostalCode() : null },
                      { FilterName: "TownOrCityDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.TownOrCity()) ? self.QueryModel.TownOrCity() : null },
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
                        containerId: 'BarangayTable'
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
                    ko.renderTemplate('BarangayTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);