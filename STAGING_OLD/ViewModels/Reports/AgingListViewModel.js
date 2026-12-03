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
        viewModel = new AgingListViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var AgingListViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            CutOffDate: ko.observable(app.utils.formatDate(new Date())),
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
            ProspectId: ko.observable(),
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
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            $(function () { 
                $('body').css('overflow','hidden');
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
            app.utils.turnOnBlocker();
            if (app.utils.notNullOrUndefined(self.IndexModel.CutOffDate())) {

                window.isLoaded = false;

                var option = {
                    url: '/ReportGenerator/GenerateAgingList',
                    type: 'GET',
                    data: {
                        dateFrom: self.IndexModel.DateFrom(),
                        dateTo: self.IndexModel.DateTo(),
                        prospect: self.IndexModel.ProspectId(),
                        paNumber: self.IndexModel.PurchaseAgreementNumber(),
                        cutOffDate: self.IndexModel.CutOffDate()
                    }
                };
                $.ajax(option).done(function(data) {
                    if (app.utils.notNullOrUndefined(data)) {

                        $('.iframe').html(data);
                        checkIframeLoaded();

                    }
                });
            } else {
                alert("Cut Off Date is required");
                app.utils.turnOffBlocker();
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