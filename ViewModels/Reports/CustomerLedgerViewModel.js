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

        ko.attach('IndexModel', viewModel.IndexModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);

        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);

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
            Report: '/ReportGenerator/GenerateCustomerLedger'

        }

        //#region Models

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],

            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            LotDescription: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Contracts: ko.observableArray([]),
            ContractId: ko.observable(),
            IsPaSelectShown: ko.observable(false),
            IsPaNumberSearchShown: ko.observable(true),
            IsLiveData: ko.observable(false),
            IsCancelled: ko.observable(false),
            IsFullInfo: ko.observable(false),
            GenerateReport: function () {
                GenerateReport();
            },
            ResetFilter: function () {
                ResetFilter();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {

            $(function () {
                $('body').css('overflow', 'hidden');
            });
           

            $('#prospectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });

            $('#paNo').keydown(function (e) {
                var contractEntry = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(contractEntry) && app.utils.stringNotNullOrEmpty(contractEntry) && app.shared.ContractEntrySelected()) {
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
                    if (app.utils.notNullOrUndefined(lotDescription) && app.utils.stringNotNullOrEmpty(lotDescription) && app.shared.ContractEntry()) {
                        LoadContractEntrySelection(null, lotDescription);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
        };

        self.IndexModel.ProspectId.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.stringNotNullOrEmpty(data)) {
                self.IndexModel.IsPaNumberSearchShown(false);
                self.GetContractEntryByProspect(data);
            }

        });

        self.IndexModel.ContractId.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.stringNotNullOrEmpty(data)) {

                if (app.utils.notNullOrUndefined(self.IndexModel.Contracts()) && self.IndexModel.Contracts().length > 0) {
                    var contract = new Dinqyjs.Collection(self.IndexModel.Contracts()).first(function (e) {
                        return e.Value = data && app.utils.notNullOrUndefined(e.LotDescription);
                    });
                    self.IndexModel.LotDescription(contract.LotDescription);
                }

            }

        });
        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'FullName' }, { UseBinder: true, Binder: self.IndexModel.ProspectId, Property: 'ComposedId' }];
            self.ProspectSelectionModel.Init(data, null);
        }
        function LoadContractEntrySelection(paNumber, lotDescription) {

            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.ProspectId, Property: 'Prospect' }, { UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'ProspectName' }, { UseBinder: true, Binder: self.IndexModel.LotDescription, Property: 'LotDescription' }, { UseBinder: true, Binder: self.IndexModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.IndexModel.ContractId, Property: 'PurchaseAgreementNumber' }];
            self.ContractEntrySelectionModel.Init(paNumber, lotDescription, self.IndexModel.IsCancelled());

        }
        self.GetContractEntryByProspect = function (id) {
            app.utils.ajax({
                url: self.API.ContractEntry,
                type: 'GET',
                async: false,
                data: { prospect: id, isCancelled: self.IndexModel.IsCancelled() },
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

        function ResetFilter() {
            self.IndexModel.ProspectId('');
            self.IndexModel.Prospect('');
            self.IndexModel.LotDescription('');
            self.IndexModel.PurchaseAgreementNumber('');
            self.IndexModel.Contracts([]);
            self.IndexModel.ContractId('');
            self.IndexModel.IsPaSelectShown(false);
            self.IndexModel.IsPaNumberSearchShown(true);
            self.IndexModel.IsCancelled(false);
        }

        function GenerateReport() {
            $('#QueryForm').collapse('hide');

            if (app.utils.notNullOrUndefined(self.IndexModel.PurchaseAgreementNumber())) {

                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: self.API.Report,
                    type: 'GET',
                    data: {
                        code: String(self.IndexModel.PurchaseAgreementNumber()),
                        isCancelled: self.IndexModel.IsCancelled(),
                        isFullInfo: self.IndexModel.IsFullInfo()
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

                messageModel.Notify('error', 'Required field', 'Purchase Agreement Number is Required');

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