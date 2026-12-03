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
        viewModel = new LotInventoryDashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('LotInventoryModel', viewModel.LotInventoryModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var LotInventoryDashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.LotInventoryModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            TotalLot: ko.observable(),
            HasNoData: ko.observable()
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            SetChart();
            SetPieChart();

        };

        //#endregion        

        //#endregion

        //#region Functions

        function GetData() {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetLotInventoryDashboard',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                    self.LotInventoryModel.HasNoData(false);
                    self.LotInventoryModel.DashboardDetails(data);
                    var collection = new Dinqyjs.Collection(data);
                    var totalLot = collection.sum(function (element) {
                        return element.NumberOfLot;
                    });
                    self.LotInventoryModel.TotalLot(totalLot.toCurrency(0, '.', ','));

                } else {
                    self.LotInventoryModel.HasNoData(true);
                    self.LotInventoryModel.DashboardDetails([]);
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
                if (element.LotStatus == 'Available') {
                    detail = {
                        name: element.LotStatus,
                        y: element.NumberOfLot,
                        sliced: true,
                        selected: true
                    }
                } else {
                    detail = [element.LotStatus, element.NumberOfLot];
                }
                data.push(detail);
            });

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'lotInventoryDashboard',
                    type: 'pie',
                    name: 'Lot Inventory'
                },
                title: {
                    text: 'LOT INVENTORY'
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
                    pointFormat: '{series.LotStatus}: <b>{point.y}</b>'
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