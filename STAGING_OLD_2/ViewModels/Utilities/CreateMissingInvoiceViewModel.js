(function (app, $) {

    ////#region Public Injection

    app.shared = {
        ContractEntrySelected: ko.observable(true)
    }

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new CreateMissingInvoiceViewModel();

        //#region Main Model

        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var CreateMissingInvoiceViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Fix',
                'Create',
                'errors',
                'isAnyMessageShown',
                'isValid'                
            ],
            PurchaseAgreementNumber: ko.observable().extend({ required: true }),
            ContractEntry: ko.observable(),
            PaymentTermDetails: ko.observableArray([]),
            PaymentTerm: ko.observable(),
            IsShowOtherInfo: ko.observable(false),
            Amount: ko.observable(0).extend({ required: true }),
            DueDate: ko.observable().extend({ required: true }),
            Create: function () {
                Save();
            }
        };

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        //#endregion

        //#region Methods

        self.Init = function () {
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

            var amount = 0;
            self.MaintenanceModel.DueDate(moment().format('MM/DD/YYYY'));
            self.MaintenanceModel.Amount(amount.toCurrency(2, '.', ','));
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.MaintenanceModel.ContractEntry.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetPaymentTermDetail(data);
                self.MaintenanceModel.IsShowOtherInfo(true);
            } else {
                var amount = 0;
                self.MaintenanceModel.IsShowOtherInfo(false);
                self.MaintenanceModel.DueDate(moment().format('MM/DD/YYYY'));
                self.MaintenanceModel.Amount(amount.toCurrency(2, '.', ','));
                self.MaintenanceModel.PaymentTerm('');
                self.MaintenanceModel.PaymentTermDetails([]);
            };
        });

        //#endregion

        //#region Private Methods        

        function LoadContractEntrySelection(paNumber, lotDescription) {

            self.ContractEntrySelectionModel.Properties = [
                                                            { UseBinder: true, Binder: self.MaintenanceModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' },
                                                            { UseBinder: true, Binder: self.MaintenanceModel.ContractEntry, Property: 'ComposedId' }
            ];
            self.ContractEntrySelectionModel.Init(paNumber, lotDescription, false);

        }

        //#region Model Related
        function Save() {
            if (self.MaintenanceModel.isValid()) {


                app.utils.ajax({
                    url: '../../api/Reference/CreateMissingInvoice',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'Create Missing Invoice', response.Message)

                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                            self.MaintenanceModel.errors.showAllMessages(false);
                        }
                    }
                });                
            } else {
                self.MaintenanceModel.errors.showAllMessages();
            }
        }

        function GetPaymentTermDetail(contractId) {
            //var contractId = self.MaintenanceModel.ContractId();
            if (app.utils.notNullOrUndefined(contractId)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetPaymentTermDetailByContractEntry',
                    type: 'GET',
                    async: true,
                    data: { contractEntry: contractId },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        var mapItem = $.map(data, function (item) {                           
                            return result = {
                                Text: item.TransactionTypeCode,
                                Value: item.ComposedId
                            };
                        });

                        if (mapItem.length > 0) {                            
                            self.MaintenanceModel.PaymentTermDetails(mapItem);                            
                        }
                        else {
                            self.MaintenanceModel.PaymentTermDetails([]);
                        }
                    }
                });
            }
        }

        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);