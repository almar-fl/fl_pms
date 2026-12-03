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
        viewModel = new SalesMonitoringViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var SalesMonitoringViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
            Years: ko.observableArray(window.years),
            Year: ko.observable(),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            var d = new Date();
            var n = d.getFullYear();
            var years = [];
            for (var i = 1900; i <= (n + 5); i++) {
                years.push(i);
            }

            self.IndexModel.Years(years);
            self.IndexModel.Year(n);
        };

        //#endregion

        //#endregion

        //#region Subscriptions



        //#endregion

        //#region Private Methods        

        //#region Model Related

    

        function GenerateReport() {


            if (app.utils.notNullOrUndefined(self.IndexModel.Year())) {
                $('#QueryForm').collapse('hide');
                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: '/ReportGenerator/GenerateSalesMonitoring',
                    type: 'GET',
                    data: { year: self.IndexModel.Year() }
                };
                $.ajax(option).done(function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        $('.iframe').html(data);
                        checkIframeLoaded();
                    }
                });


            }
        }

        function checkIframeLoaded() {
            setTimeout(function () { //  call a 3s setTimeout when the loop is called
                //  your code here
                //  increment the counter
                if (!isLoaded) { //  if the counter < 10, call the loop function
                    checkIframeLoaded(); //  ..  again which will trigger another 
                } else {
                    app.utils.turnOffBlocker();
                }
            }, 3000);
           

        }
        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);