(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //   
    //}; 

    ////#endregion

    //#region InitializationPz
    var viewportHeight = $(window).height();

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
    }

    $(function () {
        var viewModel = {};
        viewModel = new AccountsReceivablesViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.DebitMemoEntryModel);
        ko.attach('DebitMemoEntryModel', viewModel.DebitMemoEntryModel);
        ko.validatedObservable(viewModel.CreditMemoEntryModel);
        ko.attach('CreditMemoEntryModel', viewModel.CreditMemoEntryModel);
        ko.validatedObservable(viewModel.OrEntryModel);
        ko.attach('OrEntryModel', viewModel.OrEntryModel);
        ko.validatedObservable(viewModel.ErrorModel);
        ko.attach('ErrorModel', viewModel.ErrorModel);
        ko.attach('SummaryModel', viewModel.SummaryModel);
        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion

        viewModel.Init();

        $.fn.modal.Constructor.prototype.enforceFocus = function () { };

        $('body').on('keyup', 'input.paidAmount', function () {
            var total = 0;
            $(".paidAmount").each(function () {
                var value = $(this).val();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                total += parseFloat(value);
            });
            viewModel.OrEntryModel.AmountPaid(total.toCurrency(2, '.', ','));

        });
    });

    //#endregion

    //#region Models

    var AccountsReceivablesViewModel = function () {



        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;

        var errorsInPost = null;
        var errorsInPostCollection;
        var setAmounts = false;
        var orEntryDetailsCollection;
        var isFromEdit = false;
        var isFirstLoad = false;
        var isDataLoaded = false;
        var isFromEdit = false;
        //#endregion 

        //#region Properties


        self.API = {
            Cancel: '../../api/Reference/CancelOrEntry'

        }
       
        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.SummaryModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid'
            ],
            TotalItems: ko.observable(),
            TotalAmount: ko.observable()
        }

        self.ValidPostingModel = {
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            ValidModel: ko.observable()
        };

        self.IndexModel = {
            PenaltyDays: ko.observable(),
            CheckAll: ko.observable(),
            PostedItems: ko.observable(0),
            SelectedItems: ko.observable(0),
            Percent: ko.observable('0%'),
            PostAccountReceivables: function () {
                errorsInPost = [];
                var selected = [];
                var selectedItemsCount = 0;
                var count = 0;
                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {

                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);

                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {

                        var data = $(this).val();
                        var dataArr = data.split('|');
                        var value = {
                            Id: dataArr[0].split('_')[0],
                            Key: dataArr[0].split('_')[1],
                            Type: dataArr[1],
                            Test: dataArr[2]

                        };
                        selected.push(value);
                    });

                    selectedItemsCount = selected.length;

                    $.each(selected, function (index, element) {

                        console.log(selected);
                        app.utils.ajax({
                            url: '../../api/Reference/PostAccountReceivables',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(element),
                            dataType: 'json',
                        }, function (response) {
                            if (app.utils.notNullOrUndefined(response)) {
                                count++;
                                var message = {
                                    Id: element.Id,
                                    Key: element.Key,
                                    Message: response.Message,
                                    IsSuccess: response.IsSuccess
                                };

                                //errorsInPost.push(message); -- Moved


                                if (count === selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    self.AccountsReceivablesTable.fnReloadAjax();
                                }
                                errorsInPost.push(message);
                            }
                        });
                    });

                    ////timer = setInterval(ClearInterval(selected.length, items), 500);


                } else {
                    messageModel.Notify('warning', 'No Selected Items', '<ul><li>No Selected Message</li></ul>');

                }





            },
            Close: function () {
                $('#PostingModal').modal('hide');
            }
        };


        self.QueryModel = {
            PurchaseAgreementNumber: ko.observable(),
            TransactionNumber: ko.observable(),
            Date: ko.observable(),
            OrNumber: ko.observable(),
            IsOrNumber: ko.observable(true),
            OrDate: ko.observable(),
            ContractEntry: ko.observable().extend({ required: true }),
            Contracts: ko.observable(),
            ContractEntryData: ko.observable(),
            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            DatePosted: ko.observable(),
            CollectorCode: ko.observable(),
            AccountReceivableType: ko.observable(),
            LotDescription: ko.observable(),
            PostStatus: ko.observable(),
            PostStatuses: ko.observableArray([{ Text: "Unposted", Value: "False" },
                { Text: "Posted", Value: "True" }
            ]),
            AccountReceivableTypes: ko.observableArray([{ Text: "OR Entry", Value: "OrEntry" },
                { Text: "Credit Memo", Value: "CreditMemo" },
                { Text: "Debit Memo", Value: "DebitMemo" }
            ]),
            Search: function () {
                isFirstLoad = false;
                FilterTable();
            }
        };
        self.ErrorModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'Close'
            ],
            Message: ko.observable(),
            Close: function () {
                $('#ErrorMessageModal').modal('hide');
            }
        };

        self.DebitMemoEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'Cancel', 'Print'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            Contracts: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntry: ko.observable().extend({ required: true }),
            ContractEntryData: ko.observable(),
            DebitMemoType: ko.observable().extend({ required: true }),
            DebitMemoTypes: ko.observable(),
            LotDescription: ko.observable(),
            TotalAmount: ko.observable(),
            Date: ko.observable().extend({ required: true }),
            Amount: ko.observable().extend({ required: true }),
            DiscountPlan: ko.observable(),
            DiscountPlans: ko.observable(),
            TaxSetup: ko.observable().extend({ required: true }),
            TaxSetups: ko.observable(),
            CollectorDetail: ko.observable().extend({ required: true }),
            CollectorDetails: ko.observable(),
            DueDate: ko.observable().extend({ required: true }),
            Remarks: ko.observable(),
            IsPaSelectShown: ko.observable(),
            IsPaNumberSearchShown: ko.observable(),
            Tax: ko.observable(),
            Discount: ko.observable(),
            TransactionNumber: ko.observable(),
            TaxPercent: ko.observable(),
            IsPosted: ko.observable(),
            Save: function () {
                SaveDebitMemo();
            },
            Cancel: function () {
                CancelDebitMemo();
            },
            Print: function () {
                PrintDebitMemo();
            },
        };

        self.CreditMemoEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'Cancel', 'Print', 'Apply', 'IsSetAmountVisibleCM'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntry: ko.observable().extend({ required: true }),
            Contracts: ko.observable(),
            ContractEntryData: ko.observable(),
            IsPosted: ko.observable(),
            CreditMemoType: ko.observable().extend({ required: true }),
            CreditMemoTypes: ko.observable(),
            Date: ko.observable().extend({ required: true }),
            Amount: ko.observable().extend({ required: true }),
            TransactionNumber: ko.observable(),
            CollectorDetail: ko.observable().extend({ required: true }),
            CollectorDetails: ko.observable(),
            //Collector: ko.observable().extend({ required: true }),
            //Collectors: ko.observable(),
            Remarks: ko.observable(),
            IsPaSelectShown: ko.observable(),
            IsPaNumberSearchShown: ko.observable(),
            IsSetAmountVisibleCM: ko.observable(true),
            IsEnableInput: ko.observable(true),
            OrEntryDetails: ko.observableArray(),
            Allocation: ko.observable(),
            Allocations: ko.observable(),
            IsApplyShown: ko.observable(),
            Save: function () {
                SaveCreditMemo();
            },
            Cancel: function () {
                CancelCreditMemo();
            },
            SetAmount: function () {

                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.CreditMemoEntryModel.ContractEntry();
                var orDate = self.CreditMemoEntryModel.Date();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, 'Credit Memo', true);
                    //ComputeTotalPaid();
                    //self.CreditMemoEntryModel.IsApplyShown(true);
                    self.CreditMemoEntryModel.IsEnableInput(true);
                    self.CreditMemoEntryModel.IsSetAmountVisibleCM(false);
                    ComputeSubtotal();
                }
            },
            Apply: function () {
                //self.CreditMemoEntryModel.IsApplyShown(false);
                self.CreditMemoEntryModel.IsSetAmountVisibleCM(true);
                self.CreditMemoEntryModel.IsEnableInput(false);
            },
            Reset: function () {
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.CreditMemoEntryModel.ContractEntry();
                var orDate = self.CreditMemoEntryModel.Date();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, true, false, 'Credit Memo', false);
                }
                var amount = 0;
                self.CreditMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
            },
            Print: function () {
                PrintCreditMemo();
            },
        };


        self.OrEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'IsSetAmountVisible', 'IsView', 'isValid', 'Cancel', 'Print', 'Reset', 'SetAmount'
            ],
            Discount: ko.observable(0),
            Id: ko.observable(),
            Key: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            LotDescription: ko.observable(),
            ContractEntry: ko.observable(),
            Contracts: ko.observable(),
            ContractEntryData: ko.observable(),
            OrDate: ko.observable().extend({ required: true }),
            AmountPaid: ko.observable().extend({ required: true }),
            SubtotalAmountPaid: ko.observable(),
            SubtotalPrincipal: ko.observable(),
            SubtotalInterest: ko.observable(),
            SubtotalPenalty: ko.observable(),
            SubtotalDiscount: ko.observable(),
            SubtotalTotalDue: ko.observable(),
            SubtotalPreviousAmountPaid: ko.observable(),
            BasicNetCommission: ko.observable(0),
            ORCNetCommissionAM: ko.observable(0),
            ORCNetCommissionUM: ko.observable(0),
            OrNumber: ko.observable().extend({ required: true }),
            PaymentModeName: ko.observable().extend({ required: true }),
            IsPaymentCheck: ko.observable(false),
            PaymentMode: ko.observable().extend({ required: true }),
            PaymentModes: ko.observableArray(),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observable(),
            Collector: ko.observable(),
            Collectors: ko.observable(),
            IsPaSelectShown: ko.observable(),
            IsPosted: ko.observable(),
            IsPaNumberSearchShown: ko.observable(),
            IsSetAmountVisible: ko.observable(true),
            IsEnableInput: ko.observable(true),
            Remarks: ko.observable(),
            Source: ko.observable(),
            CheckNumber: ko.observable(),
            Bank: ko.observable(),
            SourceString: ko.observable('OR Entry'),
            IsCommissionReleased: ko.observable(false),
            Allocation: ko.observable(),
            Allocations: ko.observable(),
            OrEntryDetails: ko.observableArray(),
            IsView: ko.observable(false),
            Save: function () {
                SaveOr();
            },
            Cancel: function () {
                CancelOr();
            },
            SetAmount: function () {
                var selectedDueDate = $('#ORfilterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                self.OrEntryModel.IsSetAmountVisible(false);
                self.OrEntryModel.IsEnableInput(true);
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, 'OR Entry', true);
                    //ComputeTotalPaid();
                    ComputeSubtotal();
                }
            },
            Reset: function () {
                var selectedDueDate = $('#ORfilterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, 'OR Entry', false);
                }
                //var amount = 0;
                //self.OrEntryModel.AmountPaid(amount.toCurrency(2, '.', ','));
                ComputeSubtotal();
            },

            Apply: function () {
                self.OrEntryModel.IsSetAmountVisible(true);
                self.OrEntryModel.IsEnableInput(false);
                ComputeSubtotal();
            },

            Print: function () {
                PrintOR();
            },
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            LoadValidPostingPeriod();
            isFirstLoad = true;
            InitializeDataTable();
            GetPenaltyDays();
            ComputeSubtotal();

            $('#prospectNameDM').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'DebitMemoEntryModel');
                    }
                }
            });


            $('#paNoDM').keydown(function (e) {
                var paNumber = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(paNumber) && app.utils.stringNotNullOrEmpty(paNumber) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(paNumber, 'DebitMemoEntryModel');
                    }
                }
            });

            $('#prospectNameCM').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'CreditMemoEntryModel');
                    }
                }
            });


            $('#paNoCM').keydown(function (e) {
                var paNumber = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(paNumber) && app.utils.stringNotNullOrEmpty(paNumber) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(paNumber, 'CreditMemoEntryModel');
                    }
                }
            });

            $('#prospectNameOR').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'OrEntryModel');
                    }
                }
            });


            $('#paNoOR').keydown(function (e) {
                var paNumber = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(paNumber) && app.utils.stringNotNullOrEmpty(paNumber) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(paNumber, 'OrEntryModel');
                    }
                }
            });
        };

        //#endregion

        //#endregion

        //#region Subscriptions 
        self.OrEntryModel.PaymentMode.subscribe(function (data) {
            if (self.OrEntryModel.PaymentMode() == self.OrEntryModel.PaymentModeName()) {
                self.OrEntryModel.IsPaymentCheck(true);
            }

            else {
                self.OrEntryModel.IsPaymentCheck(false);
            }

        });

        self.QueryModel.AccountReceivableType.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data == "OrEntry") {
                    self.QueryModel.IsOrNumber(true);

                } else {
                    self.QueryModel.IsOrNumber(false);

                }
            }
        });

        self.DebitMemoEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.IsPaSelectShown(true);
                self.DebitMemoEntryModel.Prospect(data);
                GetContractEntryByProspect(data);
            }
        });

        self.DebitMemoEntryModel.ContractEntry.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetLotDescription(data);
            };
        });

        $('#amount').on('keyup', function () {
            if ($(this).val().length <= 0) {
                var amount = 0;
                self.DebitMemoEntryModel.TotalAmount(amount.toCurrency(2, '.', ','));
                self.DebitMemoEntryModel.Tax(amount.toCurrency(2, '.', ','));
                self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));

            } else {
                var input = $(this).val();
                var tax = self.DebitMemoEntryModel.TaxPercent();
                var taxSetup = self.DebitMemoEntryModel.TaxSetup();
                self.DebitMemoEntryModel.Amount(input);
                ComputeTotalAmount();
                ComputeTaxAmount(tax, input, taxSetup);
            }
        });

        self.DebitMemoEntryModel.DiscountPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetDiscountPlanAmount(parameter);
                ComputeTotalAmount();
            } else {
                var amount = 0;
                self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));
                ComputeTotalAmount();
            }
        });

        self.DebitMemoEntryModel.TaxSetup.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                GetTaxAmount(parameter);
            } else {
                var amount = 0;
                self.DebitMemoEntryModel.Tax(amount.toCurrency(2, '.', ','));
                self.DebitMemoEntryModel.TaxPercent('');
            }
        });

        self.CreditMemoEntryModel.Amount.subscribe(function (data) {
            if (setAmounts) return;

            if (!isDataLoaded) return;
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.CreditMemoEntryModel.ContractEntry())) {
                switch (self.CreditMemoEntryModel.Allocation()) {
                    case 'Automatic':
                        var amountPaid = self.CreditMemoEntryModel.Amount();

                        orEntryDetailsCollection.each(function (element, index) {
                            var totalToPay = parseFloat(element.TotalDue) - parseFloat(element.PreviousAmountPaid);

                            if (amountPaid > totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = parseFloat(amountPaid) - totalToPay;
                            } else if (amountPaid == totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = parseFloat(amountPaid) - totalToPay;

                            } else if (amountPaid < totalToPay) {
                                element.AmountPaid = parseFloat(amountPaid);
                                amountPaid -= amountPaid;
                            }
                            return element;
                        });

                        var details = [];

                        $.each(orEntryDetailsCollection.raw(), function (i, e) {
                            var paidAmount = app.utils.notNullOrUndefined(e.AmountPaid) ? parseFloat(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? parseFloat(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? parseFloat(e.Penalty) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? parseFloat(e.Discount) : 0.00;
                            var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (parseFloat(e.TotalDue) + penalty) - discount : 0.00;

                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeaderId,
                                InvoiceHeaderKey: e.InvoiceHeaderKey,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: e.DueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest.toCurrency(2, '.', ','),
                                Penalty: ko.observable(penalty.toCurrency(2, '.', ',')),
                                Discount: ko.observable(discount.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(paidAmount.toCurrency(2, '.', ',')),
                                PreviousAmountPaid: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: ko.observable(true),
                                IsSetAmounts: ko.observable(e.IsSetAmounts),
                                IsWaived: ko.observable(e.IsWaived),
                                IsSetPenalty: ko.observable(e.IsSetPenalty),
                                PenaltyString: ko.observable(e.PenaltyString),
                                IsSetPenaltyAmount: ko.observable(false),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() == false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal();

                                    } else {
                                        var principal = val.Principal.indexOf(',') != -1 ? val.Principal.replace(',', '') : val.Principal;
                                        var interest = val.Interest.indexOf(',') != -1 ? val.Interest.replace(',', '') : val.Interest;
                                        var totalAmountDue = parseFloat(principal) + parseFloat(interest) - parseFloat(discount);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString('Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                        ComputeSubtotal();
                                    }
                                    return true;
                                },
                            };
                            details.push(detail);
                        });

                        self.CreditMemoEntryModel.OrEntryDetails([]);

                        self.CreditMemoEntryModel.OrEntryDetails(details);
                        break;
                    case 'Manual':
                        break;
                }
            }
        });

        // ORENTRY//////////////////////////////////////////////////////////////////
        self.OrEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.OrEntryModel.IsPaNumberSearchShown(false);
                self.OrEntryModel.Prospect(data);
                GetContractEntryByProspect(data);
            }
        });

        self.OrEntryModel.AmountPaid.subscribe(function (data) {
            ComputeSubtotal();
            if (setAmounts) return;

            if (!isDataLoaded) return;

            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.OrEntryModel.ContractEntry())) {
                ComputeSubtotal();
                switch (self.OrEntryModel.Allocation()) {
                    case 'Automatic':
                        ComputeSubtotal();
                        var amountPaid = self.OrEntryModel.AmountPaid();

                        orEntryDetailsCollection.each(function (element, index) {
                            var principal = app.utils.toFloatNumber(element.Principal);
                            var interest = app.utils.toFloatNumber(element.Interest);
                            var penalty = app.utils.toFloatNumber(element.Penalty);
                            var discount = app.utils.toFloatNumber(element.Discount);
                            var paidPrincipal = app.utils.toFloatNumber(element.PaidPrincipal);
                            var paidInterest = app.utils.toFloatNumber(element.PaidInterest);

                            var totalDue = principal + interest + penalty - discount;
                            //var totalToPay = app.utils.toFloatNumber(totalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);
                            var totalToPay = app.utils.toFloatNumber(totalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);

                            if (amountPaid > totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = app.utils.toFloatNumber(amountPaid) - totalToPay;
                            } else if (amountPaid == totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = app.utils.toFloatNumber(amountPaid) - totalToPay;
                            } else if (amountPaid < totalToPay) {
                                element.AmountPaid = app.utils.toFloatNumber(amountPaid);
                                amountPaid -= amountPaid;
                            }


                            return element;
                        });
                        ComputeSubtotal();
                        //var totalPaidAmount = 0;
                        //var value = $('.paidAmount').val();
                        //totalPaidAmount += app.utils.toFloatNumber(value);
                        //var amountPaidString = self.OrEntryModel.SubtotalAmountPaid(totalPaidAmount.toCurrency(2, '.', ','));

                        //var totalTotalDue = 0;

                        //$(".subTotalDue").each(function () {
                        //    var value = $(this).val();
                        //    totalTotalDue += app.utils.toFloatNumber(value);
                        //    self.OrEntryModel.SubtotalTotalDue(totalTotalDue.toCurrency(2, '.', ','));
                        //});

                        //var valueTwo = $('.subTotalDue').val();
                        //totalTotalDue += app.utils.toFloatNumber(valueTwo);
                        //var totalDueString = self.OrEntryModel.SubtotalTotalDue(totalTotalDue.toCurrency(2, '.', ','));
                        var totalDueString = self.OrEntryModel.SubtotalTotalDue();
                        var totalDString = app.utils.toFloatNumber(totalDueString);
                        var selectedDueDate = $('#filterDate').val();
                        var paidAmountString = self.OrEntryModel.AmountPaid();
                        var orEntrydetails;
                        if (paidAmountString > totalDString) {
                            ComputeSubtotal();
                            orEntrydetails = orEntryDetailsCollection.raw();
                        }

                        else {
                            ComputeSubtotal();
                            orEntrydetails = orEntryDetailsCollection.take(6).raw();
                        }
                        //if (!app.utils.stringNotNullOrEmpty(selectedDueDate.trim())) {
                        //    orEntrydetails = orEntryDetailsCollection.take(6).raw();
                        //} else {
                        //    orEntrydetails = orEntryDetailsCollection.raw();
                        //}

                        var details = [];
                        $.each(orEntrydetails, function (i, e) {
                            var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? app.utils.toFloatNumber(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? app.utils.toFloatNumber(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var paidPrincipal = app.utils.toFloatNumber(e.PaidPrincipal);
                            var paidInterest = app.utils.toFloatNumber(e.PaidInterest);

                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (app.utils.toFloatNumber(e.TotalDue) + penalty) - discount : 0.00;
                            var totalDue = principal + interest + penalty - discount;
                            var dueDate = new Date(e.DueDate);
                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeaderId,
                                InvoiceHeaderKey: e.InvoiceHeaderKey,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: e.DueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal,
                                PrincipalString: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest,
                                InterestString: e.Interest.toCurrency(2, '.', ','),
                                PaidInterestString: e.PaidInterest.toCurrency(2, '.', ','),
                                PaidPricipalString: e.PaidPricipal.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                PenaltyString: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                Discount: ko.observable(e.Discount),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(amoundPaid),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: true,
                                IsSetAmounts: false,
                                IsSetPenaltyAmount: ko.observable(false),
                                IsWaived: ko.observable(e.IsWaived),
                                IsSetPenalty: false,
                                PenaltyString: ko.observable(e.PenaltyString),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() === false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal();


                                    } else {
                                        var principal = val.Principal;
                                        var interest = val.Interest;
                                        var discount = val.Discount;
                                        var penalty = val.Penalty;
                                        //var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - app.utils.toFloatNumber(discount);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString = ko.observable('`Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                        ComputePenalty(val);
                                        ComputeSubtotal();
                                    }
                                    return true;
                                }

                            };
                            details.push(detail);
                        });

                        self.OrEntryModel.OrEntryDetails([]);

                        self.OrEntryModel.OrEntryDetails(details);

                        ComputeSubtotal();
                        break;
                    case 'Manual':
                        ComputeSubtotal();
                        break;
                }
            }
            //old
            //if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.OrEntryModel.ContractEntry()) && app.utils.notNullOrUndefined(orEntryDetailsCollection)) {
            //    ComputeSubtotal();
            //    switch (self.OrEntryModel.Allocation()) {
            //        case 'Automatic':
            //            ComputeSubtotal();
            //            var amountPaid = self.OrEntryModel.AmountPaid();


            //            orEntryDetailsCollection.each(function (element, index) {

            //                var totalToPay = parseFloat(element.TotalDue) - parseFloat(element.PreviousAmountPaid);

            //                if (amountPaid > totalToPay) {
            //                    element.AmountPaid = totalToPay;
            //                    amountPaid = parseFloat(amountPaid) - totalToPay;
            //                } else if (amountPaid == totalToPay) {
            //                    element.AmountPaid = totalToPay;
            //                    amountPaid = parseFloat(amountPaid) - totalToPay;
            //                } else if (amountPaid < totalToPay) {
            //                    element.AmountPaid = parseFloat(amountPaid);
            //                    amountPaid -= amountPaid;
            //                }

            //                return element;
            //            });
            //            ComputeSubtotal();
            //            var details = [];
            //            $.each(orEntryDetailsCollection.raw(), function (i, e) {
            //                var paidAmount = parseFloat(e.AmountPaid);
            //                var detail =
            //                {
            //                    InvoiceHeaderId: e.InvoiceHeaderId,
            //                    InvoiceHeaderKey: e.InvoiceHeaderKey,
            //                    SequenceNumber: e.SequenceNumber,
            //                    DueDate: e.DueDate,
            //                    PurchaseAgreementNumber: e.PurchaseAgreementNumber,
            //                    InvoiceNumber: e.InvoiceNumber,
            //                    Principal: e.Principal.toFixed(2),
            //                    Interest: e.Interest.toFixed(2),
            //                    Penalty: ko.observable(e.Penalty.toFixed(2)),
            //                    Discount: ko.observable(e.Discount.toFixed(2)),
            //                    TotalDue: e.TotalDue.toFixed(2),
            //                    AmountPaid: ko.observable(paidAmount.toFixed(2)),
            //                    PreviousAmountPaid: ko.observable(e.PreviousAmountPaid),
            //                    IsAutomatic: true,
            //                    IsSetAmounts: setAmounts,
            //                    IsSetPenaltyAmount: ko.observable(false),
            //                    IsWaived: ko.observable(e.IsWaived),
            //                    IsSetPenalty: false,
            //                    PenaltyString: ko.observable(e.PenaltyString),
            //                    IsPenaltyStringShown: ko.observable(true),
            //                    IsWaivedFunction: function (val) {
            //                        if (val.IsWaived() == false) {
            //                            val.IsSetPenaltyAmount(true);
            //                            val.IsPenaltyStringShown(false);
            //                            ComputePenalty(val);
            //                            ComputeSubtotal();
            //                        } else {
            //                            ComputeSubtotal();
            //                            var principal = val.Principal.indexOf(',') != -1 ? val.Principal.replace(',', '') : val.Principal;
            //                            var interest = val.Interest.indexOf(',') != -1 ? val.Interest.replace(',', '') : val.Interest;
            //                            var totalAmountDue = parseFloat(principal) + parseFloat(interest) - parseFloat(discount);
            //                            val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
            //                            val.PenaltyString = ko.observable('Waived');
            //                            val.Penalty(0);
            //                            val.IsWaived(true);
            //                            val.IsSetPenaltyAmount(false);
            //                            val.IsPenaltyStringShown(true);
            //                        }
            //                        return true;
            //                    }

            //                };
            //                details.push(detail);
            //            });

            //            self.OrEntryModel.OrEntryDetails([]);

            //            self.OrEntryModel.OrEntryDetails(details);
            //            break;
            //        case 'Manual':
            //            ComputeSubtotal();
            //            break;
            //    }
            //}
        });

        self.OrEntryModel.ContractEntry.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {                
                self.OrEntryModel.Source(data);
                GetLotDescription(data);
                var selectedDueDate = $('#ORfilterDate').val();
                var orDate = self.OrEntryModel.OrDate();
                var allocation = self.OrEntryModel.Allocation();

                if (!isFromEdit) {
                    if (allocation == 'Automatic') {
                        GeneratePayments(data, selectedDueDate, orDate, true, false, 'OR Entry', false);
                    } else {
                        GeneratePayments(data, selectedDueDate, orDate, false, false, 'OR Entry', false);
                    }
                }
                isFromEdit = false;
            } else {
                //self.OrEntryModel.OrEntryDetails([]);
            }
        });

        $('#prospectNameOR').on('keyup', function () {
            if ($(this).val().length <= 0) {
                self.OrEntryModel.IsPaNumberSearchShown(true);
                self.OrEntryModel.IsPaSelectShown(false);
                self.OrEntryModel.ProspectId(null);
                if (app.utils.notNullOrUndefined(self.OrEntryModel.PurchaseAgreementNumber())) {
                    self.OrEntryModel.PurchaseAgreementNumber(null);
                    self.OrEntryModel.ContractEntry(null);
                }
                self.OrEntryModel.Contracts([]);
            } else {
                self.OrEntryModel.IsPaNumberSearchShown(false);
                self.OrEntryModel.IsPaSelectShown(true);
            }

        });

        $('#ORfilterDate').on('change', function () {
            var selected = $(this).val();
            var contractEntry = self.OrEntryModel.ContractEntry();
            var orDate = self.OrEntryModel.OrDate();
            if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                var allocation = self.OrEntryModel.Allocation();
                if (allocation == 'Automatic') {
                    GeneratePayments(contractEntry, selected, orDate, true, false, 'OR Entry', false);
                } else {
                    GeneratePayments(contractEntry, selected, orDate, false, false, 'OR Entry', false);
                }
            }
        });

        $('#amount').on('keyup', function () {
            if ($(this).val().length <= 0) {
                self.OrEntryModel.TotalAmount(0);
            } else {
                var value = $(this).val();
                self.OrEntryModel.TotalAmount(value);
            }
        });

        //self.OrEntryModel.OrDate.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {

        //        if (data.length > 0) {
        //            var selectedDueDate = $('#ORfilterDate').val();
        //            var contractEntry = self.OrEntryModel.ContractEntry();
        //            if (app.utils.notNullOrUndefined(contractEntry)) {
        //                var allocation = self.OrEntryModel.Allocation();
        //                if (allocation == 'Automatic') {
        //                    GeneratePayments(contractEntry, selectedDueDate, data, true, false, 'OR Entry');
        //                } else {
        //                    GeneratePayments(contractEntry, selectedDueDate, data, false, false, 'OR Entry');
        //                }
        //            } else {
        //                self.OrEntryModel.OrEntryDetails([]);
        //            }
        //        } else {
        //            self.OrEntryModel.OrEntryDetails([]);
        //        }
        //    } else {
        //        self.OrEntryModel.OrEntryDetails([]);
        //    }
        //});

        self.OrEntryModel.Allocation.subscribe(function (data) {
            if (!isDataLoaded) return;
            if (app.utils.notNullOrUndefined(data)) {
                var allocation = GetAllocationBy(data);
                var selectedDueDate = $('#ORfilterDate').val();
                var paNo = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                switch (allocation.Name) {
                    case 'Automatic':
                        if (app.utils.notNullOrUndefined(paNo)) {
                            GeneratePayments(paNo, selectedDueDate, orDate, true, false, 'OR Entry', false);
                            //var amount = 0;
                            ComputeSubtotal();
                            //self.OrEntryModel.AmountPaid(amount.toCurrency(2, '.', ','));
                        } else {
                            ComputeSubtotal();
                            self.OrEntryModel.OrEntryDetails([]);
                        }
                        break;
                    case 'Manual':
                        if (app.utils.notNullOrUndefined(paNo)) {
                            self.OrEntryModel.IsEnableInput(true);
                            self.OrEntryModel.IsSetAmountVisible(false);
                            GeneratePayments(paNo, selectedDueDate, orDate, false, false, 'OR Entry', false);
                            //ComputeTotalPaid();
                            ComputeSubtotal();

                        } else {
                            ComputeSubtotal();
                            self.OrEntryModel.OrEntryDetails([]);
                        }
                        break;
                }
            } else {
                self.OrEntryModel.OrEntryDetails([]);
            }
        });

        //////////////////////////////////////////////////////////////////

        self.CreditMemoEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.CreditMemoEntryModel.IsPaNumberSearchShown(true);
                self.CreditMemoEntryModel.Prospect(data);
                GetContractEntryByProspect(data);
            }
        });

        self.CreditMemoEntryModel.ContractEntry.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var selectedDueDate = $('#filterDate').val();
                var orDate = self.CreditMemoEntryModel.Date();
                if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0) {

                    var allocation = self.CreditMemoEntryModel.Allocation();
                    if (allocation == 'Automatic') {
                        GeneratePayments(data, selectedDueDate, orDate, true, false, 'Credit Memo', false);
                    } else {
                        GeneratePayments(data, selectedDueDate, orDate, false, false, 'Credit Memo', false);
                    }
                } else {
                    self.CreditMemoEntryModel.OrEntryDetails([]);
                }
            } else {
                self.CreditMemoEntryModel.OrEntryDetails([]);
            }
        });

        $('#prospectNameCM').on('keyup', function () {
            if ($(this).val().length <= 0) {
                self.CreditMemoEntryModel.IsPaNumberSearchShown(true);
                self.CreditMemoEntryModel.IsPaSelectShown(false);
                self.CreditMemoEntryModel.ProspectId(null);
                if (app.utils.notNullOrUndefined(self.CreditMemoEntryModel.PurchaseAgreementNumber())) {
                    self.CreditMemoEntryModel.PurchaseAgreementNumber(null);
                    self.CreditMemoEntryModel.ContractEntry(null);
                }
                self.CreditMemoEntryModel.Contracts([]);
            } else {
                self.CreditMemoEntryModel.IsPaNumberSearchShown(false);
                self.CreditMemoEntryModel.IsPaSelectShown(true);
            }
        });

        $('#filterDate').on('change', function () {
            var selected = $(this).val();
            var contractEntry = self.CreditMemoEntryModel.ContractEntry();
            var orDate = self.CreditMemoEntryModel.Date();
            if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                var allocation = self.CreditMemoEntryModel.Allocation();
                if (allocation == 'Automatic') {
                    GeneratePayments(contractEntry, selected, orDate, true, false, 'Credit Memo', false);
                } else {
                    GeneratePayments(contractEntry, selected, orDate, false, false, 'Credit Memo', false);
                }
            }
        });

        self.CreditMemoEntryModel.Date.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data.length > 0) {
                    var selectedDueDate = $('#filterDate').val();
                    var contractEntry = self.CreditMemoEntryModel.ContractEntry();
                    if (app.utils.notNullOrUndefined(contractEntry)) {
                        var allocation = self.CreditMemoEntryModel.Allocation();
                        if (allocation == 'Automatic') {
                            GeneratePayments(contractEntry, selectedDueDate, data, true, false, 'Credit Memo', false);
                        } else {
                            GeneratePayments(contractEntry, selectedDueDate, data, false, false, 'Credit Memo', false);
                        }
                    } else {
                        self.CreditMemoEntryModel.OrEntryDetails([]);
                    }
                } else {
                    self.CreditMemoEntryModel.OrEntryDetails([]);
                }
            } else {
                self.CreditMemoEntryModel.OrEntryDetails([]);
            }
        });

        self.CreditMemoEntryModel.Allocation.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var allocation = GetAllocationBy(data);
                var selectedDueDate = $('#filterDate').val();
                var paNo = self.CreditMemoEntryModel.ContractEntry();
                var orDate = self.CreditMemoEntryModel.Date();
                switch (allocation.Name) {
                    case 'Automatic':
                        if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0 && app.utils.notNullOrUndefined(paNo)) {
                            GeneratePayments(paNo, selectedDueDate, orDate, true, false, 'Credit Memo', false);
                            //var amount = 0;
                            //self.CreditMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
                        } else {
                            self.CreditMemoEntryModel.OrEntryDetails([]);
                        }
                        break;
                    case 'Manual':
                        if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0 && app.utils.notNullOrUndefined(paNo)) {
                            self.CreditMemoEntryModel.IsEnableInput(true);
                            self.CreditMemoEntryModel.IsSetAmountVisible(false);
                            GeneratePayments(paNo, selectedDueDate, orDate, false, false, 'Credit Memo', false);
                            //ComputeTotalPaid();
                            ComputeSubtotal();

                        } else {
                            ComputeSubtotal();
                            self.CreditMemoEntryModel.OrEntryDetails([]);
                        }
                        break;
                }
            } else {
                ComputeSubtotal();
                self.CreditMemoEntryModel.OrEntryDetails([]);
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Debit Memo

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

                    //console.log(self.ValidPostingModel.DateFrom());
                    //console.log(data);

                    var dateNow = app.utils.formatDate(Date.now());
                    var proj = data.ProjectCode;
                    var dt;
                    app.utils.ajax({
                        url: '../../api/Reference/GetAcceptedPostingPeriod',
                        type: 'GET',
                        async: true,
                        data: { projectCode: proj, Module: "AR Encoding"},
                        dataType: 'json',
                    }, function (data2) {
                        if (app.utils.notNullOrUndefined(data2)) {
                            if (data2.length > 0) {
                                dt = data2[0];           
                                if (dt.StringModules.includes("AR Encoding")) {
                                    if (dateNow <= app.utils.formatDate(dt.EffectiveDateTo)) {
                                        self.ValidPostingModel.DateFrom(app.utils.formatDate(dt.StartingDate));
                                        console.log(dt);
                                    }
                                }
                            }
                        }
                    });


                }
                else {

                }
            });
        }


        function CancelDebitMemo() {
            app.dialog.close('#debitMemoEntryMaintenance');
        }

        function PrintDebitMemo() {
            app.dialog.close('#debitMemoEntryMaintenance');
            var option = {
                url: '/ReportGenerator/DebitMemoEntry',
                type: 'GET',
                data: { parameter: self.DebitMemoEntryModel.Id() + '_' + self.DebitMemoEntryModel.Key() },
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('#debitPrint').html(data);
                    app.dialog.load('Print Debit Memo', '#debitMemoPrinting', 900);
                }
            });
        }


        $('#closeDebitMemoPrinting').on('click', function () {
            app.dialog.close('#debitMemoPrinting');
            app.dialog.load('Edit Debit Memo Entry', '#debitMemoEntryMaintenance', 1200);
        });

        function EditItem(data, isView) {
            ComputeSubtotal();
            if (app.utils.notNullOrUndefined(data)) {
                ComputeSubtotal();
                switch (data.AccountReceivablesType) {
                    case 'Debit Memo':
                        EditDebitMemo(data);
                        break;
                    case 'Credit Memo':
                        //GetContractEntryByProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                        EditCreditMemo(data);
                        ComputeSubtotal();
                        break;
                    case 'OR Entry':
                        ComputeSubtotal();
                        //GetContractEntryByProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                        EditOr(data, isView);
                        break;
                }
            }
        }
        function ErrorMessage(element) {
            if (app.utils.notNullOrUndefined(element)) {
                app.utils.clearDataModel(self.ErrorModel, self.ErrorModel.ExceptionList);


                self.ErrorModel.Message(element.Message);
                $('#ErrorMessageModal').modal('show');
            }
        }


        function EditDebitMemo(item) {
            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);
            GetTaxSetups();
            GetDebitMemoTypes();
            GetDiscountPlans();
            GetCollectors();
            GetContractEntryByProspect(item.Prospect.Id + '_' + item.Prospect.Key);

            self.DebitMemoEntryModel.IsPaNumberSearchShown(false);
            self.DebitMemoEntryModel.IsPaSelectShown(true);
            app.utils.ajax({
                url: '../../api/Reference/GetDebitMemoEntry',
                type: 'GET',
                async: false,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    //app.utils.inheritDataModel(data, self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);
                    SetDebitMemoValuesOnEdit(data);
                    self.DebitMemoEntryModel.DebitMemoType(data.DebitMemoType.Id + '_' + data.DebitMemoType.Key);
                    self.DebitMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    self.DebitMemoEntryModel.TaxSetup(data.TaxSetup.Id + '_' + data.TaxSetup.Key);
                    self.DebitMemoEntryModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    self.DebitMemoEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);

                    if (app.utils.notNullOrUndefined(data.DiscountPlan)) {
                        self.DebitMemoEntryModel.DiscountPlan(data.DiscountPlan.Id + '_' + data.DiscountPlan.Key);
                    }
                    self.DebitMemoEntryModel.Date(app.utils.formatDate(data.Date));
                    self.DebitMemoEntryModel.DueDate(app.utils.formatDate(data.DueDate));

                    self.DebitMemoEntryModel.Amount(data.Amount.toCurrency(2, '.', ','));
                    self.DebitMemoEntryModel.Tax(data.Tax.toCurrency(2, '.', ','));
                    self.DebitMemoEntryModel.Discount(data.Discount.toCurrency(2, '.', ','));

                    var totalAmount = data.Amount - data.Discount;
                    self.DebitMemoEntryModel.TotalAmount(totalAmount.toCurrency(2, '.', ','));

                    //GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);


                    app.dialog.load('Edit Debit Memo Entry', '#debitMemoEntryMaintenance', 1200);

                }
            });
        }

        function SaveDebitMemo() {
            if (self.DebitMemoEntryModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateDebitMemoEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating Debit Memo Entry', response.Message);
                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);
                            self.DebitMemoEntryModel.errors.showAllMessages(false);
                            self.AccountsReceivablesTable.fnReloadAjax();

                            app.dialog.close('#debitMemoEntryMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.DebitMemoEntryModel.errors.showAllMessages();
            }
        }


        function SetDebitMemoValuesOnEdit(data) {
            self.DebitMemoEntryModel.Id(data.Id);
            self.DebitMemoEntryModel.Key(data.Key);
            self.DebitMemoEntryModel.TransactionNumber(data.TransactionNumber);
            self.DebitMemoEntryModel.Remarks(data.Remarks);
            self.DebitMemoEntryModel.ProspectName(data.ProspectName);
            self.DebitMemoEntryModel.ProspectId(data.ProspectCode);
            self.DebitMemoEntryModel.IsPosted(data.IsPosted);
        }

        //#endregion

        //#region Credit Memo
        function CancelCreditMemo() {
            app.dialog.close('#creditMemoEntryMaintenance');
        }

        function PrintCreditMemo() {
            app.dialog.close('#creditMemoEntryMaintenance');
            var option = {
                url: '../ReportGenerator/CreditMemoEntry',
                type: 'GET',
                data: { parameter: self.CreditMemoEntryModel.Id() + '_' + self.CreditMemoEntryModel.Key() },
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('#creditPrint').html(data);
                    app.dialog.load('Print Credit Memo', '#creditMemoPrinting', 1200);
                }
            });
        }


        $('#closeCreditMemoPrinting').on('click', function () {
            app.dialog.close('#creditMemoPrinting');
            app.dialog.load('Edit Credit Memo Entry', '#creditMemoEntryMaintenance', 1200);
        });

        function EditCreditMemo(item) {
            isDataLoaded = false;
            app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
            GetAllocations();
            GetCreditMemoTypes();
            GetCollectors();

            self.CreditMemoEntryModel.IsPaNumberSearchShown(false);
            self.CreditMemoEntryModel.IsPaSelectShown(true);
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoEntry',
                type: 'GET',
                async: false,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    //app.utils.inheritDataModel(data, self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
                    SetCreditMemoValuesOnEdit(data);
                    //LoadContractEntrySelection(data.PurchaseAgreementNumber, 'CreditMemoEntryModel')
                    self.CreditMemoEntryModel.CreditMemoType(data.CreditMemoType.Id + '_' + data.CreditMemoType.Key);
                    self.CreditMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    self.CreditMemoEntryModel.Date(app.utils.formatDate(data.Date));

                    GeneratePaymentForCreditMemo(data.ContractEntry.Id + '_' + data.ContractEntry.Key, null, data.Date, data.Allocation == 'Automatic' ? true : false, false, 'Credit Memo', true);

                    self.CreditMemoEntryModel.Amount(data.Amount.toCurrency(2, '.', ','));
                    self.CreditMemoEntryModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    self.CreditMemoEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                    isDataLoaded = false; // error when it is set to true
                    app.dialog.load('Edit Credit Memo Entry', '#creditMemoEntryMaintenance', 1200, viewportHeight);

                }

            });
        }

        function SaveCreditMemo() {
            isDataLoaded = false;
            if (self.CreditMemoEntryModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateCreditMemoEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating Credit Memo Entry', response.Message);
                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
                            self.CreditMemoEntryModel.errors.showAllMessages(false);
                            self.AccountsReceivablesTable.fnReloadAjax();

                            app.dialog.close('#creditMemoEntryMaintenance');
                            isDataLoaded = true;
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.CreditMemoEntryModel.errors.showAllMessages();

            }
        }

        function SetCreditMemoValuesOnEdit(data) {
            self.CreditMemoEntryModel.Id(data.Id);
            self.CreditMemoEntryModel.Key(data.Key);
            self.CreditMemoEntryModel.TransactionNumber(data.TransactionNumber);
            self.CreditMemoEntryModel.Date(data.Date);
            self.CreditMemoEntryModel.Remarks(data.Remarks);
            self.CreditMemoEntryModel.ProspectId(data.ProspectCode);
            self.CreditMemoEntryModel.IsPosted(data.IsPosted);
            self.CreditMemoEntryModel.ProspectName(data.ProspectName);
            self.CreditMemoEntryModel.PurchaseAgreementNumber(data.PurchaseAgreementNumber);

        }
        //#endregion

        //#region OR
        function CancelOr() {
            app.dialog.close('#orEntryMaintenance');
        }


        function PrintOR() {
            app.dialog.close('#orEntryMaintenance');
            var option = {
                url: '/ReportGenerator/OrEntry',
                type: 'GET',
                data: { parameter: self.OrEntryModel.Id() + '_' + self.OrEntryModel.Key() },
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('#orPrint').html(data);
                    app.dialog.load('Print OR', '#orPrinting', 1200, 5000);
                }
            });
        }


        $('#closeOrPrinting').on('click', function () {
            app.dialog.close('#orPrinting');
            app.dialog.load('Edit OR Entry', '#orEntryMaintenance', 1200);
        });


        function EditOr(item, isView) {
            ComputeSubtotal();
            isDataLoaded = false;

            //console.log(isDataLoaded);
            app.utils.clearDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList);
            self.OrEntryModel.IsView(isView);
            GetAllocations();
            GetPaymentModeName();
            GetPaymentModes();
            GetCollectors();
            GetContractEntryByProspect(item.Prospect.Id + '_' + item.Prospect.Key);
            self.OrEntryModel.IsPaNumberSearchShown(false);
            self.OrEntryModel.IsPaSelectShown(true);
            app.utils.ajax({
                url: '../../api/Reference/GetOrEntry',
                type: 'GET',
                async: false,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    isFromEdit = true;

                    data.OrEntryDetails = [];
                    //app.utils.inheritDataModel(data, self.OrEntryModel, self.OrEntryModel.ExceptionList);
                    SetORValuesOnEdit(data);
                    self.OrEntryModel.OrDate(app.utils.formatDate(data.OrDate));
                    self.OrEntryModel.Source(data.Source.Id + '_' + data.Source.Key);
                    self.OrEntryModel.ContractEntry(data.Source.Id + '_' + data.Source.Key);
                    self.OrEntryModel.PurchaseAgreementNumber(data.PurchaseAgreementNumber);
                    self.OrEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    self.OrEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                    self.OrEntryModel.ProspectName(data.ProspectName);
                    self.OrEntryModel.PaymentMode(data.PaymentMode.Id + '_' + data.PaymentMode.Key);

                    self.OrEntryModel.AmountPaid(data.AmountPaid.toFixed(2));
                    self.OrEntryModel.Discount(data.Discount.toFixed(2));
                    self.OrEntryModel.BasicNetCommission(data.BasicNetCommission.toFixed(2))
                    self.OrEntryModel.ORCNetCommissionAM(data.ORCNetCommissionAM.toFixed(2))
                    self.OrEntryModel.ORCNetCommissionUM(data.ORCNetCommissionUM.toFixed(2))

                    self.OrEntryModel.Bank(data.Bank);
                    self.OrEntryModel.CheckNumber(data.CheckNumber);
                    //self.OrEntryModel.NetCommission(data.NetCommission.toCurrency(2, '.', ','));
                    if (self.OrEntryModel.PaymentMode() == self.OrEntryModel.PaymentModeName()) {
                        self.OrEntryModel.IsPaymentCheck(true);
                    }
                    else {
                        self.OrEntryModel.IsPaymentCheck(false);
                    }
                    //GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                    app.dialog.load('Edit OR Entry', '#orEntryMaintenance', 1200, viewportHeight);
                    isDataLoaded = true;
                    var orEntry = self.OrEntryModel.Id() + '_' + self.OrEntryModel.Key();
                    GeneratePayments(orEntry, data.Source.Id + '_' + data.Source.Key, null, self.OrEntryModel.OrDate(), self.OrEntryModel.Allocation() == 'Automatic' ? true : false, false, 'OR Entry', true);
                    ComputeSubtotal();
                }
            });
        }

        function SetORValuesOnEdit(data) {
            self.OrEntryModel.Id(data.Id);
            self.OrEntryModel.Key(data.Key);
            self.OrEntryModel.Remarks(data.Remarks);
            self.OrEntryModel.Allocation(data.Automatic);
            self.OrEntryModel.IsCommissionReleased(data.IsCommissionReleased);
            self.OrEntryModel.IsPosted(data.IsPosted);
            self.OrEntryModel.OrNumber(data.OrNumber);
            self.OrEntryModel.ProspectId(data.ProspectCode);
        }


        function SaveOr() {
            isDataLoaded = false;
            if (self.OrEntryModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateOrEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating OR Entry', response.Message);
                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList);
                            self.OrEntryModel.errors.showAllMessages(false);
                            self.AccountsReceivablesTable.fnReloadAjax();

                            app.dialog.close('#orEntryMaintenance');
                            isDataLoaded = true;
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.OrEntryModel.errors.showAllMessages();
            }
        }

        //#endregion

        //#region Model Related
        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="Post"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="Post"]:visible').prop('checked', false); // Checks it
                }

            }

        });


        function FilterTable() {
            self.AccountsReceivablesTable.fnReloadAjax();
        }

        function DeleteItem(data) {

            if (confirm('Are you sure you want to remove ' + data.AccountReceivablesType + ' for ' + data.PurchaseAgreementNumber + '?')) {
                var url;
                if (data.AccountReceivablesType == 'Credit Memo' || data.AccountReceivablesType == 'Debit Memo') {
                    url = '../../api/Reference/DeleteCreditDebit';
                } else {
                    url = '../../api/Reference/DeleteOrEntry';
                }

                app.utils.ajax({
                    url: url,
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Account Receivables Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.AccountsReceivablesTable.fnReloadAjax();
                    }
                });
            }
        }

        function CancelItem(data) {

            if (confirm('Are you sure you want to Cancel ' + data.AccountReceivablesType + ' for ' + data.PurchaseAgreementNumber + '?')) {



                app.utils.ajax({
                    url: self.API.Cancel,
                    type: 'GET',
                    async: true,
                    data: { id: data.ComposedId },
                    dataType: 'json',
                }, function (response) {
                    //app.notification.set(response.IsSuccess ? 'success' : 'error', 'OR Entry Cancellation', response.Message);
                    messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'OR Entry Cancellation', response.Message);
                    if (response.IsSuccess) {
                        self.AccountsReceivablesTable.fnReloadAjax();
                    }
                });
            }
        }


        //#endregion

        //#region Association

        function GetPenaltyDays() {
            app.utils.ajax({
                url: '../../api/Reference/GetConfiguration',
                type: 'GET',
                async: true,
                dataType: 'json',
                data: { code: 'DAYS_BEFORE_PENALTY' }
            }, function (data) {

                if (app.utils.notNullOrUndefined(data)) {
                    self.IndexModel.PenaltyDays(data.Value);

                }

            });
        }

        function GetDiscountPlans() {
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlansByProject',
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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.DebitMemoEntryModel.DiscountPlans(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.DiscountPlans([]);
                    }

                }
            });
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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.DebitMemoEntryModel.DebitMemoTypes(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.DebitMemoTypes([]);
                    }
                }
            });
        }

        function GetTaxSetups() {
            app.utils.ajax({
                url: '../../api/Reference/GetTaxSetups',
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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.DebitMemoEntryModel.TaxSetups(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.TaxSetups([]);
                    }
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
                        self.DebitMemoEntryModel.Contracts(mapItem);
                        self.CreditMemoEntryModel.Contracts(mapItem);
                        self.OrEntryModel.Contracts(mapItem);
                    } else if (mapItem.length > 1) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.DebitMemoEntryModel.Contracts(mapItem);
                        self.CreditMemoEntryModel.Contracts(mapItem);
                        self.OrEntryModel.Contracts(mapItem);
                        self.DebitMemoEntryModel.LotDescription('');
                        self.OrEntryModel.LotDescription('');
                    } else {
                        self.DebitMemoEntryModel.Contracts([]);
                        self.CreditMemoEntryModel.Contracts([]);
                        self.OrEntryModel.Contracts([]);
                    }
                } else {
                    self.DebitMemoEntryModel.Contracts([]);
                    self.CreditMemoEntryModel.Contracts([]);
                    self.OrEntryModel.Contracts([]);
                }
            });
        }

        function GetCollectors() {
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetails',
                type: 'GET',
                async: false,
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
                        self.DebitMemoEntryModel.CollectorDetails(mapItem);
                        self.CreditMemoEntryModel.CollectorDetails(mapItem);
                        self.OrEntryModel.CollectorDetails(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.CollectorDetails([]);
                        self.CreditMemoEntryModel.CollectorDetails([]);
                        self.OrEntryModel.CollectorDetails([]);
                    }
                }
            });
        }

        function GetAllocations() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: true,
                data: { typeCode: 'ALLOCATION_TYPE' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Name,
                            Value: item.Name
                        };
                    });
                    if (mapItem.length > 0) {
                        self.CreditMemoEntryModel.Allocations(mapItem);
                        self.OrEntryModel.Allocations(mapItem);
                    }
                    else {
                        self.CreditMemoEntryModel.Allocations([]);
                        self.OrEntryModel.Allocations([]);
                    }
                }
            });
        }


        function GetProspect(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetProspect',
                type: 'GET',
                async: false,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.DebitMemoEntryModel.ProspectId(data.ProspectId);
                    self.CreditMemoEntryModel.ProspectId(data.ProspectId);
                    self.OrEntryModel.ProspectId(data.ProspectId);
                }
            });
        }

        function GetContractEntry(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntry',
                type: 'GET',
                async: true,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = [];
                    self.DebitMemoEntryModel.Contracts([]);
                    self.CreditMemoEntryModel.Contracts([]);
                    self.OrEntryModel.Contrancts([]);
                    var result = {
                        Text: data.PurchaseAgreementNumber,
                        Value: (data.ComposedId)
                    };
                    mapItem.push(result);

                    if (mapItem.length > 0) {
                        self.DebitMemoEntryModel.Contracts(mapItem);
                        self.CreditMemoEntryModel.Contracts(mapItem);
                        self.OrEntryModel.Contracts(mapItem);
                    } else {
                        self.DebitMemoEntryModel.Contracts([]);
                        self.CreditMemoEntryModel.Contracts([]);
                        self.OrEntryModel.Contracts([]);
                    }
                } else {
                    self.DebitMemoEntryModel.Contracts([]);
                    self.CreditMemoEntryModel.Contracts([]);
                    self.OrEntryModel.Contracts([]);
                }
            });
        }

        function GetLotDescription(id) {
            if (app.utils.notNullOrUndefined(id)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetContractEntry',
                    type: 'GET',
                    async: true,
                    data: { id: id },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        self.DebitMemoEntryModel.LotDescription(data.LotDescription);
                        self.OrEntryModel.LotDescription(data.LotDescription);
                        self.DebitMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    }
                });
            } else {
                self.DebitMemoEntryModel.LotDescription('');
                self.OrEntryModel.LotDescription('');
                self.DebitMemoEntryModel.CollectorDetails([]);
            }
        }

        function GeneratePayments(orEntry, contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, type, isSetPenalty) {

            if (!isDataLoaded) {

                return;

            }

            setAmounts = isSetAmounts;

            switch (type) {
                case 'OR Entry':
                    ComputeSubtotal();
                    var orEntry = self.OrEntryModel.Id() + '_' + self.OrEntryModel.Key();
                    var contractEntry = self.OrEntryModel.Source();
                    GeneratePaymentForOr(orEntry,contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, type, isSetPenalty);
                    break;
                case 'Credit Memo':
                    ComputeSubtotal();
                    var contractEntry = self.OrEntryModel.Source();
                    GeneratePaymentForCreditMemo(contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, type, isSetPenalty);
                    break;

            }

        }

        function GeneratePaymentForCreditMemo(contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, type, isSetPenalty) {
            var amountPaid = self.CreditMemoEntryModel.Amount();
            contractEntry = self.CreditMemoEntryModel.Id() + '_' + self.CreditMemoEntryModel.Key();
            //contractEntry = self.OrEntryModel.Source();
            if (app.utils.notNullOrUndefined(contractEntry)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetPayments',
                    type: 'GET',
                    async: true,
                    dataType: 'json',
                    data: { ContractEntry: contractEntry, DueDate: dueDate, OrDate: orDate, Type: type, IsEdit: true }
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        var payments = [];
                        var dateNow = moment().format('MM/DD/YYYY');
                        //var dateNow = '11/15/2015';
                        dateNow = new Date(dateNow);
                        $.each(data, function (index, element) {
                            var paNo = element.PurchaseAgreementNumber;
                            dueDate = app.utils.formatDate(element.DueDate);
                            var invoiceNo = element.InvoiceNumber;
                            var invoiceId = element.InvoiceHeader.Id;
                            var invoiceKey = element.InvoiceHeader.Key;
                            var paidAmount = app.utils.notNullOrUndefined(element.PreviousAmountPaid) ? parseFloat(element.PreviousAmountPaid) : 0.00;
                            var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');

                            var detail =
                            {
                                InvoiceHeaderId: invoiceId,
                                InvoiceHeaderKey: invoiceKey,
                                SequenceNumber: element.SequenceNumber,
                                DueDate: dueDate,
                                PurchaseAgreementNumber: paNo,
                                InvoiceNumber: invoiceNo,
                                Principal: element.Principal,
                                Interest: element.Interest,
                                Penalty: element.Penalty,
                                Discount: element.Discount,
                                TotalDue: element.InvoiceAmount,
                                AmountPaid: element.AmountPaid,
                                PreviousAmountPaid: paidAmount,
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsSetPenalty: isSetPenalty,
                                IsWaived: ko.observable(element.Penalty == 0 ? true : false),
                                IsSetPenaltyAmount: ko.observable(false),
                                PenaltyString: parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && element.Penalty == 0 ? "Waived" : element.Penalty.toCurrency(2, '.', ',')
                            };
                            payments.push(detail);
                        });




                        orEntryDetailsCollection = new Dinqyjs.Collection(payments);


                        orEntryDetailsCollection.each(function (element, index) {
                            var totalToPay = parseFloat(element.TotalDue) - parseFloat(element.PaidAmount);
                            if (amountPaid > totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = parseFloat(amountPaid) - totalToPay;
                            } else if (amountPaid == totalToPay) {
                                element.AmountPaid = totalToPay;
                                amountPaid = parseFloat(amountPaid) - totalToPay;
                            } else if (amountPaid < totalToPay) {
                                element.AmountPaid = parseFloat(amountPaid);
                                amountPaid -= amountPaid;
                            }
                            return element;
                        });

                        var details = [];

                        $.each(orEntryDetailsCollection.raw(), function (i, e) {
                            var paidAmount = app.utils.notNullOrUndefined(e.AmountPaid) ? parseFloat(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? parseFloat(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? parseFloat(e.Penalty) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? parseFloat(e.Discount) : 0.00;
                            var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (parseFloat(e.TotalDue) + penalty) - discount : 0.00;
                            dueDate = new Date(e.DueDate);
                            var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');
                            //total += paidAmount;

                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeaderId,
                                InvoiceHeaderKey: e.InvoiceHeaderKey,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: e.DueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest.toCurrency(2, '.', ','),
                                Penalty: ko.observable(penalty.toCurrency(2, '.', ',')),
                                Discount: ko.observable(discount.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(paidAmount.toCurrency(2, '.', ',')),
                                PreviousAmountPaid: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: ko.observable(isAutomatic),
                                IsSetAmounts: ko.observable(isSetAmounts),
                                IsWaived: ko.observable(penalty == 0 ? true : false),
                                IsSetPenalty: ko.observable(parseInt(dateDiff) >= self.IndexModel.PenaltyDays() ? isSetPenalty : false),
                                PenaltyString: ko.observable(parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && penalty == 0 ? "Waived" : penalty.toCurrency(2, '.', ',')),
                                IsSetPenaltyAmount: ko.observable(false),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() == false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal();
                                    } else {
                                        var principal = val.Principal.indexOf(',') != -1 ? val.Principal.replace(',', '') : val.Principal;
                                        var interest = val.Interest.indexOf(',') != -1 ? val.Interest.replace(',', '') : val.Interest;
                                        var totalAmountDue = parseFloat(principal) + parseFloat(interest) - parseFloat(discount);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString('Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                        ComputeSubtotal();
                                    }
                                    return true;
                                },
                            };
                            details.push(detail);
                        });

                        self.CreditMemoEntryModel.OrEntryDetails([]);

                        self.CreditMemoEntryModel.OrEntryDetails(details);
                    } else {
                        self.CreditMemoEntryModel.OrEntryDetails([]);
                    }

                    $("table#paymentTable input.totalPaid").on('keyup', function () {
                        var total = 0;
                        $("table#paymentTable tbody tr").each(function () {
                            var value = $(this).find("td input.totalPaid").val();
                            value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                            total += parseFloat(value);
                        });
                        self.CreditMemoEntryModel.Amount(total.toCurrency(2, '.', ','));
                    });
                });
            }
        }

        function GeneratePaymentForOr(orEntry, contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, type, isSetPenalty) {
            //ComputeSubtotal();
            var amountPaid = self.OrEntryModel.AmountPaid();
            var orEntry = self.OrEntryModel.Id() + '_' + self.OrEntryModel.Key();
            var contractEntry = self.OrEntryModel.Source();
            if (app.utils.notNullOrUndefined(contractEntry)) {
                ComputeSubtotal();
                app.utils.ajax({
                    url: '../../api/Reference/GetPayments',
                    type: 'GET',
                    async: true,
                    dataType: 'json',
                    data: { OrEntry: orEntry,ContractEntry: contractEntry, DueDate: dueDate, Type: type, IsEdit: true }
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        //ComputeSubtotal();
                        var payments = [];
                        var dateNow = moment().format('MM/DD/YYYY');
                        //var dateNow = '11/15/2015';
                        dateNow = new Date(dateNow);

                        $.each(data, function (index, element) {
                            var paNo = element.PurchaseAgreementNumber;
                            dueDate = app.utils.formatDate(element.DueDate);

                            var invoiceNo = element.InvoiceNumber;
                            var invoiceId = element.InvoiceHeader.Id;
                            var invoiceKey = element.InvoiceHeader.Key;
                            var paidAmount = app.utils.notNullOrUndefined(element.PreviousAmountPaid) ? parseFloat(element.PreviousAmountPaid) : 0.00;
                            var detail =
                            {
                                InvoiceHeaderId: invoiceId,
                                InvoiceHeaderKey: invoiceKey,
                                SequenceNumber: element.SequenceNumber,
                                DueDate: dueDate,
                                PurchaseAgreementNumber: paNo,
                                InvoiceNumber: invoiceNo,
                                Principal: element.Principal,
                                Interest: element.Interest,
                                Penalty: element.Penalty,
                                Discount: element.Discount,
                                TotalDue: element.InvoiceAmount,
                                AmountPaid: element.AmountPaid,
                                PreviousAmountPaid: paidAmount,
                                PaidPrincipal: element.PaidPrincipal,
                                PaidInterest: element.PaidInterest,
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsSetPenalty: isSetPenalty,
                                IsWaived: ko.observable(element.Penalty == 0 ? true : false),
                                IsSetPenaltyAmount: ko.observable(false),
                                PenaltyString: new Date(dueDate) <= dateNow && element.Penalty == 0 ? "Waived" : element.Penalty.toCurrency(2, '.', ',')
                            };

                            payments.push(detail);

                        });


                        orEntryDetailsCollection = new Dinqyjs.Collection(payments);



                        //orEntryDetailsCollection.each(function (element, index) {
                            
                        //    var totalToPay = parseFloat(element.TotalDue) + parseFloat(element.PenaltyString) - parseFloat(element.PreviousAmountPaid);
                         
                        //    if (amountPaid > totalToPay) {
                        //        element.AmountPaid = totalToPay;
                        //        amountPaid = parseFloat(amountPaid) - totalToPay;
                        //    } else if (amountPaid == totalToPay) {
                        //        element.AmountPaid = totalToPay;
                        //        amountPaid = parseFloat(amountPaid) - totalToPay;
                        //    } else if (amountPaid < totalToPay) {
                        //        element.AmountPaid = parseFloat(amountPaid);
                        //        amountPaid -= amountPaid;
                        //    }


                        //    return element;
                        //});

                        var details = [];

                        $.each(orEntryDetailsCollection.raw(), function (i, e) {
                            
                            var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? parseFloat(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? parseFloat(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? parseFloat(e.Penalty) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? parseFloat(e.Discount) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? parseFloat(e.Principal) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? parseFloat(e.Interest) : 0.00;
                            var paidInterest = app.utils.notNullOrUndefined(e.PaidInterest) ? parseFloat(e.PaidInterest) : 0.00;
                            var paidPrincipal = app.utils.notNullOrUndefined(e.PaidPrincipal) ? parseFloat(e.PaidPrincipal) : 0.00;

                            var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (parseFloat(e.TotalDue) + penalty) - discount : 0.00;
                            //added
                            var paidAmount = Math.round(app.utils.toFloatNumber(self.OrEntryModel.AmountPaid()));
                            
                            //var totalDue = principal + interest + penalty - discount;
                            dueDate = new Date(e.DueDate);
                            var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');
                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeaderId,
                                InvoiceHeaderKey: e.InvoiceHeaderKey,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: e.DueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest.toFixed(2),
                                Penalty: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                Discount: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                PaidPrincipal: paidPrincipal,
                                PaidInterest: paidInterest,
                                AmountPaid: ko.observable(amoundPaid.toCurrency(2, '.', ',')).extend({}),
                                PreviousAmountPaid: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsWaived: ko.observable(penalty == 0 ? true : false),
                                IsSetPenalty: ko.observable(parseInt(dateDiff) >= self.IndexModel.PenaltyDays() ? isSetPenalty : false),
                                PenaltyString: ko.observable(parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && penalty == 0 ? "Waived" : penalty.toCurrency(2, '.', ',')),
                                IsSetPenaltyAmount: ko.observable(false),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() == false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal();
                                    } else {
                                        var principal = val.Principal.indexOf(',') != -1 ? val.Principal.replace(',', '') : val.Principal;
                                        var interest = val.Interest.indexOf(',') != -1 ? val.Interest.replace(',', '') : val.Interest;
                                        var totalAmountDue = parseFloat(principal) + parseFloat(interest) - parseFloat(discount);
                                        //var totalAmountDue = parseFloat(principal) + parseFloat(interest) + parseFloat(penalty) - parseFloat(discount);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString('Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                        ComputeSubtotal();
                                    }
                                    return true;
                                }

                            };

                            details.push(detail);
                        });

                        self.OrEntryModel.OrEntryDetails([]);

                        self.OrEntryModel.OrEntryDetails(details);
                        //ComputeSubtotal();

                    } else {
                        self.OrEntryModel.OrEntryDetails([]);
                        //ComputeSubtotal();
                    }

                });
            }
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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.CreditMemoEntryModel.CreditMemoTypes(mapItem);
                    }
                    else {
                        self.CreditMemoEntryModel.CreditMemoTypes([]);
                    }

                }
            });
        }

        function ComputeSubtotal() {
            var totalPaidAmount = 0;
            var totalPrincipal = 0;
            var totalInterest = 0;
            var totalPenalty = 0;
            var totalDiscount = 0;
            var totalTotalDue = 0;
            var totalPreviousAmount = 0;

            $(".paidAmount").each(function () {
                var value = $(this).val();
                //value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalPaidAmount += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalAmountPaid(totalPaidAmount.toCurrency(2, '.', ','));
            });

            $(".subPrincipal").each(function () {
                var value = $(this).text();
                totalPrincipal += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalPrincipal(totalPrincipal.toCurrency(2, '.', ','));
            });
            $(".subInterest").each(function () {
                var value = $(this).text();
                totalInterest += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalInterest(totalInterest.toCurrency(2, '.', ','));
            });
            $(".subPenalty").each(function () {
                var value = $(this).text();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalPenalty += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalPenalty(totalPenalty.toCurrency(2, '.', ','));
            });
            $(".subDiscount").each(function () {
                var value = $(this).val();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalDiscount += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalDiscount(totalDiscount.toCurrency(2, '.', ','));
            });
            $(".subTotalDue").each(function () {
                var value = $(this).text();
                totalTotalDue += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalTotalDue(totalTotalDue.toCurrency(2, '.', ','));
            });
            $(".subPreviousAmountPaid").each(function () {
                var value = $(this).text();
                totalPreviousAmount += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalPreviousAmountPaid(totalPreviousAmount.toCurrency(2, '.', ','));
            });



        }

        //function ComputePenalty(data) {
        //    var penaltyPercentage = parseFloat(GetPenaltySetUp()) / 100;
        //    var dateNow = new Date(moment().format('MM/DD/YYYY'));
        //    //var dateNow = new Date('11/15/2015');
        //    var dueDate = new Date(data.DueDate);
        //    var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / self.IndexModel.PenaltyDays());
        //    var principal = data.Principal.indexOf(',') != -1 ? data.Principal.replace(',', '') : data.Principal;
        //    var amount = parseFloat(principal) + parseFloat(data.Interest) - parseFloat(data.PreviousAmountPaid);;
        //    var totalDue = data.TotalDue().indexOf(',') != -1 ? data.TotalDue().replace(',', '') : data.TotalDue();
        //    if (diff > 0) {
        //        var value = amount * Math.pow((1 + penaltyPercentage), diff) - amount;
        //        var penalty = parseFloat(value);
        //        data.Penalty(penalty.toCurrency(2, '.', ','));

        //        amount = parseFloat(totalDue) + penalty;
        //        data.TotalDue(amount.toCurrency(2, '.', ','));
        //    }
        //} OLD

        function ComputePenalty(data) {
            var penaltyPercentage = app.utils.toFloatNumber(GetPenaltySetUp()) / 100;
            var dateNow = new Date(moment().format('MM/DD/YYYY'));
            var dueDate = new Date(data.DueDate);
            var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30); // old
            var diffTwo = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30 + 1);
            var days = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days'));
            var principal = data.Principal;
            var interest = data.Interest;
            var amount = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(data.Interest) - app.utils.toFloatNumber(data.PreviousAmountPaid());
            var totalDue = data.TotalDue();
            var discount = data.Discount();
            if (diff == 0 && days < 31) {

                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                amount = app.utils.toFloatNumber(totalDue) + penalty;
                amountTwo = app.utils.toFloatNumber(amount) - (app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(penalty));
                amountThree = app.utils.toFloatNumber(amount) - app.utils.toFloatNumber(amountTwo);
                data.TotalDue(amountThree.toCurrency(2, '.', ','));
            }
            else if (diff > 0 && days > 31) {

                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                amount = app.utils.toFloatNumber(totalDue) + penalty;
                amountTwo = app.utils.toFloatNumber(amount) - (app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(penalty));
                amountThree = app.utils.toFloatNumber(amount) - app.utils.toFloatNumber(amountTwo);
                data.TotalDue(amountThree.toCurrency(2, '.', ','));
            }

            else if (diff > 0 && days <= 31) {


                var value = amount * Math.pow((1 + penaltyPercentage), diff) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                amount = app.utils.toFloatNumber(totalDue) + penalty;
                amountTwo = app.utils.toFloatNumber(amount) - (app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(penalty));
                amountThree = app.utils.toFloatNumber(amount) - app.utils.toFloatNumber(amountTwo);
                data.TotalDue(amountThree.toCurrency(2, '.', ','));
            }

            //}
        }

        function GetPenaltySetUp() {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetPenaltySetupByProject',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data.Percentage;
                }
            });
            return item;
        }

        function GetPaymentModeName() {
            app.utils.ajax({
                url: '../../api/Reference/GetReference',
                type: 'GET',
                async: true,
                dataType: 'json',
                data: { name: 'Check' }
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.OrEntryModel.PaymentModeName(data.Id + '_' + data.Key)

                }

            });
        }

        function GetPaymentModes() {
            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: false,
                data: { typeCode: 'PAYMENT_MODE' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Name,
                            Value: (item.Id + '_' + item.Key)
                        };
                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.OrEntryModel.PaymentModes(mapItem);
                    }
                    else {
                        self.OrEntryModel.PaymentModes([]);
                    }
                }
            });
        }

        //function GetPaymentModes() {
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetReferences',
        //        type: 'GET',
        //        async: false,
        //        data: { typeCode: 'PAYMENT_MODE' },
        //        dataType: 'json',
        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            var mapItem = $.map(data, function (item) {
        //                return result = {
        //                    Text: item.Name,
        //                    Value: (item.Id + '_' + item.Key)
        //                };
        //            });
        //            if (mapItem.length > 0) {
        //                mapItem.unshift({ Text: 'Choose', Value: undefined });
        //                self.OrEntryModel.PaymentModes(mapItem);
        //            }
        //            else {
        //                self.OrEntryModel.PaymentModes([]);
        //            }
        //        }
        //    });
        //}



        function GetDiscountPlanAmount(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlan',
                type: 'GET',
                async: false,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.DebitMemoEntryModel.Discount(data.DiscountValue.toCurrency(2, '.', ','));
                } else {
                    var amount = 0;
                    self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));
                }

            });
        }

        function GetTaxAmount(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetTaxSetup',
                type: 'GET',
                async: true,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var amount = self.DebitMemoEntryModel.Amount();
                    self.DebitMemoEntryModel.TaxPercent(data.PercentValue);
                    ComputeTaxAmount(data.PercentValue, amount, data.ComposedId);
                } else {
                    amount = 0;
                    self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));
                }

            });
        }

        function ComputeTotalAmount() {
            var amount = self.DebitMemoEntryModel.Amount();
            var discount = self.DebitMemoEntryModel.Discount();
            var defaultVal = 0;

            if (app.utils.notNullOrUndefined(amount) && app.utils.notNullOrUndefined(discount))
                if (amount.length > 0 && discount.length <= 0) {
                    self.DebitMemoEntryModel.TotalAmount(amount.toCurrency(2, '.', ','));
                }
                else if (amount.length <= 0 && discount.length > 0) {
                    self.DebitMemoEntryModel.TotalAmount(discount.toCurrency(2, '.', ','));
                }
                else if (amount.length > 0 && discount.length > 0) {
                    amount = amount.indexOf(',') != -1 ? amount.replace(',', '') : amount;
                    discount = discount.indexOf(',') != -1 ? discount.replace(',', '') : discount;

                    var total = parseFloat(amount) - parseFloat(discount);
                    self.DebitMemoEntryModel.TotalAmount(total.toCurrency(2, '.', ','));
                } else {
                    self.DebitMemoEntryModel.TotalAmount(defaultVal.toCurrency(2, '.', ','));
                }
        }

        function ComputeTaxAmount(tax, amount, taxSetup) {
            var total = 0;
            var taxAmount = 0;
            if (app.utils.notNullOrUndefined(taxSetup) && app.utils.notNullOrUndefined(tax) && app.utils.notNullOrUndefined(amount)) {
                var percentage = (parseFloat(tax) / 100).toFixed(2);
                taxAmount = amount.toString().indexOf(',') != -1 ? amount.replace(',', '') : amount;
                total = parseFloat(taxAmount) * percentage;
            }
            self.DebitMemoEntryModel.Tax(total.toCurrency(2, '.', ','));
        }

        function GetAllocationBy(name) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetReference',
                type: 'GET',
                async: false,
                data: { name: name },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });

            return item;
        }


        function ComputeTotalPaid() {
            var total = 0;
            $('.totalPaid').each(function () {
                var value = $(this).val();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                total += parseFloat(value);
            });
            self.CreditMemoEntryModel.Amount(total.toCurrency(2, '.', ','));
        }
        //#endregion

        //#region Data Table

        function InitializeDataTable() {
            self.AccountsReceivablesTable = $('#AccountsReceivablesPostingTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetAccountReceivablesByFilter',
                aoColumns: [
                    { mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'TransactionNumber' },
                    //{ mDataProp: 'OrNumber' },
                    { mDataProp: 'ProspectSurname' },
                    { mDataProp: 'ProspectFirstName' },
                    { mDataProp: 'ProspectMiddleName' },
                    { mDataProp: 'CollectorCode' },
                    { mDataProp: 'Id' },
                    { mDataProp: 'IsPosted' }
                    //{ mDataProp: 'DatePostedString' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                    { FilterName: "TransactionNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionNumber()) ? self.QueryModel.TransactionNumber() : null },
                    { FilterName: "OrNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.OrNumber()) ? self.QueryModel.OrNumber() : null },
                    { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                    { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                    { FilterName: "ProspectMiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                    { FilterName: "CollectorCode", Value: app.utils.notNullOrUndefined(self.QueryModel.CollectorCode()) ? self.QueryModel.CollectorCode() : null },
                    { FilterName: "AccountReceivablesType", Value: app.utils.notNullOrUndefined(self.QueryModel.AccountReceivableType()) ? self.QueryModel.AccountReceivableType() : null },
                    { FilterName: "DatePosted", Value: app.utils.notNullOrUndefined(self.QueryModel.DatePosted()) ? self.QueryModel.DatePosted() : null },
                    { FilterName: "Date", Value: app.utils.notNullOrUndefined(self.QueryModel.Date()) ? self.QueryModel.Date() : null },
                    { FilterName: "OrDate", Value: app.utils.notNullOrUndefined(self.QueryModel.OrDate()) ? self.QueryModel.OrDate() : null },
                    { FilterName: "LotDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.LotDescription()) ? self.QueryModel.LotDescription() : null },
                    { FilterName: "PostStatus", Value: app.utils.notNullOrUndefined(self.QueryModel.PostStatus()) ? self.QueryModel.PostStatus() : null },
                    { FilterName: "IsFirstLoad", Value: isFirstLoad }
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
                        containerId: 'AccountsReceivablesPostingTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                        var sum = 0;
                        self.SummaryModel.TotalItems(data.iTotalRecords);
                        if (data.aaData.length > 0) {
                            $.each(data.aaData, function (index, element) {
                                sum += element.Amount;
                            });
                            self.SummaryModel.TotalAmount(sum.toCurrency(2, '.', ','));
                        } else {
                            self.SummaryModel.TotalAmount(sum.toCurrency(2, '.', ','));
                        }
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    var d1 = Date.parse(self.ValidPostingModel.DateFrom());
                    var d2 = Date.parse(data.TransactionDateToString);

                   

                    if (d1 > d2) {
                        data.validPost = false;
                    }
                    else if (d2 >= d1) {
                        data.validPost = true;
                    }

                    //data.validPost = true;
  

                    console.log(data.validPost);

                    data.Delete = function (data) {
                        DeleteItem(data);
                    };


                    data.Edit = function (data) {
                        EditItem(data, false);
                    };

                    data.ViewPosted = function (data) {
                        EditItem(data, true);
                    };

                    data.Cancel = function (data) {
                        CancelItem(data);
                    }

                    data.IsCancelButtonVisible = data.IsPosted && !data.IsCancelled && data.validPost;
                    if (app.utils.notNullOrUndefined(errorsInPost)) {
                        var result = $.grep(errorsInPost, function (e) { return e.Id === data.Id; });
                        if (result.length > 0) {
                            data.ErrorMessage = function () {
                                ErrorMessage(null);
                            }
                            var messages = '<ul><li>P.A No. : ' + data.PurchaseAgreementNumber + '</li>';
                            messages = messages + '<li>Transaction No. : ' + data.TransactionNumber + '</li>';
                            messages = messages + '<li>Message : ' + result[0].Message + '</li>';

                            messageModel.Notify('error', '<ul>Error in Posting', messages + '</ul>');

                            data.ErrorMessageIsVisible = false;
                        } else {
                            data.ErrorMessage = function (element, event) {
                                ErrorMessage(null);
                            }

                            data.ErrorMessageIsVisible = false;
                        }



                    } else {
                        data.ErrorMessage = function (element, event) {
                            ErrorMessage(null);
                        }

                        data.ErrorMessageIsVisible = false;
                    }


                    ko.renderTemplate('AccountsReceivablesPostingTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function LoadProspectSelection(data, model) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].ProspectName, Property: 'FullName' },
                { UseBinder: true, Binder: self[model].ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self[model].Prospect, Property: 'ComposedId' }];

            self.ProspectSelectionModel.ProspectData = self.OrEntryModel.ProspectData;
            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadContractEntrySelection(paNumber, model) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self[model].ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self[model].PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self[model].ContractEntry, Property: 'ComposedId' }, { UseBinder: true, Binder: self[model].Prospect, Property: 'Prospect' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);