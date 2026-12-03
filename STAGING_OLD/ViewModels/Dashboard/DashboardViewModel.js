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
        viewModel = new DashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.AgingModel);
        ko.attach('AgingModel', viewModel.AgingModel);
        ko.validatedObservable(viewModel.CollectionModel);
        ko.attach('CollectionModel', viewModel.CollectionModel);
        ko.validatedObservable(viewModel.ContractAdjustmentModel);
        ko.attach('ContractAdjustmentModel', viewModel.ContractAdjustmentModel);
        ko.validatedObservable(viewModel.ForPostingModel);
        ko.attach('ForPostingModel', viewModel.ForPostingModel);
        ko.attach('LotInventoryModel', viewModel.LotInventoryModel);
        ko.validatedObservable(viewModel.SalesModel);
        ko.attach('SalesModel', viewModel.SalesModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var DashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.AgingModel = {
            ExceptionList: ['ExceptionList'
                , 'Generate'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            CutOff: ko.observable(),
            LastPAUsed: ko.observable(),
            Data: ko.observable(),
            Generate: function () {
                if (self.AgingModel.isValid()) {
                    SetChart();
                    SetData('Aging Dashboard');
                } else {
                    self.AgingModel.errors.showAllMessages();
                }
            }
        };


        self.CollectionModel = {
            ExceptionList: ['ExceptionList'
                , 'Generate'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            Generate: function () {
                if (self.CollectionModel.isValid()) {
                    SetData('Collection Dashboard');
                    //SetChart();
                    //SetPieChart();
                } else {
                    self.CollectionModel.errors.showAllMessages();
                }
            }
        };

        self.ContractAdjustmentModel = {
            ExceptionList: ['ExceptionList'
                , 'Generate'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            HasNoData: ko.observable(),
            Generate: function () {
                if (self.ContractAdjustmentModel.isValid()) {
                    SetChart();
                    SetData('Contract Adjustment Dashboard');
                } else {
                    self.ContractAdjustmentModel.errors.showAllMessages();
                }
            }
        };

        self.ForPostingModel = {
            ExceptionList: ['ExceptionList'
                , 'Generate'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            SalesModuleDashboardDetails: ko.observableArray(),
            AccountsReceivableModuleDashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            HasNoData: ko.observable(),
            Generate: function () {
                if (self.ForPostingModel.isValid()) {
                    SetChart();
                    self.ForPostingModel.SalesModuleDashboardDetails([]);
                    self.ForPostingModel.AccountsReceivableModuleDashboardDetails([]);
                    SetData('For Posting Dashboard');
                } else {
                    self.ForPostingModel.errors.showAllMessages();
                }
            }
        };

        self.LotInventoryModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            TotalLot: ko.observable()
        };

        self.SalesModel = {
            ExceptionList: ['ExceptionList'
                , 'Generate'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            HasNoData: ko.observable(),
            Generate: function () {
                if (self.SalesModel.isValid()) {
                    SetData('Sales Information Dashboard');
                    //SetChart();
                    //SetPieChart();
                } else {
                    self.SalesModel.IsDashboardLoaded(false);
                    self.SalesModel.errors.showAllMessages();
                }
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            var dateNow = moment().format('L');
            self.CollectionModel.DateFrom(dateNow);
            self.CollectionModel.DateTo(dateNow);
            self.AgingModel.CutOff(dateNow);
            self.ForPostingModel.DateFrom(dateNow);
            self.ForPostingModel.DateTo(dateNow)
            self.ContractAdjustmentModel.DateFrom(dateNow);
            self.ContractAdjustmentModel.DateTo(dateNow)
            self.SalesModel.DateFrom(dateNow);
            self.SalesModel.DateTo(dateNow)

            SetChart();
            SetData('Collection Dashboard');
            SetData('Aging Dashboard');
            SetData('Contract Adjustment Dashboard');
            SetData('For Posting Dashboard');
            SetData('Sales Information Dashboard');
            SetData('Lot Inventory Dashboard');


        };


        //#endregion        

        //#endregion

        //#region Functions

        function SetData(dashboardName) {
            var items;
            var dateFrom;

            switch (dashboardName) {
                case 'Collection Dashboard':
                    if (app.utils.notNullOrUndefined(self.CollectionModel.DateFrom()) && app.utils.notNullOrUndefined(self.CollectionModel.DateTo())) {
                        GetData('GetCollectionInformationDashboard', self.CollectionModel.DateFrom(), self.CollectionModel.DateTo());
                    } else {
                        self.CollectionModel.errors.showAllMessages();
                    };
                    break;
                case 'Aging Dashboard':
                    if (app.utils.notNullOrUndefined(self.AgingModel.CutOff())) {
                        GetData('GetAgingDashboard', self.AgingModel.CutOff());
                    } else {
                        self.AgingModel.errors.showAllMessages();
                    };
                    break;
                case 'Contract Adjustment Dashboard':
                    if (app.utils.notNullOrUndefined(self.ContractAdjustmentModel.DateFrom()) && app.utils.notNullOrUndefined(self.ContractAdjustmentModel.DateTo())) {
                        GetData('GetContractAdjustmentDashboard', self.ContractAdjustmentModel.DateFrom(), self.ContractAdjustmentModel.DateTo());                      
                    } else {
                        self.ContractAdjustmentModel.errors.showAllMessages();
                    };
                    break;
                case 'For Posting Dashboard':
                    if (app.utils.notNullOrUndefined(self.ForPostingModel.DateFrom()) && app.utils.notNullOrUndefined(self.ForPostingModel.DateTo())) {
                        GetData('GetForPostingModelDashboard', self.ForPostingModel.DateFrom(), self.ForPostingModel.DateTo());
                    } else {
                        self.ForPostingModel.errors.showAllMessages();
                    };
                    break;
                case 'Lot Inventory Dashboard':
                    GetData('GetLotInventoryDashboard');
                    break;
                case 'Sales Information Dashboard':
                    if (app.utils.notNullOrUndefined(self.SalesModel.DateFrom()) && app.utils.notNullOrUndefined(self.SalesModel.DateTo())) {
                        GetData('GetSalesInformationDashboard', self.SalesModel.DateFrom(), self.SalesModel.DateTo());                      
                    } else {
                        self.SalesModel.errors.showAllMessages();
                    };
                    break;

            }
        }


        function GetRawItems(dashboardName, items) {
            var detail;
            var raw = [];

            $.each(items, function (index, element) {
                switch (dashboardName) {
                    case 'Aging Dashboard':
                        detail = [element.AgingDescription, element.AgingCount];
                        break;
                    case 'Contract Adjustment Dashboard':
                        detail = [element.ContractAdjustmentItem, element.NumberOfContractAdjusment];
                        break;
                    case 'For Posting Dashboard':
                        detail = [element.PostingItem, element.NumberOfPostingItem];

                        if (element.IsSalesModule == true) {
                            self.ForPostingModel.SalesModuleDashboardDetails.push(element);
                        } else {
                            self.ForPostingModel.AccountsReceivableModuleDashboardDetails.push(element);
                        }
                        break;
                    case 'Lot Inventory Dashboard':
                        detail = [element.LotStatus, element.NumberOfLot];
                        break;
                }
                raw.push(detail);
            });

            return raw;
        }

        function GetData(functionName, date1, date2) {
            var parameters;

            //Set action to be called in the controller
            var url = '../../api/Reference/' + functionName;
            //Set parameters needed for the action
            if (functionName != 'GetAgingDashboard' && functionName != 'GetLotInventoryDashboard') {
                parameters = { dateFrom: date1, dateTo: date2 }
            }
            else if (functionName == 'GetAgingDashboard') {
                parameters = { cutOff: date1 }
            }
            else if (functionName == 'GetLotInventoryDashboard') {
                parameters = { date: null };
            }
            app.utils.ajax({
                url: url,
                type: 'GET',
                async: true,
                data: parameters,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    SetReturnedData(functionName, data);
                } else {
                    SetReturnedData(functionName, null);
                }
            });
        }


        function SetReturnedData(functionName, data) {
            var dateFrom;

            switch (functionName) {
                case 'GetAgingDashboard':
                    if (app.utils.notNullOrUndefined(data)) {
                        self.AgingModel.DashboardDetails(data);
                        self.AgingModel.LastPAUsed(data[0].LastPAUsed);
                        SetPieChart(GetRawItems('Aging Dashboard', data), 'agingDashboard', 'Aging', 'AGING', '{series.AgingDescription}: <b>{point.y}</b>', 'As of ' + moment(self.AgingModel.CutOff()).format('ll'))
                    } else {
                        self.AgingModel.DashboardDetails([]);
                    }
                    break;
                case 'GetLotInventoryDashboard':
                    if (app.utils.notNullOrUndefined(data)) {
                        self.LotInventoryModel.DashboardDetails(data);
                        var collection = new Dinqyjs.Collection(data);
                        var totalLot = collection.sum(function (element) {
                            return element.NumberOfLot;
                        });
                        self.LotInventoryModel.TotalLot(totalLot.toCurrency(0, '.', ','));
                        SetPieChart(GetRawItems('Lot Inventory Dashboard', data), 'lotInventoryDashboard', 'Lot Inventory', 'LOT INVENTORY', '{series.LotStatus}: <b>{point.y}</b>', 'As of ' + moment().format('ll'))
                    } else {
                        self.LotInventoryModel.DashboardDetails([]);
                    } break;
                case 'GetCollectionInformationDashboard':
                    if (app.utils.notNullOrUndefined(data)) {
                        self.CollectionModel.DashboardDetails(data);
                    } else {
                        self.CollectionModel.DashboardDetails([]);
                    } break;
                case 'GetForPostingModelDashboard':
                    dateFrom = moment(self.ForPostingModel.DateFrom()).format('YYYY') != moment(self.ForPostingModel.DateTo()).format('YYYY') ? moment(self.ForPostingModel.DateFrom()).format('ll') : moment(self.ForPostingModel.DateFrom()).format('MMM D');
                    
                    if (app.utils.notNullOrUndefined(data)) {
                        SetPieChart(GetRawItems('For Posting Dashboard', data), 'forPostingDashboard', 'For Posting', 'FOR POSTING', '{series.ContractAdjustmentItem}: <b>{point.y}</b>', dateFrom + ' - ' + moment(self.ForPostingModel.DateTo()).format('ll'))
                    } else {
                        self.ForPostingModel.SalesModuleDashboardDetails([]);
                        self.ForPostingModel.AccountsReceivableModuleDashboardDetails([]);
                    } break;
                case 'GetContractAdjustmentDashboard':
                    dateFrom = moment(self.ContractAdjustmentModel.DateFrom()).format('YYYY') != moment(self.ContractAdjustmentModel.DateTo()).format('YYYY') ? moment(self.ContractAdjustmentModel.DateFrom()).format('ll') : moment(self.ContractAdjustmentModel.DateFrom()).format('MMM D');
                    if (app.utils.notNullOrUndefined(data)) {
                        self.ContractAdjustmentModel.HasNoData(false);
                        self.ContractAdjustmentModel.DashboardDetails(data);
                        SetPieChart(GetRawItems('Contract Adjustment Dashboard', data), 'contractAdjustmentDashboard', 'Contract Adjustment', 'CONTRACT ADJUSTMENT', '{series.ContractAdjustmentItem}: <b>{point.y}</b>', dateFrom + ' - ' + moment(self.ContractAdjustmentModel.DateTo()).format('ll'))
                    } else {
                        self.ContractAdjustmentModel.HasNoData(true);
                        self.ContractAdjustmentModel.DashboardDetails([]);
                    } break;
                case 'GetSalesInformationDashboard':
                    if (app.utils.notNullOrUndefined(data)) {
                        self.SalesModel.HasNoData(false);
                        self.SalesModel.DashboardDetails(data);
                    } else {
                        self.SalesModel.HasNoData(true);
                        self.SalesModel.DashboardDetails([]);
                    }
                    break;
            }
        }

        function SetChart() {
            Highcharts.setOptions({
                chart: {
                    backgroundColor: {
                        linearGradient: [0, 0, 500, 500],
                        stops: [
                            [0, 'rgb(255, 255, 255)'],
                            [1, 'rgb(240, 240, 255)']
                        ]
                    },
                    borderWidth: 2,
                    plotBackgroundColor: 'rgba(255, 255, 255, .9)',
                    plotShadow: true,
                    plotBorderWidth: 1
                },

            });
        }

        function SetPieChart(raw, renderTo, chartName, chartTitle, toolTipSeriesName, date) {
            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: renderTo,
                    type: 'pie',
                    name: chartName
                },
                title: {
                    text: chartTitle
                },
                exporting: {
                    buttons: {
                        contextButton: {
                            align: "right",
                            enabled: true,
                            height: 20,
                            menuItems: undefined,
                            onclick: undefined,
                            symbol: "menu",
                            symbolFill: "#A8BF77",
                            symbolSize: 14,
                            symbolStroke: "#666",
                            symbolStrokeWidth: 1,
                            symbolX: 12.5,
                            symbolY: 10.5,
                            text: null,
                            verticalAlign: "top",
                            width: 24,
                            x: -10,
                            y: 0
                        }
                    },
                    enabled: true,
                    filename: "chart",
                    scale: 2,
                    type: "image/png",

                },
                navigation: {
                    buttonOptions: {
                        align: "right",
                        enabled: true,
                        height: 20,
                        symbolFill: "#E0E0E0",
                        symbolSize: 14,
                        symbolStroke: "#666",
                        symbolStrokeWidth: 1,
                        symbolX: 12.5,
                        symbolY: 10.5,
                        text: null,
                        verticalAlign: "top",
                        width: 24,
                        y: 0
                    },
                    menuItemHoverStyle: undefined,
                    menuItemStyle: undefined,
                    menuStyle: undefined
                },
                subtitle: {
                    text: date
                },
                tooltip: {
                    pointFormat: toolTipSeriesName //'{series.name}: <b>{point.y}</b>'
                },
                plotOptions: {
                    pie: {
                        allowPointSelect: true,
                        cursor: 'pointer',
                        dataLabels: {
                            enabled: true,
                            format: '<b>{point.name}</b>: {point.y}',
                            style: {
                                color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                            }
                        },
                        showInLegend: true
                    }
                },

                series: [{
                    data: raw,
                }]
            });
        }

        //#endregion
    };

    //#endregion

})(this.app, jQuery);