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
        viewModel = new DailyTurnInCollectionViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.IndexModel);
        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var DailyTurnInCollectionViewModel = function () {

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
            CollectorDetailId: ko.observable(),
            CollectorDetailKey: ko.observable(),
            CollectorName: ko.observable().extend({ required: true }),
            CollectorDetailData: ko.observable(),
            //CollectorDetail: ko.observable(),
            //CollectorDetails: ko.observableArray(),
            CollectorDetails: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetCollectorByCollectorName',
                        data: {
                            collectorName: searchTerm
                        },

                    }).done(callback);
                }
            },
            Date: ko.observable().extend({ required: true }),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            //InitializeDropDowns('GetCollectorDetails');
        };

        self.IndexModel.CollectorDetailData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.CollectorDetailId(data.Id);
                self.IndexModel.CollectorDetailKey(data.Key);
                self.IndexModel.CollectorName(data.CollectorName);
            }
        });
        //#endregion

        //#endregion

        //#region Subscriptions



        //#endregion

        //#region Private Methods        

        //#region Model Related

        function GenerateReport() {

            if (self.IndexModel.isValid()) {
                var paNumber = app.utils.notNullOrUndefined(self.IndexModel.PurchaseAgreementNumber()) ? self.IndexModel.PurchaseAgreementNumber() : null;
                var date = app.utils.notNullOrUndefined(self.IndexModel.Date()) ? self.IndexModel.Date() : null;
                var collectorName = app.utils.notNullOrUndefined(self.IndexModel.CollectorName()) ? self.IndexModel.CollectorName() : null;

                $('#QueryForm').collapse('hide');
                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: '/ReportGenerator/GenerateDailyTurnInCollection',
                    type: 'GET',
                    data: { date: date, paNumber: paNumber, collectorName: collectorName }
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

        function InitializeDropDowns() {
            var raw = GetCollectors();
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return element.Name;
                }).distinct().map(function (element) { return { Text: element, Value: element } });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

                    self.IndexModel.CollectorDetails(newCollection.raw());
                    self.IndexModel.CollectorDetails('Choose');

                }
                else {
                    self.IndexModel.CollectorDetails([]);
                }
            }
        }


        function GetCollectors() {
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetails',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.CollectorCode + ' - ' + item.CollectorName,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.IndexModel.CollectorDetails(mapItem);
                    }
                    else {
                        self.IndexModel.CollectorDetails([]);
                    }
                }
            });
        }
        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);