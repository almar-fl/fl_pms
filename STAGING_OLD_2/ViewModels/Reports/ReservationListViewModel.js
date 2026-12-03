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
        viewModel = new ReservationListViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ReservationListViewModel = function () {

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
            ReservationTransactionNumber: ko.observable(),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {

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
                url: '/ReportGenerator/GenerateReservationList',
                type: 'GET',
                data: {
                    dateFrom: self.IndexModel.DateTo(),
                    dateTo: self.IndexModel.DateFrom(),
                    prospect: self.IndexModel.Prospect(),
                    reservationTransactionNumber: self.IndexModel.ReservationTransactionNumber()
                }
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('.iframe').html(data);
                    checkIframeLoaded();
                }
            });
        }

        function checkIframeLoaded() {
            setTimeout(function () { //  call a 3s setTimeout when the loop is called
                //  your code here
                //  increment the counter
                if (!isLoaded) { //  if isLoaded is false, call the loop function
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