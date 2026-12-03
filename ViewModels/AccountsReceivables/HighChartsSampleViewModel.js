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
        viewModel = new HighChartsSampleViewModel();

        //#region  Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('HighChartsSampleModel', viewModel.HighChartsSampleModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var HighChartsSampleViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {

        };

        self.HighChartsSampleModel = {
            ExceptionList: ['ExceptionList'
                , 'Save'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            GraphType: ko.observable(),
            GraphTypes: ko.observableArray([{ Text: "Pie", Value: "Pie" },
                            { Text: "Bar", Value: "Bar" }]),
        };

        //#endregion

        //#region Methods

        self.Init = function () {


        };

        //#endregion        

        //#endregion

        //#region Subscriptions

        self.HighChartsSampleModel.GraphType.subscribe(function (data) {
            SetChart();
            var items = SampleData();

            if (data == 'Pie') {

                SetPieChart(items);
            } else {
                SetBarChart(items);
            }
        });

        //#endregion

        //#region Functions

        function SampleData() {
            var data = [];
            var binan = { Project: 'Binan', Actual: 125924621.46, Budget: 112923671.10, Variance: 13000950.36, Attainment: 112 }
            var laUnion = { Project: 'La Union', Actual: 58323131.69, Budget: 53197862.08, Variance: 5125269.61, Attainment: 110 }
            var legezpi = { Project: 'Legazpi', Actual: 20978019.31, Budget: 25358074.82, Variance: -4380055.51, Attainment: 83 }
            var tarlac = { Project: 'Tarlac', Actual: 25621792.28, Budget: 27039476.16, Variance: -1417683.88, Attainment: 95 }
            var urdaneta = { Project: 'Urdaneta', Actual: 38923810.38, Budget: 31052952.31, Variance: 7870858.07, Attainment: 125 }
            var zambo = { Project: 'Zambo Projects', Actual: 55215750.50, Budget: 45690581.16, Variance: 9525169.34, Attainment: 121 }
            var cdo = { Project: 'CDO', Actual: 34888833.20, Budget: 35077929.04, Variance: -189095.84, Attainment: 99 }
            var davao12 = { Project: 'Davao 1 & 2', Actual: 83614858.50, Budget: 65370771.62, Variance: 18244086.88, Attainment: 128 }
            var davao3 = { Project: 'Davao 3', Actual: 49045789.89, Budget: 46973489.40, Variance: 2072300.49, Attainment: 104 }
            var gensan = { Project: 'Gensan', Actual: 61509580.78, Budget: 61062957.63, Variance: 446623.15, Attainment: 101 }
            var davao4 = { Project: 'Davao 4', Actual: 0.00, Budget: 0.00, Variance: 0.00, Attainment: 0 }

            data.push(binan);
            data.push(laUnion);
            data.push(legezpi);
            data.push(urdaneta);
            data.push(tarlac);
            data.push(zambo);
            data.push(cdo);
            data.push(davao12);
            data.push(davao3);
            data.push(gensan);
            data.push(davao4);

            return data;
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

        function SetBarChart(record) {
            var projectNames = [];
            var actuals = [];
            var budgets = [];

            $.each(record, function (index, element) {
                var detail = [element.Project];
                var actual = [element.Actual];
                var budget = [element.Budget];
                projectNames.push(detail);
                actuals.push(actual);
                budgets.push(budget);
            });

            var chart2 = new Highcharts.Chart({
                chart: {
                    renderTo: 'testHighChart',
                    type: 'column'
                },
                title: {
                    text: 'COLLECTION REPORT'
                },
                subtitle: {
                    text: 'Nov 26 - Dec 25, 2014'
                },
                xAxis: {
                    categories: projectNames,
                    crosshair: true
                },


                yAxis: {
                    min: 0,
                },

                tooltip: {
                    headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
                    pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
                        '<td style="padding:0"><b>{point.y:.1f}</b></td></tr>',
                    footerFormat: '</table>',
                    shared: true,
                    useHTML: true
                },
                plotOptions: {
                    column: {
                        pointPadding: 0.2,
                        borderWidth: 0
                    }
                },

                series: [{
                    name: 'Actual',
                    data: actuals

                }, {
                    name: 'Budget',
                    data: budgets

                }]
            });
        }

        function SetPieChart(record) {
            var x = [];
            $.each(record, function (index, element) {
                var detail;
                if (element.Project == 'Binan') {
                    detail = {
                        name: element.Project,
                        y: element.Attainment,
                        sliced: true,
                        selected: true
                    }
                } else {
                    detail = [element.Project, element.Attainment];
                }

                x.push(detail);
            });

            var chart1 = new Highcharts.Chart({
                chart: {
                    renderTo: 'testHighChart',
                    type: 'pie',
                    name: 'test'
                },
                title: {
                    text: 'COLLECTION REPORT'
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
                    text: 'Nov 26 - Dec 25, 2014'
                },
                tooltip: {
                    pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
                },
                plotOptions: {
                    pie: {
                        allowPointSelect: true,
                        cursor: 'pointer',
                        dataLabels: {
                            enabled: true,
                            format: '<b>{point.name}</b>: {point.percentage:.1f} %',
                            style: {
                                color: (Highcharts.theme && Highcharts.theme.contrastTextColor) || 'black'
                            }
                        },
                        showInLegend: true
                    }
                },

                series: [{
                    data: x,
                }]
            });
        }

        //#endregion
    };

    //#endregion

})(this.app, jQuery);