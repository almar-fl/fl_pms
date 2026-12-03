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
        viewModel = new ProjectViewModel();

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

    var ProjectViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;

        var companyArray;
        var companyCollection;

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
            CompanyName: ko.observable(),
            NumberOfHoldDays: ko.observable(),
            NumberOfReservationDays: ko.observable(),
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
                , 'IsCountryDescriptionShown'
                , 'Locations'],
            Id: ko.observable(),
            Key: ko.observable(),
            Company: ko.observable().extend({ required: true }),
            Code: ko.observable().extend({ required: true }),
            Description: ko.observable(),
            Companies: ko.observableArray(),
            NumberOfHoldDays: ko.observable().extend({ required: true, digit: { message: 'Input must be a whole number.' } }),
            NumberOfReservationDays: ko.observable().extend({ required: true, digit: { message: 'Input must be a whole number.' } }),
            District: ko.observable(),
            PostalCode: ko.observable(),
            HasDistricts: ko.observable(),
            Province: ko.observable().extend({ required: true }),
            TownOrCity: ko.observable().extend({ required: true }),
            Barangay: ko.observable().extend({ required: true }),
            Street: ko.observable(),
            Promo: ko.observable(),
            ContactNumberOne: ko.observable().extend(
                {
                    required: true,
                    pattern: {
                        message:
                            'Invalid Phone Number. (09XX-XXX-XXXX)',
                        params: /^0[9|8]{1}[0-9]{2}-[0-9]{3}-[0-9]{4}$/
                    }
                }),
            ContactNumberTwo: ko.observable().extend(
                {
                    pattern: {
                        message:
                            'Invalid Phone Number. (09XX-XXX-XXXX)',
                        params: /^0[9|8]{1}[0-9]{2}-[0-9]{3}-[0-9]{4}$/
                    }
                }),
            ContactNumberThree: ko.observable().extend(
                {
                    pattern: {
                        message:
                            'Invalid Phone Number. (09XX-XXX-XXXX)',
                        params: /^0[9|8]{1}[0-9]{2}-[0-9]{3}-[0-9]{4}$/
                    }
                }),
            ParkManager: ko.observable().extend({ required: true }),
            TinNumber: ko.observable().extend({ required: true }),
            SalesAdminSupervisor: ko.observable().extend({ required: true }),
            Location: ko.observable(),
            Locations: ko.observableArray([{ Text: "Luzon", Value: "LUZON" },
                    { Text: "Visayas", Value: "VISAYAS" },
                    { Text: "Mindanao", Value: "MINDANAO" }]),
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
            InitializeProjectTable();
        };

        //#endregion

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#projectMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Project', '#projectMaintenance', 800);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            self.MaintenanceModel.Companies(GetCompanies());
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteProject',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Project Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ProjectTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            app.utils.ajax({
                url: '../../api/Reference/GetProject',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.MaintenanceModel.Companies(GetCompanies());
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.Company(data.Company.Id + '_' + data.Company.Key);
                    app.dialog.load('Edit Project', '#projectMaintenance', 800);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateProject' : '../../api/Reference/CreateProject',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Project', response.Message);
                        if (response.IsSuccess) {
                            self.ProjectTable.fnReloadAjax();
                            app.dialog.close('#projectMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetCompanies() {
            app.utils.ajax({
                url: '../../api/Reference/GetCompanies',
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
                        self.MaintenanceModel.Companies(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Companies([]);
                    }
                }
            });
        }

        function GetCompanies() {
            var items = companyCollection;

            var selectedCompanies = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Name,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedCompanies = mapItem;
            } else {

                selectedCompanies = [];
            }

            return selectedCompanies;
        }

        function GetCompanyList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetCompanies',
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

        function InitializeDropdowns() {
            companyArray = GetCompanyList();
            companyCollection = new Dinqyjs.Collection(companyArray);          
        }

        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.ProjectTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeProjectTable() {
            self.ProjectTable = $('#ProjectTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetProjectTableByFilter',
                aoColumns: [

                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'CompanyName' },
                    { mDataProp: 'NumberOfHoldDays' },
                    { mDataProp: 'NumberOfReservationDays' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                        { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                        { FilterName: "CompanyName", Value: app.utils.notNullOrUndefined(self.QueryModel.CompanyName()) ? self.QueryModel.CompanyName() : null },
                        { FilterName: "NumberOfHoldDays", Value: app.utils.notNullOrUndefined(self.QueryModel.NumberOfHoldDays()) ? self.QueryModel.NumberOfHoldDays() : null },
                        { FilterName: "NumberOfReservationDays", Value: app.utils.notNullOrUndefined(self.QueryModel.NumberOfReservationDays()) ? self.QueryModel.NumberOfReservationDays() : null },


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
                        containerId: 'ProjectTable'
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

                    ko.renderTemplate('ProjectTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);