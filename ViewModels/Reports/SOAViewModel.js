(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true)
    }

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new CustomerLedgerViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.IndexModel);
        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        ko.attach('LotSelectionModel', viewModel.LotSelectionModel);
        //#endregion 

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CustomerLedgerViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion


        //#region Properties

        self.API = {
            Prospect: '../../api/Reference/GetProspectsByProspectName',
            PurchaseAgreementNumber: '../../api/Reference/GetContractEntryByPaNumber',
            ContractEntry: '../../api/Reference/GetContractEntryByProspect',
            LotDescription: '../../api/Reference/GetContractEntryByLotDescription',
            Report: '/ReportGenerator/GenerateStatementOfAccount'
        }

        //#region Models

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.LotSelectionModel = new LotSelectionModel('LotSelectionDialog');

        self.IndexModel = {
            ExceptionList: ['GenerateReport', 'errors', 'isValid'],
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            LotDescription: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            YearOfSale: ko.observable(),
            CutOffDate: ko.observable(),
            Contracts: ko.observableArray([]),
            CutOffDate: ko.observable(),
            Notice: ko.observable(),
            Notices: ko.observableArray([
                { Text: "First", Value: "FIRST NOTICE" },
                { Text: "Second", Value: "SECOND NOTICE" },
                { Text: "Cancellation", Value: "NOTICE FOR CANCELLATION" }
            ]),
            AgingRanges: ko.observableArray([{ Text: "Choose", Value: null },
                            { Text: "One to Thirty", Value: 1 },
                            { Text: "Thirty One to Sixty", Value: 2 },
                            { Text: "Sixty One to Ninety", Value: 3 },
                            { Text: "Over Ninety", Value: 4 }]),
            AgingRange: ko.observable(),
            ForNoc: ko.observable(),
            ParkManager: ko.observable(),
            Collector: ko.observable(),
            Collectors: ko.observableArray([]),
            IsPaSelectShown: ko.observable(false),
            IsPaNumberSearchShown: ko.observable(true),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            GetCollectors();
            self.IndexModel.CutOffDate(moment().format('L'));
            self.IndexModel.ForNoc(false);

            $(function () {
                $('body').css('overflow', 'hidden');
            });

            $('#prospectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;
                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect)) {
                        LoadProspectSelection(prospect);
                        //FocusNextTabIndex(this, 2);
                    } else {
                        alert(e);
                    }
                }
            });

            $('#paNo').keydown(function (e) {
                var contractEntry = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(contractEntry) && app.utils.stringNotNullOrEmpty(contractEntry)) {
                        LoadContractEntrySelection(contractEntry, null);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            $('#lotDescription').keydown(function (e) {
                var lotDescription = $(this).val();
                var code = e.keyCode || e.which;
                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(lotDescription) && app.utils.stringNotNullOrEmpty(lotDescription)) {
                        LoadContractEntrySelection(null, lotDescription);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
        };

        self.IndexModel.ProspectId.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.IsPaNumberSearchShown(false);
                self.GetContractEntryByProspect(data);
            }

        });

        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'FullName' }, { UseBinder: true, Binder: self.IndexModel.ProspectId, Property: 'ComposedId' }];
            self.ProspectSelectionModel.Init(data, null);
        }
        function LoadContractEntrySelection(paNumber, lotDescription) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.ProspectId, Property: 'Prospect' }, { UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'ProspectName' }, { UseBinder: true, Binder: self.IndexModel.LotDescription, Property: 'LotDescription' }, { UseBinder: true, Binder: self.IndexModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.IndexModel.ContractId, Property: 'PurchaseAgreementNumber' }];
            self.ContractEntrySelectionModel.Init(paNumber, lotDescription);
        }

        function LoadLotSelection(data, model) {
            self.LotSelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.LotDescription, Property: 'LotDescription' }];
            self.LotSelectionModel.Init(data, null, null, null, null);
        }

        function GetCollectors() {
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorsByProject',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code,
                            Value: item.Code
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.IndexModel.Collectors(mapItem);
                    }
                    else {
                        self.IndexModel.Collectors([]);
                    }
                }
            });
        }

        self.GetContractEntryByProspect = function (id) {
            app.utils.ajax({
                url: self.API.ContractEntry,
                type: 'GET',
                async: true,
                data: { prospect: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.PurchaseAgreementNumber,
                            Value: item.PurchaseAgreementNumber,
                            LotDescription: item.LotDescription
                        };
                    });
                    if (mapItem.length == 1) {
                        self.IndexModel.Contracts(mapItem);
                        self.IndexModel.LotDescription(mapItem[0].LotDescription);
                    }
                    else if (mapItem.length > 1) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined, LotDescription: undefined });
                        self.IndexModel.Contracts(mapItem);

                    } else {
                        self.IndexModel.Contracts([]);
                    }
                } else {
                    self.IndexModel.Contracts([]);
                }
            });
        }
        //#endregion

        //#endregion

        //#region Subscriptions



        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {
            $('#QueryForm').collapse('hide');

            var prospect = app.utils.notNullOrUndefined(self.IndexModel.Prospect()) ? self.IndexModel.Prospect() : null;
            var lotDescription = app.utils.notNullOrUndefined(self.IndexModel.LotDescription()) ? self.IndexModel.LotDescription() : null;
            var paNumber = app.utils.notNullOrUndefined(self.IndexModel.PurchaseAgreementNumber()) ? self.IndexModel.PurchaseAgreementNumber() : null;
            var cutOffDate = self.IndexModel.CutOffDate();
            var collector = app.utils.notNullOrUndefined(self.IndexModel.Collector()) ? self.IndexModel.Collector() : null;
            var notice = self.IndexModel.Notice();
            //var yearOfSale = app.utils.notNullOrUndefined(self.IndexModel.YearOfSale()) ? self.IndexModel.YearOfSale() : null;
            //var agingRange = app.utils.notNullOrUndefined(self.IndexModel.AgingRange()) ? self.IndexModel.AgingRange() : null;
            //var forNoc = self.IndexModel.ForNoc();
            //var parkManager = app.utils.notNullOrUndefined(self.IndexModel.ParkManager()) ? self.IndexModel.ParkManager() : null;


            if (self.IndexModel.isValid()) {
                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: self.API.Report,
                    type: 'GET',
                    data: {
                        prospect: prospect, lotDescription: lotDescription, paNumber: paNumber, cutOffDate: cutOffDate,
                        notice: notice, collector: collector
                    }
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