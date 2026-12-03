(function (app, $) {

    //#region -- Initialization --
    var viewportWidth = 900;
    var viewportHeight = $(window).height();
    var isPaymentTermAdjusted = false;

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
        AgentSelected: ko.observable(true),
        LotSelected: ko.observable(true)
    }
    $(function () {
        var viewModel = {};
        viewModel = new ContractEntryViewModel();

        //#region -- Model Attachment --

    

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);


        //ko.validation.rules['simpleDate'] = {
        //    validator: function (val, validate) {
        //        return ko.validation.utils.isEmptyVal(val) || moment(val, 'MM/dd/yyyy').isValid();
        //    },
        //    message: 'Invalid date'
        //};
        //ko.validation.registerExtenders();
        ko.validatedObservable(viewModel.ContractEntryModel);
        ko.attach('ContractEntryModel', viewModel.ContractEntryModel);
        //ko.attach('ProjectModel', viewModel.ProjectModel);
        ko.validatedObservable(viewModel.ContractAdjustmentModel);
        ko.attach('ContractAdjusmentModel', viewModel.ContractAdjustmentModel);
        ko.validatedObservable(viewModel.RestructureModel);
        ko.attach('RestructureModel', viewModel.RestructureModel);
        ko.validatedObservable(viewModel.TransferOfRightsModel);
        ko.attach('TransferOfRightsModel', viewModel.TransferOfRightsModel);
        ko.validatedObservable(viewModel.DebitMemoEntryModel);
        ko.attach('DebitMemoEntryModel', viewModel.DebitMemoEntryModel);
        ko.validatedObservable(viewModel.ChangeLotLocationModel);
        ko.attach('ChangeLotLocationModel', viewModel.ChangeLotLocationModel);
        ko.validatedObservable(viewModel.ChangeDueDateModel);
        ko.attach('ChangeDueDateModel', viewModel.ChangeDueDateModel);
        ko.validatedObservable(viewModel.CreditMemoEntryModel);
        ko.attach('CreditMemoEntryModel', viewModel.CreditMemoEntryModel);
        ko.validatedObservable(viewModel.ReinstatementModel);
        ko.attach('ReinstatementModel', viewModel.ReinstatementModel);
        ko.validatedObservable(viewModel.ContractCancellationModel);
        ko.attach('ContractCancellationModel', viewModel.ContractCancellationModel);
        ko.attach('MessageModel', viewModel.MessageModel);


        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('AgentSelectionModel', viewModel.AgentSelectionModel);

        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        ko.attach('LotSelectionModel', viewModel.LotSelectionModel);

        //#endregion

        // Initialize Inti function from
        viewModel.Init();


        //JS-Bootstrap-CSS Functions
        $('#paymentTermTable, #billingDetailTable, #orDetailForm').on('hide.bs.collapse show.bs.collapse', function (event) {
            var parent = $(this).prop('id');

            if (event.type == 'hide') {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-right');
            } else {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-right').addClass('glyphicon-chevron-down');

            }
        });

    });

    //#endregion

    //#region -- Contract Entry View Model --



    var ContractEntryViewModel = function () {

        //#region -- Variable Declaration  --

        //const RestrictedSite = ["BAC", "BAG", "DIG", "BAY", "KOR", "LEG", "MAN", "MNG", "MSQ", "POZ", "SCC", "SJN", "STR", "TLV"];

        var selectedData = '';
        var self = this;
        var isEdit = false;
        var heldLotIsEdit = false;
        var nextButtonSamePrice = false;
        var nextButtonDifferentPrice = false;

        var adjustmentType = '';

        var paymentPlanRawList = [];
        var paymentPlanCollection;

        var paymentPlanDetailRawList = [];
        var paymentPlanDetailCollection;

        var transactionTypeList = [];
        var transactionTypeCollection;

        var paymentPlanBaseList = [];
        var paymentPlanBaseCollection;


        var CollectorDetailList = [];
        var CollectorDetailCollection;
        var creditDebitMemoEntries = [];

        var currentPaymentPlan;

        var isLotDataLoaded = false;

        var currentLot = null;

        var mcflot = null;

        var invoiceHeadersCollection = [];

        var hasGenerated = false;

        var isDeletePostedContract = false;
        var lastPaidDueDate = null;

        var isFirstLoad = false;
        //#endregion

        //#region -- Models --

        //#region -- Index Model --
        self.IndexModel = {
            Add: function () {

                isPaymentTermAdjusted = false;
                self.ContractEntryModel.IsPaymentTermAdjusted(false);
                lastPaidDueDate = null;
                AddItem();


            },
            CreateFastPA: function () {
                CreateItem();
            },
        };

        self.ValidPostingModel = {
            ExceptionList: [
                'ExceptionList',
                'errors',
            ],
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            EffectiveFromRequest: ko.observable(),
            EffectiveToRequest: ko.observable(),
            StringModules: ko.observable()
        }
        //#endregion

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.AgentSelectionModel = new AgentSelectionModel('AgentSelectionDialog');

        self.LotSelectionModel = new LotSelectionModel('LotSelectionDialog');



        //#region -- Query/Filter Model --



        self.QueryModel = {

            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ProspectId: ko.observable(),
            //Description: ko.observable(),
            LotDescription: ko.observable(),
            Status: ko.observable(),
            Statuses: ko.observableArray([{ Text: "Posted", Value: "Posted" },
            { Text: "Unposted", Value: "Unposted" }
            ]),
            Search: function () {
                isFirstLoad = false;
                FilterTable();
            }
        };

        //#endregion

        //#region -- Draft/Contract Entry Model --

        self.ContractEntryModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'ContractEntryIsEdit',
                'IsCreate',
                'IsView', 'EnableInputs', 'PostContract', 'Prospects',

                'Lots', 'Agents',
                'Restructure',
                'ChangeDueDate',
                'TransferOfRights',
                'ChangeLotLocation',
                'Cancellation',
                'Reinstatement',
                'Generate',
                'Proceed',
                'ProceedChangeLot',
                'Previous',
                'AddRow',
                'TransactionTypes',
                'PaymentPlanBases',
                'CancelTempContract',
                'SaveTempContract'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            ComposedId: ko.observable(),
            LotDescription: ko.observable().extend({ required: true }),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable(),
            ProspectCode: ko.observable().extend({ required: true }),
            Lot: ko.observable(),
            NetTotalPriceLessPayments: ko.observable(),
            NetTotalPriceLessPaymentsToString: ko.observable(),
            IsPaymentTermAdjusted: ko.observable(false),
            Lots: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm)) {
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
            Prospect: ko.observable(),
            ProspectData: ko.observable(),


            Agent: ko.observable(),
            AgentData: ko.observable(),


            AgentName: ko.observable().extend({ required: true }),
            AgentCode: ko.observable(),
            AgentLevelCode: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            TotalPriceAmount: ko.observable(0).extend({ required: true }),
            InventoryDiscount: ko.observable(0).extend({ required: true }),
            NetTotalPriceOne: ko.observable(0),
            NetTotalPriceTwo: ko.observable(0),
            CommissionableTotalPrice: ko.observable(0),
            DiscountOne: ko.observable(0).extend({ required: true }),
            DiscountTwo: ko.observable(0).extend({ required: true }),
            VatAccrued: ko.observable(0).extend({ required: true }),
            McfReserved: ko.observable(0).extend({ required: true }),
            VatAccruedTwo: ko.observable(0).extend({ required: true }),
            McfReservedTwo: ko.observable(0).extend({ required: true }),
            VatPercent: ko.observable(),
            McfPercent: ko.observable(),
            MaintenanceCareFundDetail: ko.observable(),
            TaxSetup: ko.observable(),
            LotListPrice: ko.observable(0).extend({ required: true }),
            ContractDate: ko.observable().extend({ date: true, required: true }),
            CoDate: ko.observable(),
            Remarks: ko.observable(),
            PaymentPlan: ko.observable(),
            PaymentPlans: ko.observableArray(),
            PaymentPlanDescription: ko.observable(),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observable(),
            ReservedLot: ko.observable(),

            isGenerateVisible: ko.observable(true),
            IsPosted: ko.observable(false),
            IsCancelled: ko.observable(false),
            NetTotalPrice: ko.observable(),
            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),
            ContractEntryIsEdit: ko.observable(false),
            IsView: ko.observable(false),
            ProceedRestructure: ko.observable(false),
            ProceedChangeLotLocation: ko.observable(false),
            IsCreate: ko.observable(false),
            IsContractAdjustment: ko.observable(false),
            EnableInputs: ko.observable(true),
            TransactionTypes: ko.observableArray(),
            PaymentPlanBases: ko.observableArray(),
            SubtotalAmount: ko.observable(),
            TotalAmountPaid: ko.observable(),
            StartDate: ko.observable(),
            IsPurchaseAgreementNumberEnabled: ko.observable(false),
            ProjectCode: ko.observable(),
            PAPrefix: ko.observable(),
            LandOwnerCode: ko.observable(),
            PurchaseAgreementNumberSeries: ko.observable(),
            IsBookedOnline: ko.observable(false),

            Save: function () {
                SaveContractEntry();
            },
            SaveTempContract() {
                SaveTempContract();
            },
            Cancel: function () {
                CancelContractEntry('contract');
            },
            CancelTempContract: function () {
                CancelContractEntry('tempContract');
            },
            PostContract: function () {
                PostContractEntry();
            },
            Restructure: function () {

                adjustmentType = 'Restructure';

                app.dialog.close('#ContractEntryDialog');

                ContractRestructure();
            },
            Proceed: function () {
                if (ValidateTotalAmount()) {
                    if (ValidatePaymentTermDate()) {
                        if (self.RestructureModel.isValid()) {
                            //app.dialog.close('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                            app.dialog.close('#ContractEntryDialog');
                            var invoiceHeaders = GetInvoiceHeaders(self.ContractAdjustmentModel.ContractEntry(), 1);
                            var invoices = new Dinqyjs.Collection(invoiceHeaders).clearWhere(function (e) {
                                var invoiceDetail = e.InvoiceDetails[0];
                                return app.utils.notNullOrUndefined(invoiceDetail) && invoiceDetail.AmountPaid > 0;
                            }, function (e) {
                                return e.Number;
                            });

                            //self.ContractEntryModel.BillingDetails.clearWhere(function (element) {
                            //    var invoiceDetail = element.InvoiceDetails[0];
                            //    return invoiceDetail.AmountPaid > 0;
                            //});

                            self.ContractAdjustmentModel.PaymentTermDetails(self.ContractEntryModel.PaymentTermDetails());
                            self.ContractAdjustmentModel.BillingDetails(self.ContractEntryModel.BillingDetails());
                            ShowDebitMemoEntry();
                        }
                    } else {
                        self.MessageModel.Message('Start Date must be greater than last paid due date.');
                        app.dialog.load('Message', '#MessageModal', 400);
                    }
                } else {
                    self.MessageModel.Message('Total amount must be equal to NTP 2 less payments amount.');
                    app.dialog.load('Message', '#MessageModal', 400);
                }
            },
            Previous: function () {
                self.ContractEntryModel.ProceedRestructure(true);
                app.dialog.close('#ContractEntryDialog');
                self.ContractAdjustmentModel.PaymentPlan(self.RestructureModel.PaymentPlan());
                self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                $('#RestructureModal').modal('show');
            },

            ProceedChangeLot: function (data) {
                if (ValidateTotalAmount()) {
                    if (ValidatePaymentTermDate()) {
                        if (self.ChangeLotLocationModel.isValid()) {
                            app.dialog.close('#ContractEntryDialog');

                            if (nextButtonSamePrice) {
                                ShowDebitMemoEntryChangeLotLocation();
                            } else if (nextButtonDifferentPrice) {
                                ShowCreditMemoEntryChangeLotLocation();
                            }
                            self.ContractAdjustmentModel.PaymentTermDetails(self.ContractEntryModel.PaymentTermDetails());
                            self.ContractAdjustmentModel.BillingDetails(self.ContractEntryModel.BillingDetails());

                        } else {
                            self.ChangeLotLocationModel.errors.showAllMessages();
                        }
                    } else {
                        self.MessageModel.Message('Start Date must be greater than last paid due date.');
                        app.dialog.load('Message', '#MessageModal', 400);
                    }
                } else {
                    self.MessageModel.Message('Total amount must be equal to NTP 2 less payments amount.');
                    app.dialog.load('Message', '#MessageModal', 400);
                }
            },

            ChangeDueDate: function () {
                ChangeDueDate();
            },
            TransferOfRights: function () {
                TransferOfRights();
            },
            ChangeLotLocation: function () {
                ChangeLotLocation();
            },
            Cancellation: function () {
                ShowContractCancellation();
            },
            Reinstatement: function () {
                ContractReinstatement();
            },
            AddRow: function () {

                loadgrandtotal();
                var id = UUID.generate();

                var numberOfItems = self.ContractEntryModel.PaymentTermDetails().length + 1;

                var row = {
                    Id: id,
                    CompositeKey: moment().format('YYYYMMDD'),
                    Amount: ko.observable(0),
                    NumberOfInstallment: ko.observable(1),
                    InterestRate: ko.observable(0),
                    Interval: ko.observable(1),
                    PaymentPlanBase: ko.observable(),
                    PaymentPlanBaseId: ko.observable(),
                    PaymentPlanBaseKey: ko.observable(),
                    PaymentPlanBaseName: ko.observable(),
                    PaymentPlanDetailId: null,
                    PaymentPlanDetailKey: null,
                    PercentValue: ko.observable(0),
                    TransactionType: ko.observable(),
                    TransactionTypeId: ko.observable(),
                    TransactionTypeKey: ko.observable(),
                    TransactionTypeCode: ko.observable(),
                    MCFInstallment: ko.observable(1),
                    StartDate: ko.observable(app.utils.formatDate(new Date())),
                    DisplayOrder: numberOfItems,
                    Remove: function (e) {
                        self.ContractEntryModel.PaymentTermDetails.destroy(this);
                        self.ContractEntryModel.PaymentTermDetails.remove(e);
                        loadgrandtotal();
                    }
                };

                var paymentPlanBase = paymentPlanBaseCollection.first();


                row.PaymentPlanBaseName(paymentPlanBase.Name);
                row.PaymentPlanBaseId(paymentPlanBase.Id);
                row.PaymentPlanBaseKey(paymentPlanBase.Key);

                row.PercentValue.extend({ required: true });

                $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                    if (element.DisplayOrder == (row.DisplayOrder - 1)) {

                        var ld = moment(element.StartDate(), ['MM/DD/YYYY']).format('L');


                        for (var x = 0; x < element.NumberOfInstallment() ; x++) {

                            var billingDueDate = new Date();
                            switch (x) {
                                case 0:
                                    billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                    break;
                                default:
                                    switch (element.PaymentPlanBaseName()) {
                                        case "Daily":
                                            var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                            billingDueDate = moment(ld).add(x + interval, 'days');

                                            break;
                                        case "Monthly":
                                            var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                            var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                            billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                            break;
                                    }
                                    break;
                            }


                            ld = billingDueDate;

                        }

                        switch (row.PaymentPlanBaseName()) {
                            case "Daily":
                                ld = moment(ld, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY');

                                break;
                            case "Monthly":

                                ld = moment(ld, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY');

                                break;
                        }
                        row.StartDate(moment(ld, ['MM/DD/YYYY']).format('L'));

                    }

                });


                row.NumberOfInstallment.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                        SetNewStartDates(row);

                    }

                });
                row.InterestRate.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                    }

                });
                row.Interval.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                        SetNewStartDates(row);

                    }

                });

                row.PercentValue.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        var percentValue = app.utils.toFloatNumber(e);
                        var ntp2 = self.ContractEntryModel.NetTotalPriceTwo().toString().replace(/,/g, '');
                        var amount = app.utils.toFloatNumber(ntp2) * (percentValue / 100);

                        row.Amount(amount);
                        hasGenerated = false;
                    }
                });

                row.TransactionType.subscribe(function (base) {
                    if (app.utils.notNullOrUndefined(base)) {

                        var transactionType = transactionTypeCollection.first(function (e) {
                            return e.ComposedId === base
                        });


                        row.TransactionTypeCode(transactionType.Code);
                        row.TransactionTypeId(transactionType.Id);
                        row.TransactionTypeKey(transactionType.Key);


                    }
                });

                row.PaymentPlanBase.subscribe(function (base) {
                    if (app.utils.notNullOrUndefined(base)) {

                        var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                            return e.ComposedId === base
                        });


                        row.PaymentPlanBaseName(paymentPlanBase.Name);
                        row.PaymentPlanBaseId(paymentPlanBase.Id);
                        row.PaymentPlanBaseKey(paymentPlanBase.Key);
                        SetNewStartDates(row);
                        hasGenerated = false;
                    }
                });
                row.StartDate.subscribe(function (base) {

                    if (app.utils.notNullOrUndefined(base)) {


                        SetNewStartDates(row);
                    }
                });
                self.ContractEntryModel.PaymentTermDetails.push(row);
            },
            Generate: function () {
                loadgrandtotal();

                if (isPaymentTermAdjusted) {
                    if (ValidateTotalAmount()) {
                        if (ValidatePaymentTermDate()) {
                            GenerateBillingDetailsForAdjustment();
                        } else {
                            self.MessageModel.Message('Start Date must be greater than last paid due date.');
                            app.dialog.load('Message', '#MessageModal', 400);
                        }
                    } else {
                        self.MessageModel.Message('Total amount must be equal to NTP 2 less payments amount.');
                        app.dialog.load('Message', '#MessageModal', 400);
                    }
                } else {
                    GenerateBillingDetails();
                }
            },

        };


        self.ContractEntryModel.PurchaseAgreementNumberSeries.extend({ maxLength: { message: 'Only 7 Digits are allowed.', onlyIf: function () { return self.ContractEntryModel.IsPurchaseAgreementNumberEnabled() === true; }, params: 7 }, minLength: { message: 'Only 7 Digits are allowed.', onlyIf: function () { return self.ContractEntryModel.IsPurchaseAgreementNumberEnabled() === true; }, params: 7 }, number: { message: 'Only numbers are allowed.', onlyIf: function () { return self.ContractEntryModel.IsPurchaseAgreementNumberEnabled() === true; } } });
        //#endregion

        //#region -- Contract Adjustment Model --

        self.ContractAdjustmentModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Prospects'
            ],
            TransactionDate: ko.observable(),
            AdjustmentRemarks: ko.observable(),
            ContractEntry: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Prospect: ko.observable(),
            Lot: ko.observable(),
            IsPosted: ko.observable(),
            ContractAdjustmentType: ko.observable(),
            PaymentPlan: ko.observable(),
            DueDate: ko.observable(),
            IsNextShown: ko.observable(),
            ProspectName: ko.observable(),
            DiscountOne: ko.observable(),
            DiscountTwo: ko.observable(),
            ProspectData: ko.observable(),
            CreditDebitMemoEntries: ko.observableArray(),
            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),
            StartDate: ko.observable(),
            Prospects: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm)) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetProspectsByProspectName',
                        data: {
                            query: searchTerm
                        },

                    }).done(callback);
                }
            }
        };

        //#endregion

        //#region -- Reinstatement Model --

        self.ReinstatementModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Proceed',
                'CreateNewContract'
            ],
            OldPaymentPlan: ko.observable(),
            OldLot: ko.observable(),
            IsReinstatement: ko.observable(false),
            IsAvailable: ko.observable(false),
            Response: ko.observable(),
            IsProcessing: ko.observable(true),
            IsNewPrice: ko.observable(false),
            TotalAmountPaid: ko.observable(0),
            TempTotalAmountPaid: ko.observable(0),
            CreateNewContract: function () {

                //var prospect = GetProspect(self.ContractEntryModel.Prospect());
                //AddItem(prospect);
                Reinstatement();
                $('#ReinstatementModal').modal('hide');

            },
            Proceed: function () {
                ProceedContractReinstatement();
            },
            Cancel: function () {
                CancelContractReinstatement();
            }

        };

        //#endregion

        //#region -- Restructure Model --

        self.RestructureModel = {
            ExceptionList: [
                'ExceptionList',
                'Next',
                'Proceed',
                'Cancel'
            ],
            PaymentPlan: ko.observable().extend({ required: true }),
            PaymentPlans: ko.observableArray(),
            Next: function (data) {
                if (ValidateInvoices()) {


                    if (self.RestructureModel.isValid()) {
                        self.ContractEntryModel.IsPaymentTermAdjusted(true);
                        isPaymentTermAdjusted = true;
                        lastPaidDueDate = GetLastPaidDueDate();

                        $('#RestructureModal').modal('hide');
                        self.ContractAdjustmentModel.PaymentPlan(self.RestructureModel.PaymentPlan());
                        //GenerateTermAndBillingDetailsChangingPaymentPlan(self.RestructureModel.PaymentPlan())
                        //ShowDebitMemoEntry();

                        //// added 10/06/2015
                        //self.ContractEntryModel.IsView(true);
                        //self.ContractEntryModel.ContractEntryIsEdit(false);
                        //self.ContractEntryModel.IsCreate(false);
                        //self.ContractEntryModel.IsContractAdjustment(false);

                        self.ContractEntryModel.isGenerateVisible(true);
                        self.ContractEntryModel.IsPosted(false);
                        self.ContractEntryModel.IsView(true);
                        self.ContractEntryModel.ContractEntryIsEdit(false);
                        self.ContractEntryModel.IsCreate(true);
                        self.ContractEntryModel.IsContractAdjustment(false);

                        self.ContractEntryModel.PaymentPlan(self.RestructureModel.PaymentPlan())
                        self.ContractEntryModel.PaymentTermDetails([]);
                        self.ContractEntryModel.BillingDetails([]);

                        GeneratePaymentTermDetailsForAdjustment(true);
                        GenerateBillingDetailsForAdjustment(self.RestructureModel.PaymentPlan());
                        self.ContractEntryModel.ProceedRestructure(true);

                        //GenerateTermAndBillingDetailsRestructure(self.RestructureModel.PaymentPlan(), self.ContractEntryModel.NetTotalPriceTwo(),self.ContractEntryModel.ContractDate(), 1);
                        //GenerateTermAndBillingDetailsChangingPaymentPlan(self.RestructureModel.PaymentPlan(), self.ContractEntryModel.NetTotalPriceTwo(), self.ContractEntryModel.ContractDate())
                        app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                        loadgrandtotal();

                    } else {
                        self.RestructureModel.errors.showAllMessages();
                    }
                } else {
                    app.dialog.close('#ContractEntryDialog');
                    $('#RestructureModal').modal('hide');
                }

            },
            Proceed: function () {
                if (self.RestructureModel.isValid()) {
                    app.dialog.close('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                    ShowDebitMemoEntry();
                }
            },
            Cancel: function () {
                self.ContractEntryModel.IsPaymentTermAdjusted(false);
                isPaymentTermAdjusted = false;
                CancelContractRestructure();
            }

        };

        //#endregion

        //#region -- Change Due Date Model -- 

        self.ChangeDueDateModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid'
            ],
            DueDate: ko.observable(),
            AdjustmentRemarks: ko.observable(),
            Cancel: function () {
                CancelChangingDueDate();
            },
            Save: function () {
                self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeDueDateModel.AdjustmentRemarks());
                SaveDueDate();
            }
        };

        //#endregion

        //#region -- Cancellation Model --

        self.ContractCancellationModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Proceed',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid'
            ],
            AdjustmentRemarks: ko.observable(),
            TransactionDate: ko.observable(),
            Cancel: function () {
                CancelContractCancellation();
            },
            Proceed: function () {
                self.ContractAdjustmentModel.AdjustmentRemarks(self.ContractCancellationModel.AdjustmentRemarks());
                self.ContractAdjustmentModel.TransactionDate(self.ContractCancellationModel.TransactionDate());

                ContractCancellation();
            }
        };

        //#endregion

        //#region -- Transfer Of Right Model

        self.TransferOfRightsModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Prospects'
            ],
            TransactionDate: ko.observable(),
            AdjustmentRemarks: ko.observable(),
            OldProspect: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            LotDescription: ko.observable(),
            IsNextShown: ko.observable(),
            ProspectName: ko.observable(),
            ProspectData: ko.observable(),
            IsProspectIdShown: ko.observable(false),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectName: ko.observable(),
            ProspectCode: ko.observable(),
            Cancel: function () {
                CancelTransferOfRights();
            },
            Next: function () {
                app.dialog.close('#transferOfRightsMaintenance');
                self.ContractAdjustmentModel.AdjustmentRemarks(self.TransferOfRightsModel.AdjustmentRemarks());
                self.ContractAdjustmentModel.TransactionDate(self.TransferOfRightsModel.TransactionDate());
                ShowDebitMemoEntryTransferOfRights();
            }
        };

        //#endregion

        //#region -- Debit Memo Model --

        self.DebitMemoEntryModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'Previous',
                'errors',
                'isAnyMessageShown',
                'isValid'
            ],
            Prospect: ko.observable(),
            ProspectId: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            DebitMemoType: ko.observable(),
            DebitMemoTypes: ko.observable(),
            DebitMemoTypeDescription: ko.observable(),
            ProspectName: ko.observable(),
            Date: ko.observable(),
            Amount: ko.observable(),
            Remarks: ko.observable(),
            ContractEntry: ko.observable(),
            Source: ko.observable('Debit Memo'),
            Cancel: function () {
                self.ContractEntryModel.IsPaymentTermAdjusted(false);
                isPaymentTermAdjusted = false;
                CancelDebitMemoEntry();
            },
            Save: function () {
                //SetDebitMemoEntries(self.DebitMemoEntryModel);
                SetCreditDebitMemoEntries(self.DebitMemoEntryModel, 'DM');

                SaveItem();
            },

            Previous: function () {
                app.dialog.close('#debitMemoEntryMaintenance');
                creditDebitMemoEntries = [];
                if (nextButtonDifferentPrice) {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                    ShowCreditMemoEntryChangeLotLocation();
                }
                else if (nextButtonSamePrice) {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                    app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 800);
                }

                else if (adjustmentType == 'Restructure') {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                    app.dialog.close('#debitMemoEntryMaintenance');
                    //$('#RestructureModal').modal('show');
                    app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                }
                else {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                    app.dialog.load('Step 1 of 2: Transfer of Rights', '#transferOfRightsMaintenance', 800);
                }



            },
        };

        //#endregion

        //#region -- Credit Memo Model --

        self.CreditMemoEntryModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'Previous',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Next',
                'Previous',
                'SkipCreditMemo'
            ],
            DialogTitle: ko.observable(),
            Prospect: ko.observable(),
            ProspectId: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            CreditMemoType: ko.observable(),
            CreditMemoTypes: ko.observable(),
            CreditMemoTypeDescription: ko.observable(),
            ProspectName: ko.observable(),
            Date: ko.observable().extend({ required: true }),
            Amount: ko.observable().extend({ required: true }),
            Remarks: ko.observable().extend({ required: true }),
            HasSkipCreditMemo: ko.observable(false),
            ContractEntry: ko.observable(),
            IsNextButtonShown: ko.observable(),
            IsNextToDebitMemoButtonShown: ko.observable(),
            IsPreviousButtonShown: ko.observable(),
            Source: ko.observable('Credit Memo'),
            Cancel: function () {
                CancelCreditMemoEntry();
            },
            Next: function (data, event) {


                if (adjustmentType == 'Restructure') {
                    if (self.CreditMemoEntryModel.isValid()) {
                        app.dialog.close('#creditMemoEntryMaintenance');
                        //SetCreditMemoEntries(self.CreditMemoEntryModel);

                        ShowDebitMemoEntry(data);
                    } else {
                        self.CreditMemoEntryModel.errors.showAllMessages();
                    }

                }
                if (nextButtonDifferentPrice) {
                    if (self.CreditMemoEntryModel.isValid()) {
                        //SetCreditMemoEntries(self.CreditMemoEntryModel);
                        SetCreditDebitMemoEntries(self.CreditMemoEntryModel, 'CM');
                        app.dialog.close('#creditMemoEntryMaintenance');
                        ShowDebitMemoEntryChangeLotLocation();
                    } else {
                        self.CreditMemoEntryModel.errors.showAllMessages();
                    }
                }
            },
            Previous: function () {
                creditDebitMemoEntries = [];
                if (nextButtonDifferentPrice) {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries('');
                    app.dialog.close('#creditMemoEntryMaintenance');
                    app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 800);
                }

                //if (adjustmentType == 'Restructure') {
                //    self.ContractAdjustmentModel.CreditMemoEntries('');
                //    app.dialog.close('#creditMemoEntryMaintenance');
                //    //$('#CreditMemoEntryModal').modal('hide');
                //    $('#RestructureModal').modal('show');
                //}
            },
            SkipCreditMemo: function () {
                if (nextButtonDifferentPrice) {
                    app.dialog.close('#creditMemoEntryMaintenance');
                    ShowDebitMemoEntryChangeLotLocation();
                }
            }
        };

        //#endregion

        self.MessageModel = {
            Message: ko.observable(),
            Cancel: function () {
                app.dialog.close('#MessageModal');
            }
        }

        //#region -- Change Lot Location Model --

        self.ChangeLotLocationModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
                'ProceedChangeLot',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Save'
            ],
            AdjustmentRemarks: ko.observable(),
            TransactionDate: ko.observable().extend({ required: true }),
            CurrentLotName: ko.observable(),
            CurrentLotPrice: ko.observable(),
            Discount: ko.observable(),
            LotPrice: ko.observable(),
            StartDate: ko.observable().extend({ required: true }),
            LastPaidDueDate: ko.observable(null),
            LotDescription: ko.observable().extend({ required: true }),
            Lot: ko.observable(),
            Lots: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm)) {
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
            IsSaveButtonShown: ko.observable(),
            IsNextButtonShown: ko.observable(),
            PaymentPlan: ko.observable().extend({ required: true }),
            PaymentPlans: ko.observableArray(),

            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),

            Cancel: function () {
                isPaymentTermAdjusted = false;
                self.ContractEntryModel.IsPaymentTermAdjusted(false);
                lastPaidDueDate = null;
                CancelChangeLotLocation();
            },
            Next: function () {
                if (ValidateInvoices()) {

                    if (self.ChangeLotLocationModel.isValid()) {
                        isPaymentTermAdjusted = true;
                        self.ContractEntryModel.IsPaymentTermAdjusted(true);
                        app.dialog.close('#changeLotLocationMaintenance');
                        self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeLotLocationModel.AdjustmentRemarks());
                        self.ContractAdjustmentModel.TransactionDate(self.ChangeLotLocationModel.TransactionDate());

                        self.ContractEntryModel.isGenerateVisible(true);
                        self.ContractEntryModel.IsPosted(false);
                        self.ContractEntryModel.ProceedChangeLotLocation(true);
                        self.ContractEntryModel.IsView(true);
                        self.ContractEntryModel.ContractEntryIsEdit(false);
                        self.ContractEntryModel.IsCreate(true);
                        self.ContractEntryModel.IsContractAdjustment(false);

                        self.ContractAdjustmentModel.PaymentPlan(self.ChangeLotLocationModel.PaymentPlan());
                        self.ContractEntryModel.PaymentPlan(self.ChangeLotLocationModel.PaymentPlan())

                        self.ContractEntryModel.ContractDate(self.ContractAdjustmentModel.TransactionDate());
                        self.ContractEntryModel.LotDescription(self.ChangeLotLocationModel.LotDescription());

                        self.ContractEntryModel.PaymentTermDetails([]);
                        self.ContractEntryModel.BillingDetails([]);

                        GeneratePaymentTermDetailsForAdjustment(false);
                        GenerateBillingDetailsForAdjustment(self.ContractAdjustmentModel.PaymentPlan());

                        loadgrandtotal();

                        app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                    } else {
                        self.ChangeLotLocationModel.errors.showAllMessages();
                    }

                } else {
                    app.dialog.close('#ContractEntryDialog');
                    app.dialog.close('#changeLotLocationMaintenance');
                }
            },

            ProceedChangeLot: function () {
                if (self.ChangeLotLocationModel.isValid()) {
                    app.dialog.close('#ContractEntryDialog');
                    self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeLotLocationModel.AdjustmentRemarks());
                    self.ContractAdjustmentModel.TransactionDate(self.ChangeLotLocationModel.TransactionDate());

                    if (nextButtonSamePrice) {
                        ShowDebitMemoEntryChangeLotLocation();
                    } else if (nextButtonDifferentPrice) {
                        ShowCreditMemoEntryChangeLotLocation();
                    }
                    //GenerateTermAndBillingDetailsChangingPaymentPlan(self.ContractAdjustmentModel.PaymentPlan(), self.ChangeLotLocationModel.LotPrice(), self.ChangeLotLocationModel.StartDate()); --- replaced
                    GenerateTermAndBillingDetailsChangingPaymentPlan(self.ContractAdjustmentModel.PaymentPlan(), self.ChangeLotLocationModel.LotPrice(), self.ChangeLotLocationModel.StartDate());

                } else {
                    self.ChangeLotLocationModel.errors.showAllMessages();
                }
            },
        };

        //#endregion

        //#endregion

        //#region -- Init Function --

        self.Init = function (data) {
            LoadValidPostingPeriod();
            isFirstLoad = true;
            InitializeDataTable();

            GetTransactionTypeCollection();
            GetPaymentPlanBaseCollection();

            InitializeDropDowns('GetProjectPaymentPlansWithDetailsByProject');
            InitializeDropDowns('GetCollectorDetails');
            self.ContractEntryModel.TransactionTypes(GetTransactionTypes());
            self.ContractEntryModel.PaymentPlanBases(GetPaymentPlanBases());
            //loadgrandtotal();

            $('#contractEntryProspectName, #tempContractProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'ContractEntryModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            $('#contractEntryAgentName').keydown(function (e) {
                var agent = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(agent) && app.utils.stringNotNullOrEmpty(agent) && app.shared.AgentSelected()) {
                        LoadAgentSelection(agent, 'ContractEntryModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });

            $('#contractEntryLotDescription, #tempContractLotDescription').keydown(function (e) {
                var lot = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(lot) && app.utils.stringNotNullOrEmpty(lot) && app.shared.LotSelected()) {
                        LoadLotSelection(lot, 'ContractEntryModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });

            // added 11/06/2015
            $('#changeLotLocationLotDescription').keydown(function (e) {
                var lot = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(lot) && app.utils.stringNotNullOrEmpty(lot) && app.shared.LotSelected()) {
                        LoadLotSelection(lot, 'ChangeLotLocationModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            // end add
            $('#transferOfRightsProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'TransferOfRightsModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            //#region Validation Extenders




            //#endregion
        };

        //#endregion

        //#region -- Functions --

        //#region -- Change Due Date Functions --

        function LoadValidPostingPeriod() {
            app.utils.ajax({
                url: '../../api/Reference/GetValidPostingPeriodByProj',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ValidPostingModel.DateFrom(app.utils.formatDate(data.DateFrom));
                    self.ValidPostingModel.DateTo(app.utils.formatDate(data.DateTo));


                    var dateNow = app.utils.formatDate(Date.now());
                    var proj = data.ProjectCode;
                    var dt;
                    app.utils.ajax({
                        url: '../../api/Reference/GetAcceptedPostingPeriod',
                        type: 'GET',
                        async: true,
                        data: { projectCode: proj, Module: "Contract Entry" },
                        dataType: 'json',
                    }, function (data2) {
                        if (app.utils.notNullOrUndefined(data2)) {
                            dt = data2[0];
                            //self.ValidPostingModel.EffectiveFromRequest(app.utils.formatDate(dt.StartingDate));
                            //self.ValidPostingModel.EffectiveToRequest(app.utils.formatDate(dt.EffectiveDateTo));

                            console.log(dt);

                            if (dt.StringModules.includes("Contract Entry")) {

           
                                if (app.utils.formatDate(dt.EffectiveDateTo) >= dateNow) {
                                    console.log(true);

                                    console.log("Request available");
                                    console.log('datenow ' + dateNow);
                                    console.log('request from date ' + app.utils.formatDate(dt.StartingDate));

                                    $('.datetime_picker2').datepicker({
                                        autoclose: true,
                                        minDate: app.utils.formatDate(dt.StartingDate),
                                        maxDate: app.utils.formatDate(data.DateTo),
                                        changeMonth: true,
                                        changeYear: true
                                    }).on('changeDate', function (ev) {
                                        $(this).datepicker('hide');
                                    });
                                }
                                else {

                                    console.log(false);

                                    $('.datetime_picker2').datepicker({
                                        autoclose: true,
                                        minDate: app.utils.formatDate(data.DateFrom),
                                        maxDate: app.utils.formatDate(data.DateTo),
                                        changeMonth: true,
                                        changeYear: true
                                    }).on('changeDate', function (ev) {
                                        $(this).datepicker('hide');
                                    });
                                }

                            }
                            else {

                                $('.datetime_picker2').datepicker({
                                    autoclose: true,
                                    minDate: app.utils.formatDate(data.DateFrom),
                                    maxDate: app.utils.formatDate(data.DateTo),
                                    changeMonth: true,
                                    changeYear: true
                                }).on('changeDate', function (ev) {
                                    $(this).datepicker('hide');
                                });
                                console.log(false);
                            }
                        
                        }
                        else {
                            console.log("No requests");
                            $('.datetime_picker2').datepicker({
                                autoclose: true,
                                minDate: app.utils.formatDate(data.DateFrom),
                                maxDate: app.utils.formatDate(data.DateTo),
                                changeMonth: true,
                                changeYear: true
                            }).on('changeDate', function (ev) {
                                $(this).datepicker('hide');
                            });
                        }
                    });


 


                    //if (untilDate >= dateNow) {
                    //    $('.datetime_picker2').datepicker({
                    //        autoclose: true,
                    //        minDate: data.DateFrom,
                    //        maxDate: data.DateTo,
                    //        changeMonth: true,
                    //        changeYear: true
                    //    }).on('changeDate', function (ev) {
                    //        $(this).datepicker('hide');
                    //    });
                    //}
                    //else {
                    //    $('.datetime_picker2').datepicker({
                    //        autoclose: true,
                    //        minDate: EffectiveDateFrom,
                    //        maxDate: dateTo,
                    //        changeMonth: true,
                    //        changeYear: true
                    //    }).on('changeDate', function (ev) {
                    //        $(this).datepicker('hide');
                    //    });
                    //}

                    
                    //console.log(data);
                }
                else {
                    $('.datetime_picker2').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-65:c+66' });
                }
            });

        
        }

    
        function ChangeDueDate() {
            //$('#ContractEntryModal').modal('hide');
            app.dialog.close('#ContractEntryDialog');
            app.dialog.load('Change Due Date', '#changeDueDateMaintenance', 800);

            app.utils.clearDataModel(self.ChangeDueDateModel, self.ChangeDueDateModel.ExceptionList);
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            self.ContractAdjustmentModel.errors.showAllMessages(false);
            self.ChangeDueDateModel.errors.showAllMessages(false);

            SetChangeDueDate();
            GetChangeDueDateContractAdjustmentType();
        }

        function CancelChangingDueDate() {
            app.dialog.close('#changeDueDateMaintenance');
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);

        }
        function SaveDueDate() {
            if (self.ContractAdjustmentModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/CreateContractAdjustment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Due Date', response.Message);
                        if (response.IsSuccess) {
                            app.dialog.close('#changeDueDateMaintenance');
                            self.ContractDataTable.fnReloadAjax();
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.ContractAdjustmentModel.errors.showAllMessages();
            }

        }

        //#endregion

        //#region -- Transfer Of Rights Functions --

        function CancelTransferOfRights() {
            app.dialog.close('#transferOfRightsMaintenance');
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
        }

        function TransferOfRights() {
            self.TransferOfRightsModel.IsNextShown(false);
            creditDebitMemoEntries = [];
            app.dialog.close('#ContractEntryDialog');
            //$('#ContractEntryModal').modal('hide');
            app.dialog.load('Step 1 of 2: Transfer of Rights', '#transferOfRightsMaintenance', 800);
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            app.utils.clearDataModel(self.TransferOfRightsModel, self.TransferOfRightsModel.ExceptionList);
            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);

            self.ContractAdjustmentModel.errors.showAllMessages(false);
            self.TransferOfRightsModel.errors.showAllMessages(false);

            SetTransferOfRights();
            GetTransferOfRightsContractAdjustmentType();
        }

        //#endregion

        //#region -- Cancellation Functions --

        function CancelContractCancellation() {
            app.dialog.close('#cancelContractMaintenance');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
        }

        function ShowContractCancellation() {
            InitilizePaymentPlanDropDown();
            app.dialog.close('#ContractEntryDialog');
            app.dialog.load('Contract Cancellation', '#cancelContractMaintenance', 800);
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            app.utils.clearDataModel(self.ContractCancellationModel, self.ContractCancellationModel.ExceptionList);
            self.ContractAdjustmentModel.errors.showAllMessages(false);
            self.ContractCancellationModel.errors.showAllMessages(false);

            var adjustmentType = GetContractAdjustmentType('C_A_T_C_C');
            app.utils.inheritDataModel(self.ContractEntryModel, self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
            self.ContractAdjustmentModel.ContractAdjustmentType(adjustmentType.ComposedId);
        }

        function ContractCancellation() {

            if (confirm('Are you sure you want to cancel ' + self.ContractEntryModel.PurchaseAgreementNumber() + '?')) {
                self.ContractAdjustmentModel.AdjustmentRemarks(self.ContractCancellationModel.AdjustmentRemarks());
                app.utils.ajax({
                    url: '../../api/Reference/CreateContractAdjustment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Adjustment Cancellation', response.Message);
                    if (response.IsSuccess) {
                        //$('#ContractEntryModal').modal('hide');
                        app.dialog.close('#cancelContractMaintenance');
                        self.ContractDataTable.fnReloadAjax();
                    }

                });
            }
        }

        //#endregion

        //#region -- Restruction Functions --

        function ContractRestructure() {
            $('#RestructureModal').modal('show');
            self.RestructureModel.PaymentPlans(GetPaymentPlans());
            SetRestructure();
            GetRestructureContractAdjustmentType();
            //console.log(self.ContractEntryModel.IsContractAdjustment());
        }

        function CancelContractRestructure() {
            $('#RestructureModal').modal('hide');
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            //app.utils.clearDataModel(self.RestructureModel, self.RestructureModel.ExceptionList);
            self.RestructureModel.PaymentPlan(undefined);
            self.RestructureModel.PaymentPlans([]);
            var data = { ComposedId: self.ContractEntryModel.ComposedId };
            EditContractEntry(data);
        }

        //#endregion

        //#region -- Reinstatement Functions --

        function ContractReinstatement() {

            if (self.ContractEntryModel.IsCancelled()) {
                $('#ReinstatementModal').modal('show');
                CheckLotAvailability();

            } else {
                app.notification.set('error', 'Contract Adjustment Reinstatement', 'Contract is not Cancelled');
            }
        }

        function ProceedContractReinstatement() {
            var adjustmentType = GetContractAdjustmentType('C_A_T_REINSTATEMENT');

            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            app.utils.inheritDataModel(self.ContractEntryModel, self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
            self.ContractAdjustmentModel.ContractAdjustmentType(adjustmentType.ComposedId);

            app.utils.ajax({
                url: '../../api/Reference/CreateContractAdjustment',
                type: 'POST',
                async: true,
                data: ko.toJSON(app.utils.cloneDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList)),
                dataType: 'json',
            }, function (response) {
                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Adjustment Reinstatement', response.Message);
                if (response.IsSuccess) {
                    //$('#ContractEntryModal').modal('hide');
                    app.dialog.close('#ContractEntryDialog');
                    $('#ReinstatementModal').modal('hide');
                    self.ContractDataTable.fnReloadAjax();
                }

            });
        }
        function CancelContractReinstatement() {
            $('#ReinstatementModal').modal('hide');
            app.utils.clearDataModel(self.ReinstatementModel, self.ReinstatementModel.ExceptionList);
        }
        function CheckLotAvailability() {
            app.utils.ajax({
                url: '../../api/Reference/GetLot',
                type: 'GET',
                async: false,
                data: { id: self.ContractEntryModel.Lot() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.LotStatusName == 'Available') {

                        var netTotalPrice = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceOne());

                        if (data.NetTotalPrice !== netTotalPrice) {
                            self.ReinstatementModel.IsAvailable(false);
                            self.ReinstatementModel.IsProcessing(false);
                            self.ReinstatementModel.IsNewPrice(true);
                        } else {
                            self.ReinstatementModel.IsAvailable(true);
                            self.ReinstatementModel.IsProcessing(false);
                            self.ReinstatementModel.IsNewPrice(false);
                        }

                    } else {
                        self.ReinstatementModel.IsAvailable(false);
                        self.ReinstatementModel.IsProcessing(false);
                        self.ReinstatementModel.IsNewPrice(false);
                    }



                }
            });
        }

        //#endregion

        //#region -- Change Lot Location Functions --

        function CancelChangeLotLocation() {
            app.dialog.close('#changeLotLocationMaintenance');
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;
        }

        function ChangeLotLocation() {
            //$('#ContractEntryModal').modal('hide');
            creditDebitMemoEntries = [];

            app.dialog.close('#ContractEntryDialog');
            app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 800);

            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            app.utils.clearDataModel(self.ChangeLotLocationModel, self.ChangeLotLocationModel.ExceptionList);
            app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);

            self.ChangeLotLocationModel.errors.showAllMessages(false);
            self.ContractAdjustmentModel.errors.showAllMessages(false);

            var netTotalPrice = parseFloat(self.ContractEntryModel.NetTotalPrice());
            var discountOne = self.ContractEntryModel.DiscountOne();
            var discountTwo = self.ContractEntryModel.DiscountTwo();
            var discount = parseFloat(discountOne.indexOf(',') != -1 ? discountOne.replace(',', '') : discountOne) + parseFloat(discountTwo.indexOf(',') != -1 ? discountTwo.replace(',', '') : discountTwo);
            var total = netTotalPrice - discount;
            self.ChangeLotLocationModel.CurrentLotName(self.ContractEntryModel.LotDescription());
            self.ChangeLotLocationModel.CurrentLotPrice(total.toCurrency(2, '.', ','));

            self.ChangeLotLocationModel.PaymentPlans(GetPaymentPlans());
            SetChangeLotLocation();
            GetChangeLotLocationContractAdjustmentType();
        }

        function EvaluateLotLocationValues(price) {
            var lotPriceValue = 0;
            var lotPrice = self.ContractEntryModel.TotalPriceAmount();
            parseFloat(lotPrice);
            lotPriceValue = lotPrice.indexOf(',') != -1 ? lotPrice.replace(',', '') : lotPrice;

            if (parseFloat(price) == parseFloat(lotPriceValue)) {

                self.ChangeLotLocationModel.IsNextButtonShown(false);
                nextButtonSamePrice = true;
                nextButtonDifferentPrice = false;
            }
            else if (parseFloat(price) != parseFloat(lotPriceValue)) {
                self.ChangeLotLocationModel.IsNextButtonShown(true);
                nextButtonSamePrice = false;
                nextButtonDifferentPrice = true;
            }
        }



        //#endregion

        //#region -- Contract Adjustement Function --

        function SaveItem() {
            if (self.ContractAdjustmentModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/CreateContractAdjustment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Adjustment', response.Message);
                        if (response.IsSuccess) {
                            app.dialog.close('#debitMemoEntryMaintenance');
                            self.ContractDataTable.fnReloadAjax();

                            console.log("SAVE TRIGGERED!");
                        }
                    }
                });
            } else {
                self.ContractAdjustmentModel.errors.showAllMessages();
            }
        }

        //#endregion

        //#region -- Debit Memo functions --

        function CancelDebitMemoEntry() {
            app.dialog.close('#debitMemoEntryMaintenance');
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;

        }

        function ShowDebitMemoEntryTransferOfRights() {
            //var debitMemoType = GetDebitMemoType('TORPF');
            GetDebitMemoTypes();
            SetDebitMemoEntryValues('Transfer of Rights');
            if (!app.utils.notNullOrUndefined(self.DebitMemoEntryModel.Date())) {
                self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            }
            app.dialog.load('Step 2 of 2: Debit Memo', '#debitMemoEntryMaintenance', 800);

        }

        function ShowDebitMemoEntryChangeLotLocation() {
            GetDebitMemoTypes();
            self.DebitMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            SetDebitMemoEntryValues('Change Lot Location');
            self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            app.dialog.load('Debit Memo(Optional)', '#debitMemoEntryMaintenance', 800);
        }

        function ShowDebitMemoEntry() {
            //var debitMemoType = GetDebitMemoType('RPF');
            GetDebitMemoTypes();
            self.DebitMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            self.DebitMemoEntryModel.ProspectId(self.ContractEntryModel.ProspectCode());
            self.DebitMemoEntryModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
            //self.DebitMemoEntryModel.DebitMemoType(debitMemoType.ComposedId);
            self.DebitMemoEntryModel.ProspectName(self.ContractEntryModel.ProspectName());
            //self.DebitMemoEntryModel.DebitMemoTypeDescription(debitMemoType.Description);
            self.DebitMemoEntryModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());

            self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            app.dialog.load('Debit Memo(Optional)', '#debitMemoEntryMaintenance', 800);
        }

        //#endregion

        //#region -- Credit Memo Functions --

        function CancelCreditMemoEntry() {
            app.dialog.close('#creditMemoEntryMaintenance');
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;
        }

        function ShowCreditMemoEntryChangeLotLocation() {
            //GetSumPreviousPayments();
            GetCreditMemoTypes();
            //var creditMemoType = GetCreditMemoType('PP');
            self.CreditMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            SetCreditMemoEntryValues();
            self.CreditMemoEntryModel.HasSkipCreditMemo(true);
            app.dialog.load('Credit Memo', '#creditMemoEntryMaintenance', 800);

            var creditMemoEntryDate = self.CreditMemoEntryModel.Date();
            var creditMemoEntryAmount = self.CreditMemoEntryModel.Amount();
            var creditMemoEntryRemarks = self.CreditMemoEntryModel.Remarks();

            if (app.utils.notNullOrUndefined(creditMemoEntryDate) && app.utils.notNullOrUndefined(creditMemoEntryAmount) && app.utils.notNullOrUndefined(creditMemoEntryRemarks)) {
                self.CreditMemoEntryModel.IsNextButtonShown(true);
            } else {
                self.CreditMemoEntryModel.IsNextButtonShown(false);
            }
        }

        function ShowCreditMemo() {
            var creditMemoType = GetCreditMemoType('RD');
            self.CreditMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());


            self.CreditMemoEntryModel.ProspectId(self.ContractEntryModel.ProspectCode());
            self.CreditMemoEntryModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
            self.CreditMemoEntryModel.ProspectName(self.ContractEntryModel.ProspectName());
            self.CreditMemoEntryModel.CreditMemoType(creditMemoType.ComposedId);
            self.CreditMemoEntryModel.CreditMemoTypeDescription(creditMemoType.Description);
            self.CreditMemoEntryModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());


            app.dialog.load('Credit Memo', '#creditMemoEntryMaintenance', 800);
            var creditMemoEntryDate = self.CreditMemoEntryModel.Date();
            var creditMemoEntryAmount = self.CreditMemoEntryModel.Amount();
            var creditMemoEntryRemarks = self.CreditMemoEntryModel.Remarks();


        }

        function SetCreditDebitMemoEntries(data, category) {
            var entry;
            entry =
                {
                    Category: category == 'CM' ? 'CM' : 'DM',
                    TypeId: category == 'CM' ? ParseId(data.CreditMemoType()) : ParseId(data.DebitMemoType()),
                    TypeKey: category == 'CM' ? ParseKey(data.CreditMemoType()) : ParseKey(data.DebitMemoType()),
                    ContractEntryId: ParseId(data.ContractEntry()),
                    ContractEntryKey: ParseKey(data.ContractEntry()),
                    Date: data.Date(),
                    Amount: data.Amount(),
                    Remarks: data.Remarks(),
                    Source: category == 'CM' ? 'Credit Memo' : 'Debit Memo',
                };
            creditDebitMemoEntries.push(entry);
            self.ContractAdjustmentModel.CreditDebitMemoEntries(creditDebitMemoEntries);
        }

        //#endregion

        //#region -- Public Functions --

        function GetPaymentPlanDetails(paymentPlan) {
            var currentPaymentPlan = paymentPlanCollection.first(function (element) {
                return element.PaymentPlan.Id === ParseId(paymentPlan) && element.PaymentPlan.Key === ParseKey(paymentPlan);
            });
            return currentPaymentPlan.PaymentPlanDetails;
        }


        function ValidatePaymentTermDetails(messages) {
            var isValid = true;
            var percentage = 0;
            var amount = 0;

            if (self.ContractEntryModel.IsPosted() == true && self.ContractEntryModel.ContractEntryIsEdit()) {
                return true;
            }

            $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                percentage = percentage + app.utils.toFloatNumber(element.PercentValue());
                var amountFormatted = element.Amount().toString().replace(/,/g, '');

                if (element.NumberOfInstallment() <= 0) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Number of Installment. Please Enter a number greater than zero.<li>'

                    messages.Message = messages.Message + message;
                    isValid = false;
                }

                if (element.PercentValue() <= 0 && !self.ReinstatementModel.IsReinstatement()) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Percentage. Please Enter a number greater than zero.<li>';


                    messages.Message = messages.Message + message;
                    isValid = false;
                }

                if (element.InterestRate() < 0) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Interest. Please Enter a number greater than or equal zero.<li>';

                    messages.Message = messages.Message + message;
                    isValid = false;
                }
                if (element.Interval() <= 0) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Interval. Please Enter a number greater than zero.<li>';


                    messages.Message = messages.Message + message;
                    isValid = false;
                }
                if (app.utils.toFloatNumber(amountFormatted) <= 0 && !self.ReinstatementModel.IsReinstatement()) {

                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Amount. Please Enter a number greater than zero.<li>';

                    messages.Message = messages.Message + message;
                    isValid = false;


                }

                //if (element.Amount().toString().indexOf(',') === -1) {
                //    amount += parseFloat(element.Amount());
                //} else {
                //    var amountToDecimal = element.Amount().replace(',', '');
                //    amount += parseFloat(amountToDecimal);
                //}

                amount += parseFloat(amountFormatted);
            });

            if (self.ContractEntryModel.EnableInputs()) {


                var ntpTwo = self.ContractEntryModel.NetTotalPriceTwo().toString().replace(/,/g, '');

                if (self.ReinstatementModel.IsReinstatement()) {
                    var reinstatementAmount = parseFloat(self.ReinstatementModel.TotalAmountPaid());
                    if (reinstatementAmount == 0) {
                        reinstatementAmount = parseFloat(self.ReinstatementModel.TempTotalAmountPaid())
                    }

                    if (amount != parseFloat(ntpTwo).toFixed(2)) {
                        amount = amount + reinstatementAmount;
                    }
                };

                if (parseFloat(ntpTwo) != amount) {

                    if (parseFloat(ntpTwo).toFixed(2) != amount.toFixed(2)) {
                        var message = '<li>Payment Detail Amount (' + amount.toCurrency() + ') is not equal to Net Total Price 2 (' + self.ContractEntryModel.NetTotalPriceTwo() + ').<li>';

                        messages.Message = messages.Message + message;
                        isValid = false;
                    }
                }
            }

            if (percentage < 100) {
                var message = '<li>Percentage is not equal to 100.Please input the correct percentage per Payment Term Detail<li>';

                messages.Message = messages.Message + message;
                isValid = false;
            }
            messages.Message = messages.Message + '</ul>';

            return isValid;
        }

        function GenerateTermAndBillingDetailsRestructure(paymentTerm, netTotalPrice, contractDate, isForSaving) {
            //modified Payment Terms and Billing Details for Viewing
            loadgrandtotal();
            var billingDetails = [];
            var paymentTerms = [];

            var ntp = app.utils.toFloatNumber(netTotalPrice);
            var balanceOriginal = ntp;
            var totalAmountPaid = 0.00;
            var paymentPlanDetails = GetPaymentPlanDetails(paymentTerm);
            var paymentPlanDetailsCollection = new Dinqyjs.Collection(paymentPlanDetails);
            var invoiceHeaders = GetInvoiceHeaders(self.ContractAdjustmentModel.ContractEntry(), 1);
            var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (element) {
                var date = new Date(element.DueDate);
                return date;
            }, function (element) {
                return element.Number;
            });;
            $.each(invoices.raw(), function (index, element) {
                var invoiceDetail = element.InvoiceDetails[0];
                var amountPaid = app.utils.toFloatNumber(invoiceDetail.AmountPaid);
                if (isForSaving == 0) {
                    var principal = app.utils.toFloatNumber(invoiceDetail.Principal);
                    balanceOriginal = balanceOriginal - principal;
                    invoiceDetail.Balance = balanceOriginal;
                    var transactionTypeCode;
                    if (element.Remarks == 'Interment Entry') {
                        transactionTypeCode = 'ITR';
                    } else if (element.Source == 'Debit Memo') {
                        transactionTypeCode = 'DM';
                    } else if (element.Source == 'Credit Memo') {
                        transactionTypeCode = 'CM';
                    } else {
                        transactionTypeCode = element.TransactionTypeCode;
                    }
                    if (amountPaid != 0) {
                        var detail =
                        {
                            Id: element.Id,
                            CompositeKey: element.Key,
                            ComposedId: element.ComposedId,
                            Number: invoiceDetail.SequenceNumber,
                            DueDate: ko.observable(app.utils.formatDate(element.DueDate)),
                            Amortization: ko.observable(invoiceDetail.Amount),
                            AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                            Interest: ko.observable(invoiceDetail.Interest),
                            InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                            Principal: ko.observable(invoiceDetail.Principal),
                            PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                            Balance: ko.observable(invoiceDetail.Balance),
                            BalanceString: ko.observable(invoiceDetail.Balance.toCurrency(2, '.', ',')),
                            AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                            AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
                            PaymentTermDetailId: ko.observable(element.PaymentTermDetail.Id),
                            PaymentTermDetailKey: ko.observable(element.PaymentTermDetail.Key),
                            ContractEntry: ko.observable(element.ContractEntry),
                            TransactionTypeCode: ko.observable(transactionTypeCode)
                        };
                        billingDetails.push(detail);
                    }
                }
                totalAmountPaid += amountPaid;
            });



            var firstItem = 1;
            var lastDate = contractDate;
            var collection = paymentPlanDetailsCollection.ascending(function (element) {
                return element.DisplayOrder;
            });
            ntp = ntp - app.utils.toFloatNumber(totalAmountPaid);
            var balance = ntp;

            collection.each(function (element, index) {
                var paymentTermDetail = {
                    Id: UUID.generate(),
                    CompositeKey: moment().format('YYYYMMDD'),
                    Amount: (element.PercentValue / 100) * ntp,
                    Amount: (element.PercentValue / 100) * ntp,
                    AmountString: ((element.PercentValue / 100) * ntp).toCurrency(2, '.', ','),
                    NumberOfInstallment: element.NumberOfInstallment,
                    InterestRate: element.InterestRate,
                    Interval: element.Interval,
                    PaymentPlanBase: element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key,
                    PaymentPlanBaseId: element.PaymentPlanBase.Id,
                    PaymentPlanBaseKey: element.PaymentPlanBase.Key,
                    PaymentPlanBaseName: element.PaymentPlanBaseName,
                    PaymentPlanDetailId: element.Id,
                    PaymentPlanDetailKey: element.Key,
                    TransactionTypeCode: element.TransactionTypeCode,
                    PercentValue: element.PercentValue,
                    DisplayOrder: element.DisplayOrder,
                    TransactionType: element.TransactionType.Id + '_' + element.TransactionType.Key,
                    TransactionTypeId: element.TransactionType.Id,
                    TransactionTypeKey: element.TransactionType.Key,
                    TransactionTypeCode: element.TransactionTypeCode,
                }

                if (firstItem === 1) {
                    paymentTermDetail.StartDate = ko.observable(contractDate);
                } else {
                    date = lastDate;
                    var endDateOfTheMonth = moment(date).clone().endOf('month').date();
                    switch (element.PaymentPlanBaseName) {
                        case "Daily":
                            paymentTermDetail.StartDate = ko.observable(endDateOfTheMonth === moment(date).date() ? moment(date).startOf('month').format('MM/DD/YYYY') : moment(date).add(1, 'days').format('MM/DD/YYYY'));
                            break;
                        case "Monthly":
                            var endDateOfNextMonth = moment(date).add(1, 'months').endOf('month').date();
                            if (endDateOfNextMonth < endDateOfTheMonth) {
                                paymentTermDetail.StartDate = ko.observable(moment(date).date(endDateOfNextMonth).format('MM/DD/YYYY'));
                            }
                            else {
                                paymentTermDetail.StartDate = ko.observable(moment(date).add(1, 'months').format('MM/DD/YYYY'));
                            }
                            break;
                    }
                }

                var rate = ((paymentTermDetail.InterestRate / 100) / 12);
                var nper = paymentTermDetail.NumberOfInstallment;
                var pv = paymentTermDetail.Amount;
                var pmt = paymentTermDetail.InterestRate === 0 ? (paymentTermDetail.Amount / paymentTermDetail.NumberOfInstallment) : app.utils.pmt(rate, nper, pv);

                for (var x = 0; x < paymentTermDetail.NumberOfInstallment; x++) {
                    var interest = pv * rate;
                    var principal = pmt - interest;
                    pv = pv - principal;
                    balance = balance - principal;
                    var assumedBalance = Math.abs(balance);
                    var amountPaid = 0.00;
                    var billingDetail = {
                        Id: UUID.generate(),
                        CompositeKey: moment().format('YYYYMMDD'),
                        Number: x + 1,
                        TransactionTypeCode: element.TransactionTypeCode,
                        Amortization: pmt,
                        AmortizationString: pmt.toCurrency(2, '.', ','),
                        Balance: assumedBalance,
                        BalanceString: assumedBalance.toCurrency(2, '.', ','),
                        Interest: interest,
                        InterestString: interest.toCurrency(2, '.', ','),
                        Principal: principal,
                        PrincipalString: principal.toCurrency(2, '.', ','),
                        AmountPaid: 0.00,
                        AmountPaidString: amountPaid.toCurrency(2, '.', ','),
                        PaymentTermDetailId: paymentTermDetail.Id,
                        PaymentTermDetailKey: paymentTermDetail.CompositeKey,
                        DisplayOrder: paymentTermDetail.DisplayOrder
                    }

                    var billingDueDate = new Date();

                    switch (x) {
                        case 0:
                            billingDueDate = paymentTermDetail.StartDate(contractDate);
                            break;
                        case 1:
                            switch (element.PaymentPlanBaseName) {
                                case 'Daily':
                                    billingDueDate = moment(lastDate).add((x + element.Interval) - 1, 'days');
                                    break;
                                case 'Monthly':
                                    var date = moment(lastDate).add((x + element.Interval) - 1, 'months').format();
                                    var endDay = moment(date).endOf('month').date();
                                    var dayOfStartDate = moment(paymentTermDetail.StartDate()).date();

                                    if (endDay < dayOfStartDate) {
                                        billingDueDate = moment(date).date(endDay);
                                    }
                                    else {
                                        billingDueDate = moment(date).date(dayOfStartDate);
                                    }
                                    break;
                            }
                            break;
                        default:
                            switch (element.PaymentPlanBaseName) {
                                case "Daily":
                                    billingDueDate = moment(lastDate).add(element.Interval, 'days');
                                    break;
                                case "Monthly":
                                    var date = moment(lastDate).add(element.Interval, 'months');
                                    var endDay = moment(lastDate).add(element.Interval, 'months').endOf('month').date();
                                    var dayOfStartDate = moment(paymentTermDetail.StartDate()).date();

                                    if (endDay < dayOfStartDate) {
                                        billingDueDate = moment(date).date(endDay);
                                    }
                                    else {
                                        billingDueDate = moment(date).date(dayOfStartDate);
                                    }
                                    //billingDueDate = lastDate.AddMonths(item.Interval);
                                    break;
                            }
                            break;
                    }

                    billingDetail.DueDate = app.utils.formatDate(billingDueDate);

                    lastDate = billingDueDate;
                    billingDetails.push(billingDetail);

                }

                paymentTerms.push(paymentTermDetail);
                firstItem++;
            });

            self.ContractAdjustmentModel.PaymentTermDetails(paymentTerms);
            self.ContractAdjustmentModel.BillingDetails(billingDetails);
        }

        function GenerateTermAndBillingDetails(paymentTerm, netTotalPrice, contractDate, contractEntry, isPosted) {
            if (!isLotDataLoaded) return;
            if (!app.utils.notNullOrUndefined(isPosted)) isPosted = 0;
            var ntp = app.utils.toFloatNumber(netTotalPrice);
            var paymentPlanDetails = GetPaymentPlanDetails(paymentTerm);
            var paymentPlanDetailsCollection = new Dinqyjs.Collection(paymentPlanDetails);

            //Untouched or Unmogeneratediefied Payment Terms and Billing/Invoices
            var paymentTermDetails = null;
            var invoiceHeaders = null;

            //modified Payment Terms and Billing Details for Viewing
            var billingDetails = [];
            var paymentTerms = [];

            if (app.utils.notNullOrUndefined(contractEntry)) {
                invoiceHeaders = GetInvoiceHeaders(contractEntry, isPosted);
                paymentTermDetails = GetPaymentTermDetails(contractEntry, isPosted);
                invoiceHeadersCollection = invoiceHeaders;
            }

            if (app.utils.notNullOrUndefined(invoiceHeaders) && app.utils.notNullOrUndefined(paymentTermDetails)) {

                var paymentTermsCollection = new Dinqyjs.Collection(paymentTermDetails).ascending(function (element) {
                    if (element.DisplayOrder == 0) {
                        var date = new Date(element.StartDate);
                        return date;
                    } else {
                        return element.DisplayOrder;
                    }
                });

                var balance = ntp;

                $.each(paymentTermsCollection.raw(), function (index, element) {

                    var detail =
                    {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        ComposedId: element.ComposedId,
                        PurchaseAgreementNumber: ko.observable(),
                        PercentValue: ko.observable(element.PercentValue),
                        PercentValueString: ko.observable(element.PercentValue.toCurrency(2, '.', ',') + ' %'),
                        Interval: ko.observable(element.Interval),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Amount: ko.observable(element.Amount),
                        AmountString: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                        StartDate: ko.observable(app.utils.formatDate(element.StartDate)),
                        PaymentPlanDetailBaseId: ko.observable(element.PaymentPlanDetailBase.Id),
                        PaymentPlanDetailBaseKey: ko.observable(element.PaymentPlanDetailBase.Key),
                        PaymentPlanDetailBaseName: ko.observable(element.PaymentPlanDetailBaseName),
                        PaymentPlanDetailId: ko.observable(element.PaymentPlanDetail.Id),
                        PaymentPlanDetailKey: ko.observable(element.PaymentPlanDetail.Key),
                        PaymentPlanDetailTransactionTypeCode: ko.observable(element.PaymentPlanDetailTransactionTypeCode)
                    };

                    paymentTerms.push(detail);


                    var rate = ((element.InterestRate / 100) / 12);
                    var nper = element.NumberOfInstallment;
                    var pv = element.Amount;
                    var pmt = element.InterestRate === 0 ? (element.Amount / element.NumberOfInstallment) : app.utils.pmt(rate, nper, pv);

                    var invoices = new Dinqyjs.Collection(invoiceHeaders).where(function (e) {
                        return e.PaymentTermDetail.Id == element.Id || e.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000';
                    }).ascending(function (e) {
                        var date = new Date(e.DueDate);
                        return date;
                    }, function (e) {
                        return e.Number;
                    });

                    $.each(invoices.raw(), function (i, item) {
                        var invoiceDetail = item.InvoiceDetails[0];
                        var transactionTypeCode;
                        if (item.Remarks == 'Interment Entry') {
                            transactionTypeCode = 'ITR';
                        } else if (item.Source == 'Debit Memo') {
                            transactionTypeCode = 'DM';
                        } else {
                            transactionTypeCode = item.TransactionTypeCode;
                            var interest = pv * rate;
                            var principal = pmt - interest;
                            pv = pv - principal;
                            balance = balance - principal;
                            var assumedBalance = Math.abs(balance);
                            invoiceDetail.Balance = balance;
                        }

                        detail =
                            {
                                Id: item.Id,
                                CompositeKey: item.Key,
                                ComposedId: item.ComposedId,
                                Number: invoiceDetail.SequenceNumber,
                                DueDate: ko.observable(app.utils.formatDate(item.DueDate)),
                                Amortization: ko.observable(invoiceDetail.Amount),
                                AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                                Interest: ko.observable(invoiceDetail.Interest),
                                InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                                Principal: ko.observable(invoiceDetail.Principal),
                                PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                                Balance: item.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000' ? ko.observable(invoiceDetail.Amount) : ko.observable(invoiceDetail.Balance),
                                BalanceString: item.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000' ? ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')) : ko.observable(assumedBalance.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                                AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
                                PaymentTermDetailId: ko.observable(item.PaymentTermDetail.Id),
                                PaymentTermDetailKey: ko.observable(item.PaymentTermDetail.Key),
                                ContractEntry: ko.observable(item.ContractEntry),
                                TransactionTypeCode: ko.observable(transactionTypeCode)
                            };


                        billingDetails.push(detail);
                    });
                });

            } else {

                var balance = ntp;

                var firstItem = 1;
                var lastDate = new Date();
                var collection = paymentPlanDetailsCollection.ascending(function (element) {
                    return element.DisplayOrder;
                });
                collection.each(function (element, index) {
                    var id = UUID.generate();
                    var paymentTermDetail = {
                        Id: id,
                        CompositeKey: moment().format('YYYYMMDD'),
                        Amount: (element.PercentValue / 100) * ntp,
                        AmountString: ((element.PercentValue / 100) * ntp).toCurrency(2, '.', ','),
                        NumberOfInstallment: element.NumberOfInstallment,
                        InterestRate: element.InterestRate,
                        Interval: element.Interval,
                        PaymentPlanDetailBaseId: element.PaymentPlanBase.Id,
                        PaymentPlanDetailBaseKey: element.PaymentPlanBase.Key,
                        PaymentPlanDetailBaseName: element.PaymentPlanBaseName,
                        PaymentPlanDetailId: element.Id,
                        PaymentPlanDetailKey: element.Key,
                        PaymentPlanDetailTransactionTypeCode: element.TransactionTypeCode,
                        PercentValue: element.PercentValue,
                        DisplayOrder: element.DisplayOrder
                    }

                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {

                        var details = new Dinqyjs.Collection(billingDetails);

                        var date = lastDate;

                        var endDateOfTheMonth = moment(date).clone().endOf('month').date();;

                        switch (element.PaymentPlanBaseName) {
                            case "Daily":
                                paymentTermDetail.StartDate = ko.observable(endDateOfTheMonth === moment(date).date() ? moment(date).startOf('month').format('MM/DD/YYYY') : moment(date).add(1, 'days').format('MM/DD/YYYY'));

                                break;
                            case "Monthly":
                                var endDateOfNextMonth = moment(date).add(1, 'months').endOf('month').date();

                                if (endDateOfNextMonth < endDateOfTheMonth) {

                                    paymentTermDetail.StartDate = ko.observable(moment(date).date(endDateOfNextMonth).format('MM/DD/YYYY'));
                                }
                                else {
                                    paymentTermDetail.StartDate = ko.observable(moment(date).add(1, 'months').format('MM/DD/YYYY'));

                                }

                                break;
                        }
                    }

                    var rate = ((paymentTermDetail.InterestRate / 100) / 12);
                    var nper = paymentTermDetail.NumberOfInstallment;
                    var pv = paymentTermDetail.Amount;
                    var pmt = paymentTermDetail.InterestRate === 0 ? (paymentTermDetail.Amount / paymentTermDetail.NumberOfInstallment) : app.utils.pmt(rate, nper, pv);

                    for (var x = 0; x < paymentTermDetail.NumberOfInstallment; x++) {
                        var interest = pv * rate;
                        var principal = pmt - interest;
                        pv = pv - principal;
                        balance = balance - principal;
                        var assumedBalance = Math.abs(balance);
                        var amountPaid = 0.00;
                        var billingDetail = {
                            Id: UUID.generate(),
                            CompositeKey: moment().format('YYYYMMDD'),
                            Number: x + 1,
                            TransactionTypeCode: element.TransactionTypeCode,
                            Amortization: pmt,
                            AmortizationString: pmt.toCurrency(2, '.', ','),
                            Balance: assumedBalance,
                            BalanceString: assumedBalance.toCurrency(2, '.', ','),
                            Interest: interest,
                            InterestString: interest.toCurrency(2, '.', ','),
                            Principal: principal,
                            PrincipalString: principal.toCurrency(2, '.', ','),
                            AmountPaid: 0.00,
                            AmountPaidString: amountPaid.toCurrency(2, '.', ','),
                            PaymentTermDetailId: paymentTermDetail.Id,
                            PaymentTermDetailKey: paymentTermDetail.CompositeKey,
                            DisplayOrder: paymentTermDetail.DisplayOrder
                        }

                        var billingDueDate = new Date();

                        switch (x) {
                            case 0:
                                billingDueDate = paymentTermDetail.StartDate();
                                break;
                            case 1:
                                switch (element.PaymentPlanBaseName) {
                                    case 'Daily':
                                        billingDueDate = moment(lastDate).add((x + element.Interval) - 1, 'days');
                                        break;
                                    case 'Monthly':
                                        var date = moment(lastDate).add((x + element.Interval) - 1, 'months').format();
                                        var endDay = moment(date).endOf('month').date();
                                        var dayOfStartDate = moment(paymentTermDetail.StartDate()).date();

                                        if (endDay < dayOfStartDate) {
                                            billingDueDate = moment(date).date(endDay);
                                        }
                                        else {
                                            billingDueDate = moment(date).date(dayOfStartDate);
                                        }
                                        break;
                                }
                                break;
                            default:
                                switch (element.PaymentPlanBaseName) {
                                    case "Daily":
                                        billingDueDate = moment(lastDate).add(element.Interval, 'days');
                                        break;
                                    case "Monthly":
                                        var date = moment(lastDate).add(element.Interval, 'months');
                                        var endDay = moment(lastDate).add(element.Interval, 'months').endOf('month').date();
                                        var dayOfStartDate = moment(paymentTermDetail.StartDate()).date();

                                        if (endDay < dayOfStartDate) {
                                            billingDueDate = moment(date).date(endDay);
                                        }
                                        else {
                                            billingDueDate = moment(date).date(dayOfStartDate);
                                        }
                                        //billingDueDate = lastDate.AddMonths(item.Interval);
                                        break;
                                }
                                break;
                        }

                        billingDetail.DueDate = app.utils.formatDate(billingDueDate);
                        lastDate = billingDueDate;
                        billingDetails.push(billingDetail);

                    }

                    paymentTerms.push(paymentTermDetail);
                    firstItem++;
                });
            }


            //var bds = new Dinqyjs.Collection(billingDetails).ascending(function (element) {
            //    var date = new Date(element.DueDate());
            //    return date;
            //}, function (element) {
            //    return element.Number;

            //});

            //self.ContractEntryModel.PaymentTermDetails(paymentTerms);
            //self.ContractEntryModel.BillingDetails(bds.raw());
            self.ContractEntryModel.PaymentTermDetails(paymentTerms);
            self.ContractEntryModel.BillingDetails(billingDetails);

        }

        function GenerateTermAndBillingDetailsChangingPaymentPlan(paymentTerm, netTotalPrice, contractDate) {
            if (!isLotDataLoaded) return;
            var totalAmountPaid = 0.00;
            var contractEntry = self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key();
            var ntp = app.utils.toFloatNumber(netTotalPrice);
            var paymentPlanDetails = GetPaymentPlanDetails(paymentTerm);
            var paymentPlanDetailsCollection = new Dinqyjs.Collection(paymentPlanDetails);
            var invoiceHeaders = GetInvoiceHeaders(contractEntry, 1);
            var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (element) {
                var date = new Date(element.DueDate);
                return date;
            }, function (element) {
                return element.Number;
            });

            $.each(invoices.raw(), function (index, element) {
                var invoiceDetail = element.InvoiceDetails[0];
                var amountPaid = app.utils.toFloatNumber(invoiceDetail.AmountPaid);
                totalAmountPaid += amountPaid;
            });

            ntp = ntp - app.utils.toFloatNumber(totalAmountPaid);
            //modified Payment Terms and Billing Details for Viewing
            var billingDetails = [];
            var paymentTerms = [];

            var balance = ntp;
            var firstItem = 1;
            var lastDate = contractDate;
            var collection = paymentPlanDetailsCollection.ascending(function (element) {
                return element.DisplayOrder;
            });
            collection.each(function (element, index) {
                var id = UUID.generate();
                var amount = (element.PercentValue / 100) * balance;
                var paymentTermDetail = {
                    Id: id,
                    CompositeKey: moment().format('YYYYMMDD'),
                    Amount: ko.observable(amount.toCurrency()),
                    NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                    InterestRate: ko.observable(element.InterestRate),
                    Interval: ko.observable(element.Interval),
                    PaymentPlanBaseName: ko.observable(element.PaymentPlanBaseName),
                    PaymentPlanBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                    PaymentPlanBaseId: ko.observable(element.PaymentPlanBase.Id),
                    PaymentPlanBaseKey: ko.observable(element.PaymentPlanBase.Key),
                    PaymentPlanDetail: element.Id + '_' + element.Key,
                    PaymentPlanDetailId: element.Id,
                    PaymentPlanDetailKey: element.Key,
                    PercentValue: ko.observable(element.PercentValue),
                    TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                    TransactionTypeId: ko.observable(element.TransactionType.Id),
                    TransactionTypeKey: ko.observable(element.TransactionType.Key),
                    TransactionTypeCode: ko.observable(element.TransactionTypeCode),
                    DisplayOrder: element.DisplayOrder,
                    Remove: function (e) {
                        self.ContractEntryModel.PaymentTermDetails.destroy(this);
                        self.ContractEntryModel.PaymentTermDetails.remove(e);
                        hasGenerated = false;
                        loadgrandtotal();
                    }
                }

                paymentTermDetail.NumberOfInstallment.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                        SetNewStartDates(paymentTermDetail);
                    }

                });
                paymentTermDetail.InterestRate.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                    }

                });
                paymentTermDetail.Interval.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        hasGenerated = false;
                        SetNewStartDates(paymentTermDetail);
                    }

                });

                paymentTermDetail.PercentValue.subscribe(function (e) {
                    if (app.utils.notNullOrUndefined(e)) {
                        var percentValue = app.utils.toFloatNumber(e);
                        var amount = netTotalPrice * (percentValue / 100);

                        paymentTermDetail.Amount(amount);
                        hasGenerated = false;
                    }
                });

                paymentTermDetail.PaymentPlanBase.subscribe(function (base) {
                    if (app.utils.notNullOrUndefined(base)) {
                        var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                            return e.ComposedId === base
                        });


                        paymentTermDetail.PaymentPlanBaseName(paymentPlanBase.Name);
                        paymentTermDetail.PaymentPlanBaseId(paymentPlanBase.Id);
                        paymentTermDetail.PaymentPlanBaseKey(paymentPlanBase.Key);
                        SetNewStartDates(paymentTermDetail);
                        hasGenerated = false;
                    }
                });

                paymentTermDetail.TransactionType.subscribe(function (base) {
                    if (app.utils.notNullOrUndefined(base)) {

                        var transactionType = transactionTypeCollection.first(function (e) {
                            return e.ComposedId === base
                        });

                        paymentTermDetail.TransactionTypeCode(transactionType.Code);
                        paymentTermDetail.TransactionTypeId(transactionType.Id);
                        paymentTermDetail.TransactionTypeKey(transactionType.Key);
                        hasGenerated = false;
                    }
                });

                if (firstItem === 1) {
                    paymentTermDetail.StartDate = ko.observable(contractDate);
                } else {
                    var date = lastDate;

                    switch (paymentTermDetail.PaymentPlanBaseName()) {
                        case "Daily":
                            paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY'));
                            break;
                        case "Monthly":
                            paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY'));
                            break;
                    }
                }

                var rate = ((paymentTermDetail.InterestRate / 100) / 12);
                var nper = paymentTermDetail.NumberOfInstallment;
                var pv = paymentTermDetail.Amount;
                var pmt = paymentTermDetail.InterestRate === 0 ? (paymentTermDetail.Amount / paymentTermDetail.NumberOfInstallment) : app.utils.pmt(rate, nper, pv);

                for (var x = 0; x < paymentTermDetail.NumberOfInstallment() ; x++) {
                    var billingDueDate = new Date();

                    var element = paymentTermDetail;
                    switch (x) {
                        case 0:
                            billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                            break;
                        default:
                            switch (element.PaymentPlanBaseName()) {
                                case "Daily":
                                    var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                    billingDueDate = moment(lastDate).add(x + interval, 'days');

                                    break;
                                case "Monthly":
                                    var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                    var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                    billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                    break;
                            }
                            break;
                    }
                    lastDate = app.utils.formatDate(billingDueDate);
                }

                paymentTermDetail.StartDate.subscribe(function (base) {
                    if (app.utils.notNullOrUndefined(base)) {
                        SetNewStartDates(paymentTermDetail);
                    }
                });

                paymentTerms.push(paymentTermDetail);
                firstItem++;
            });


            self.ContractEntryModel.PaymentTermDetails(paymentTerms);
            hasGenerated = false;

            $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                var lastDate = element.StartDate();
                var rate = ((element.InterestRate() / 100) / 12);
                var nper = element.NumberOfInstallment();
                var pv = app.utils.toFloatNumber(element.Amount());
                var pmt = element.InterestRate() === 0 ? (pv / element.NumberOfInstallment()) : app.utils.pmt(rate, nper, pv);
                for (var x = 0; x < element.NumberOfInstallment() ; x++) {
                    var interest = pv * rate;
                    var principal = pmt - interest;
                    pv = pv - principal;
                    balance = balance - principal;
                    var assumedBalance = Math.abs(balance);
                    var amountPaid = 0.00;
                    var billingDetail = {
                        Id: UUID.generate(),
                        CompositeKey: moment().format('YYYYMMDD'),
                        Number: x + 1,
                        TransactionTypeCode: element.TransactionTypeCode,
                        Amortization: pmt,
                        AmortizationString: pmt.toCurrency(2, '.', ','),
                        Balance: assumedBalance,
                        BalanceString: assumedBalance.toCurrency(2, '.', ','),
                        Interest: interest,
                        InterestString: interest.toCurrency(2, '.', ','),
                        Principal: principal,
                        PrincipalString: principal.toCurrency(2, '.', ','),
                        AmountPaid: 0.00,
                        AmountPaidString: amountPaid.toCurrency(2, '.', ','),
                        PaymentTermDetailId: element.Id,
                        PaymentTermDetailKey: element.CompositeKey,
                        DisplayOrder: element.DisplayOrder
                    }

                    var billingDueDate = new Date();
                    switch (x) {
                        case 0:
                            billingDueDate = element.StartDate();

                            break;
                        default:
                            switch (element.PaymentPlanBaseName()) {
                                case "Daily":
                                    var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                    billingDueDate = moment(lastDate).add(x + interval, 'days');

                                    break;
                                case "Monthly":
                                    var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                    var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                    billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                    break;
                            }
                            break;
                    }

                    billingDetail.DueDate = app.utils.formatDate(billingDueDate);
                    lastDate = app.utils.formatDate(billingDueDate);
                    billingDetails.push(billingDetail);
                }

                self.ContractEntryModel.BillingDetails(billingDetails);
            });

            hasGenerated = true;
        }

        //Get Invoice Headers using Contract Entry Id & Key
        function GetInvoiceHeaders(sourceId, isPosted) {
            var item = null;
            if (!app.utils.notNullOrUndefined(isPosted)) isPosted = 0;
            app.utils.ajax({
                url: '../../api/Reference/GetInvoiceHeadersBySource',
                type: 'GET',
                async: false,
                data: { source: sourceId, isPosted: isPosted },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    item = data;

                }
            });
            return item;
        }

        //Get Payment Term Detail using ContractEntry Id & Key
        function GetPaymentTermDetails(sourceId, isPosted) {
            var item = null;
            var url = null;
            if (isPosted) {
                url = '../../api/Reference/GetPaymentTermDetailByContractEntry';
            } else {
                url = '../../api/Reference/GetPaymentTermDetailByDraftContractEntry';
            }

            app.utils.ajax({
                url: url,
                type: 'GET',
                async: false,
                data: { contractEntry: sourceId },
                dataType: 'json',
            }, function (data) {

                if (app.utils.notNullOrUndefined(data)) {

                    item = data;

                }
            });

            return item;
        }

        function SetCreditMemoEntryValues() {
            self.CreditMemoEntryModel.ProspectId(self.ContractEntryModel.ProspectCode());
            self.CreditMemoEntryModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
            self.CreditMemoEntryModel.ProspectName(self.ContractEntryModel.ProspectName());
            //self.CreditMemoEntryModel.CreditMemoType(creditMemoType.ComposedId);
            //self.CreditMemoEntryModel.CreditMemoTypeDescription(creditMemoType.Description);
            self.CreditMemoEntryModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());

            self.CreditMemoEntryModel.Date(moment().format('MM/DD/YYYY'));

        }

        function SetDebitMemoEntryValues(type) {

            if (type == "Change Lot Location") {
                self.DebitMemoEntryModel.ProspectId(self.ContractEntryModel.ProspectCode());
                self.DebitMemoEntryModel.ProspectName(self.ContractEntryModel.ProspectName());
                self.DebitMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            }
            self.DebitMemoEntryModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
            self.DebitMemoEntryModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());

        }

        function AddItem(prospect) {
            //$('#ContractEntryModal').modal('show');

            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);


            self.ContractEntryModel.errors.showAllMessages(false);
            //self.ContractEntryModel.ProspectCode('PR1-PS0000001');
            GetCurrentNumberSeries();
            if (app.utils.notNullOrUndefined(prospect)) {
                self.ContractEntryModel.Prospect(prospect.ComposedId);
                self.ContractEntryModel.ProspectName(prospect.Fullname);

            }

            self.ContractEntryModel.isGenerateVisible(true);
            self.ContractEntryModel.IsCreate(true);
            self.ContractEntryModel.ContractEntryIsEdit(false);
            self.ContractEntryModel.IsView(false);
            self.ContractEntryModel.IsContractAdjustment(false);
            self.ContractEntryModel.EnableInputs(EnableDisableInput(self.ContractEntryModel.IsView(), self.ContractEntryModel.IsContractAdjustment()));



            self.ContractEntryModel.ContractDate(moment().format('MM/DD/YYYY'));
            self.ContractEntryModel.IsPosted(0);
            self.ContractEntryModel.McfReserved(0);
            self.ContractEntryModel.VatAccrued(0);
            self.ContractEntryModel.DiscountOne(0);
            self.ContractEntryModel.DiscountTwo(0);
            self.ContractEntryModel.NetTotalPriceOne(0);
            self.ContractEntryModel.NetTotalPriceTwo(0);


            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
        }

        function CreateItem() {
            //$('#ContractEntryModal').modal('show');

            app.dialog.load('Contract Entry Form', '#tempContractDialog', viewportWidth, viewportHeight);
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);


            self.ContractEntryModel.errors.showAllMessages(false);
            GetCurrentNumberSeries();


            self.ContractEntryModel.isGenerateVisible(true);
            self.ContractEntryModel.IsCreate(true);
            self.ContractEntryModel.ContractEntryIsEdit(false);
            self.ContractEntryModel.IsView(false);
            self.ContractEntryModel.IsContractAdjustment(false);
            self.ContractEntryModel.EnableInputs(EnableDisableInput(self.ContractEntryModel.IsView(), self.ContractEntryModel.IsContractAdjustment()));



            self.ContractEntryModel.ContractDate(moment().format('MM/DD/YYYY'));
            self.ContractEntryModel.IsPosted(0);
            self.ContractEntryModel.McfReserved(0);
            self.ContractEntryModel.VatAccrued(0);
            self.ContractEntryModel.DiscountOne(0);
            self.ContractEntryModel.DiscountTwo(0);
            self.ContractEntryModel.NetTotalPriceOne(0);
            self.ContractEntryModel.NetTotalPriceTwo(0);


            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
        }

        function SaveContractEntry() {

            console.log("save triggerd");
            var url;
            if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryModel.ContractEntryIsEdit() == false) {
                url = '../../api/Reference/CreateDraftContractEntry';
            } else if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryModel.ContractEntryIsEdit()) {
                url = '../../api/Reference/UpdateDraftContractEntry';
                console.log("DRAFT CONTRACT ENTRY TRIGGERD!");
            } else if (self.ContractEntryModel.IsPosted() == true && self.ContractEntryModel.ContractEntryIsEdit()) {
                url = '../../api/Reference/UpdateContractEntry';
                console.log("UPDATE CONTRACT ENTRY API!");
            } else {
                url = '../../api/Reference/CreateDraftContractEntry';
            }

            if (self.ContractEntryModel.IsPurchaseAgreementNumberEnabled()) {

                self.ContractEntryModel.PurchaseAgreementNumber(self.ContractEntryModel.PAPrefix() + self.ContractEntryModel.PurchaseAgreementNumberSeries() + ' ' + self.ContractEntryModel.LandOwnerCode());


            }
            var message = { IsMessage: true, Message: null };
            message.Message = '<ul>';
            if (self.ContractEntryModel.isValid() && hasGenerated && ValidatePaymentTermDetails(message)) {
                if (self.ReinstatementModel.IsReinstatement()) {
                    ProceedContractReinstatement();
                } else {
                    app.utils.ajax({
                        url: url,
                        type: 'POST',
                        async: true,
                        data: ko.toJSON(app.utils.cloneDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList)),
                        dataType: 'json',
                    }, function (response) {
                        if (app.utils.notNullOrUndefined(response)) {

                            if (response.IsSuccess) {

                                app.dialog.close('#ContractEntryDialog');
                                self.ContractEntryModel.errors.showAllMessages(false);

                                //$('#ContractEntryModal').modal('hide');
                                self.ContractEntryModel.IsCreate(false);
                                app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                                self.ContractDataTable.fnReloadAjax();
                                self.ReinstatementModel.IsReinstatement(false);
                            }
                            //app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract Entry', response.Message);
                            var messages = '<ul><li>' + response.Message + '</li>';
                            if (app.utils.notNullOrUndefined(response.PurchaseAgreementNumber) && response.IsSuccess) {
                                messages = messages + '<li>P.A No. : ' + response.PurchaseAgreementNumber + '</li>';
                            }
                            messageModel.Notify(response.IsSuccess ? 'success' : 'error', '<ul>Saving Contract Entry', messages + '</ul>');


                        }
                    });
                }
            } else if (!self.ContractEntryModel.isValid()) {
                self.ContractEntryModel.errors.showAllMessages();
            } else if (!hasGenerated) {
                messageModel.Notify('warning', 'Contract Entry', '<ul><li>Please Generate Billing Details First.</li></ul>');

            } else {
                messageModel.Notify('warning', 'Contract Entry', message.Message);
            }

        }

        function SaveTempContract() {
            var url = '../../api/Reference/CreateTempContract';

            var message = { IsMessage: true, Message: null };
            message.Message = '<ul>';

            self.ContractEntryModel.PaymentTermDetails([]);
            self.ContractEntryModel.BillingDetails([]);
            self.ContractEntryModel.ProspectCode('TEMP_PROSPECT');
            self.ContractEntryModel.AgentName('OFFICE');

            var prospect = self.ContractEntryModel.Prospect();
            var lot = self.ContractEntryModel.Lot();

            if (app.utils.notNullOrUndefined(prospect) && app.utils.notNullOrUndefined(lot)) {
                app.utils.ajax({
                    url: url,
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        if (response.IsSuccess) {

                            app.dialog.close('#tempContractDialog');
                            self.ContractEntryModel.errors.showAllMessages(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                        }
                        //app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract Entry', response.Message);
                        var messages = '<ul><li>' + response.Message + '</li>';
                        if (app.utils.notNullOrUndefined(response.PurchaseAgreementNumber) && response.IsSuccess) {
                            messages = messages + '<li>P.A No. : ' + response.PurchaseAgreementNumber + '</li>';
                        }
                        messageModel.Notify(response.IsSuccess ? 'success' : 'error', '<ul>Saving Contract Entry', messages + '</ul>');


                    }
                });
            } else {
                self.ContractEntryModel.errors.showAllMessages()
            }




        }

        function PostContractEntry() {

            if (self.ContractEntryModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/CreateContractEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        //app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract- Posting', response.Message);

                        if (response.IsSuccess) {

                            app.dialog.close('#ContractEntryDialog');

                            //$('#ContractEntryModal').modal('hide');
                            self.ContractEntryModel.IsCreate(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                        }
                        var messages = '<ul><li>' + response.Message + '</li>';
                        if (app.utils.notNullOrUndefined(response.PurchaseAgreementNumber) && response.IsSuccess) {
                            messages = messages + '<li>P.A No. : ' + response.PurchaseAgreementNumber + '</li>';

                        }
                        messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'Saving Contract Entry', messages + '</ul>');
                    }
                });
            } else {
                self.ContractEntryModel.errors.showAllMessages();
            }

        }


        function EditContractEntry(data) {
            isPaymentTermAdjusted = false;
            self.ContractEntryModel.IsPaymentTermAdjusted(false);

            isLotDataLoaded = false;
            GenerateBillingDetails();
            loadgrandtotal();
            var url;
            if (data.IsPosted) {
                self.ContractEntryModel.isGenerateVisible(false);
                self.ContractEntryModel.IsView(false);
                self.ContractEntryModel.ContractEntryIsEdit(true);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(true);
                url = '../../api/Reference/GetContractEntry';


            } else {
                self.ContractEntryModel.isGenerateVisible(true);
                self.ContractEntryModel.IsView(false);
                self.ContractEntryModel.ContractEntryIsEdit(true);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(false);
                url = '../../api/Reference/GetDraftContractEntry';
            }
            self.ContractEntryModel.EnableInputs(EnableDisableInput(self.ContractEntryModel.IsView(), self.ContractEntryModel.IsContractAdjustment()));


            app.utils.ajax({
                url: url,
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    app.utils.inheritDataModel(data, self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                    app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
                    isEdit = true;
                    currentLot = data.Lot.Id + '_' + data.Lot.Key;

                    //var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);

                    if (app.utils.notNullOrUndefined(data.ReservedLot)) {

                        self.ContractEntryModel.ReservedLot(data.ReservedLot.Id + '_' + data.ReservedLot.Key);
                    }

                    if (app.utils.notNullOrUndefined(data.TaxSetup)) {
                        self.ContractEntryModel.TaxSetup(data.TaxSetup.Id + '_' + data.TaxSetup.Key);
                    }
                    self.ContractEntryModel.MaintenanceCareFundDetail(data.MaintenanceCareFundDetail);
                    self.ContractEntryModel.TaxSetup(data.TaxSetup);

                    self.ContractEntryModel.ProspectCode(data.ProspectCode);
                    self.ContractEntryModel.ProspectFirstName(data.ProspectFirstName);
                    self.ContractEntryModel.ProspectMiddleName(data.ProspectMiddleName);
                    self.ContractEntryModel.ProspectSurname(data.ProspectSurname);
                    self.ContractEntryModel.ProspectName(data.ProspectName);
                    self.ContractEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);

                    //self.ContractEntryModel.ProspectCode(prospect.ProspectId);
                    //self.ContractEntryModel.ProspectFirstName(prospect.FirstName);
                    //self.ContractEntryModel.ProspectMiddleName(prospect.MiddleName);
                    //self.ContractEntryModel.ProspectSurname(prospect.Surname);
                    //self.ContractEntryModel.ProspectName(prospect.FullName);
                    //self.ContractEntryModel.Prospect(prospect.ComposedId);


                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);


                    self.ContractEntryModel.AgentCode(agent.AgentId);
                    self.ContractEntryModel.AgentName(agent.FullName);
                    self.ContractEntryModel.AgentLevelCode(agent.AgentLevelCode);
                    self.ContractEntryModel.Agent(agent.ComposedId);


                    var lot = GetLotWithProjectCode(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractEntryModel.LotDescription(lot.LotDescription);
                    self.ContractEntryModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
                    self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
                    self.ContractEntryModel.NetTotalPrice(lot.NetTotalPrice);

                    self.ContractEntryModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractEntryModel.CoDate(app.utils.formatDate(data.CoDate));
                    //var mcf = GetMcf(lot.Sector.Id + '_' + lot.Sector.Key);

                    self.ContractEntryModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);

                    //self.ContractEntryModel.MaintenanceCareFundDetail((lot.Sector.Id + '_' + lot.Sector.Key));
                    self.ContractEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    currentPaymentPlan = data.PaymentPlan.Id + '_' + data.PaymentPlan.Key;

                    self.ContractEntryModel.NetTotalPriceOne(data.NetTotalPriceOne);

                    var mcfReserved = self.ContractEntryModel.McfReserved();
                    var mcfReservedTwo = self.ContractEntryModel.McfReservedTwo();

                    var vatAccrued = self.ContractEntryModel.VatAccrued();
                    var vatAccruedTwo = self.ContractEntryModel.VatAccruedTwo();
                    var salesDiscountVal = self.ContractEntryModel.DiscountOne();
                    var discountTwo = self.ContractEntryModel.DiscountTwo();
                    var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
                    var netTotalPriceTwo = self.ContractEntryModel.NetTotalPriceTwo();

                    var totalprice = self.ContractEntryModel.TotalPriceAmount();
                    var inventoryDiscount = self.ContractEntryModel.InventoryDiscount();

                    var lotListPrice = app.utils.toFloatNumber(netTotalPriceTwo) - app.utils.toFloatNumber(mcfReservedTwo) - app.utils.toFloatNumber(vatAccruedTwo);
                    self.ContractEntryModel.TotalPriceAmount(totalprice.toCurrency(2, '.', ','));
                    self.ContractEntryModel.InventoryDiscount(inventoryDiscount.toCurrency(2, '.', ','));
                    self.ContractEntryModel.DiscountOne(salesDiscountVal.toCurrency(2, '.', ','));
                    self.ContractEntryModel.DiscountTwo(discountTwo.toCurrency(2, '.', ','));

                    self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                    self.ContractEntryModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                    self.ContractEntryModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.PaymentTermDetails([]);
                    self.ContractEntryModel.BillingDetails([]);
                    //GenerateBillingDetails(self.RestructureModel.PaymentPlan()); // added 10/28/2015
                    GetPaymentTermAndBillingDetails(data);
                    loadgrandtotal();
                    isLotDataLoaded = true;
                    self.ContractEntryModel.ProceedRestructure(false);
                    //GeneratePaymentTermDetails(); // added 10/28/2015
                    //GenerateBillingDetails(self.RestructureModel.PaymentPlan()); // added 10/28/2015
                    //GenerateTermAndBillingDetailsRestructure(currentPaymentPlan, netTotalPriceTwo, data.ComposedId, data.isPosted);
                    //GenerateTermAndBillingDetails(currentPaymentPlan, netTotalPriceTwo, self.ContractEntryModel.ContractDate(), data.ComposedId, data.IsPosted);
                    //GenerateTermAndBillingDetailsRestructure(currentPaymentPlan, netTotalPriceTwo, data.ComposedId, data.isPosted);
                }
            });
        }
        function ViewContract(data) {
            isLotDataLoaded = false;
            var url;
            if (data.IsPosted) {
                self.ContractEntryModel.IsView(true);
                self.ContractEntryModel.ContractEntryIsEdit(false);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(false);
                url = '../../api/Reference/GetContractEntry';
            } else {
                self.ContractEntryModel.IsView(true);
                self.ContractEntryModel.ContractEntryIsEdit(false);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(false);

                url = '../../api/Reference/GetDraftContractEntry';
            }

            self.ContractEntryModel.EnableInputs(EnableDisableInput(true, false));
            app.utils.ajax({
                url: url,
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.ContractEntryModel, self.ContractEntryModel.ExceptionList);

                    app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
                    isEdit = true;

                    self.ContractEntryModel.MaintenanceCareFundDetail(data.MaintenanceCareFundDetail);
                    self.ContractEntryModel.TaxSetup(data.TaxSetup);
                    //var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);

                    self.ContractEntryModel.ProspectCode(data.ProspectCode);
                    self.ContractEntryModel.ProspectFirstName(data.ProspectFirstName);
                    self.ContractEntryModel.ProspectMiddleName(data.ProspectMiddleName);
                    self.ContractEntryModel.ProspectSurname(data.ProspectSurname);
                    self.ContractEntryModel.ProspectName(data.ProspectName);



                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);


                    if (app.utils.notNullOrUndefined(data.ReservedLot)) {

                        self.ContractEntryModel.ReservedLot(data.ReservedLot.Id + '_' + data.ReservedLot.Key);
                    }
                    self.ContractEntryModel.AgentCode(agent.AgentId);
                    self.ContractEntryModel.AgentName(agent.FullName);
                    self.ContractEntryModel.AgentLevelCode(agent.AgentLevelCode);



                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractEntryModel.LotDescription(lot.LotDescription);
                    self.ContractEntryModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
                    self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
                    self.ContractEntryModel.NetTotalPrice(lot.NetTotalPrice);


                    self.ContractEntryModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractEntryModel.CoDate(app.utils.formatDate(data.CoDate));

                    self.ContractEntryModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);

                    self.ContractEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);

                    currentPaymentPlan = data.PaymentPlan.Id + '_' + data.PaymentPlan.Key;

                    self.ContractEntryModel.NetTotalPriceOne(data.NetTotalPriceOne);


                    //var lotListPrice = self.ContractEntryModel.NetTotalPriceOne() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
                    var lotListPrice = self.ContractEntryModel.NetTotalPriceTwo() - self.ContractEntryModel.McfReservedTwo() - self.ContractEntryModel.VatAccruedTwo();
                    var mcfReserved = self.ContractEntryModel.McfReserved();
                    var mcfReservedTwo = self.ContractEntryModel.McfReservedTwo();

                    var vatAccrued = self.ContractEntryModel.VatAccrued();
                    var vatAccruedTwo = self.ContractEntryModel.VatAccruedTwo();
                    var salesDiscountVal = self.ContractEntryModel.DiscountOne();
                    var discountTwo = self.ContractEntryModel.DiscountTwo();
                    var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
                    var netTotalPriceTwo = self.ContractEntryModel.NetTotalPriceTwo();

                    var totalprice = self.ContractEntryModel.TotalPriceAmount();
                    var inventoryDiscount = self.ContractEntryModel.InventoryDiscount();


                    self.ContractEntryModel.TotalPriceAmount(totalprice.toCurrency(2, '.', ','));
                    self.ContractEntryModel.InventoryDiscount(inventoryDiscount.toCurrency(2, '.', ','));
                    self.ContractEntryModel.DiscountOne(salesDiscountVal.toCurrency(2, '.', ','));
                    self.ContractEntryModel.DiscountTwo(discountTwo.toCurrency(2, '.', ','));

                    self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                    self.ContractEntryModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                    self.ContractEntryModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));

                    self.ContractEntryModel.PaymentTermDetails([]);
                    self.ContractEntryModel.BillingDetails([]);

                    GetPaymentTermAndBillingDetails(data);
             
                    //GenerateBillingDetails(self.RestructureModel.PaymentPlan());
                    //GeneratePaymentTermDetails(); // added 10/28/2015
                    //GenerateBillingDetails(self.RestructureModel.PaymentPlan()); // added 10/28/2015
                    loadgrandtotal();
                    isLotDataLoaded = true;
                    //GenerateTermAndBillingDetails(currentPaymentPlan, netTotalPriceTwo, self.ContractEntryModel.ContractDate(), data.ComposedId, data.IsPosted);

                }
            });
        }

        //function DeleteContractEntry(data) {
        //    if (confirm('Are you sure you want to remove ' + data.PurchaseAgreementNumber + '?')) {
        //        app.utils.ajax({
        //            url: isDeletePostedContract ? '../../api/Reference/DeleteContractEntry' : '../../api/Reference/DeleteDraftContractEntry',
        //            type: 'DELETE',
        //            async: true,
        //            data: ko.toJSON(data.ComposedId),
        //            dataType: 'json',
        //        }, function (response) {
        //            app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Entry Deletion', response.Message);
        //            if (response.IsSuccess) {
        //                self.ContractDataTable.fnReloadAjax();
        //            }

        //        });
        //    }
        //}

        function DeleteContractEntry(data) {
            var url;
            //if (self.ContractEntryModel.IsPosted() == false) {
            if (data.IsPosted == false) {
                url = '../../api/Reference/DeleteDraftContractEntry';
            } else {
                url = '../../api/Reference/DeleteContractEntry';
            }
            if (confirm('Are you sure you want to remove ' + data.PurchaseAgreementNumber + '?')) {
                app.utils.ajax({
                    url: url,
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Entry Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ContractDataTable.fnReloadAjax();
                    }

                });
            }
        }

        function CancelContractEntry(type) {
            //$('#ContractEntryModal').modal('hide');
            if (type == 'contract') {
                app.dialog.close('#ContractEntryDialog');
            } else {
                app.dialog.close('#tempContractDialog');
            }


            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
            self.ContractEntryModel.errors.showAllMessages(false);
            self.ReinstatementModel.IsReinstatement(false);
        }

        function GetPaymentTermAndBillingDetails(data) {
            var paymentTermDetails = GetPaymentTermDetails(data.ComposedId, data.IsPosted);
            var invoiceHeaders = GetInvoiceHeaders(data.ComposedId, data.IsPosted);

            if (app.utils.notNullOrUndefined(paymentTermDetails) && app.utils.notNullOrUndefined(invoiceHeaders)) {
                var ptds = new Dinqyjs.Collection(paymentTermDetails).ascending(function (element) {
                    return element.DisplayOrder;
                });


                ptds.each(function (element, index) {
                    var paymentTermDetail = {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        Amount: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Interval: ko.observable(element.Interval),
                        PaymentPlanBaseName: ko.observable(element.PaymentPlanBaseName),
                        PaymentPlanBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                        PaymentPlanBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetail: app.utils.notNullOrUndefined(element.PaymentPlan) ? element.PaymentPlan.Id + '_' + element.PaymentPlan.Key : null,
                        PaymentPlanDetailId: app.utils.notNullOrUndefined(element.PaymentPlan) ? element.PaymentPlan.Id : null,
                        PaymentPlanDetailKey: app.utils.notNullOrUndefined(element.PaymentPlan) ? element.PaymentPlan.Key : null,
                        PercentValue: ko.observable(element.PercentValue),
                        TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                        TransactionTypeId: ko.observable(element.TransactionType.Id),
                        TransactionTypeKey: ko.observable(element.TransactionType.Key),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode),
                        StartDate: ko.observable(app.utils.formatDate(element.StartDate)),
                        MCFInstallment: ko.observable(element.MCFInstallment),
                        DisplayOrder: element.DisplayOrder,
                        Remove: function (e) {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                            hasGenerated = false;
                            self.ContractEntryModel.PaymentTermDetails.remove(e);
                            loadgrandtotal();
                        }
                    }


                    paymentTermDetail.PaymentPlanBase.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {

                            var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.PaymentPlanBaseName(paymentPlanBase.Name);
                            paymentTermDetail.PaymentPlanBaseId(paymentPlanBase.Id);
                            paymentTermDetail.PaymentPlanBaseKey(paymentPlanBase.Key);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.TransactionType.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {

                            var transactionType = transactionTypeCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.TransactionTypeCode(transactionType.Code);
                            paymentTermDetail.TransactionTypeId(transactionType.Id);
                            paymentTermDetail.TransactionTypeKey(transactionType.Key);
                            hasGenerated = false;
                            console.log(paymentTermDetail);
                        }
                    });

                    self.ContractEntryModel.PaymentTermDetails.push(paymentTermDetail);
                    
                });


                var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                    var date = new Date(e.DueDate); //change january 15, 2016
                    return date;
                }, function (e) {
                    return e.Number;
                });


                var totalPayment = 0;
                $.each(invoices.raw(), function (i, e) {
                    var invoiceDetail = e.InvoiceDetails[0];
                    if (app.utils.notNullOrUndefined(invoiceDetail)) {
                        totalPayment += invoiceDetail.Principal;
                    }
                });

                //var totalPayment = invoices.sum(function (e) {
                //    return e.InvoiceDetails[0].Principal;
                //});

                totalPayment = app.utils.toFloatNumber(totalPayment);
                $.each(invoices.raw(), function (i, item) {
                    var invoiceDetail = item.InvoiceDetails[0];
                    var transactionTypeCode;
                    if (item.Remarks == 'Interment Entry') {
                        transactionTypeCode = 'ITR';
                    } else if (item.Source == 'Debit Memo') {
                        transactionTypeCode = 'DM';
                    } else {
                        transactionTypeCode = item.TransactionTypeCode;

                    }

                    var principal = app.utils.notNullOrUndefined(invoiceDetail) ? invoiceDetail.Principal : 0;
                    var mcf = app.utils.notNullOrUndefined(invoiceDetail) ? invoiceDetail.MCF : 0;

                    totalPayment = totalPayment - (app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(mcf));
                    var assumedBalance = Math.abs(totalPayment);

                    if (app.utils.notNullOrUndefined(invoiceDetail)) {
                        var detail =
                        {
                            Id: item.Id,
                            CompositeKey: item.Key,
                            ComposedId: item.ComposedId,
                            Number: invoiceDetail.SequenceNumber,
                            DueDate: ko.observable(app.utils.formatDate(item.DueDate)),
                            Amortization: ko.observable(invoiceDetail.Amount),
                            AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                            Interest: ko.observable(invoiceDetail.Interest),
                            InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                            Principal: ko.observable(invoiceDetail.Principal),
                            PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                            Balance: ko.observable(invoiceDetail.Balance),
                            BalanceString: ko.observable(assumedBalance.toCurrency(2, '.', ',')),
                            AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                            AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
                            PaymentTermDetailId: ko.observable(item.PaymentTermDetail.Id == "00000000-0000-0000-0000-000000000000" ? null : item.PaymentTermDetail.Id),
                            PaymentTermDetailKey: ko.observable(item.PaymentTermDetail.Key == "00000000-0000-0000-0000-000000000000" ? null : item.PaymentTermDetail.Key),
                            ContractEntry: ko.observable(item.ContractEntry),
                            TransactionTypeCode: ko.observable(transactionTypeCode),
                            MCF: ko.observable(invoiceDetail.MCF),
                            MCFString: ko.observable(invoiceDetail.MCF.toCurrency(2, '.', ',')),
                        };
                        self.ContractEntryModel.BillingDetails.push(detail);

                    }


                });

            }

        }

        function GetProspect(prospectId) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetProspect',
                type: 'GET',
                async: false,
                data: { id: prospectId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {


                    item = data;

                }
            });

            return item;
        }
        function GetAgent(agentId) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetAgent',
                type: 'GET',
                async: false,
                data: { id: agentId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {


                    item = data;

                }
            });

            return item;
        }
        function EnableDisableInput(isView, isContractAdjustment) {
            var enable = true;

            if (isView) {
                enable = false;
            } else if (isContractAdjustment) {
                enable = false;

            }

            return enable;
        }
        function GetLot(composedId) {
            var returnItem;
            app.utils.ajax({
                url: '../../api/Reference/GetLot',
                type: 'GET',
                async: false,
                data: { id: composedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    returnItem = data;
                    //self.HeldLotModel.Lot(data.ComposedId);
                    //self.HeldLotModel.LotDescription(data.LotDescription);

                }
            });
            return returnItem;
        }

        function GetLotWithProjectCode(composedId) {
            var returnItem;
            app.utils.ajax({
                url: '../../api/Reference/GetLot2',
                type: 'GET',
                async: false,
                data: { id: composedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    returnItem = data;
                    //self.HeldLotModel.Lot(data.ComposedId);
                    //self.HeldLotModel.LotDescription(data.LotDescription);

                }
            });
            return returnItem;
        }

        function ParseId(value) {
            var array = value.split("_");
            return array[0];
        }

        function ParseKey(value) {
            var array = value.split("_");
            return array[1];
        }


        function GetDebitMemoType(value) {
            var returnItem;
            app.utils.ajax({
                url: '../../api/Reference/GetDebitMemoTypeByCode',
                type: 'GET',
                async: false,
                data: { code: value },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    returnItem = data;
                }
            });
            return returnItem;
        }

        function GetDebitMemoTypes() {
            app.utils.ajax({
                url: '../../api/Reference/GetDebitMemoTypes',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        self.DebitMemoEntryModel.DebitMemoTypes(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.DebitMemoTypes([]);
                    }
                }
            });
        }

        function GetCreditMemoTypes() {
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoTypes',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        //self.DebitMemoEntryModel.DebitMemoTypes(mapItem);
                        self.CreditMemoEntryModel.CreditMemoTypes(mapItem);
                    }
                    else {
                        //self.DebitMemoEntryModel.DebitMemoTypes([]);
                        self.CreditMemoEntryModel.CreditMemoTypes([]);
                    }
                }
            });
        }

        function GetCreditMemoType(value) {
            var returnItem;
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoTypeByCode',
                type: 'GET',
                async: false,
                data: { code: value },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    returnItem = data;

                }
            });
            return returnItem;
        }

        function SetTransferOfRights() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.Id())) {
                self.ContractAdjustmentModel.PaymentPlan(self.ContractEntryModel.PaymentPlan());
                self.ContractAdjustmentModel.Lot(self.ContractEntryModel.Lot());
                self.ContractAdjustmentModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
                self.ContractAdjustmentModel.IsPosted(self.ContractEntryModel.IsPosted());
                self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());

                self.TransferOfRightsModel.OldProspect(self.ContractEntryModel.ProspectName());
                self.TransferOfRightsModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
                self.TransferOfRightsModel.LotDescription(self.ContractEntryModel.LotDescription());

            }
        }

        function SetChangeLotLocation() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.Id())) {
                //self.ContractAdjustmentModel.PaymentPlan(self.ChangeLotLocationModel.PaymentPlan());
                self.ContractAdjustmentModel.PaymentPlan(self.ContractEntryModel.PaymentPlan());
                self.ContractAdjustmentModel.Lot(self.ContractEntryModel.Lot());
                self.ContractAdjustmentModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
                self.ContractAdjustmentModel.IsPosted(self.ContractEntryModel.IsPosted());
                self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
                self.ContractAdjustmentModel.Prospect(self.ContractEntryModel.Prospect());
            }
        }

        function SetRestructure() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.Id())) {
                self.ContractAdjustmentModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
                self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
                self.ContractAdjustmentModel.IsPosted(self.ContractEntryModel.IsPosted());
                self.ContractAdjustmentModel.Lot(self.ContractEntryModel.Lot());
                self.ContractAdjustmentModel.Prospect(self.ContractEntryModel.Prospect());
                self.ContractAdjustmentModel.DiscountOne(self.ContractEntryModel.DiscountOne());
                self.ContractAdjustmentModel.DiscountTwo(self.ContractEntryModel.DiscountTwo());
            }
        }

        function SetChangeDueDate() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.Id())) {
                self.ContractAdjustmentModel.DueDate(self.ChangeDueDateModel.DueDate());
                self.ContractAdjustmentModel.PaymentPlan(self.ContractEntryModel.PaymentPlan());
                self.ContractAdjustmentModel.Lot(self.ContractEntryModel.Lot());
                self.ContractAdjustmentModel.PurchaseAgreementNumber(self.ContractEntryModel.PurchaseAgreementNumber());
                self.ContractAdjustmentModel.IsPosted(self.ContractEntryModel.IsPosted());
                self.ContractAdjustmentModel.ContractEntry(self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key());
                self.ContractAdjustmentModel.Prospect(self.ContractEntryModel.Prospect());
            }
        }

        function GetPaymentPlans() {

            var newCollection = paymentPlanCollection.map(function (element) {
                return { Text: element.Code, Value: element.PaymentPlan.Id + '_' + element.PaymentPlan.Key };
            });


            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }


        function GetCollectorDetails() {
            var newCollection = CollectorDetailCollection.map(function (element) {
                return { Text: element.CollectorCode + ' - ' + element.CollectorName, Value: element.ComposedId };
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });


            return newCollection.raw();
        }

        function SetNewStartDates(paymentTermDetail) {

            var ld = moment(paymentTermDetail.StartDate(), ['MM/DD/YYYY']).format('L');


            $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {

                if (element.DisplayOrder == paymentTermDetail.DisplayOrder) {

                    for (var x = 0; x < element.NumberOfInstallment() ; x++) {

                        var billingDueDate = new Date();

                        switch (x) {
                            case 0:
                                billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(ld).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        break;
                                }
                                break;
                        }


                        ld = billingDueDate;

                    }

                } else if (element.DisplayOrder > paymentTermDetail.DisplayOrder) {
                    var date = ld;

                    switch (element.PaymentPlanBaseName()) {
                        case "Daily":
                            element.StartDate(moment(date, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY'));

                            break;
                        case "Monthly":

                            element.StartDate(moment(date, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY'));

                            break;
                    }

                    for (var x = 0; x < element.NumberOfInstallment() ; x++) {

                        var billingDueDate = new Date();
                        switch (x) {
                            case 0:
                                billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(ld).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        break;
                                }
                                break;
                        }


                        ld = billingDueDate;

                    }
                }
            });
        }


        function GeneratePaymentTermDetails() {

            var paymentTerm = null;
            var netTotalPrice = null;
            var contractDate = null;
            var paymentPlanDetails = null;


            //Untouched or Unmogeneratediefied Payment Terms and Billing/Invoices
            var paymentTermDetails = null;
            var invoiceHeaders = null;

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceTwo())) {
                var ntp2Formatted = self.ContractEntryModel.NetTotalPriceTwo().toString().replace(/,/g, '');

                netTotalPrice = app.utils.toFloatNumber(ntp2Formatted);


            }

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                paymentTerm = self.ContractEntryModel.PaymentPlan();
                paymentPlanDetails = new Dinqyjs.Collection(GetPaymentPlanDetails(paymentTerm));

            }
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.ContractDate())) {
                contractDate = self.ContractEntryModel.ContractDate();
            }
            if (app.utils.notNullOrUndefined(paymentTerm) && app.utils.notNullOrUndefined(netTotalPrice) && app.utils.notNullOrUndefined(contractDate) && app.utils.notNullOrUndefined(paymentPlanDetails)) {
                var paymentTerms = [];
                var balance = netTotalPrice;
                var firstItem = 1;
                var lastDate = contractDate;
                var collection = paymentPlanDetails.ascending(function (element) {
                    return element.DisplayOrder;
                });


                collection.each(function (element, index) {
                    var id = UUID.generate();
                    var amount = (element.PercentValue / 100) * balance;
                    var paymentTermDetail = {
                        Id: id,
                        CompositeKey: moment().format('YYYYMMDD'),
                        Amount: ko.observable(amount.toCurrency()),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Interval: ko.observable(element.Interval),
                        PaymentPlanBaseName: ko.observable(element.PaymentPlanBaseName),
                        PaymentPlanBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                        PaymentPlanBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetail: element.Id + '_' + element.Key,
                        PaymentPlanDetailId: element.Id,
                        PaymentPlanDetailKey: element.Key,
                        PercentValue: ko.observable(element.PercentValue),
                        TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                        TransactionTypeId: ko.observable(element.TransactionType.Id),
                        TransactionTypeKey: ko.observable(element.TransactionType.Key),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode),
                        DisplayOrder: element.DisplayOrder,
                        Remove: function (e) {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                            self.ContractEntryModel.PaymentTermDetails.remove(e);
                            hasGenerated = false;
                            loadgrandtotal();
                        }
                    }


                    paymentTermDetail.NumberOfInstallment.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });
                    paymentTermDetail.InterestRate.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                        }

                    });
                    paymentTermDetail.Interval.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });

                    paymentTermDetail.PercentValue.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            var percentValue = app.utils.toFloatNumber(e);
                            var amount = netTotalPrice * (percentValue / 100);

                            paymentTermDetail.Amount(amount);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.PaymentPlanBase.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {
                            var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.PaymentPlanBaseName(paymentPlanBase.Name);
                            paymentTermDetail.PaymentPlanBaseId(paymentPlanBase.Id);
                            paymentTermDetail.PaymentPlanBaseKey(paymentPlanBase.Key);
                            SetNewStartDates(paymentTermDetail);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.TransactionType.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {

                            var transactionType = transactionTypeCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.TransactionTypeCode(transactionType.Code);
                            paymentTermDetail.TransactionTypeId(transactionType.Id);
                            paymentTermDetail.TransactionTypeKey(transactionType.Key);
                            hasGenerated = false;
                        }
                    });
                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {

                        var date = lastDate;

                        switch (paymentTermDetail.PaymentPlanBaseName()) {
                            case "Daily":
                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY'));
                                break;
                            case "Monthly":

                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY'));


                                break;
                        }
                    }


                    for (var x = 0; x < paymentTermDetail.NumberOfInstallment() ; x++) {

                        var billingDueDate = new Date();

                        var element = paymentTermDetail;
                        switch (x) {
                            case 0:
                                billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(lastDate).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        break;
                                }
                                break;
                        }


                        lastDate = app.utils.formatDate(billingDueDate);



                    }
                    paymentTermDetail.StartDate.subscribe(function (base) {

                        if (app.utils.notNullOrUndefined(base)) {

                            SetNewStartDates(paymentTermDetail);

                        }

                    });
                    paymentTerms.push(paymentTermDetail);
                    firstItem++;
                });

                self.ContractEntryModel.PaymentTermDetails(paymentTerms);
                hasGenerated = false;
            }
        }


        function ValidateInvoices() {
            var invoiceHeaders = GetInvoiceHeaders(self.ContractEntryModel.ComposedId, 1);
            var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                var date = new Date(e.DueDate); //change january 15, 2016
                return date;
            }, function (e) {
                return e.Number;
            });


            var hasNoInvoiceDetail = false;
            var messages;

            if (app.utils.notNullOrUndefined(invoices.raw()) && invoices.raw().length > 0) {
                $.each(invoices.raw(), function (index, element) {
                    if (element.Source == "Contract Entry") {
                        var invoiceDetail = element.InvoiceDetails[0];
                        if (!app.utils.notNullOrUndefined(invoiceDetail)) {
                            hasNoInvoiceDetail = true;
                            messages = '<li><b>' + element.InvoiceNumber + '</b></li>';
                        }
                    }
                });

                if (hasNoInvoiceDetail) {
                    return messageModel.Notify('error', '<ul>Contract Adjustment', '<ul>No Invoice detail found for the following Invoice Number/s: ' + messages + '</ul>');
                } else {
                    return true;
                }
            } else {
                return messageModel.Notify('error', '<ul>Contract Adjustment', '<ul>No Invoices found.</ul>');
            }
        }

        function GeneratePaymentTermDetailsForAdjustment(isRestructure) {
            var paymentTerm = null;
            var netTotalPrice = null;
            var contractDate = null;
            var paymentPlanDetails = null;
            var totalAmountPaid = 0;
            //Untouched or Unmogeneratediefied Payment Terms and Billing/Invoices
            var paymentTermDetails = null;
            //var invoiceHeaders = null;

            var invoiceHeaders = GetInvoiceHeaders(self.ContractEntryModel.ComposedId, 1);
            var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                var date = new Date(e.DueDate); //change january 15, 2016
                return date;
            }, function (e) {
                return e.Number;
            });

            $.each(invoices.raw(), function (index, element) {
                if (element.Source == "Contract Entry") {
                    var invoiceDetail = element.InvoiceDetails[0];

                    //var amountPaid = app.utils.toFloatNumber(invoiceDetail.AmountPaid);

                    if (invoiceDetail.AmountPaid < invoiceDetail.Interest && invoiceDetail.AmountPaid != 0) {
                        invoiceDetail.AmountPaid = 0;
                    }

                    totalAmountPaid += invoiceDetail.Principal != 0 && invoiceDetail.AmountPaid != 0 ? invoiceDetail.AmountPaid - invoiceDetail.Interest : 0;
                }
            });


            if (app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceTwo())) {
                var ntp2 = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());
                var amountPaidParsed = app.utils.toFloatNumber(totalAmountPaid);

                netTotalPrice = ntp2 - amountPaidParsed;

                if (netTotalPrice < 0) {
                    netTotalPrice = ntp2 - amountPaidParsed.toFixed(2);
                }

                var text = netTotalPrice.toCurrency(2, '.', ',');
                self.ContractEntryModel.NetTotalPriceLessPaymentsToString(text);
                self.ContractEntryModel.NetTotalPriceLessPayments(netTotalPrice);
            }

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                paymentTerm = self.ContractEntryModel.PaymentPlan();
                paymentPlanDetails = new Dinqyjs.Collection(GetPaymentPlanDetails(paymentTerm));

            }
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.ContractDate())) {
                contractDate = isRestructure ? self.ContractEntryModel.ContractDate() : self.ChangeLotLocationModel.StartDate();
            }
            if (app.utils.notNullOrUndefined(paymentTerm) && app.utils.notNullOrUndefined(netTotalPrice) && app.utils.notNullOrUndefined(contractDate) && app.utils.notNullOrUndefined(paymentPlanDetails)) {
                var paymentTerms = [];
                var balance = netTotalPrice;
                var firstItem = 1;
                var lastDate = contractDate;
                var collection = paymentPlanDetails.ascending(function (element) {
                    return element.DisplayOrder;
                });

                collection.each(function (element, index) {
                    var id = UUID.generate();
                    var amount = (element.PercentValue / 100) * balance;
                    var paymentTermDetail = {
                        Id: id,
                        CompositeKey: moment().format('YYYYMMDD'),
                        Amount: ko.observable(amount.toCurrency()),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Interval: ko.observable(element.Interval),
                        PaymentPlanBaseName: ko.observable(element.PaymentPlanBaseName),
                        PaymentPlanBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                        PaymentPlanBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetail: element.Id + '_' + element.Key,
                        PaymentPlanDetailId: element.Id,
                        PaymentPlanDetailKey: element.Key,
                        PercentValue: ko.observable(element.PercentValue),
                        TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                        TransactionTypeId: ko.observable(element.TransactionType.Id),
                        TransactionTypeKey: ko.observable(element.TransactionType.Key),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode),
                        DisplayOrder: element.DisplayOrder,
                        MCFInstallment: ko.observable(element.MCFInstallment),
                        Remove: function (e) {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                            self.ContractEntryModel.PaymentTermDetails.remove(e);
                            hasGenerated = false;
                            loadgrandtotal();
                        }
                    }


                    paymentTermDetail.NumberOfInstallment.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });
                    paymentTermDetail.InterestRate.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                        }

                    });
                    paymentTermDetail.MCFInstallment.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                        }

                    });
                    paymentTermDetail.Interval.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });

                    paymentTermDetail.PercentValue.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            var percentValue = app.utils.toFloatNumber(e);
                            var amount = netTotalPrice * (percentValue / 100);

                            paymentTermDetail.Amount(amount);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.PaymentPlanBase.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {
                            var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.PaymentPlanBaseName(paymentPlanBase.Name);
                            paymentTermDetail.PaymentPlanBaseId(paymentPlanBase.Id);
                            paymentTermDetail.PaymentPlanBaseKey(paymentPlanBase.Key);
                            SetNewStartDates(paymentTermDetail);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.TransactionType.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {

                            var transactionType = transactionTypeCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.TransactionTypeCode(transactionType.Code);
                            paymentTermDetail.TransactionTypeId(transactionType.Id);
                            paymentTermDetail.TransactionTypeKey(transactionType.Key);
                            hasGenerated = false;
                        }
                    });
                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {

                        var date = lastDate;

                        switch (paymentTermDetail.PaymentPlanBaseName()) {
                            case "Daily":
                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY'));
                                break;
                            case "Monthly":

                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY'));


                                break;
                        }
                    }


                    for (var x = 0; x < paymentTermDetail.NumberOfInstallment() ; x++) {

                        var billingDueDate = new Date();

                        var element = paymentTermDetail;
                        switch (x) {
                            case 0:
                                billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(lastDate).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        break;
                                }
                                break;
                        }


                        lastDate = app.utils.formatDate(billingDueDate);



                    }
                    paymentTermDetail.StartDate.subscribe(function (base) {

                        if (app.utils.notNullOrUndefined(base)) {

                            SetNewStartDates(paymentTermDetail);

                        }

                    });
                    paymentTerms.push(paymentTermDetail);
                    firstItem++;
                });

                self.ContractEntryModel.PaymentTermDetails(paymentTerms);
                hasGenerated = false;
            }
        }
        function GenerateBillingDetailsForAdjustment() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentTermDetails())) {
                var totalAmountPaid = 0.00;
                var invoiceHeaders = GetInvoiceHeaders(self.ContractEntryModel.ComposedId, 1);
                //var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                //    var date = new Date(e.InvoiceDate); //change january 15, 2016
                //    return date;
                //}, function (e) {
                //    return e.Number;
                //});

                var invoices = new Dinqyjs.Collection(invoiceHeaders).where(function (e) {
                    var invoiceDetail = e.InvoiceDetails[0];

                    return app.utils.notNullOrUndefined(invoiceDetail) && invoiceDetail.AmountPaid > 0;
                }, function (e) {
                    return e.Number;
                });


                var totalMCFPaid = 0;

                $.each(invoices.raw(), function (index, element) {
                    var invoiceDetail = element.InvoiceDetails[0];
                    var amountPaid = app.utils.toFloatNumber(invoiceDetail.AmountPaid);

                    if (invoiceDetail.AmountPaid < invoiceDetail.Interest && invoiceDetail.AmountPaid != 0) {
                        invoiceDetail.AmountPaid = 0;
                    }

                    totalMCFPaid += invoiceDetail.AmountPaid > 0 && invoiceDetail.AmountPaid >= (invoiceDetail.Principal + invoiceDetail.Interest) ? invoiceDetail.AmountPaid - (invoiceDetail.Principal + invoiceDetail.Interest) : 0;
                    totalAmountPaid += invoiceDetail.Principal > 0 && invoiceDetail.AmountPaid > 0 ? invoiceDetail.AmountPaid - invoiceDetail.Interest : 0;
                });


                var balance = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo()) - app.utils.toFloatNumber(totalAmountPaid);
                var total = 0;
                var billingMCF = 0;
                var discountedPrice = balance;
                var totalMCF = app.utils.toFloatNumber(self.ContractEntryModel.McfReservedTwo()) - totalMCFPaid;
                var billingDetails = [];
                var hasMCF = false;

                $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                    if (!hasMCF && element.MCFInstallment() > 0) {
                        hasMCF = true;
                    }

                    var isComputeMCF = false;
                    var lastDate = element.StartDate();
                    var rate = ((element.InterestRate() / 100) / 12);
                    var nper = element.NumberOfInstallment();
                    var pv = app.utils.toFloatNumber(element.Amount());
                    var pmt = element.InterestRate() === 0 ? (pv / element.NumberOfInstallment()) : app.utils.pmt(rate, nper, pv);
                    var mcfStart = nper - element.MCFInstallment();
                    if (element.MCFInstallment() > 0 && nper == element.MCFInstallment()) {
                        isComputeMCF = true;
                    }
                    var mcf = 0;

                    for (var x = 0; x < element.NumberOfInstallment() ; x++) {
                        var interest = pv * rate;
                        var principal = pmt - interest;
                        if ((mcfStart > 0 && x >= mcfStart) || isComputeMCF) {
                            mcf = totalMCF / element.MCFInstallment();
                            principal = principal - mcf;

                        }

                        pv = pv - (principal + mcf);
                        balance = mcf == 0 ? balance - principal : balance - (principal + mcf);
                        var assumedBalance = Math.abs(balance);
                        var amountPaid = 0.00;
                        var billingDetail = {
                            Id: UUID.generate(),
                            CompositeKey: moment().format('YYYYMMDD'),
                            Number: x + 1,
                            TransactionTypeCode: element.TransactionTypeCode,
                            Amortization: pmt,
                            AmortizationString: pmt.toCurrency(2, '.', ','),
                            Balance: assumedBalance,
                            BalanceString: assumedBalance.toCurrency(2, '.', ','),
                            Interest: interest,
                            InterestString: interest.toCurrency(2, '.', ','),
                            Principal: principal,
                            PrincipalString: principal.toCurrency(2, '.', ','),
                            AmountPaid: 0.00,
                            AmountPaidString: amountPaid.toCurrency(2, '.', ','),
                            PaymentTermDetailId: element.Id,
                            PaymentTermDetailKey: element.CompositeKey,
                            DisplayOrder: element.DisplayOrder,
                            MCF: mcf,
                            MCFString: mcf.toCurrency(2, '.', ','),
                        }

                        var billingDueDate = new Date();
                        switch (x) {
                            case 0:
                                billingDueDate = element.StartDate();

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(lastDate).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        if (parseFloat(billingDetail.Amortization.toFixed(2)) > (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)))) {
                                            var toAdd = parseFloat(billingDetail.Amortization.toFixed(2)) - (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)));
                                            billingDetail.Principal = billingDetail.Principal + toAdd;
                                            billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');
                                        } else if (parseFloat(billingDetail.Amortization.toFixed(2)) < (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)))) {
                                            var toDeduct = (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2))) - parseFloat(billingDetail.Amortization.toFixed(2));
                                            billingDetail.Principal = billingDetail.Principal - toDeduct;
                                            billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',')
                                        }

                                        break;
                                }
                                break;
                        }

                        total += parseFloat(billingDetail.Principal.toFixed(2));
                        billingMCF += parseFloat(billingDetail.MCF.toFixed(2));

                        if (parseFloat(billingDetail.BalanceString) == 0) {

                            var totalNTP = hasMCF ? total + totalMCF : total;

                            if (totalNTP < discountedPrice) {
                                var toAdd = discountedPrice - totalNTP;

                                billingDetail.Principal = billingDetail.Principal + toAdd;
                                billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');

                            } else if (totalNTP > discountedPrice && ((totalNTP - discountedPrice) <= 1)) {
                                var toDeduct = totalNTP - discountedPrice;

                                billingDetail.Principal = billingDetail.Principal - toDeduct;
                                billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');
                            };



                            if (billingMCF > 0 && totalMCF > billingMCF) {
                                billingDetail.MCF = billingDetail.MCF + (totalMCF - billingMCF);
                                billingDetail.MCFString = billingDetail.MCF.toCurrency(2, '.', ',');

                            } else if (billingMCF > 0 && billingMCF > totalMCF) {
                                billingDetail.MCF = billingDetail.MCF - (billingMCF - totalMCF);
                                billingDetail.MCFString = billingDetail.MCF.toCurrency(2, '.', ',');
                            }

                            billingDetail.Amortization = parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2));
                            billingDetail.AmortizationString = billingDetail.Amortization.toCurrency(2, '.', ',');

                        }

                        billingDetail.DueDate = app.utils.formatDate(billingDueDate);
                        lastDate = app.utils.formatDate(billingDueDate);
                        billingDetails.push(billingDetail);

                    }

                    self.ContractEntryModel.BillingDetails(billingDetails);
                });




                //var totalPayment = invoices.sum(function (e) {
                //    return e.InvoiceDetails[0].Principal;
                //});

                //var balance = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo()) - app.utils.toFloatNumber(totalAmountPaid);

                //totalPayment = balance + app.utils.toFloatNumber(totalPayment);

                //$.each(invoices.raw(), function (i, item) {
                //    var invoiceDetail = item.InvoiceDetails[0];
                //    var transactionTypeCode;
                //    if (item.Remarks == 'Interment Entry') {
                //        transactionTypeCode = 'ITR';
                //    } else if (item.Source == 'Debit Memo') {
                //        transactionTypeCode = 'DM';
                //    } else {
                //        transactionTypeCode = item.TransactionTypeCode;

                //    }
                //    //totalPayment = app.utils.toFloatNumber(invoiceDetail.AmountPaid) + app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());
                //    totalPayment = totalPayment - app.utils.toFloatNumber(invoiceDetail.Principal) ;
                //    var assumedBalance = Math.abs(totalPayment);

                //    var detail =
                //    {
                //        Id: item.Id,
                //        CompositeKey: item.Key,
                //        ComposedId: item.ComposedId,
                //        Number: invoiceDetail.SequenceNumber,
                //        DueDate: ko.observable(app.utils.formatDate(item.DueDate)),
                //        Amortization: ko.observable(invoiceDetail.Amount),
                //        AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                //        Interest: ko.observable(invoiceDetail.Interest),
                //        InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                //        Principal: ko.observable(invoiceDetail.Principal),
                //        PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                //        Balance: ko.observable(invoiceDetail.Balance),
                //        BalanceString: ko.observable(assumedBalance.toCurrency(2, '.', ',')),
                //        AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                //        AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
                //        PaymentTermDetailId: ko.observable(item.PaymentTermDetail.Id),
                //        PaymentTermDetailKey: ko.observable(item.PaymentTermDetail.Key),
                //        ContractEntry: ko.observable(item.ContractEntry),
                //        TransactionTypeCode: ko.observable(transactionTypeCode)
                //    };

                //    self.ContractEntryModel.BillingDetails.push(detail);
                //});


                hasGenerated = true;
            }
        }

        function GeneratePaymentTermDetails() {

            var paymentTerm = null;
            var netTotalPrice = null;
            var contractDate = null;
            var paymentPlanDetails = null;


            //Untouched or Unmogeneratediefied Payment Terms and Billing/Invoices
            var paymentTermDetails = null;
            var invoiceHeaders = null;
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceTwo())) {
                var ntp2formatted = self.ContractEntryModel.NetTotalPriceTwo().toString().replace(/,/g, '');
                netTotalPrice = app.utils.toFloatNumber(ntp2formatted);

                if (self.ReinstatementModel.IsReinstatement()) {
                    var originalTotal = netTotalPrice;
                    var reinstatementAmountPaid = app.utils.toFloatNumber(self.ReinstatementModel.TotalAmountPaid());

                    if (self.ReinstatementModel.IsAvailable()) {
                        //if (self.ContractEntryModel.Lot() != self.ReinstatementModel.OldLot() || self.ContractEntryModel.PaymentPlan() != self.ReinstatementModel.OldPaymentPlan()) {
                        //    reinstatementAmountPaid = app.utils.toFloatNumber(self.ReinstatementModel.TempTotalAmountPaid());
                        //}
                        reinstatementAmountPaid = app.utils.toFloatNumber(self.ReinstatementModel.TempTotalAmountPaid());
                    }

                    netTotalPrice = netTotalPrice - reinstatementAmountPaid;

                    netTotalPrice = netTotalPrice > 0 ? netTotalPrice : originalTotal;


                }

            }
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                paymentTerm = self.ContractEntryModel.PaymentPlan();
                paymentPlanDetails = new Dinqyjs.Collection(GetPaymentPlanDetails(paymentTerm));

            }
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.ContractDate())) {
                contractDate = self.ContractEntryModel.ContractDate();
            }
            if (app.utils.notNullOrUndefined(paymentTerm) && app.utils.notNullOrUndefined(netTotalPrice) && app.utils.notNullOrUndefined(contractDate) && app.utils.notNullOrUndefined(paymentPlanDetails)) {
                var paymentTerms = [];
                var balance = netTotalPrice;
                var firstItem = 1;
                var lastDate = contractDate;
                var collection = paymentPlanDetails.ascending(function (element) {
                    return element.DisplayOrder;
                });

                collection.each(function (element, index) {
                    var id = UUID.generate();
                    var amount = (element.PercentValue / 100) * balance;
                    var paymentTermDetail = {
                        Id: id,
                        CompositeKey: moment().format('YYYYMMDD'),
                        Amount: ko.observable(amount.toCurrency()),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Interval: ko.observable(element.Interval),
                        PaymentPlanBaseName: ko.observable(element.PaymentPlanBaseName),
                        PaymentPlanBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                        PaymentPlanBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetail: element.Id + '_' + element.Key,
                        PaymentPlanDetailId: element.Id,
                        PaymentPlanDetailKey: element.Key,
                        PercentValue: ko.observable(element.PercentValue),
                        TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                        TransactionTypeId: ko.observable(element.TransactionType.Id),
                        TransactionTypeKey: ko.observable(element.TransactionType.Key),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode),
                        DisplayOrder: element.DisplayOrder,
                        MCFInstallment: ko.observable(element.MCFInstallment),
                        Remove: function (e) {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                            self.ContractEntryModel.PaymentTermDetails.remove(e);
                            hasGenerated = false;
                            loadgrandtotal();
                        }
                    }


                    paymentTermDetail.NumberOfInstallment.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });
                    paymentTermDetail.InterestRate.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                        }

                    });

                    paymentTermDetail.MCFInstallment.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                        }

                    });
                    paymentTermDetail.Interval.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            hasGenerated = false;
                            SetNewStartDates(paymentTermDetail);
                        }

                    });

                    paymentTermDetail.PercentValue.subscribe(function (e) {
                        if (app.utils.notNullOrUndefined(e)) {
                            var percentValue = app.utils.toFloatNumber(e);
                            var amount = netTotalPrice * (percentValue / 100);

                            paymentTermDetail.Amount(amount);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.PaymentPlanBase.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {
                            var paymentPlanBase = paymentPlanBaseCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.PaymentPlanBaseName(paymentPlanBase.Name);
                            paymentTermDetail.PaymentPlanBaseId(paymentPlanBase.Id);
                            paymentTermDetail.PaymentPlanBaseKey(paymentPlanBase.Key);
                            SetNewStartDates(paymentTermDetail);
                            hasGenerated = false;
                        }
                    });

                    paymentTermDetail.TransactionType.subscribe(function (base) {
                        if (app.utils.notNullOrUndefined(base)) {

                            var transactionType = transactionTypeCollection.first(function (e) {
                                return e.ComposedId === base
                            });


                            paymentTermDetail.TransactionTypeCode(transactionType.Code);
                            paymentTermDetail.TransactionTypeId(transactionType.Id);
                            paymentTermDetail.TransactionTypeKey(transactionType.Key);
                            hasGenerated = false;
                        }
                    });
                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {

                        var date = lastDate;

                        switch (paymentTermDetail.PaymentPlanBaseName()) {
                            case "Daily":
                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'days').format('MM/DD/YYYY'));
                                break;
                            case "Monthly":

                                paymentTermDetail.StartDate = ko.observable(moment(date, ['MM/DD/YYYY']).add(1, 'months').format('MM/DD/YYYY'));


                                break;
                        }
                    }


                    for (var x = 0; x < paymentTermDetail.NumberOfInstallment() ; x++) {

                        var billingDueDate = new Date();

                        var element = paymentTermDetail;
                        switch (x) {
                            case 0:
                                billingDueDate = moment(element.StartDate(), ['MM/DD/YYYY']);

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(lastDate).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        break;
                                }
                                break;
                        }


                        lastDate = app.utils.formatDate(billingDueDate);



                    }
                    paymentTermDetail.StartDate.subscribe(function (base) {

                        if (app.utils.notNullOrUndefined(base)) {

                            SetNewStartDates(paymentTermDetail);

                        }

                    });
                    paymentTerms.push(paymentTermDetail);
                    firstItem++;
                });

                self.ContractEntryModel.PaymentTermDetails(paymentTerms);
                hasGenerated = false;
            }
        }
        function GenerateBillingDetails() {

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentTermDetails())) {

                var ntp2formatted = self.ContractEntryModel.NetTotalPriceTwo().toString().replace(/,/g, '');

                if (self.ReinstatementModel.IsReinstatement()) {
                    ntp2formatted = 0;
                    var collection = new Dinqyjs.Collection(self.ContractEntryModel.PaymentTermDetails());
                    ntp2formatted = collection.sum(function (element) {
                        return app.utils.toFloatNumber(element.Amount());
                    })
                }

                var balance = app.utils.toFloatNumber(ntp2formatted);

                var total = 0;
                var billingMCF = 0;
                var discountedPrice = app.utils.toFloatNumber(ntp2formatted);

                var totalMCF = app.utils.toFloatNumber(self.ContractEntryModel.McfReservedTwo());
                var hasMCF = false;

                var billingDetails = [];
                $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                    if (!hasMCF && element.MCFInstallment()) {
                        hasMCF = true;
                    }
                    var isComputeMCF = false;
                    var lastDate = element.StartDate();
                    var rate = ((element.InterestRate() / 100) / 12);
                    var nper = element.NumberOfInstallment();
                    var pv = app.utils.toFloatNumber(element.Amount());
                    var pmt = element.InterestRate() === 0 ? (pv / element.NumberOfInstallment()) : app.utils.pmt(rate, nper, pv);
                    var mcfStart = nper - element.MCFInstallment();
                    if (element.MCFInstallment() > 0 && nper == element.MCFInstallment()) {
                        isComputeMCF = true;
                    }

                    var mcf = 0;

                    for (var x = 0; x < element.NumberOfInstallment() ; x++) {

                        var interest = pv * rate;

                        var principal = pmt - interest;

                        if ((mcfStart > 0 && x >= mcfStart) || isComputeMCF) {
                            mcf = totalMCF / element.MCFInstallment();
                            principal = principal - mcf;
                        }

                        pv = pv - (principal + mcf);
                        balance = mcf == 0 ? balance - principal : balance - (principal + mcf);
                        discountedPrice = discountedPrice;
                        var assumedBalance = Math.abs(balance);


                        var amountPaid = 0.00;
                        var billingDetail = {
                            Id: UUID.generate(),
                            CompositeKey: moment().format('YYYYMMDD'),
                            Number: x + 1,
                            TransactionTypeCode: element.TransactionTypeCode,
                            Amortization: pmt,
                            AmortizationString: pmt.toCurrency(2, '.', ','),
                            Balance: assumedBalance,
                            BalanceString: assumedBalance.toCurrency(2, '.', ','),
                            Interest: interest,
                            InterestString: interest.toCurrency(2, '.', ','),
                            Principal: principal,
                            PrincipalString: principal.toCurrency(2, '.', ','),
                            AmountPaid: 0.00,
                            AmountPaidString: amountPaid.toCurrency(2, '.', ','),
                            MCF: mcf,
                            MCFString: mcf.toCurrency(2, '.', ','),
                            PaymentTermDetailId: element.Id,
                            PaymentTermDetailKey: element.CompositeKey,
                            DisplayOrder: element.DisplayOrder
                        }

                        var billingDueDate = new Date();
                        switch (x) {
                            case 0:
                                billingDueDate = element.StartDate();

                                break;
                            default:
                                switch (element.PaymentPlanBaseName()) {
                                    case "Daily":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        billingDueDate = moment(lastDate).add(x + interval, 'days');

                                        break;
                                    case "Monthly":
                                        var interval = element.Interval() == 1 || element.Interval() == 0 ? 0 : element.Interval() - 1;
                                        var date = moment(element.StartDate(), ['MM/DD/YYYY']);

                                        billingDueDate = date.add(x + interval, 'months').format('MM/DD/YYYY');

                                        if (parseFloat(billingDetail.Amortization.toFixed(2)) > (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)))) {
                                            var toAdd = parseFloat(billingDetail.Amortization.toFixed(2)) - (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)));
                                            billingDetail.Principal = billingDetail.Principal + toAdd;
                                            billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');
                                        } else if (parseFloat(billingDetail.Amortization.toFixed(2)) < (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2)))) {
                                            var toDeduct = (parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2))) - parseFloat(billingDetail.Amortization.toFixed(2));
                                            billingDetail.Principal = billingDetail.Principal - toDeduct;
                                            billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',')
                                        }


                                        break;
                                }
                                break;
                        }

                        total += parseFloat(billingDetail.Principal.toFixed(2));
                        billingMCF += parseFloat(billingDetail.MCF.toFixed(2));

                        if (parseFloat(billingDetail.BalanceString) == 0) {

                            var totalNTP = hasMCF ? total + totalMCF : total;

                            if (totalNTP < discountedPrice) {
                                var toAdd = discountedPrice - totalNTP;

                                billingDetail.Principal = billingDetail.Principal + toAdd;
                                billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');

                            } else if (totalNTP > discountedPrice && ((totalNTP - discountedPrice) <= 1)) {
                                var toDeduct = totalNTP - discountedPrice;

                                billingDetail.Principal = billingDetail.Principal - toDeduct;
                                billingDetail.PrincipalString = billingDetail.Principal.toCurrency(2, '.', ',');
                            };



                            if (billingMCF > 0 && totalMCF > billingMCF) {
                                billingDetail.MCF = billingDetail.MCF + (totalMCF - billingMCF);
                                billingDetail.MCFString = billingDetail.MCF.toCurrency(2, '.', ',');

                            } else if (billingMCF > 0 && billingMCF > totalMCF) {
                                billingDetail.MCF = billingDetail.MCF - (billingMCF - totalMCF);
                                billingDetail.MCFString = billingDetail.MCF.toCurrency(2, '.', ',');
                            }

                            billingDetail.Amortization = parseFloat(billingDetail.Principal.toFixed(2)) + parseFloat(billingDetail.Interest.toFixed(2)) + parseFloat(billingDetail.MCF.toFixed(2));
                            billingDetail.AmortizationString = billingDetail.Amortization.toCurrency(2, '.', ',');

                        }


                        billingDetail.DueDate = app.utils.formatDate(billingDueDate);
                        lastDate = app.utils.formatDate(billingDueDate);
                        billingDetails.push(billingDetail);

                    }
                });

                self.ContractEntryModel.BillingDetails(billingDetails);
                hasGenerated = true;
            }
        }
        function GeneratePaymentTermAndBillingDetails(paymentTerm, netTotalPrice, contractDate, contractEntry) {
            var ntp = app.utils.toFloatNumber(netTotalPrice);
            app.utils.ajax({
                url: '../../api/Reference/GeneratePaymentTermAndBillingDetails',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { PaymentTerm: paymentTerm, NetTotalPrice: ntp, ContractDate: contractDate, ContractEntry: contractEntry },
            }, function (data) {
                var paymentTerms = [];
                var billingDetails = [];

                $.each(data.PaymentTermDetails, function (index, element) {

                    var detail =
                    {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        ComposedId: element.ComposedId,
                        PurchaseAgreementNumber: ko.observable(),
                        PercentValue: ko.observable(element.PercentValue),
                        Interval: ko.observable(element.Interval),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Amount: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                        StartDate: ko.observable(element.StartDate),
                        PaymentPlanDetailBaseId: ko.observable(element.PaymentPlanDetailBase.Id),
                        PaymentPlanDetailBaseKey: ko.observable(element.PaymentPlanDetailBase.Key),
                        PaymentPlanDetailBaseName: ko.observable(element.PaymentPlanDetailBaseName),
                        PaymentPlanDetailId: ko.observable(element.PaymentPlanDetail.Id),
                        PaymentPlanDetailKey: ko.observable(element.PaymentPlanDetail.Key),

                        PaymentPlanDetailTransactionTypeCode: ko.observable(element.PaymentPlanDetailTransactionTypeCode)

                    };


                    paymentTerms.push(detail);
                });
                $.each(data.BillingDetails, function (index, element) {

                    var detail =
                    {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        ComposedId: element.ComposedId,
                        Number: ko.observable(element.Number),
                        DueDate: ko.observable(element.DueDate),
                        Amortization: ko.observable(element.Amortization.toCurrency(2, '.', ',')),
                        Interest: ko.observable(element.Interest.toCurrency(2, '.', ',')),
                        Principal: ko.observable(element.Principal.toCurrency(2, '.', ',')),
                        Balance: ko.observable(element.Balance.toCurrency(2, '.', ',')),
                        AmountPaid: ko.observable(element.AmountPaid.toCurrency(2, '.', ',')),
                        PaymentTermDetailId: ko.observable(element.PaymentTermDetail.Id),
                        PaymentTermDetailKey: ko.observable(element.PaymentTermDetail.Key),
                        ContractEntry: ko.observable(element.ContractEntry),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode)
                    };


                    billingDetails.push(detail);
                });


                self.ContractEntryModel.PaymentTermDetails(paymentTerms);
                self.ContractEntryModel.BillingDetails(billingDetails);
            });
        }
        function InitilizePaymentPlanDropDown() {
            //console.log("DROPDOWN 2 TRIGGERED")
            //var raw = GetList('../../api/Reference/GetProjectPaymentPlansWithDetailsByProject');
            //var collection = new Dinqyjs.Collection(raw);
            //if (app.utils.notNullOrUndefined(collection)) {
            //    paymentPlanRawList = raw;
            //    paymentPlanCollection = collection;
            //}
        }
        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module, module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return module != 'GetLotStatuses' ? element.Code : element.Name;
                }).distinct().map(function (element) { return { Text: element, Value: element }; });

                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    switch (module) {
                        case "GetPhases":
                            self.QueryModel.Phases(newCollection.raw());
                            break;
                        case "GetSectors":
                            self.QueryModel.Sectors(newCollection.raw());
                            break;
                        case "GetBlocks":
                            self.QueryModel.Blocks(newCollection.raw());
                            break;
                        case "GetLotClasses":
                            self.QueryModel.LotClasses(newCollection.raw());
                            break;
                        case "GetLotStatuses":
                            self.QueryModel.LotStatuses(newCollection.raw());
                            self.QueryModel.LotStatus('Available');
                            break;
                        case "GetProjectPaymentPlansWithDetailsByProject":
                            paymentPlanRawList = raw;
                            paymentPlanCollection = collection;
                            break;
                        case "GetCollectorDetails":

                            CollectorDetailList = raw;
                            CollectorDetailCollection = collection;
                            break;
                    }
                }
                else {
                    switch (module) {
                        case "GetPhases":
                            self.QueryModel.Phases([]);
                            break;
                        case "GetSectors":
                            self.QueryModel.Sectors([]);
                            break;
                        case "GetBlocks":
                            self.QueryModel.Blocks([]);
                            break;
                        case "GetLotClasses":
                            self.QueryModel.LotClasses([]);
                            break;
                        case "GetLotStatuses":
                            self.QueryModel.LotStatuses([]);
                            break;
                        case "GetProjectPaymentPlansByProject":
                            paymentPlanRawList = [];
                            break;
                    }
                }
            }
        }

        function ValidatePaymentTermDate() {
            var bool = true;
            var dueDate = lastPaidDueDate;

            //if (app.utils.notNullOrUndefined(dueDate)) {
            //    $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
            //        if (new Date(element.StartDate()) <= new Date(dueDate)) {
            //            bool = false;
            //            return false;
            //        }
            //    });
            //}

            return bool;
        }

        function GetList(url, module) {
            var items = [];
            if (module != 'GetLotStatuses') {

                app.utils.ajax({
                    url: url,
                    type: 'GET',
                    async: false,
                    dataType: 'json',

                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        if (data.length > 0) {
                            items = data;
                        } else {
                            items = [];
                        }
                    }
                });
            } else {
                app.utils.ajax({
                    url: '../../api/Reference/GetReferences',
                    type: 'GET',
                    async: false,
                    dataType: 'json',
                    data: { typeCode: 'LOT_STATUS' },
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        if (data.length > 0) {
                            items = data;
                        } else {
                            items = [];
                        }
                    }
                });
            }
            return items;
        }

        function FilterTable() {

            self.ContractDataTable.fnReloadAjax();

        }

        function GetTransferOfRightsContractAdjustmentType() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferenceBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: 'C_A_T_T_R' },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ComposedId);
                }
            });
        }

        function GetAdjustmentRemarks(id) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetContractAdjustment',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });
            return item;
        }

        function GetRestructureContractAdjustmentType() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferenceBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: 'C_A_T_RESTRUCTURE' },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ComposedId);
                }
            });
        }

        function GetChangeDueDateContractAdjustmentType() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferenceBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: 'C_A_T_C_D_D' },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ComposedId);
                }
            });
        }

        function GetChangeLotLocationContractAdjustmentType() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferenceBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: 'C_A_T_C_L_L' },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ComposedId);
                }
            });
        }

        function GetContractAdjustmentType(code) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetReferenceBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: code },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });

            return item;
        }


        function GetVat(code) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetTaxSetupBy',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { code: code },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });

            return item;
        }

        function GetMcf(id) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetMaintenanceCareFundDetailBySector',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { id: id },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });
            //console.log(id);
            //console.log(item);
            return item;

        }

        function GetSalesDiscount() {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlanByProject',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });

            return item;
        }

        function ValidateTotalAmount() {
            var ntpLessPayments = self.ContractEntryModel.NetTotalPriceLessPayments();
            //var totalPaymentTermDetail = self.ContractEntryModel.SubtotalAmount().indexOf(',') != -1 ? self.ContractEntryModel.SubtotalAmount().replace(',', '') : self.ContractEntryModel.SubtotalAmount();
            var totalPaymentTermDetail = app.utils.toFloatNumber(self.ContractEntryModel.SubtotalAmount());

            if (parseFloat(ntpLessPayments).toFixed(2) == parseFloat(totalPaymentTermDetail).toFixed(2)) {
                return true;
            } else {
                return false;
            }
        }

        function GetLastPaidDueDate() {
            var invoices = new Dinqyjs.Collection(self.ContractEntryModel.BillingDetails()).descending(function (e) {
                //console.log(e);
                var date = new Date(e.DueDate());
                return date;
            }).where(function (e) {
                return e.AmountPaid() != 0;
            }).take(1);

            if (invoices.raw().length >= 1) {
                return invoices.shift().DueDate();
            } else {
                return null;
            }
        }

        function GetTransactionTypeCollection() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetTransactionTypes',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            transactionTypeList = items;
            transactionTypeCollection = new Dinqyjs.Collection(transactionTypeList);
        }

        function GetTransactionTypes() {

            var newCollection = transactionTypeCollection.map(function (element) {
                return { Text: element.Code, Value: element.ComposedId }
            });

            return newCollection.raw();


        }

        function GetPaymentPlanBaseCollection() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { typeCode: 'PAYMENT_PLAN_BASE' },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            paymentPlanBaseList = items;
            paymentPlanBaseCollection = new Dinqyjs.Collection(paymentPlanBaseList);
        }
        function GetPaymentPlanBases() {

            var newCollection = paymentPlanBaseCollection.map(function (element) {
                return { Text: element.Name, Value: element.ComposedId }
            });

            return newCollection.raw();


        }

        function loadgrandtotal() {

            var totalAmount = 0;

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentTermDetails()) && self.ContractEntryModel.PaymentTermDetails().length > 0) {
                $('.amountInput').each(function () {
                    var value = $(this).val();
                    var valueFormatted = value.toString().replace(/,/g, '');
                    totalAmount += app.utils.toFloatNumber(valueFormatted);
                    self.ContractEntryModel.SubtotalAmount(totalAmount.toCurrency(2, '.', ','));

                });
            } else {
                self.ContractEntryModel.SubtotalAmount(totalAmount.toCurrency(2, '.', ','));
            }



        }
        //#endregion//#region -- --
        //#endregion

        //#endregion


        //#endregion

        //#region -- Data Table Function --

        function InitializeDataTable() {


            self.ContractDataTable = $('#ContractEntryTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetContractEntriesByFilter',
                aoColumns: [
                    { mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'ProspectSurname' },
                    { mDataProp: 'ProspectFirstName' },
                    { mDataProp: 'ProspectMiddleName' },
                    { mDataProp: 'ProspectCode' },
                    { mDataProp: 'IsPosted' },
                    { mDataProp: 'LotDescription' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "ProspectMiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                        { FilterName: "Status", Value: app.utils.notNullOrUndefined(self.QueryModel.Status()) ? self.QueryModel.Status() : null },
                        { FilterName: "LotDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.LotDescription()) ? self.QueryModel.LotDescription() : null },
                        { FilterName: "IsFirstLoad", Value: isFirstLoad },
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });
                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'ContractEntryTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.Delete = function (data) {

                        DeleteContractEntry(data);

                    };


                    data.Edit = function (data) {
                        lastPaidDueDate = null;
                        EditContractEntry(data);
                    };
                    data.NetTotalPrice = data.NetTotalPriceOne.toCurrency(2, '.', ',');
                    data.ContractIsPosted = data.IsPosted ? true : false;

                    data.ViewContract = function (data) {
                        ViewContract(data);
                    };
                    ko.renderTemplate('ContractEntryTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#region -- Subscriptions --

        //#region -- Change Lot Location --

        self.ChangeLotLocationModel.LotData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var netTotalPrice = parseFloat(data.TotalPrice);
                var discountOne = self.ContractEntryModel.DiscountOne();
                var discountTwo = self.ContractEntryModel.DiscountTwo();
                var discount = parseFloat(discountOne.indexOf(',') != -1 ? discountOne.replace(',', '') : discountOne) + parseFloat(discountTwo.indexOf(',') != -1 ? discountTwo.replace(',', '') : discountTwo);
                var total = netTotalPrice - data.InventoryDiscount;

                self.ContractAdjustmentModel.Lot(data.ComposedId);

                var ntp1 = app.utils.toFloatNumber(data.TotalPrice) - app.utils.toFloatNumber(data.InventoryDiscount);
                var ntp2 = ntp1 - app.utils.toFloatNumber(discountOne) - app.utils.toFloatNumber(discountTwo);

                self.ContractEntryModel.NetTotalPriceOne(ntp1.toCurrency(2, '.', ','));
                self.ContractEntryModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
                self.ChangeLotLocationModel.LotPrice(total.toCurrency(2, '.', ','));
                EvaluateLotLocationValues(data.TotalPrice);
            }

        });


        self.ChangeLotLocationModel.PaymentPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractAdjustmentModel.PaymentPlan(data);
            }
        });

        //self.ChangeLotLocationModel.TransactionDate.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        self.ChangeLotLocationModel.StartDate(data);
        //    }
        //});



        self.ChangeLotLocationModel.StartDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var dueDate = (GetLastPaidDueDate());
                if (app.utils.notNullOrUndefined(dueDate)) {
                    lastPaidDueDate = dueDate;
                    self.ChangeLotLocationModel.StartDate(data);
                    self.ChangeLotLocationModel.LastPaidDueDate(dueDate);
                    loadgrandtotal();

                    //if (new Date(data) < new Date(dueDate)) {
                    //    self.MessageModel.Message('Start Date must be greater than last paid due date (' + dueDate + ').');
                    //    app.dialog.load('Message', '#MessageModal', 400);
                    //    self.ChangeLotLocationModel.StartDate(null);
                    //}


                }
            }
        });
        //#endregion

        //#region -- Contract Entry --

        self.ContractEntryModel.DiscountOne.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())) {
                var ntp = self.ContractEntryModel.NetTotalPriceOne();

                var ntp1 = ntp.toString().replace(/,/g, '');
                ntp1 = app.utils.toFloatNumber(ntp1);

                var ntp2 = 0;
                var discount = data.toString().replace(/,/g, '');
                var discount1 = app.utils.toFloatNumber(discount);
                var discount2 = self.ContractEntryModel.DiscountTwo().toString().replace(/,/g, '');
                discount2 = app.utils.toFloatNumber(discount2);

                if (app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo())) {
                    ntp2 = ntp1 - (discount1 + discount2);
                } else {
                    ntp2 = ntp1 - (discount1);
                }

                self.ContractEntryModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
            }
        });

        self.ContractEntryModel.DiscountTwo.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())) {
                var ntp = self.ContractEntryModel.NetTotalPriceOne();

                var ntp1 = ntp.toString().replace(/,/g, '');
                ntp1 = app.utils.toFloatNumber(ntp1);
                var ntp2 = 0;
                var discount = data.toString().replace(/,/g, '');
                var discount2 = app.utils.toFloatNumber(discount);
                var discount1 = self.ContractEntryModel.DiscountOne().toString().replace(/,/g, '');
                discount1 = app.utils.toFloatNumber(discount1);

                if (app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne())) {
                    ntp2 = ntp1 - (discount1 + discount2);
                } else {
                    ntp2 = ntp1 - (discount2);
                }

                self.ContractEntryModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
            }
        });

        self.ContractEntryModel.NetTotalPriceTwo.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.Lot())
                && isLotDataLoaded) {
                isLotDataLoaded = false;

                var ntp1Formatted = self.ContractEntryModel.NetTotalPriceOne().toString().replace(/,/g, '');
                var ntp2Formmated = data.toString().replace(/,/g, '');

                var ntp1 = app.utils.toFloatNumber(ntp1Formatted);
                var ntp2 = app.utils.toFloatNumber(ntp2Formmated);

                var lot = GetLot(self.ContractEntryModel.Lot());
                var vatAccrued = 0;
                var mcfReserved = 0;
                var vatAccruedTwo = 0;
                var mcfReservedTwo = 0;
                var vatPercent = 0;
                var mcfPercent = 0;

                var mcf = GetMcf(lot.Sector.Id + '_' + lot.Sector.Key);
                if (app.utils.notNullOrUndefined(mcf)) {

                    if (mcf.IsAmount) {
                        mcfReserved = mcf.Value * (app.utils.notNullOrUndefined(lot) ? lot.NumberOfLots : 1);
                        mcfReservedTwo = mcf.Value * (app.utils.notNullOrUndefined(lot) ? lot.NumberOfLots : 1);

                    } else if (mcf.IsPercent) {

                        mcfPercent = (mcf.Value / 100);



                        var mcfValue1 = ntp1 * mcfPercent;

                        var mcfValue2 = ntp2 * mcfPercent;

                        mcfReserved = mcfValue1;

                        mcfReservedTwo = mcfValue2;


                        self.ContractEntryModel.McfPercent(mcfPercent);


                    }
                    self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
                }



                var vat = GetVat('VAT');
                if (app.utils.notNullOrUndefined(vat)) {
                    var vatA = (ntp1 - mcfReserved) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);
                    var vatB = (ntp2 - mcfReservedTwo) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);

                    vatAccrued = vatA;
                    vatAccruedTwo = vatB;
                    vatPercent = (vat.PercentValue / 100);
                    self.ContractEntryModel.TaxSetup(vat.ComposedId);
                    self.ContractEntryModel.VatPercent(vatPercent);

                }

                var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;
                self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                isLotDataLoaded = true;
                self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                    //GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), ntp2, self.ContractEntryModel.ContractDate(), null);
                    GeneratePaymentTermDetails();
                    loadgrandtotal();
                }
            }
        });





        self.ContractEntryModel.LotData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractEntryModel.Lot(data.ComposedId);
                //self.ContractEntryModel.TotalPriceAmount(data.TotalPrice);
                //self.ContractEntryModel.InventoryDiscount(data.InventoryDiscount);

                isLotDataLoaded = false;

                var ntp1 = app.utils.toFloatNumber(data.TotalPrice) - app.utils.toFloatNumber(data.InventoryDiscount);

                self.ContractEntryModel.TotalPriceAmount(app.utils.toFloatNumber(data.TotalPrice));

                self.ContractEntryModel.InventoryDiscount(app.utils.toFloatNumber(data.InventoryDiscount));

                self.ContractEntryModel.NetTotalPriceOne(ntp1);
                if (app.utils.notNullOrUndefined(data.LandOwner)) {
                    var landOwnerComposedId = data.LandOwner.Id + '_' + data.LandOwner.Key;

                    var projectCode = self.ContractEntryModel.ProjectCode();
                    var paNumber = self.ContractEntryModel.PurchaseAgreementNumber();

                    if (!app.utils.notNullOrUndefined(projectCode)) {
                        projectCode = paNumber.substring(0, paNumber.indexOf("-"));
                    }

                    GetLandOwner(landOwnerComposedId, projectCode);

                }


                self.ContractEntryModel.McfReserved(0);
                self.ContractEntryModel.VatAccrued(0);
                self.ContractEntryModel.McfReservedTwo(0);
                self.ContractEntryModel.VatAccruedTwo(0);
                self.ContractEntryModel.McfPercent(0);
                self.ContractEntryModel.VatPercent(0);

                if (!app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne()) || self.ContractEntryModel.DiscountOne() == 0) {
                    self.ContractEntryModel.DiscountOne(0);
                }

                if (!app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo()) || self.ContractEntryModel.DiscountTwo() == 0) {
                    self.ContractEntryModel.DiscountTwo(0);
                }
                var salesDiscount = null;

                salesDiscount = GetSalesDiscount();
                if (app.utils.notNullOrUndefined(salesDiscount)) {
                    if (salesDiscount.IsAmount) {
                        self.ContractEntryModel.DiscountOne(salesDiscount.DiscountValue);

                    }
                }

                var vatAccrued = 0;
                var mcfReserved = 0;
                var vatAccruedTwo = 0;
                var mcfReservedTwo = 0;
                var vatPercent = 0;
                var mcfPercent = 0;
                var discount1Formatted = self.ContractEntryModel.DiscountOne().toString().replace(/,/g, '');
                var discount2Formmated = self.ContractEntryModel.DiscountTwo().toString().replace(/,/g, '');

                var ntp2 = ntp1 - app.utils.toFloatNumber(discount1Formatted) - app.utils.toFloatNumber(discount2Formmated);

                var mcf = GetMcf(data.Sector.Id + '_' + data.Sector.Key);
                if (app.utils.notNullOrUndefined(mcf)) {
                    if (mcf.IsAmount) {
                        mcfReserved = mcf.Value * data.NumberOfLots;
                        mcfReservedTwo = mcf.Value * data.NumberOfLots;
                    } else if (mcf.IsPercent) {

                        mcfPercent = (mcf.Value / 100);



                        var mcfValue1 = ntp1 * mcfPercent;

                        var mcfValue2 = ntp2 * mcfPercent;

                        mcfReserved = mcfValue1;

                        mcfReservedTwo = mcfValue2;


                        self.ContractEntryModel.McfPercent(mcfPercent);

                    }
                    self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
                }

                var vat = GetVat('VAT');
                if (app.utils.notNullOrUndefined(vat)) {

                    var vatA = (ntp1 - mcfReserved) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);
                    var vatB = (ntp2 - mcfReservedTwo) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);

                    vatAccrued = vatA;
                    vatAccruedTwo = vatB;
                    vatPercent = (vat.PercentValue / 100);
                    self.ContractEntryModel.TaxSetup(vat.ComposedId);
                    self.ContractEntryModel.VatPercent(vatPercent);

                }

                var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;

                var discountOne = app.utils.stringNotNullOrEmpty(discount1Formatted) ? app.utils.toFloatNumber(discount1Formatted) : 0;
                var discountTwo = app.utils.stringNotNullOrEmpty(discount2Formmated) ? app.utils.toFloatNumber(discount2Formmated) : 0;

                var ntp1Formatted = self.ContractEntryModel.NetTotalPriceOne().toString().replace(/,/g, '');
                var netTotalPriceOne = app.utils.toFloatNumber(ntp1Formatted);
                var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

                var totalpriceFormatted = self.ContractEntryModel.TotalPriceAmount().toString().replace(/,/g, '');
                var totalprice = parseFloat(totalpriceFormatted);
                var inventoryDiscount = self.ContractEntryModel.InventoryDiscount();

                self.ContractEntryModel.TotalPriceAmount(totalprice.toCurrency(2, '.', ','));
                self.ContractEntryModel.InventoryDiscount(inventoryDiscount);
                self.ContractEntryModel.DiscountOne(discountOne.toCurrency(2, '.', ','));
                self.ContractEntryModel.DiscountTwo(discountTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                self.ContractEntryModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                self.ContractEntryModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));


                isLotDataLoaded = true;
                if (app.utils.notNullOrUndefined(currentLot) && currentLot !== data.ComposedId) {
                    if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {

                        //GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), self.ContractEntryModel.NetTotalPriceTwo(), self.ContractEntryModel.ContractDate(), null);
                        GeneratePaymentTermDetails();
                        loadgrandtotal();
                    }
                    currentLot = data.ComposedId;
                }

            }
        });

        self.ContractEntryModel.ContractDate.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data) && isLotDataLoaded) {

                if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                    //GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), self.ContractEntryModel.NetTotalPriceTwo(), data, null);
                    GeneratePaymentTermDetails();
                    GenerateBillingDetails();
                    loadgrandtotal();
                }
            }
        });

        self.ContractEntryModel.PaymentPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && !app.utils.notNullOrUndefined(data.Key) && isLotDataLoaded) {

                var contractEntry = app.utils.notNullOrUndefined(self.ContractEntryModel.Id()) ? self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key() : null;

                var netTotalPrice = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());

                if (!isEdit || self.ReinstatementModel.IsReinstatement()) {
                    //GenerateTermAndBillingDetails(data, netTotalPrice, self.ContractEntryModel.ContractDate(), contractEntry);
                    GeneratePaymentTermDetails();
                    loadgrandtotal();
                } else if (data != currentPaymentPlan) {
                    //GenerateTermAnBillingDetails(data, netTotalPrice, self.ContractEntryModel.ContractDate(), contractEntry);                  
                    currentPaymentPlan = data;
                    GeneratePaymentTermDetails();
                    loadgrandtotal();
                }



                var id = ParseId(data);

                var first = paymentPlanCollection.first(function (element) {
                    return element.PaymentPlan.Id === id;
                });

                self.ContractEntryModel.PaymentPlanDescription(first.Description);
            }
        });

        //#endregion

        //#region -- Change Due Date --

        self.ChangeDueDateModel.DueDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractAdjustmentModel.DueDate(data);
            }
        });

        //#endregion

        //#region -- Transfer Of Lot --

        self.TransferOfRightsModel.ProspectData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.ProspectId(data.ProspectId);
                self.DebitMemoEntryModel.ProspectName(data.FullName);
                self.TransferOfRightsModel.IsNextShown(true);
                self.DebitMemoEntryModel.Prospect(data.ComposedId);
                self.ContractAdjustmentModel.Prospect(data.ComposedId);

                self.TransferOfRightsModel.IsProspectIdShown(true);
                self.TransferOfRightsModel.ProspectId(data.ProspectId);
            } else {
                self.TransferOfRightsModel.IsNextShown(false);
                self.TransferOfRightsModel.IsProspectIdShown(false);

            }
        });
        self.TransferOfRightsModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.Prospect(data);
                self.ContractAdjustmentModel.Prospect(data);


            } else {
                self.TransferOfRightsModel.IsNextShown(false);
                self.TransferOfRightsModel.IsProspectIdShown(false);

            }
        });

        self.TransferOfRightsModel.ProspectCode.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.ProspectId(data);

                self.TransferOfRightsModel.IsNextShown(true);

                self.TransferOfRightsModel.IsProspectIdShown(true);
                self.TransferOfRightsModel.ProspectId(data);
            } else {
                self.TransferOfRightsModel.IsNextShown(false);
                self.TransferOfRightsModel.IsProspectIdShown(false);

            }
        });

        self.TransferOfRightsModel.ProspectName.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                self.DebitMemoEntryModel.ProspectName(data);
                self.TransferOfRightsModel.IsNextShown(true);

                self.TransferOfRightsModel.IsProspectIdShown(true);
            } else {
                self.TransferOfRightsModel.IsNextShown(false);
                self.TransferOfRightsModel.IsProspectIdShown(false);

            }
        });
        function LoadProspectSelection(data, model) {

            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].ProspectName, Property: 'FullName' }, { UseBinder: true, Binder: self[model].Prospect, Property: 'ComposedId' }, { UseBinder: true, Binder: self[model].ProspectCode, Property: 'ProspectId' }];

            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadAgentSelection(data, model) {

            self.AgentSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].AgentName, Property: 'FullName' }, { UseBinder: true, Binder: self[model].Agent, Property: 'ComposedId' }, { UseBinder: true, Binder: self[model].AgentCode, Property: 'AgentId' }, { UseBinder: true, Binder: self[model].AgentLevelCode, Property: 'AgentLevelCode' }];
            self.AgentSelectionModel.Init(data, null, true, null);
        }

        function LoadLotSelection(data, model) {
            self.LotSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].LotDescription, Property: 'LotDescription' }, { UseBinder: true, Binder: self[model].Lot, Property: 'ComposedId' }];
            self.LotSelectionModel.LotData = self[model].LotData;

            self.LotSelectionModel.Init(data, null, null, null, null);
        }

        function GetCurrentNumberSeries() {
            var currentProject = GetCurrentProject();
            app.utils.ajax({
                url: '../../api/Reference/GetNumberSeriesControl',
                type: 'GET',
                async: true,
                data: { code: 'PANo', projectId: currentProject.Id, projectKey: currentProject.Key, includeDeleted: null },
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    self.ContractEntryModel.PurchaseAgreementNumberSeries(response.Series);
                }
            });
        }
        function GetCurrentProject() {

            var data;
            app.utils.ajax({
                url: '../../api/Reference/GetSelectedProject',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    data = response;
                    self.ContractEntryModel.ProjectCode(data.Code);
                    self.ContractEntryModel.PAPrefix(data.Code + '-PA');
                }
            });

            return data;


        }

        function GetLandOwner(id, projectCode) {
            app.utils.ajax({
                url: '../../api/Reference/GetLandOwner',
                type: 'GET',
                async: false,
                data: { id: id, projectCode: projectCode },
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    self.ContractEntryModel.LandOwnerCode(response.Code);
                }
            });
        }
        //#endregion


        //#endregion

        function Reinstatement() {
            self.ReinstatementModel.OldPaymentPlan('');
            self.ReinstatementModel.OldLot('');

            self.ContractEntryModel.isGenerateVisible(true);
            self.ContractEntryModel.IsPosted(false);
            self.ContractEntryModel.IsView(false);
            self.ContractEntryModel.IsCreate(true);
            self.ContractEntryModel.IsCancelled(false);
            self.ContractEntryModel.ContractEntryIsEdit(false);
            self.ContractEntryModel.EnableInputs(true);
            self.ReinstatementModel.OldPaymentPlan(self.ContractEntryModel.PaymentPlan());
            self.ReinstatementModel.OldLot(self.ContractEntryModel.Lot())

            self.ReinstatementModel.IsReinstatement(true);

            var amountPaid = new Dinqyjs.Collection(self.ContractEntryModel.BillingDetails()).where(function (e) {
                return e.AmountPaid() > 0
            })
                .sum(function (e) {
                    //var totalPayment = e.Principal() == 0 ? 0 : e.AmountPaid();                
                    var totalPayment = 0;
                    if (e.AmountPaid() >= e.Principal()) {
                        totalPayment = e.Principal();
                    } else if (e.AmountPaid() > e.Interest()) {
                        totalPayment = e.AmountPaid() - e.Interest();
                    }
                    return totalPayment;
                });

            if (self.ReinstatementModel.IsNewPrice() || !self.ReinstatementModel.IsAvailable()) {
                self.ContractEntryModel.NetTotalPriceOne(0);
                self.ContractEntryModel.NetTotalPriceTwo(0);
                self.ContractEntryModel.McfReservedTwo(0);
                self.ContractEntryModel.VatAccruedTwo(0);
                self.ContractEntryModel.LotListPrice(0);
                self.ContractEntryModel.SubtotalAmount(0);
                self.ReinstatementModel.TotalAmountPaid(amountPaid);
                self.ContractEntryModel.LotDescription('');

            }

            self.ContractEntryModel.PaymentTermDetails([]);
            self.ContractEntryModel.BillingDetails([]);
            self.ContractEntryModel.PaymentPlan(null);

            self.ReinstatementModel.TempTotalAmountPaid(amountPaid);


            //GeneratePaymentTermDetailsForAdjustment(false);
            //GenerateBillingDetailsForAdjustment(self.ContractAdjustmentModel.PaymentPlan());

            //loadgrandtotal();
        }

    };

    //#endregion
})(this.app, jQuery);