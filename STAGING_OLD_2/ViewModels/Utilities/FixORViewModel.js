(function (app, $) {

    ////#region Public Injection

    app.shared = {
        ContractEntrySelected: ko.observable(true)
    }

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new FixORViewModel();

        //#region Main Model

        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var FixORViewModel = function () {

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
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid'
            ],
            PurchaseAgreementNumber: ko.observable().extend({ required: true }),
            IsClearPayments: ko.observable(false),
            Fix: function () {
                FixOR();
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
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        //#endregion

        //#region Private Methods        

        function LoadContractEntrySelection(paNumber, lotDescription) {

            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.MaintenanceModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }];
            self.ContractEntrySelectionModel.Init(paNumber, lotDescription, false);

        }

        //#region Model Related
        function FixOR() {         
            if (self.MaintenanceModel.isValid()) {


                app.utils.ajax({
                    url: '../../api/Reference/FixORPayment',
                    //url: '../../api/Reference/FixContractsPayment',
                    //url: '../../api/Reference/FixByMultipleOr',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'Fix OR', response.Message)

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


        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);