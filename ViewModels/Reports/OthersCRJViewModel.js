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
        viewModel = new OthersCashReceiptJournalViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.IndexModel);
        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var OthersCashReceiptJournalViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport', 'errors'
                , 'isValid'],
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
            DateFrom: ko.observable().extend({ required: true }),
            DateTo: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            ProspectKey: ko.observable(),
            ProspectName: ko.observable(),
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
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {

        };

        self.IndexModel.ProspectData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.ProspectId(data.Id);
                self.IndexModel.ProspectKey(data.Key);
                self.IndexModel.ProspectName(data.FullName);
            } else {
                self.IndexModel.ProspectName(null);
            }
        });
        //#endregion

        //#endregion

        //#region Subscriptions



        //#endregion

        //#region Private Methods        

        //#region Model Related

        function GenerateReport() {
            var paNumber = app.utils.notNullOrUndefined(self.IndexModel.PurchaseAgreementNumber()) ? self.IndexModel.PurchaseAgreementNumber() : null;
            var dateFrom = self.IndexModel.DateFrom();
            var dateTo = self.IndexModel.DateTo();
            var prospectName = app.utils.notNullOrUndefined(self.IndexModel.ProspectName()) ? self.IndexModel.ProspectName() : null;

            if (self.IndexModel.isValid()) {
                $('#QueryForm').collapse('hide');
                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: '/ReportGenerator/GenerateOthersCRJ',
                    type: 'GET',
                    data: { dateFrom: dateFrom, dateTo: dateTo, prospectName: prospectName, paNumber: paNumber }
                };
                $.ajax(option).done(function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        $('.iframe').html(data);
                        checkIframeLoaded();
                    }
                });
            } else {
                $('#QueryForm').addClass('in');
                self.IndexModel.errors.showAllMessages();
            }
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