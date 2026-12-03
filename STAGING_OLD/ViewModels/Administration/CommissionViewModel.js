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
        viewModel = new CommissionViewModel();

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

    var CommissionViewModel = function () {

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
            AgentLevelCode: ko.observable(),
            Percentage: ko.observable(),
            EffectiveFrom: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.MaintenanceModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            AgentLevel: ko.observable(),
            AgentLevels: ko.observable(),
            Percentage: ko.observable(),
            EffectiveFrom: ko.observable(),
            //EffectiveTo: ko.observable(),
            Projects: ko.observable(),
            ProjectIds: ko.observableArray(),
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
            InitializeCommissionTable();
        };

        //#endregion        

        //#endregion

        //#region Subscriptions


        //#endregion

        //#region Private Methods

        //#region Filter

        function FilterTable() {
            self.CommissionTable.fnReloadAjax();
        }

        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);    
            app.dialog.close('#commissionMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            GetAgentLevels();
            GetProjects();
            app.dialog.load('Add Commission', '#commissionMaintenance', 700);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteCommission',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Commission Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.CommissionTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);    
            GetAgentLevels();
            app.utils.ajax({
                url: '../../api/Reference/GetCommission',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.AgentLevel((data.AgentLevel.Id + '_' + data.AgentLevel.Key));
                    self.MaintenanceModel.EffectiveFrom(app.utils.formatDate(data.EffectiveFrom));

                    GetProjectPaymentPlansByPaymentPlan(data.ComposedId);
                    GetProjects();

                    app.dialog.load('Edit Commission', '#commissionMaintenance', 700);
                    isEdit = true;
                }
            });

            GetProjects();

        }

        function SaveItem() {
            ParseBinding();
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateCommission' : '../../api/Reference/CreateCommission',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Commission', response.Message);
                        if (response.IsSuccess) {
                            self.CommissionTable.fnReloadAjax();
                            app.dialog.close('#commissionMaintenance');
                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Association 

        function GetAgentLevels() {
            app.utils.ajax({
                url: '../../api/Reference/GetAgentLevelsForMasterFile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                console.log(data);
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Name,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.MaintenanceModel.AgentLevels(mapItem);
                    }
                    else {
                        self.MaintenanceModel.AgentLevels([]);
                    }
                }
            });

        }


        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    SetProjects(data, false);
                }
            });
        }

        function GetProjectPaymentPlansByPaymentPlan(commission) {
            var returnitems = [];
            app.utils.ajax({
                url: '../../api/Reference/GetProjectCommissionsByCommission',
                type: 'GET',
                data: { commission: commission },
                async: true,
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

        //#region Common 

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
        //#endregion

        //#region Data Table

        function InitializeCommissionTable() {
            self.CommissionTable = $('#CommissionTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetCommissionTableByFilter',
                aoColumns: [
                    { mDataProp: 'AgentLevelCode' },
                    { mDataProp: 'Percentage' },
                    { mDataProp: 'EffectiveFrom' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                       { FilterName: "AgentLevelCode", Value: app.utils.notNullOrUndefined(self.QueryModel.AgentLevelCode()) ? self.QueryModel.AgentLevelCode() : null },
                       { FilterName: "Percentage", Value: app.utils.notNullOrUndefined(self.QueryModel.Percentage()) ? self.QueryModel.Percentage() : null },
                       { FilterName: "EffectiveFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.EffectiveFrom()) ? self.QueryModel.EffectiveFrom() : null },
      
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
                        containerId: 'CommissionTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    data.EffectiveFrom = app.utils.formatDate(data.EffectiveFrom);
                    //data.EffectiveTo = app.utils.formatDate(data.EffectiveTo);

                    data.Edit = function (data) {
                        EditItem(data);
                    };



                    ko.renderTemplate('CommissionTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);