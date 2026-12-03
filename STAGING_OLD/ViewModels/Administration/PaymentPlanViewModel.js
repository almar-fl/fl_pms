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
        viewModel = new PaymentPlanViewmodel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        //#region Association

        ko.attach('PaymentPlanDetailModel', viewModel.PaymentPlanDetailModel);
        ko.attach('MapMaintenanceModel', viewModel.MapMaintenanceModel);
        ko.validatedObservable(viewModel.MapMaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var PaymentPlanViewmodel = function () {

        //#region Declarations
        var isPaymentPlanDetailTableLoaded = false;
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

        self.QueryModel = {
            Code: ko.observable(),
            Description: ko.observable(),
            EffectiveDateFrom: ko.observable(),
            EffectiveDateTo: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.PaymentPlanDetailModel = {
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
                , 'IsProjectDescriptionShown'],
            Id: ko.observable(),
            Key: ko.observable(),
            Code: ko.observable(),
            Description: ko.observable(),
            ProjectIds: ko.observableArray(),
            Projects: ko.observable(),
            IsActive: ko.observable(),
            EffectiveDateFrom: ko.observable(''),
            EffectiveDateTo: ko.observable(''),
            IsProjectDescriptionShown: ko.observable(),
            ProjectDescription: ko.observable(),
            IsForOnline: ko.observable(),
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
            PaymentPlan: ko.observable(),
            MCFInstallment: ko.observable(0).extend({ number: true, digit: true }),
            TransactionType: ko.observable(),
            TransactionTypes: ko.observableArray(),
            PaymentPlanBase: ko.observable(),
            PaymentPlanBases: ko.observableArray(),
            PercentValue: ko.observable().extend({ number: true }),
            NumberOfInstallment: ko.observable().extend({ number: true }),
            InterestRate: ko.observable().extend({ number: true }),
            Interval: ko.observable().extend({ number: true }),
            RequirementPercentForCommissionRelease: ko.observable().extend({ number: true }),
            DisplayOrder: ko.observable(0).extend({ number: true, digit: true }),
            DiscountPercent: ko.observable(0).extend({ number: true, digit: true }),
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
            InitializePaymentPlanTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        //self.MaintenanceModel.Project.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var parameter;
        //        if (app.utils.notNullOrUndefined(data.Id)) {
        //            parameter = data.Id.toString() + '_' + data.Key;
        //        } else {
        //            parameter = data;
        //        }
        //        GetProject(parameter);
        //        self.MaintenanceModel.IsProjectDescriptionShown(true);
        //    } else {
        //        self.MaintenanceModel.IsProjectDescriptionShown(false);
        //        self.MaintenanceModel.ProjectDescription('');
        //    }
        //});



        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Payment Plan

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#paymentPlanMaintenance');
        }

        function AddItem() {
            app.dialog.load('Add Payment Plan', '#paymentPlanMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

            GetProjects();

            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeletePaymentPlan',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {

                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Payment Plan Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.PaymentPlanTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(item) {
            app.utils.ajax({
                url: '../../api/Reference/GetPaymentPlan',
                type: 'GET',
                async: true,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    self.MaintenanceModel.EffectiveDateFrom(app.utils.formatDate(data.EffectiveDateFrom));
                    self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    app.dialog.load('Edit Payment Plan', '#paymentPlanMaintenance', 600);
                    isEdit = true;

                    if (data.EffectiveDateTo == '0001-01-01T00:00:00') {
                        self.MaintenanceModel.EffectiveDateTo('');
                    } else {
                        self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    }

                    GetProjectPaymentPlansByPaymentPlan(item.ComposedId);
                    GetProjects();


                }
            });
        }

        function SaveItem() {
            ParseBinding();
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdatePaymentPlan' : '../../api/Reference/CreatePaymentPlan',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Payment Plan', response.Message);
                        if (response.IsSuccess) {
                            self.PaymentPlanTable.fnReloadAjax();
                            app.dialog.close('#paymentPlanMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        //function GetProjects() {
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetProjects',
        //        type: 'GET',
        //        async: true,
        //        dataType: 'json',
        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            var mapItem = $.map(data, function (item) {
        //                return result = {
        //                    Text: item.Code,
        //                    Value: (item.Id + '_' + item.Key)
        //                };
        //            });
        //            if (mapItem.length > 0) {
        //                mapItem.unshift({ Text: 'Choose', Value: undefined });
        //                self.MaintenanceModel.Projects(mapItem);
        //            }
        //            else {
        //                self.MaintenanceModel.Projects([]);
        //            }
        //        }
        //    });

        //}

        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    SetProjects(data, false);
                }
            });
        }

        function SetProjects(raw) {
            $.each(raw, function (index, value) {
                if (app.utils.notNullOrUndefined(value)) {
                    if (app.utils.stringNotNullOrEmpty(value.Code)) {
                        RenderProjects(raw);
                    }
                }
            });
        }

        function RenderProjects(raw) {
            var projectIds;
            if (app.utils.notNullOrUndefined(self.MaintenanceModel.ProjectIds()) && app.utils.stringNotNullOrEmpty(self.MaintenanceModel.ProjectIds())) {
                projectIds = self.MaintenanceModel.ProjectIds();
            }

            var builder = '<ul>';
            $.each(raw, function (index, value) {
                if (app.utils.notNullOrUndefined(projectIds) && projectIds.length > 0) {
                    if ($.inArray(value.ComposedId, projectIds) == -1) {

                        builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '">' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                    }
                    else {
                        builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '" checked>' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                    }
                }
                else {
                    builder = builder + '<li class="col-lg-6 no-padding"><input type="checkbox" class="binding" data-mapper="' + value.ComposedId + '">' + value.Code.replace(/[a-z][A-Z]/g, '') + ' - ' + value.Description.replace(/[a-z][A-Z]/g, '') + '</input><li>';
                }
            });
            builder = builder + '</ul>';
            self.MaintenanceModel.Projects(builder);
        }

        function ParseBinding() {
            //if (app.utils.notNullOrUndefined(self.MaintenanceModel.Projects()) && app.utils.stringNotNullOrEmpty(self.MaintenanceModel.Projects())) {
            var responses = $("input[class=binding]:checked");
            if (app.utils.notNullOrUndefined(responses) && responses.length > 0) {
                var mappedItem = '';

                $.each(responses, function (index, value) {
                    mappedItem = mappedItem + $(this).attr('data-mapper') + ',';
                });

                self.MaintenanceModel.ProjectIds(mappedItem);
            }
            //}
        }

        function GetProjectPaymentPlansByPaymentPlan(paymentPlan) {
            var returnitems = [];
            app.utils.ajax({
                url: '../../api/Reference/GetProjectPaymentPlansByPaymentPlan',
                type: 'GET',
                data: { paymentPlan: paymentPlan },
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $.each(data, function (index, value) {
                        var composedId = value.Project.Id + '_' + value.Project.Key;
                        returnitems.push(composedId);
                        self.MaintenanceModel.ProjectIds(returnitems);
                    });
                }
            });
        }
        //#endregion

        //#endregion

        //#region Payment Plan Detail

        function GetItemMaps() {
            app.dialog.load('Payment Plan Details', '#paymentPlanDetail', 800);
            if (!isPaymentPlanDetailTableLoaded) {
                InitializePaymentPlanDetailTable();
                isPaymentPlanDetailTableLoaded = true;
            }
            else {
                self.PaymentPlanDetailTable.fnReloadAjax();
            }
        }

        function CancelAddingMapItem() {
            app.dialog.close('#paymentPlanDetailMaintenance');
        }

        function AddMapItem() {
            GetTransactionTypes();
            GetPaymentPlanBases();
            app.dialog.load('Add Payment Plan Details', '#paymentPlanDetailMaintenance', 700);
            app.utils.clearDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
            self.MapMaintenanceModel.PaymentPlan(selectedData);
            if (!app.utils.notNullOrUndefined(self.MapMaintenanceModel.Interval())) {
                self.MapMaintenanceModel.Interval(1);
            }
            self.MapMaintenanceModel.errors.showAllMessages(false);
            isMapEdit = false;
        }

        function EditMapItem(item) {
            GetTransactionTypes();
            GetPaymentPlanBases();
            if (app.utils.notNullOrUndefined(item.PaymentPlan)
                && app.utils.notNullOrUndefined(item.TransactionType)
                && app.utils.notNullOrUndefined(item.PaymentPlan.Id)
                && app.utils.notNullOrUndefined(item.PaymentPlan.Key)
                && app.utils.notNullOrUndefined(item.TransactionType.Id)
                && app.utils.notNullOrUndefined(item.TransactionType.Key)) {

                app.utils.ajax({
                    url: '../../api/Reference/GetPaymentPlanDetail',
                    type: 'GET',
                    async: true,
                    data: {
                        paymentPlanId: (item.PaymentPlan.Id + '_' + item.PaymentPlan.Key),
                        transactionTypeId: (item.TransactionType.Id + '_' + item.TransactionType.Key),
                        paymentPlanBaseId: (item.PaymentPlanBase.Id + '_' + item.PaymentPlanBase.Key)
                    },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        app.utils.inheritDataModel(data, self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList);
                        self.MapMaintenanceModel.PaymentPlan((item.PaymentPlan.Id + '_' + item.PaymentPlan.Key));
                        self.MapMaintenanceModel.TransactionType((item.TransactionType.Id + '_' + item.TransactionType.Key));
                        self.MapMaintenanceModel.PaymentPlanBase((item.PaymentPlanBase.Id + '_' + item.PaymentPlanBase.Key));
                        app.dialog.load('Edit Payment Plan Detail', '#paymentPlanDetailMaintenance', 700);
                        isMapEdit = true;

                    }
                });
            }
        }

        function DeleteMapItem(data) {
            if (confirm('Are you sure you want to remove this mapping?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeletePaymentPlanDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Payment Plan Detail Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.PaymentPlanDetailTable.fnReloadAjax();
                    }

                });
            }
        }

        function SaveMapItem() {
            if (self.MapMaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isMapEdit ? '../../api/Reference/UpdatePaymentPlanDetail' : '../../api/Reference/CreatePaymentPlanDetail',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MapMaintenanceModel, self.MapMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Payment Plan Detail', response.Message);
                        if (response.IsSuccess) {
                            self.PaymentPlanDetailTable.fnReloadAjax();
                            app.dialog.close('#paymentPlanDetailMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MapMaintenanceModel.errors.showAllMessages();
        }

        //#region Association

        function GetTransactionTypes() {
            app.utils.ajax({
                url: '../../api/Reference/GetTransactionTypesForMasterFile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MapMaintenanceModel.TransactionTypes(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.TransactionTypes([]);
                    }
                }
            });
        }

        function GetPaymentPlanBases() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: true,
                data: { typeCode: 'PAYMENT_PLAN_BASE' },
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
                        self.MapMaintenanceModel.PaymentPlanBases(mapItem);
                    }
                    else {
                        self.MapMaintenanceModel.PaymentPlanBases([]);
                    }
                }
            });

        }



        //#endregion

        //#endregion

        //#region Filter
        function FilterTable() {
            self.PaymentPlanTable.fnReloadAjax();
        }
        //#endregion

        //#endregion

        //#region Data Table

        function InitializePaymentPlanTable() {
            self.PaymentPlanTable = $('#PaymentPlanTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetPaymentPlanTableByFilter',
                aoColumns: [{ mDataProp: 'ComposedId' },
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    //{ mDataProp: 'IsActive' },
                    { mDataProp: 'EffectiveDateFrom' },
                    { mDataProp: 'EffectiveDateTo' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                     { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                     { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                     { FilterName: "EffectiveDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateFrom()) ? self.QueryModel.EffectiveDateFrom() : null },
                     { FilterName: "EffectiveDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveDateTo()) ? self.QueryModel.EffectiveDateTo() : null },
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
                        containerId: 'PaymentPlanTable'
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

                    data.EffectiveDateFrom = app.utils.formatDate(data.EffectiveDateFrom);
                    data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);
                    data.GetMaps = function (data) {
                        if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(data.ComposedId)) {
                            selectedData = data.ComposedId;
                        }
                        GetItemMaps();
                    };
                    ko.renderTemplate('PaymentPlanTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializePaymentPlanDetailTable() {
            self.PaymentPlanDetailTable = $('#PaymentPlanDetailTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetPaymentPlanDetailTableByFilter',
                aoColumns: [
                    { mDataProp: 'PaymentPlanBaseName' },
                    { mDataProp: 'TransactionTypeCode' },
                    { mDataProp: 'PercentValue' },
                    { mDataProp: 'NumberOfInstallment' },
                    { mDataProp: 'InterestRate' },
                    { mDataProp: 'Interval' },
                    { mDataProp: 'RequirementPercentForCommissionRelease' },
                    { mDataProp: 'DisplayOrder' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {
                    aoData.push({ name: 'id', value: selectedData });
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'PaymentPlanDetailTable'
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

                    data.EffectiveDateFrom = app.utils.formatDate(data.EffectiveDateFrom);
                    data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);

                    ko.renderTemplate('PaymentPlanDetailTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#endregion


    };
})(this.app, jQuery);