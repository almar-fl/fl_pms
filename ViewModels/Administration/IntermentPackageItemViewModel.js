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
        viewModel = new IntermentPackageItemViewModel();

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

    var IntermentPackageItemViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;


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
                , 'IsCountryDescriptionShown'],
            Id: ko.observable(),
            Key: ko.observable(),
            Name: ko.observable().extend({ required: true }),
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
            InitializeIntermentPackageItemTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#intermentPackageItemMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Interment Package Item', '#intermentPackageItemMaintenance', 800);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Name + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteIntermentPackageItem',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Interment Package Item Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.IntermentPackageItemTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentPackageItem',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    
                    app.dialog.load('Edit Interment Package Item', '#intermentPackageItemMaintenance', 800);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateIntermentPackageItem' : '../../api/Reference/CreateIntermentPackageItem',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Interment Package Item', response.Message);
                        if (response.IsSuccess) {
                            self.IntermentPackageItemTable.fnReloadAjax();
                            app.dialog.close('#intermentPackageItemMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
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


        //#endregion

        //#endregion        

        //#region Filter

        function FilterTable() {
            self.IntermentPackageItemTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializeIntermentPackageItemTable() {
            self.IntermentPackageItemTable = $('#IntermentPackageItemTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetIntermentPackageItemTableByFilter',
                aoColumns: [
                    { mDataProp: 'Name' }, { mDataProp: 'Name' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Name", Value: app.utils.notNullOrUndefined(self.QueryModel.Name()) ? self.QueryModel.Name() : null }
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
                        containerId: 'IntermentPackageItemTable'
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

                    ko.renderTemplate('IntermentPackageItemTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);