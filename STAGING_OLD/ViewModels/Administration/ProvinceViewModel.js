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
        viewModel = new ProvinceViewModel();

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

    var ProvinceViewModel = function () {

        //#region Declarations
        var isProvinceMapTableLoaded = false;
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
            Description: ko.observable(),
            Projects: ko.observable(),
            Project: ko.observable(),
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
            Code: ko.observable(),
            Description: ko.observable(),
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
            InitializeProvinceTable();

            $('#Code').keyup(function () {
                var val = $(this).val();
                $(this).val(val.toUpperCase());
            })
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Province

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#provinceMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Province', '#provinceMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Description + '?')) {
                app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: '../../api/Reference/DeleteProvince',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Province Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ProvinceTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {

            app.utils.ajax({
                url: '../../api/Reference/GetProvince',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    isEdit = true;
                    app.dialog.load('Edit Province', '#provinceMaintenance', 600);
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                self.MaintenanceModel.ProjectCode(self.QueryModel.Project());
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateProvince' : '../../api/Reference/CreateProvince',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Province', response.Message);
                        if (response.IsSuccess) {
                            self.ProvinceTable.fnReloadAjax();
                            app.dialog.close('#provinceMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        function FilterTable() {
            self.ProvinceTable.fnReloadAjax();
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

        function InitializeProvinceTable() {
            self.ProvinceTable = $('#ProvinceTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetProvinceTableByFilter',
                aoColumns: [
                { mDataProp: 'Code' },
                { mDataProp: 'Description' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                       { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                       { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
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
                        containerId: 'ProvinceTable'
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


                    ko.renderTemplate('ProvinceTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);