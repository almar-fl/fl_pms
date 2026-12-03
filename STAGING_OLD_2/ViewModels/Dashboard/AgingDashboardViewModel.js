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
        viewModel = new AgingDashboardViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.AgingModel);
        ko.attach('AgingModel', viewModel.AgingModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var AgingDashboardViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.AgingModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            DashboardDetails: ko.observableArray(),
            CutOff: ko.observable(),
            LastPAUsed: ko.observable(),
            IsDashboardLoaded: ko.observable(false),
            Generate: function () {
                if (self.AgingModel.isValid()) {
                    self.AgingModel.IsDashboardLoaded(true);
                    SetChart();
                    SetPieChart();
                } else {
                    self.AgingModel.IsDashboardLoaded(false);
                    self.AgingModel.errors.showAllMessages();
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
                url: '../../api/Reference/GetAgingDashboard',
                type: 'GET',
                async: false,
                data: { cutOff: self.AgingModel.CutOff() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                    var lastPaUsed = {
                        AgingDescription: 'Last PA Used',
                        AgingCount: data[0].LastPAUsed
                    };
                    self.AgingModel.DashboardDetails(data);
                    self.AgingModel.LastPAUsed(data[0].LastPAUsed);
                } else {
                    self.AgingModel.DashboardDetails([]);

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
                detail = [element.AgingDescription, element.AgingCount];
                data.push(detail);
            });

         

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'agingDashboard',
                    type: 'pie',
                    name: 'Aging Dashboard'
                },
                title: {
                    text: 'AGING DASHBOARD'
                },
                exporting: {
                    buttons: {
                        contextButton: {
                            align: "right",
                            enabled: true,
                            height: 20,
                            menuItems: [{
                                text: 'Export to PNG (small)',
                                onclick: function () {
                                    this.exportChart({
                                        width: 250
                                    });
                                }
                            }, {
                                text: 'Export to PNG (large)',
                                onclick: function () {
                                    this.exportChart();
                                },
                                separator: false
                            }],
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
                    pointFormat: '{series.AgingDescription}: <b>{point.y}</b>'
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