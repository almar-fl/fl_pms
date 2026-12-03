(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
    }

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new CancelledAccountsViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);

        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CancelledAccountsViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            Prospect: ko.observable(),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntry: ko.observable(),
            IsPaNumberSearchShown: ko.observable(true),
            Contracts: ko.observable(),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            $('#prospectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;
                if (prospect == '') {
                    self.IndexModel.IsPaNumberSearchShown(true);
                    self.IndexModel.Contracts([]);
                }
                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect);
                    }
                }
            });


            $('#paNumber').keydown(function (e) {
                var paNumber = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(paNumber) && app.utils.stringNotNullOrEmpty(paNumber) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(paNumber);
                    }
                }
            });
        };

        //#endregion

        //#endregion

        //#region Subscriptions
        self.IndexModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.Prospect(data);
                self.IndexModel.IsPaNumberSearchShown(false);
                GetContractEntryByProspect(data);
            }
            else {
                self.IndexModel.IsPaNumberSearchShown(true);
                self.IndexModel.Contracts([]);

            }
        });


        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {
            app.utils.turnOnBlocker();
            window.isLoaded = false;
            $('#QueryForm').collapse('hide');
            var option = {
                url: '/ReportGenerator/GenerateCancelledAccounts',
                type: 'GET',
                data: {
                    dateFrom: self.IndexModel.DateFrom(),
                    dateTo: self.IndexModel.DateTo(),
                    prospectName: self.IndexModel.ProspectName(),
                    purchaseAgreementNumber: self.IndexModel.PurchaseAgreementNumber()
                }
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('.iframe').html(data);
                  

                    checkIframeLoaded();
                }
            });
        }

        function GetContractEntryByProspect(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntryByProspect',
                type: 'GET',
                async: false,
                data: { prospect: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.PurchaseAgreementNumber,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length == 1) {
                        self.IndexModel.Contracts(mapItem);
                    }
                    else if (mapItem.length > 1) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.IndexModel.Contracts(mapItem);
                    } else {
                        self.IndexModel.Contracts([]);
                    }
                } else {
                    self.IndexModel.Contracts([]);
                }
            });
        }


        function LoadProspectSelection(data, model) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.ProspectName, Property: 'FullName' },
                { UseBinder: true, Binder: self.IndexModel.ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'ComposedId' }];

            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadContractEntrySelection(paNumber, lotDescription) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.IndexModel.ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self.IndexModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.IndexModel.ContractEntry, Property: 'ComposedId' }, { UseBinder: true, Binder: self.IndexModel.Prospect, Property: 'Prospect' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }

        function checkIframeLoaded() {
            setTimeout(function () { 
             
                if (!isLoaded) { 
                    checkIframeLoaded(); 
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