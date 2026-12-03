(function (app, $) {


    //#region Initiali zation

    $(function () {
        var viewModel = {};
        viewModel = new AuditTrailViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var AuditTrailViewModel = function () {

        //#region Declarations

        var self = this;
     
        var historyTableControllers = [];

        var historyTableControllerCollection;

        var projects = [];
        var projectCollection;

        //#endregion

        //#region Properties

        //#region Models
        
        self.QueryModel = {
            Controllers: ko.observableArray(),
            Controller: ko.observable(),
            Projects: ko.observableArray(),
            Project: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };

        self.IndexModel = {
            Add: function () {

            }

        }

        //#endregion
        //#region Filter

        function FilterTable() {
            if (app.utils.notNullOrUndefined(self.QueryModel.Controller()) && app.utils.notNullOrUndefined(self.QueryModel.Projects()))
            {
                if (app.utils.notNullOrUndefined(self.AuditTrailTable)) {
                    self.AuditTrailTable.fnReloadAjax();
                } else {
                    InitializeAuditTrailTable();
                }
                
            } else {
                messageModel.Notify('error', 'Audit Trail', 'Please select Controller first before clicking Search');

            }
            
        }
        //#endregion
        //#region Methods

        self.Init = function () {

            GetHistoryTableControllers();
            GetProjects();

        };

        //#endregion        

        //#endregion

        //#region Subscriptions


        //#endregion

        //#region Private Methods

        //#region Filter

        //#endregion

        //#region Model Related

        function ViewXML(obj) {
            app.utils.ajax({
                url: '../../api/Reference/GetHistoryOtherItem',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { Controller: self.QueryModel.Controller(), HistoryId: obj.HistoryId, Project: self.QueryModel.Project() }
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                   
                    messageModel.Notify('info', 'Audit Trail','<xml>' + vkbeautify.xml(data.XML) + '</xml>');

                }
            });
        }
        
        function GetHistoryTableControllers() {
              
                app.utils.ajax({
                    url: '../../api/Reference/GetHistoryTableControllers',
                    type: 'GET',
                    async: false,
                    dataType: 'json',

                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {

                        historyTableControllerCollection = new Dinqyjs.Collection(data);

                        var mapItem = historyTableControllerCollection.map(function (element) {
                            return { Text: element.FunctionName, Value: element.ControllerId };
                        });
                        mapItem = mapItem.raw();
                       
                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: undefined });
                            self.QueryModel.Controllers(mapItem);
                        } else {

                            self.QueryModel.Controllers([]);
                            
                        }
                    }
                });
        }

        function GetProjects() {

            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    projectCollection = new Dinqyjs.Collection(data);

                    var mapItem = projectCollection.map(function (element) {
                        return { Text: element.Description, Value: element.Code };
                    });
                    mapItem = mapItem.raw();
                
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.QueryModel.Projects(mapItem);
                    } else {

                        self.QueryModel.Projects([]);

                    }
                }
            });
        }


        //#endregion

        //#region Data Table

        function InitializeAuditTrailTable() {
            self.AuditTrailTable = $('#AuditTrailTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetHistories',
                aoColumns: [
                    { mDataProp: 'HistoryId' },
                    { mDataProp: 'Key' },
                    { mDataProp: 'Action' },
                    { mDataProp: 'DateOfAction' },
                    { mDataProp: 'DoneBy' },
                ],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                          { FilterName: "Controller", Value: app.utils.notNullOrUndefined(self.QueryModel.Controller()) ? self.QueryModel.Controller() : null },
                        { FilterName: "Project", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },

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
                        containerId: 'AuditTrailTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    

                    data.GetXML = function (data) {
                        ViewXML(data);
                    }

                    ko.renderTemplate('AuditTrailTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);