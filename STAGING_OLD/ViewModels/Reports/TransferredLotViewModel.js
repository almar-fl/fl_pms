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
            LotDescription: ko.observable(),
            Lots: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetLotsByLotDescription',
                        data: {
                            query: searchTerm
                        },
                    }).done(callback);

                }
            },
            LotData: ko.observable(),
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
            var lotDescription = app.utils.notNullOrUndefined(self.IndexModel.LotDescription()) ? self.IndexModel.LotDescription() : null;
            //var prospectId = app.utils.notNullOrUndefined(self.IndexModel.ProspectId()) ? self.IndexModel.ProspectId() : null;
            //var prospectKey = app.utils.notNullOrUndefined(self.IndexModel.ProspectKey()) ? self.IndexModel.ProspectKey() : null;
            var prospectName = app.utils.notNullOrUndefined(self.IndexModel.ProspectName()) ? self.IndexModel.ProspectName() : null;

            $('#QueryForm').collapse('hide');
            app.utils.turnOnBlocker();
            window.isLoaded = false;

            var option = {
                url: '/ReportGenerator/GenerateTransferredLot',
                type: 'GET',
                data: { dateFrom: dateFrom, dateTo: dateTo, paNumber: paNumber, prospectName: prospectName, lotDescription: lotDescription }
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