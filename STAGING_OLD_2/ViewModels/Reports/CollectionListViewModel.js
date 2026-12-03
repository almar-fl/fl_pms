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
        viewModel = new CollectionListViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CollectionListViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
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
            TransactionTypes: ko.observableArray([{ Text: "Choose", Value: undefined },
                            { Text: "OR", Value: "OR" },
                            { Text: "CM", Value: "CM" }]),
            TransactionType: ko.observable(),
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
            OrNumber: ko.observable(),
            OrEntryData: ko.observable(),
            OrEntries: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetOrEntriesByProject',
                        data: {
                            query: searchTerm
                        },

                    }).done(callback);
                }
            },
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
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
                self.IndexModel.ProspectId(null);
                self.IndexModel.ProspectKey(null);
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
            var dateFrom = app.utils.notNullOrUndefined(self.IndexModel.DateFrom()) ? self.IndexModel.DateFrom() : null;
            var dateTo = app.utils.notNullOrUndefined(self.IndexModel.DateTo()) ? self.IndexModel.DateTo() : null;
            var orNumber = app.utils.notNullOrUndefined(self.IndexModel.OrNumber()) ? self.IndexModel.OrNumber() : null;
            var transactionType = app.utils.notNullOrUndefined(self.IndexModel.TransactionType()) ? self.IndexModel.TransactionType() : null;
            var prospectName = app.utils.notNullOrUndefined(self.IndexModel.ProspectName()) ? self.IndexModel.ProspectName() : null;

            $('#QueryForm').collapse('hide');
            app.utils.turnOnBlocker();
            window.isLoaded = false;
            var option = {
                url: '/ReportGenerator/GenerateCollectionList',
                type: 'GET',
                data: { dateFrom: dateFrom, dateTo: dateTo, paNumber: paNumber, orNumber: orNumber, prospectName: prospectName, transactionType : transactionType }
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