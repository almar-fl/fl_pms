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
        viewModel = new CollectionInformationDashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.CollectionModel);
        ko.attach('CollectionModel', viewModel.CollectionModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CollectionInformationDashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.CollectionModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            IsDashboardLoaded: ko.observable(false),
            Generate: function () {
                if (self.CollectionModel.isValid()) {
                    self.CollectionModel.IsDashboardLoaded(true);
                    GetData();
                    //SetChart();
                    //SetPieChart();
                } else {
                    self.CollectionModel.IsDashboardLoaded(false);
                    self.CollectionModel.errors.showAllMessages();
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
                url: '../../api/Reference/GetCollectionInfromationDashboard',
                type: 'GET',
                async: true,
                data: { dateFrom: self.CollectionModel.DateFrom(), dateTo: self.CollectionModel.DateTo() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                    self.CollectionModel.DashboardDetails(data);
                } else {
                    self.CollectionModel.DashboardDetails([]);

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
                detail = [element.ORAmountCollection, element.NetCommissionCollection, element.ActualCashCollection, element.SpotCashCollection, element.ReservationCollection];
                data.push(detail);
            });

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'collectionDashboard',
                    type: 'pie',
                    name: 'Collection Information'
                },
                title: {
                    text: 'COLLECTION INFORMATION'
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
                    pointFormat: '{series.name}: <b>{point.y}</b>'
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