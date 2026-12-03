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
        viewModel = new ContractAdjustmentDashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.ContractAdjustmentModel);
        ko.attach('ContractAdjustmentModel', viewModel.ContractAdjustmentModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ContractAdjustmentDashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.ContractAdjustmentModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            HasNoData: ko.observable(),
            IsDashboardLoaded: ko.observable(false),
            Generate: function () {
                if (self.ContractAdjustmentModel.isValid()) {
                    self.ContractAdjustmentModel.IsDashboardLoaded(true);
                    SetChart();
                    SetPieChart();
                } else {
                    self.ContractAdjustmentModel.IsDashboardLoaded(false);
                    self.ContractAdjustmentModel.errors.showAllMessages();
                }
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {


        };

        //#endregion        

        //#endregion

        //#region Functions

        function GetData() {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetContractAdjustmentDashboard',
                type: 'GET',
                async: false,
                data: { dateFrom: self.ContractAdjustmentModel.DateFrom(), dateTo: self.ContractAdjustmentModel.DateTo() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                    self.ContractAdjustmentModel.HasNoData(false);
                    self.ContractAdjustmentModel.DashboardDetails(data);
                } else {
                    self.ContractAdjustmentModel.HasNoData(true);
                    self.ContractAdjustmentModel.DashboardDetails([]);
                }
            });
            return item;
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

        function SetPieChart() {
            var result = GetData();
            var data = [];

            $.each(result, function (index, element) {
                var detail;
                detail = [element.ContractAdjustmentItem, element.NumberOfContractAdjusment];
                data.push(detail);
            });

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'contractAdjustmentDashboard',
                    type: 'pie',
                    name: 'Contract Adjustment'
                },
                title: {
                    text: 'CONTRACT ADJUSTMENTS'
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
                //subtitle: {
                //    text: 'Nov 26 - Dec 25, 2014'
                //},
                tooltip: {
                    pointFormat: '{series.ContractAdjustmentItem}: <b>{point.y}</b>'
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
                    data: data,
                }]
            });
        }

        //#endregion
    };

    //#endregion

})(this.app, jQuery);