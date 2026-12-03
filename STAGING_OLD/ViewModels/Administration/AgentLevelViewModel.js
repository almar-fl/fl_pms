(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initiali zation

    $(function () {
        var viewModel = {};
        viewModel = new AgentLevelViewModel();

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

    var AgentLevelViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;
        var lastCount = GetMaxAgentLevel() == 0 ? 1 : GetMaxAgentLevel();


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
            Hierarchy: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'Cancel', 'errors', 'isAnyMessageShown', 'isValid', 'HierarchyIsGreater'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Code: ko.observable(),
            Name: ko.observable(),
            Hierarchy: ko.observable(),
            Value: ko.observable(),
            HierarchyIsGreater: ko.observable(false),
            HierarchyMessage: ko.observable(),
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
            self.AgentLevelTable.fnReloadAjax();
        }
        //#endregion
        //#region Methods

        self.Init = function () {
            InitializeAgentLevelTable();
       
        };

        //#endregion        

        //#endregion

        //#region Subscriptions


        //#endregion

        //#region Private Methods

        //#region Filter

        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#AgentLevelMaintenance');
        }

        function AddItem() {
  
            //app.module.shared.IsAdding(true);
            app.dialog.load('Add Agent Level', '#AgentLevelMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            
            self.MaintenanceModel.errors.showAllMessages(false);
            self.MaintenanceModel.Hierarchy(lastCount);
            isEdit = false;
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteAgentLevel',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'AgentLevel Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.AgentLevelTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);            
            app.utils.ajax({
                url: '../../api/Reference/GetAgentLevel',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    app.dialog.load('Edit AgentLevel', '#AgentLevelMaintenance', 600, 245);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid() && !self.MaintenanceModel.HierarchyIsGreater()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateAgentLevel' : '../../api/Reference/CreateAgentLevel',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving AgentLevel', response.Message);
                        if (response.IsSuccess) {

                            self.AgentLevelTable.fnReloadAjax();

                            app.dialog.close('#AgentLevelMaintenance');
                            lastCount = GetMaxAgentLevel();
                            self.MaintenanceModel.Hierarchy(lastCount);
                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

     
        function GetMaxAgentLevel() {
            var count = 0;
            app.utils.ajax({
                url: '../../api/Reference/GetAgentLevels',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    var mapItem = $.map(data, function (item) {
                        return item.Hierarchy;
                    });

                    var maxValue = Math.max.apply(Math, mapItem);
                    
                    var value = maxValue + 1;
                    count = value;

                }
            });
            return count;
        }
        //#endregion

        //#region Data Table

        function InitializeAgentLevelTable() {
            self.AgentLevelTable = $('#AgentLevelTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetAgentLevelTableByFilter',
                aoColumns: [{ mDataProp: 'Code' },
                    { mDataProp: 'Name' },
                    { mDataProp: 'Hierarchy' }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    
                    var filtersForLot = [
                          { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                          { FilterName: "Name", Value: app.utils.notNullOrUndefined(self.QueryModel.Name()) ? self.QueryModel.Name() : null },
                          { FilterName: "Hierarchy", Value: app.utils.notNullOrUndefined(self.QueryModel.Hierarchy()) ? self.QueryModel.Hierarchy() : null },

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
                        containerId: 'AgentLevelTable'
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

                    ko.renderTemplate('AgentLevelTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);