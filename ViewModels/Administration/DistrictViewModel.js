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
        viewModel = new DistrictViewModel();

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

    var DistrictViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;


        var provinceArray;
        var provinceCollection;

        var townOrCityArray;
        var townOrCityCollection;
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
            TownOrCity: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };



        self.DistrictMapModel = {
            Add: function () {
                AddMapItem();
            }
        }

        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'Cancel', 'errors', 'isAnyMessageShown', 'isValid'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            TownOrCity: ko.observable(),
            Code: ko.observable().extend({ required: true }),
            Description: ko.observable(),
            TownOrCities: ko.observable(),
            Province: ko.observable().extend({ required: true }),
            Provinces: ko.observableArray(),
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

            InitializeDistrictTable();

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

                
              

                if (app.utils.notNullOrUndefined(provinceCollection)) {
                    var currentProvince = provinceCollection.first(function(element) {
                        return element.ComposedId === parameter;
                    });

                    self.MaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
                } else {
                    self.MaintenanceModel.TownOrCities([]);
                }
            }
        });
        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#DistrictMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);

            app.dialog.load('Add District', '#DistrictMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            townOrCityArray = GetTownOrCityList();
            townOrCityCollection = new Dinqyjs.Collection(townOrCityArray);

            self.MaintenanceModel.Provinces(GetProvinces());
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: '../../api/Reference/DeleteDistrict',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'District Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.DistrictTable.fnReloadAjax();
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

            app.utils.ajax({
                url: '../../api/Reference/GetDistrict',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    self.MaintenanceModel.Provinces(GetProvinces());

                    self.MaintenanceModel.Province(data.Province.Id + '_' + data.Province.Key);
                    if (app.utils.notNullOrUndefined(data.TownOrCity)
                        && app.utils.notNullOrUndefined(data.TownOrCity.Id)
                        && app.utils.notNullOrUndefined(data.TownOrCity.Key)) {


                        self.MaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));

                    }
                    else {
                        self.MaintenanceModel.TownOrCity(undefined);

                    }

                    app.dialog.load('Edit District', '#DistrictMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateDistrict' : '../../api/Reference/CreateDistrict',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving District', response.Message);
                        if (response.IsSuccess) {
                            self.DistrictTable.fnReloadAjax();
                            app.dialog.close('#DistrictMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetTownOrCities(id, key) {


            var items = townOrCityCollection.where(function (element) {
                return element.Province.Id === id && element.Province.Key === key;
            }).ascending(function (e) {
                return e.Description;
            });

            var selectTownOrCities = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectTownOrCities = mapItem;
            } else {

                selectTownOrCities = [];
            }

            return selectTownOrCities;
        }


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

        function GetTownOrCityList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetTownOrCitiesByProject',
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
            self.DistrictTable.fnReloadAjax();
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

        function InitializeDistrictTable() {
            self.DistrictTable = $('#DistrictTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetDistrictTableByFilter',
                aoColumns: [
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'ProvinceDescription' },
                    { mDataProp: 'TownOrCityDescription' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                           { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                           { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                           { FilterName: "ProvinceDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.Province()) ? self.QueryModel.Province() : null },
                           { FilterName: "TownOrCityDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.TownOrCity()) ? self.QueryModel.TownOrCity() : null },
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
                        containerId: 'DistrictTable'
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


                    ko.renderTemplate('DistrictTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);