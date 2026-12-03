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
        viewModel = new CompanyViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CompanyViewModel = function () {

        //#region Declarations
        var isCompanyMapTableLoaded = false;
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


        self.QueryModel = {
            Code: ko.observable(),
            Name: ko.observable(),
            Street: ko.observable(),
            Barangay: ko.observable(),
            District: ko.observable(),
            TownOrCity: ko.observable(),
            Province: ko.observable(),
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
                , 'isValid'],

            Id: ko.observable(),
            Key: ko.observable(),
            Barangay: ko.observable(),
            TownOrCity: ko.observable(),
            Province: ko.observable(),
            District: ko.observable(),
            Code: ko.observable(),
            Name: ko.observable(),
            ContactPerson: ko.observable(),
            ContactNumber: ko.observable(),
            Street: ko.observable(),
            Barangays: ko.observableArray(),
            TownOrCities: ko.observableArray(),
            Provinces: ko.observableArray(),
            Districts: ko.observableArray(),
            PostalCode: ko.observable(),

            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        //#endregion

        //#region Filter

        function FilterTable() {
            self.CompanyTable.fnReloadAjax();

            console.log(self.QueryModel.Code());
            console.log(self.QueryModel.Barangay());
        }
        //#endregion
        //#region Methods

        self.Init = function () {

            InitializeCompanyTable();
        };

        //#endregion

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Company

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#companyMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
        
            app.dialog.load('Add Company', '#companyMaintenance', 700);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            //self.MaintenanceModel.Provinces(GetProvinces());
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteCompany',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Company Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.CompanyTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            app.utils.ajax({
                url: '../../api/Reference/GetCompany',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {           
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    isEdit = true;
                    app.dialog.load('Edit Company', '#companyMaintenance', 700);
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateCompany' : '../../api/Reference/CreateCompany',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Company', response.Message);
                        if (response.IsSuccess) {
                            self.CompanyTable.fnReloadAjax();
                            app.dialog.close('#companyMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Data Table

        function InitializeCompanyTable() {
            self.CompanyTable = $('#CompanyTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetCompanyTableByFilter',
                aoColumns: [

                { mDataProp: 'Code' },
                { mDataProp: 'Name' },
                { mDataProp: 'ContactPerson' },
                { mDataProp: 'ContactNumber' },
                { mDataProp: 'Barangay' },
                { mDataProp: 'District' },
                { mDataProp: 'TownOrCity' },
                { mDataProp: 'Province' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                           { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                           { FilterName: "Name", Value: app.utils.notNullOrUndefined(self.QueryModel.Name()) ? self.QueryModel.Name() : null },
                           { FilterName: "Street", Value: app.utils.notNullOrUndefined(self.QueryModel.Street()) ? self.QueryModel.Street() : null },
                           { FilterName: "Barangay", Value: app.utils.notNullOrUndefined(self.QueryModel.Barangay()) ? self.QueryModel.Barangay() : null },
                           { FilterName: "District", Value: app.utils.notNullOrUndefined(self.QueryModel.District()) ? self.QueryModel.District() : null },
                           { FilterName: "TownOrCity", Value: app.utils.notNullOrUndefined(self.QueryModel.TownOrCity()) ? self.QueryModel.TownOrCity() : null },
                           { FilterName: "Province", Value: app.utils.notNullOrUndefined(self.QueryModel.Province()) ? self.QueryModel.Province() : null }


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
                        containerId: 'CompanyTable'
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


                    ko.renderTemplate('CompanyTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);