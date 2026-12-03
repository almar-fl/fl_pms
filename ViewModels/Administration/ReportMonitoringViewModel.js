(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //}; Generate


    ////#endregion 

    //#region Initialization

    var viewportWidth = 900;
    var viewportHeight = $(window).height();
    $(function () {
        var viewModel = {};
        viewModel = new GenerateViewModel();

        //#region Main Model

        ko.validatedObservable(viewModel.GenerateModel);
        ko.attach('Generate', viewModel.GenerateModel);

        //#endregion

        viewModel.Init();

    });

    //#endregion

    //#region Models

    var GenerateViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var orComposedIds = null;

        //#endregion


        self.GenerateModel = {
            ExceptionList: [
                             'isValid'
                              , 'errors'
                              , 'Generate'
            ],
            Project: ko.observable(),
            Projects: ko.observable(),
            ReportType: ko.observable(),
            ReportTypes: ko.observableArray([
                { Text: "Cancelled Accounts", Value: "CancelledAccount" },
                { Text: "Customer Ledger", Value: "CustomerLedger" },
                { Text: "Customer List", Value: "CustomerList" },
                { Text: "Daily CRJ", Value: "DailyCRJ" },
                { Text: "Disbursement", Value: "Disbursement" },
                { Text: "Fully Paid List", Value: "FullyPaidList" },
                { Text: "Interment Monitoring", Value: "IntermentMonitoring" },
                { Text: "Inventory Lot", Value: "InventoryLot" },
                { Text: "Master Files Data", Value: "MasterFiles" },
                { Text: "Re-Date", Value: "ReDate" },
                { Text: "Reinstatement", Value: "Reinstatement" },
                { Text: "Restructure", Value: "Restructure" },
                { Text: "Sales Report", Value: "SalesReport" },
                { Text: "Site Data", Value: "Site" },
                { Text: "Transfer of Lot", Value: "TransferOfLot" },
                { Text: "Transfer of Right", Value: "TransferOfRight" }
            ]),
            Generate: function () {
                GenerateData();
            }
        };

        self.Init = function () {
            GetProjects();
        };

        function GetProjects() {            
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
                        self.GenerateModel.Projects(mapItem);
                    }
                    else {
                        self.GenerateModel.Projects([]);
                    }
                }
            });

        }

        function GenerateData() {

            app.utils.turnOnBlocker();
            app.utils.ajax({
                url: '../../api/Reference/ReportDataGenerator',
                type: 'POST',
                async: true,
                data: ko.toJSON(self.GenerateModel),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.utils.turnOffBlocker();
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Data Generation', response.Message);
                }
            });
        }

        //#region

    };
})(this.app, jQuery);