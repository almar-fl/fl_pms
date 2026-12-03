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
        viewModel = new ForPostingDashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.ForPostingModel);
        ko.attach('ForPostingModel', viewModel.ForPostingModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ForPostingDashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;
        var result;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.ForPostingModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            SalesModuleDashboardDetails: ko.observableArray(),
            AccountsReceivableModuleDashboardDetails: ko.observableArray(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            IsDashboardLoaded: ko.observable(false),
            HasNoData: ko.observable(),
            Generate: function () {
                if (self.ForPostingModel.isValid()) {
                    GetData();
                    self.ForPostingModel.IsDashboardLoaded(true);
                    SetChart();
                    SetPieChart();
                } else {
                    self.ForPostingModel.IsDashboardLoaded(false);
                    self.ForPostingModel.errors.showAllMessages();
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
                url: '../../api/Reference/GetForPostingModelDashboard',
                type: 'GET',
                async: false,
                data: { dateFrom: self.ForPostingModel.DateFrom(), dateTo: self.ForPostingModel.DateTo() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                    result = data;
                    self.ForPostingModel.HasNoData(false);
                    self.ForPostingModel.SalesModuleDashboardDetails([]);
                    self.ForPostingModel.AccountsReceivableModuleDashboardDetails([]);
                    $.each(data, function (index, element) {
                        if (element.IsSalesModule == true) {
                            self.ForPostingModel.SalesModuleDashboardDetails.push(element);
                        } else {
                            self.ForPostingModel.AccountsReceivableModuleDashboardDetails.push(element);
                        }
                    });
                } else {
                    self.ForPostingModel.HasNoData(true);
                    self.ForPostingModel.SalesModuleDashboardDetails([]);
                    self.ForPostingModel.AccountsReceivableModuleDashboardDetails([]);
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

            var data = [];

            $.each(result, function (index, element) {
                var detail;
                detail = [element.PostingItem, element.NumberOfPostingItem, element.PostingAmount];
                data.push(detail);
            });

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'forPostingDashboard',
                    type: 'pie',
                    name: 'For Posting'
                },
                title: {
                    text: 'FOR POSTING'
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
                    pointFormat: '{series.PostingItem}: <b>{point.y}</b>'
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