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
        viewModel = new SalesReportViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var SalesReportViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            ProspectCode: ko.observable(),
            Prospects: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {

                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetProspectsByProspectName',
                        data: {
                            query: searchTerm
                        },

                    }).done(callback);
                }
            },
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntryData: ko.observable(),
            ContractEntries: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetContractEntryByPaNumber',
                        data: {
                            paNumber: searchTerm
                        }

                    }).done(callback);
                }
            },
            GenerateReport: function () {
                GenerateReport();
            },
            GenerateReport2: function () {
                GenerateReport2();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            $(function () {
                $('body').css('overflow', 'hidden');
            })
        };

        //#endregion
            //#endregion

        //#region Subscriptions
        self.IndexModel.ProspectData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.ProspectName(data.FullName);
                self.IndexModel.Prospect(data.ComposedId);
                self.IndexModel.ProspectCode(data.ProspectId);
            }
        });


        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {
            $('#QueryForm').collapse('hide');
            app.utils.turnOnBlocker();
            window.isLoaded = false;
            var option = {
                url: '/ReportGenerator/GenerateSalesReport',
                type: 'GET',
                data: {
                    dateFrom: self.IndexModel.DateFrom(),
                    dateTo: self.IndexModel.DateTo(),
                    prospect: self.IndexModel.ProspectCode(),
                    paNumber: self.IndexModel.PurchaseAgreementNumber()
                }
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('.iframe').html(data);
                    checkIframeLoaded();
                }
            });
        }

        function GenerateReport2() {
            //$('#QueryForm').collapse('hide');

            var dateFrom = (self.IndexModel.DateFrom() === undefined) ? "" : self.IndexModel.DateFrom();
            var dateTo = (self.IndexModel.DateTo() === undefined) ? "" : self.IndexModel.DateTo();
            var prospect = (self.IndexModel.ProspectCode() === undefined) ? "" : self.IndexModel.ProspectCode();
            var paNumber = (self.IndexModel.PurchaseAgreementNumber() === undefined) ? "" : self.IndexModel.PurchaseAgreementNumber();

            var url = "../Reports/SiteReports/SalesReport2.aspx?paNumber=" + paNumber + "&prospect=" + prospect + "&dateFrom=" + dateFrom + "&dateTo=" + dateTo + "";
            window.open(url, "_blank");

             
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