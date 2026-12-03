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
        viewModel = new CommissionMonitoringReportViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);

        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CommissionMonitoringReportViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.IndexModel = {
            ExceptionList: ['GenerateReport', 'IsPaSelectShown',
        'IsPaNumberSearchShown'],
            DateTo: ko.observable(),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            LotDescription: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Contracts: ko.observableArray([]),
            ContractId: ko.observable(),
            IsPaSelectShown: ko.observable(false),
            IsPaNumberSearchShown: ko.observable(true),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            $(function () {
                $('body').css('overflow', 'hidden');
            });

            $('#prospectName').on('keyup', function () {


                if ($(this).val().length <= 0) {
                    self.IndexModel.IsPaNumberSearchShown(true);
                    self.IndexModel.IsPaSelectShown(false);
                    self.IndexModel.ProspectId(null);


                } else {

                    self.IndexModel.IsPaNumberSearchShown(false);
                    self.IndexModel.IsPaSelectShown(true);
                }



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
                    if (app.utils.notNullOrUndefined(contractEntry) && app.utils.stringNotNullOrEmpty(contractEntry) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(null, lotDescription);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
        };

        //#endregion

        //#endregion

        //#region Subscriptions
     
        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {
            app.utils.turnOnBlocker();
            
                var option = {
                    url: '/ReportGenerator/GenerateCommissionMonitoringReport',
                    type: 'GET',
                    data: {
                        dateTo: self.IndexModel.DateTo(),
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


        self.IndexModel.ProspectId.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                self.GetContractEntryByProspect(data);
                self.IndexModel.IsPaSelectShown(true);


            }

        });

        self.IndexModel.ContractId.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (app.utils.notNullOrUndefined(self.IndexModel.Contracts()) && self.IndexModel.Contracts().length > 0) {
                    var contract = new Dinqyjs.Collection(self.IndexModel.Contracts()).first(function (e) {
                        return e.Value = data;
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

            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'ProspectName' }, { UseBinder: true, Binder: self.IndexModel.LotDescription, Property: 'LotDescription' }, { UseBinder: true, Binder: self.IndexModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.IndexModel.ContractId, Property: 'PurchaseAgreementNumber' }];
            self.ContractEntrySelectionModel.Init(paNumber, lotDescription);
        }

        self.GetContractEntryByProspect = function (id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntryByProspect',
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

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);