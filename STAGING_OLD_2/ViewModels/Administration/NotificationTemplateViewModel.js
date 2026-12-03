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
        viewModel = new NotificationTemplateViewModel();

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

    var NotificationTemplateViewModel = function () {

        //#region Declarations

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
            NotificationTemplateId: ko.observable(),
            NotificationTemplateType: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };
        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'Cancel', 'errors', 'isAnyMessageShown', 'isValid'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            NotificationTemplateId: ko.observable(),
            NotificationTemplateType: ko.observable(),
            Message: ko.observable(),
            Description: ko.observable(),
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
            InitializeNotificationTempleteTable();
        };

        //#endregion        

        //#endregion

        //#region Subscriptions

        

        //#endregion

        //#region Private Methods

        //#region Filter
        function FilterTable() {
            self.NumberSeriesControlTable.fnReloadAjax();
        }

        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#notificationTemplateMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);

            app.dialog.load('Add Notification Template', '#notificationTemplateMaintenance', 800);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            //self.MaintenanceModel.IsVisible(true);
            self.MaintenanceModel.errors.showAllMessages(false);
            //GetProjects();
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.NotificationTemplateId + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteNotificationTemplate',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Notification Template Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.NotificationTemplateTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);        
            app.utils.ajax({
                url: '../../api/Reference/GetNotificationTemplate',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    
                    app.dialog.load('Edit NotificationTemplate', '#notificationTemplateMaintenance', 800);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateNotificationTemplate' : '../../api/Reference/CreateNotificationTemplate',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Notification Template', response.Message);
                        if (response.IsSuccess) {
                            self.NotificationTemplateTable.fnReloadAjax();
                            app.dialog.close('#notificationTemplateMaintenance');

                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Association


        //#endregion

        //#region Data Table

        function InitializeNotificationTempleteTable() {

            self.NotificationTemplateTable = $('#NotificationTemplateTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetNotificationTemplateTableByFilter',
                aoColumns: [
                    { mDataProp: 'NotificationTemplateId' },
                    { mDataProp: 'NotificationTemplateType' },
                    { mDataProp: 'Message' },
                    { mDataProp: 'Description' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "NotificationTemplateId", Value: app.utils.notNullOrUndefined(self.QueryModel.NotificationTemplateId()) ? self.QueryModel.NotificationTemplateId() : null },
                        { FilterName: "NotificationTemplateType", Value: app.utils.notNullOrUndefined(self.QueryModel.NotificationTemplateType()) ? self.QueryModel.NotificationTemplateType() : null }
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
                        containerId: 'NotificationTemplateTable'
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

                    ko.renderTemplate('NotificationTemplateTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);