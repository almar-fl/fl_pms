
var koVM = {};
(function (app, $) {

    //#region Initialization
    ko.validation.init({
        grouping: {
            deep: true,
            observable: true,
            live: true
        }
    });

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
        ContractEntry: ko.observable(),
    }

    $(function () {
        var viewModel = {};
        viewModel = new OrEntryViewModel();
        koVM = viewModel;
        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('MessageModel', viewModel.MessageModel);

        ko.validatedObservable(viewModel.OrEntryModel);
        ko.attach('OrEntryModel', viewModel.OrEntryModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);

        //#endregion

        viewModel.Init();

    });

    var OrEntryViewModel = function () {

        //#region Declarations

        var selectedData = '';
        var self = this;
        var isEdit = false;
        var setAmounts = false;
        var orEntryDetailsCollection;
        var isSaving = false;

        var isSetPenaltyAmount = false;
        var isReset = false;
        var isFilter = false;
        var defaultPaymentMode = null;
        var isProspectSearched = false;
        //#endregion

        self.ValidPostingModel = {
            ExceptionList: [
                'ExceptionList',
                'errors',
            ],
            DateFrom: ko.observable(),
            DateTo: ko.observable()
        }
        //#region Models

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.MessageModel = {
            Message: ko.observable(),
            Cancel: function () {
                app.dialog.close('#MessageModal');
            }
        }
        self.OrEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'IsSaveButtonVisible', 'isValid', 'SetAmount', 'Reset', 'Apply', 'IsSetAmountVisible', 'IsApplyVisible'
            ],
            Discount: ko.observable(0),
            Id: ko.observable(),
            Key: ko.observable(),
            ComposedId: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            LotDescription: ko.observable(),
            ContractEntry: ko.observable(),
            Contracts: ko.observableArray([]),
            ContractEntryData: ko.observable(),
            OrDate: ko.observable().extend({ required: true }),
            AmountPaid: ko.observable().extend({ required: true }),
            SubtotalAmountPaid: ko.observable(),
            SubtotalPrincipal: ko.observable(),
            SubtotalInterest: ko.observable(),
            SubtotalPenalty: ko.observable(),
            SubTotalMCF: ko.observable(),
            SubtotalDiscount: ko.observable(),
            SubtotalTotalDue: ko.observable(),
            SubtotalPreviousAmountPaid: ko.observable(),
            SixSubtotalTotalDue: ko.observable(),
            BasicNetCommission: ko.observable(0),
            ORCNetCommissionAM: ko.observable(0),
            ORCNetCommissionUM: ko.observable(0),
            OrNumber: ko.observable().extend({ required: true }),
            IsPaymentCheck: ko.observable(false),
            PaymentMode: ko.observable().extend({ required: true }),
            PaymentModeName: ko.observable().extend({ required: true }),
            PaymentModes: ko.observableArray(),
            CollectorDetail: ko.observable().extend({ required: true }),
            CollectorDetails: ko.observable(),
            Collector: ko.observable(),
            Collectors: ko.observable(),
            IsPaSelectShown: ko.observable(),
            IsPaNumberSearchShown: ko.observable(true),
            Remarks: ko.observable(),
            Source: ko.observable(),
            SourceString: ko.observable('OR Entry'),
            Allocation: ko.observable(),
            Allocations: ko.observableArray(),
            CheckNumber: ko.observable(),
            Bank: ko.observable(),
            IsCommissionReleased: ko.observable(false),
            OrEntryDetails: ko.observableArray(),
            IsSetAmountVisible: ko.observable(true),
            IsEnableInput: ko.observable(true),
            IsSaveButtonVisible: ko.observable(true),
            WithPreviousAmountPaid: ko.observable(),
            WithPenalty: ko.observable(),
            WithDiscount: ko.observable(),
            WithPaidAmount: ko.observable(),
            WithSubTotalDue: ko.observable(),
            WithPrincipal: ko.observable(),
            OrigContractEntry: ko.observable(),
            OrigProspect: ko.observable(),
            Save: function () {
                var isValid = true;
                if (self.OrEntryModel.IsSetAmountVisible() == false) {
                    self.MessageModel.Message('Apply changes first inorder to save changes');
                    app.dialog.load('Message', '#MessageModal', 400);
                    isValid = false;
                }
                else {
                    SaveItem();
                }
                return isValid;

            },
            SetAmount: function (item, event) {
                console.log('amount set!');
                self.OrEntryModel.IsSetAmountVisible(false);
                self.OrEntryModel.IsEnableInput(true);
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, true);
                    ComputeSubtotal();
                }

            },
            Reset: function () {
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                isReset = true;
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, true, false, true);
                }
                var amount = 0;
                ComputeSubtotal();
            },
            Apply: function () {
                if (ValidateAmountPaid()) {
                    var details = self.OrEntryModel.OrEntryDetails();
                    self.OrEntryModel.IsSetAmountVisible(true);
                    var totalPenalty = 0;
                    var totalPenaltyAndDiscount = app.utils.toFloatNumber(self.OrEntryModel.SubtotalPenalty()) - app.utils.toFloatNumber(self.OrEntryModel.SubtotalDiscount());
                    totalPenalty = totalPenaltyAndDiscount;

                    var amountPaid = parseFloat(parseFloat(self.OrEntryModel.AmountPaid()).toFixed(2));

                    $.each(details, function (index, element) {

                        var penalty = element.Penalty();
                        var discount = element.Discount();
                        var principal = element.Principal;
                        var interest = element.Interest;
                        var previousAmountPaid = element.PreviousAmountPaid();
                        var paidAmount = element.AmountPaid();
                        var value = app.utils.toFloatNumber(penalty);
                        var discount = app.utils.toFloatNumber(discount);
                        var total = (principal + interest);

                        if (!app.utils.notNullOrUndefined(element.SequenceNumber) || element.SequenceNumber == 0) {
                            total = element.TotalDue();
                        }

                        if (element.Penalty() != 0) {
                            element.PenaltyString = ko.observable(value.toCurrency(2, '.', ','));
                            element.TotalDue((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));
                            element.TotalDueString((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));


                            var oldTotalDue = app.utils.toFloatNumber(element.TotalDueString()) - (penalty);
                            var totalPreviousAndPaid = app.utils.toFloatNumber(previousAmountPaid) + app.utils.toFloatNumber(paidAmount);
                            var totalDueString = app.utils.toFloatNumber(element.TotalDueString());

                        } else {
                            element.IsWaived(true);
                            element.Penalty(0);
                            element.PenaltyString = ko.observable('Waived');

                        }
                        var newTotalDueString = app.utils.toFloatNumber(totalDueString) - app.utils.toFloatNumber(previousAmountPaid)
                        //var totalToPay = (app.utils.toFloatNumber(total) + app.utils.toFloatNumber(penalty)) - app.utils.toFloatNumber(previousAmountPaid);
                        var totalToPay = app.utils.toFloatNumber(paidAmount) + app.utils.toFloatNumber(penalty);

                        if (self.OrEntryModel.Allocation() == "Automatic") {
                            var totalToPay = (app.utils.toFloatNumber(total) + app.utils.toFloatNumber(penalty)) - app.utils.toFloatNumber(previousAmountPaid);
                        }


                        if (amountPaid > totalToPay) {
                            element.AmountPaid(totalToPay.toCurrency(2, '.', ','));
                            amountPaid = app.utils.toFloatNumber(amountPaid) - totalToPay;
                        } else if (amountPaid == totalToPay) {
                            element.AmountPaid(totalToPay.toCurrency(2, '.', ','));
                            amountPaid = app.utils.toFloatNumber(amountPaid) - totalToPay;

                        } else if (amountPaid < totalToPay) {
                            element.AmountPaid(app.utils.toFloatNumber(amountPaid).toCurrency(2, '.', ','));
                            amountPaid -= amountPaid;
                        }


                        self.OrEntryModel.IsSaveButtonVisible(true);
                        element.IsSetPenaltyAmount(true);
                        element.IsSetPenalty = true;
                        element.IsPenaltyStringShown(false);
                        element.IsSetAmounts = setAmounts;
                        self.OrEntryModel.IsEnableInput(false);

                        element.PenaltyString = ko.observable(value.toCurrency(2, '.', ','));
                        element.TotalDue((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));
                        element.TotalDueString((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));
                        ComputeSubtotal();



                    });



                    self.OrEntryModel.OrEntryDetails(details);

                    //;
                }

            }
        };
        self.IndexModel = {
            PenaltyDays: ko.observable()
        }

        //#endregion

        //#region Subscriptions

        self.OrEntryModel.Prospect.subscribe(function (data) {
            if (isSaving) return;
            if (app.utils.notNullOrUndefined(data)) {
                self.OrEntryModel.IsPaNumberSearchShown(false);
                if (isProspectSearched) {
                    GetContractEntryByProspect(data);
                }

            }

        });
        self.OrEntryModel.PaymentMode.subscribe(function (data) {
            if (self.OrEntryModel.PaymentMode() == self.OrEntryModel.PaymentModeName()) {
                self.OrEntryModel.IsPaymentCheck(true);
            }
            else {
                self.OrEntryModel.IsPaymentCheck(false);
            }

        });
        self.OrEntryModel.ContractEntry.subscribe(function (data) {
            if (isSaving) return;
            if (app.utils.notNullOrUndefined(data)) {
                var prospect = self.OrEntryModel.Prospect();
                if (app.utils.notNullOrUndefined(prospect) && !isProspectSearched) {
                    GetContractEntryByProspect(prospect)
                }

                self.OrEntryModel.IsPaNumberSearchShown(false);
                self.OrEntryModel.Source(data);

                var selectedDueDate = $('#filterDate').val();
                var orDate = self.OrEntryModel.OrDate();
                var allocation = self.OrEntryModel.Allocation();
                var paNumber = $('#paNumberSelect').val();

                if (app.utils.notNullOrUndefined(paNumber)) {
                    if (allocation == 'Automatic') {
                        GeneratePayments(data, selectedDueDate, orDate, true, false, false);
                    } else {
                        GeneratePayments(data, selectedDueDate, orDate, false, false, false);
                    }
                }
            }
        });
        self.OrEntryModel.OrigContractEntry.subscribe(function (data) {
            //self.OrEntryModel.Prospect(self.OrEntryModel.OrigProspect());
        })
        self.OrEntryModel.AmountPaid.subscribe(function (data) {
            if (isSaving) return;
            if (setAmounts) return;
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.OrEntryModel.ContractEntry()) && app.utils.notNullOrUndefined(orEntryDetailsCollection)) {
                switch (self.OrEntryModel.Allocation()) {
                    case 'Automatic':
                        var discount = self.OrEntryModel.Discount();
                        var amountPaid = parseFloat(self.OrEntryModel.AmountPaid()) + parseFloat(discount);
                        orEntryDetailsCollection.each(function (element, index) {

                            var principal = app.utils.toFloatNumber(element.Principal);
                            var interest = app.utils.toFloatNumber(element.Interest);
                            var penalty = app.utils.toFloatNumber(element.Penalty);

                            //var totalDue = principal + interest + penalty - discount;
                            var totalDue = app.utils.toFloatNumber(element.InvoiceAmount) + penalty;

                            var totalToPay = app.utils.toFloatNumber(totalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);
                            //var totalToPay = app.utils.toFloatNumber(element.TotalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);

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

                        var selectedDueDate = $('#filterDate').val();
                        var orEntrydetails;

                        var orDetails = orEntryDetailsCollection.where(function (element) {
                            return element.AmountPaid > 0
                        });

                        var orDetailsCount = orDetails.count() + 2;

                        orEntrydetails = orEntryDetailsCollection.take(orDetailsCount);

                        var details = [];
                        $.each(orEntrydetails.raw(), function (i, e) {

                            var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? app.utils.toFloatNumber(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? app.utils.toFloatNumber(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var mcfAmount = app.utils.notNullOrUndefined(e.MCF) ? app.utils.toFloatNumber(e.MCF) : 0.00;
                            //var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (app.utils.toFloatNumber(e.TotalDue) + penalty) - discount : 0.00;
                            var totalDue = principal + interest + penalty + mcfAmount;

                            if (!app.utils.notNullOrUndefined(e.SequenceNumber) || e.SequenceNumber == 0) {
                                totalDue = e.InvoiceAmount;
                            }

                            var dueDate = app.utils.formatDate(e.DueDate);
                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeader.Id,
                                InvoiceHeaderKey: e.InvoiceHeader.Key,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: dueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal,
                                PrincipalString: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest,
                                InterestString: e.Interest.toCurrency(2, '.', ','),
                                MCF: e.MCF,
                                MCFString: e.MCF.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                PenaltyString: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                //Discount: ko.observable(e.Discount),
                                Discount: ko.observable(0),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(amoundPaid),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: true,
                                IsSetAmounts: false,
                                IsSetPenaltyAmount: ko.observable(false),
                                IsWaived: ko.observable(true),
                                IsSetPenalty: false,
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() === false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                    } else {
                                        var principal = val.Principal;
                                        var interest = val.Interest;
                                        var discount = val.Discount;
                                        var penalty = val.Penalty;
                                        //var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString = ko.observable('Waived');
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

            ComputeSubtotal();
        });

        self.OrEntryModel.Discount.subscribe(function (data) {
            if (isSaving) return;
            if (setAmounts) return;
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.OrEntryModel.ContractEntry()) && app.utils.notNullOrUndefined(orEntryDetailsCollection)) {
                switch (self.OrEntryModel.Allocation()) {
                    case 'Automatic':
                        var discount = self.OrEntryModel.Discount();
                        var amountPaid = parseFloat(self.OrEntryModel.AmountPaid()) + parseFloat(discount);
                        orEntryDetailsCollection.each(function (element, index) {

                            var principal = app.utils.toFloatNumber(element.Principal);
                            var interest = app.utils.toFloatNumber(element.Interest);
                            var penalty = app.utils.toFloatNumber(element.Penalty);

                            //var totalDue = principal + interest + penalty - discount;
                            var totalDue = app.utils.toFloatNumber(element.InvoiceAmount) + penalty;

                            var totalToPay = app.utils.toFloatNumber(totalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);
                            //var totalToPay = app.utils.toFloatNumber(element.TotalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);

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

                        var selectedDueDate = $('#filterDate').val();
                        var orEntrydetails;

                        var orDetails = orEntryDetailsCollection.where(function (element) {
                            return element.AmountPaid > 0
                        });

                        var orDetailsCount = orDetails.count() + 2;

                        orEntrydetails = orEntryDetailsCollection.take(orDetailsCount);

                        var details = [];
                        $.each(orEntrydetails.raw(), function (i, e) {

                            var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? app.utils.toFloatNumber(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? app.utils.toFloatNumber(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var mcfAmount = app.utils.notNullOrUndefined(e.MCF) ? app.utils.toFloatNumber(e.MCF) : 0.00;
                            //var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (app.utils.toFloatNumber(e.TotalDue) + penalty) - discount : 0.00;
                            var totalDue = principal + interest + penalty + mcfAmount;

                            if (!app.utils.notNullOrUndefined(e.SequenceNumber) || e.SequenceNumber == 0) {
                                totalDue = e.InvoiceAmount;
                            }

                            var dueDate = app.utils.formatDate(e.DueDate);
                            var detail =
                            {
                                InvoiceHeaderId: e.InvoiceHeader.Id,
                                InvoiceHeaderKey: e.InvoiceHeader.Key,
                                SequenceNumber: e.SequenceNumber,
                                DueDate: dueDate,
                                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                                InvoiceNumber: e.InvoiceNumber,
                                Principal: e.Principal,
                                PrincipalString: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest,
                                InterestString: e.Interest.toCurrency(2, '.', ','),
                                MCF: e.MCF,
                                MCFString: e.MCF.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                PenaltyString: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                //Discount: ko.observable(e.Discount),
                                Discount: ko.observable(0),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(amoundPaid),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: true,
                                IsSetAmounts: false,
                                IsSetPenaltyAmount: ko.observable(false),
                                IsWaived: ko.observable(true),
                                IsSetPenalty: false,
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() === false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                    } else {
                                        var principal = val.Principal;
                                        var interest = val.Interest;
                                        var discount = val.Discount;
                                        var penalty = val.Penalty;
                                        //var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString = ko.observable('Waived');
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

            ComputeSubtotal();
        });

        //#endregion

        //#region Methods

        self.Init = function () {
            LoadValidPostingPeriod();
            SetDefaultValues();


            //$('.datetime_picker2').datepicker({
            //    autoclose: true,
            //    minDate: self.ValidPostingModel.ValidDateFrom(),
            //    maxDate: self.ValidPostingModel.ValidDateTo()
            //}).on('changeDate', function (ev) {
            //    $(this).datepicker('hide');
            //});


            //GetPenaltyDays();

            $('#orEntryProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'OrEntryModel');
                    }
                }
            });


            $('#orEntryPANumber').keydown(function (e) {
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
                        data: { projectCode: proj, Module: "AR Encoding" },
                        dataType: 'json',
                    }, function (data2) {
                        if (app.utils.notNullOrUndefined(data2)) {
                            if (data2.length > 0) {


                                dt = data2[0];
                                if (dt.StringModules.includes("AR Encoding")) {
                                    if (dateNow <= app.utils.formatDate(dt.EffectiveDateTo)) {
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

                }
                else {
                    $('.datetime_picker2').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-65:c+66' });
                }
            });


        }

        function GeneratePayments(contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, isSetPenalty) {

            var selectedDueDate = dueDate;

            setAmounts = isSetAmounts;



            var amountPaid = self.OrEntryModel.AmountPaid();
            if (isReset || isFilter || (app.utils.notNullOrUndefined(contractEntry) && (app.utils.notNullOrUndefined(self.OrEntryModel.OrEntryDetails()) || self.OrEntryModel.OrEntryDetails().length == 0) && !isSetAmounts)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetPayments',
                    type: 'GET',
                    async: true,
                    dataType: 'json',
                    containerId: 'orEntryMaintenance',
                    data: { ContractEntry: contractEntry, DueDate: selectedDueDate, type: 'OR Entry' }
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        orEntryDetailsCollection = new Dinqyjs.Collection(data);


                        var oeds = new Dinqyjs.Collection(data).take(6);
                        var details = [];

                        console.log(oeds);

                        oeds.each(function (e, i) {
                            details.push(GenerateInvoiceItem(e, isAutomatic, isSetAmounts, isSetPenalty, true));
                        });

                        self.OrEntryModel.OrEntryDetails([]);

                        self.OrEntryModel.OrEntryDetails(details);


                        ComputeSubtotal();
                    }
                });
            } else {
                var details = [];
                var orEntrydetails = self.OrEntryModel.OrEntryDetails();

                $.each(orEntrydetails, function (i, e) {
                    details.push(GenerateInvoiceItem(e, isAutomatic, isSetAmounts, isSetPenalty, false));
                    
                });

                self.OrEntryModel.OrEntryDetails([]);

                self.OrEntryModel.OrEntryDetails(details);

                ComputeSubtotal();
            }
        }

        function LoadProspectSelection(data, model) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.OrEntryModel.ProspectName, Property: 'FullName' },
            { UseBinder: true, Binder: self.OrEntryModel.ProspectId, Property: 'ProspectId' },
            { UseBinder: true, Binder: self.OrEntryModel.Prospect, Property: 'ComposedId' },
            { UseBinder: true, Binder: self.OrEntryModel.OrigProspect, Property: 'ComposedId' }
            ];

            self.ProspectSelectionModel.ProspectData = self.OrEntryModel.ProspectData;
            self.ProspectSelectionModel.Init(data, null);

            isProspectSearched = true;
        }

        function LoadContractEntrySelection(paNumber, lotDescription) {
            self.ContractEntrySelectionModel.Properties = [
                //{ UseBinder: true, Binder: self.OrEntryModel.ContractEntry, Property: 'ComposedId' },
                { UseBinder: true, Binder: self.OrEntryModel.Prospect, Property: 'Prospect' },
                { UseBinder: true, Binder: self.OrEntryModel.ContractEntry, Property: 'ComposedId' },
                { UseBinder: true, Binder: self.OrEntryModel.ProspectName, Property: 'ProspectName' },
                { UseBinder: true, Binder: self.OrEntryModel.ProspectId, Property: 'ProspectCode' },
                { UseBinder: true, Binder: self.OrEntryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' },
                { UseBinder: true, Binder: self.OrEntryModel.CollectorDetail, Property: 'CollectorDetail' },
                //{ UseBinder: true, Binder: self.OrEntryModel.Prospect, Property: 'Prospect' }
            ];
            self.ContractEntrySelectionModel.Init(paNumber, null);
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
                        self.OrEntryModel.Contracts(mapItem);
                    }
                    else if (mapItem.length > 1) {
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.OrEntryModel.Contracts(mapItem);
                    } else {
                        self.OrEntryModel.Contracts([]);
                    }
                } else {
                    self.OrEntryModel.Contracts([]);
                }
            });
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
                async: true,
                data: { typeCode: 'PAYMENT_MODE' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mapItem = $.map(data, function (item) {

                        if (item.Name == 'Cash') {
                            defaultPaymentMode = item.ComposedId;
                        }

                        return result = {
                            Text: item.Name,
                            Value: (item.Id + '_' + item.Key)
                        };


                    });
                    if (mapItem.length > 0) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.OrEntryModel.PaymentModes(mapItem);
                        self.OrEntryModel.PaymentMode(defaultPaymentMode);


                    }
                    else {
                        self.OrEntryModel.PaymentModes([]);
                    }
                }
            });

        }

        function GetCollectors() {

          
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetails',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var initialValue;
                    var mapItem = $.map(data, function (item) {
                        if (item.CollectorCode.toUpperCase().indexOf('O') <= 0) {
                            return result = {
                                Text: item.CollectorCode + ' - ' + item.CollectorName,
                                Value: (item.Id + '_' + item.Key)
                            };
                        } else {

                            //console.log(item.CollectorCode.toUpperCase().indexOf('O'));
                            initialValue = {
                                Text: item.CollectorCode + ' - ' + item.CollectorName,
                                Value: (item.Id + '_' + item.Key)
                            };

                        }

                    });
                    if (mapItem.length > 0) {
                        if (app.utils.notNullOrUndefined(initialValue)) {
                            mapItem.unshift(initialValue);
                        }
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.OrEntryModel.CollectorDetails(mapItem);
                    }
                    else {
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
                        self.OrEntryModel.Allocations(mapItem);
                    }
                    else {
                        self.OrEntryModel.Allocations([]);
                    }
                }
            });
        }

        function SetDefaultValues() {

            GetPaymentModes();
            GetPaymentModeName();
            GetCollectors();
            GetAllocations();
            var amount = 0;
            var amountTwo = 1000;
            self.OrEntryModel.OrDate(moment().format('MM/DD/YYYY'));
            self.OrEntryModel.AmountPaid(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.BasicNetCommission(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.Discount(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.ORCNetCommissionUM(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.ORCNetCommissionAM(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.IsPaNumberSearchShown(true);
            self.OrEntryModel.SourceString('OR Entry');

            self.OrEntryModel.SubtotalPrincipal(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalInterest(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubTotalMCF(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalPenalty(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalAmountPaid(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalDiscount(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalTotalDue(amount.toCurrency(2, '.', ','));
            self.OrEntryModel.SubtotalPreviousAmountPaid(amount.toCurrency(2, '.', ','));
        }

        function ComputePenalty(data) {
            console.log(data);
            var penaltyPercentage = app.utils.toFloatNumber(GetPenaltySetUp()) / 100;
            var dateNow = '08/25/2022';
                //new Date(moment().format('MM/DD/YYYY'));
            var dueDate = new Date(data.DueDate);
            var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30); // old
            var diffTwo = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30 + 1);
            var days = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days'));
            var principal = data.Principal;
            var mcf = data.MCF;
            var interest = data.Interest;
            var amount = (app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(mcf)) - app.utils.toFloatNumber(data.PreviousAmountPaid());
            var totalDue = data.TotalDue();
            var discount = data.Discount();
            var penalty = 0;

            if (diff == 0 && days < 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                //data.Penalty(penalty);
                //data.PenaltyString(penalty.toCurrency(2, '.', ','));              
                //amount = parseFloat(totalDue) + penalty;
                //data.TotalDue(amount.toCurrency(2, '.', ','));
                //data.TotalDueString(amount.toCurrency(2, '.', ','));
            }
            else if (diff > 0 && days > 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                //data.Penalty(penalty);
                //data.PenaltyString(penalty.toCurrency(2, '.', ','));
                //amount = parseFloat(totalDue) + penalty;
                //data.TotalDue(amount.toCurrency(2, '.', ','));
                //data.TotalDueString(amount.toCurrency(2, '.', ','));
            }
            else if (diff > 0 && days <= 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));

            }

            data.Penalty(penalty);
            data.PenaltyString(penalty.toCurrency(2, '.', ','));
            amount = app.utils.toFloatNumber(totalDue) + app.utils.toFloatNumber(penalty);
            amount = app.utils.toFloatNumber(amount);

            data.TotalDue(amount.toCurrency(2, '.', ','));
            data.TotalDueString(amount.toCurrency(2, '.', ','));

        }

        function ComputeSubtotal() {
            var totalPaidAmount = 0;
            var totalPrincipal = 0;
            var totalInterest = 0;
            var totalPenalty = 0;
            var totalDiscount = 0;
            var totalTotalDue = 0;
            var totalMCF = 0;
            var totalPreviousAmount = 0;
            var sixTotalTotalDue = 0;

            $(".paidAmount").each(function () {
                var value = $(this).val();
                //value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalPaidAmount += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalAmountPaid(totalPaidAmount.toCurrency(2, '.', ','));
            });

            $(".subPrincipal").each(function () {
                var value = $(this).val();
                totalPrincipal += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalPrincipal(totalPrincipal.toCurrency(2, '.', ','));
            });
            $(".subInterest").each(function () {
                var value = $(this).val();
                totalInterest += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalInterest(totalInterest.toCurrency(2, '.', ','));
            });
            $(".subMCF").each(function () {
                var value = $(this).val();
                totalMCF += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubTotalMCF(totalMCF.toCurrency(2, '.', ','));
            });
            $(".subPenalty").each(function () {
                var value = $(this).val();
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
                var value = $(this).val();
                totalTotalDue += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalTotalDue(totalTotalDue.toCurrency(2, '.', ','));
            });
            $(".subPreviousAmountPaid").each(function () {
                var value = $(this).val();
                totalPreviousAmount += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubtotalPreviousAmountPaid(totalPreviousAmount.toCurrency(2, '.', ','));
            });

            $(".subTotalDue").each(function () {

                var value = $(this).val();
                for (var i = 0; i < 6; i++) {
                    value[i];
                }
                sixTotalTotalDue += app.utils.toFloatNumber(value);
                //sixTotalTotalDue = value + value + value + value + value + value;
                self.OrEntryModel.SixSubtotalTotalDue(sixTotalTotalDue.toCurrency(2, '.', ','));
            });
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

        function GenerateInvoiceItem(e, isAutomatic, isSetAmounts, isSetPenalty, isNew) {
            var dateNow = new Date(moment().format('MM/DD/YYYY'));

            var amoundPaid = 0.00;
            var previousAmountPaid = 0.00;
            var penalty = 0.00;
            var discount = 0.00;
            var principal = 0.00;
            var interest = 0.00;
            var totalDue = 0.00;

            if (isNew) {
                amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? app.utils.toFloatNumber(e.AmountPaid) : 0.00;
                previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? app.utils.toFloatNumber(e.PreviousAmountPaid) : 0.00;
                penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                totalDue = app.utils.notNullOrUndefined(e.InvoiceAmount) ? app.utils.toFloatNumber(e.InvoiceAmount) : 0.00;
            } else {
                amoundPaid = app.utils.toFloatNumber(e.AmountPaid());
                previousAmountPaid = app.utils.toFloatNumber(e.PreviousAmountPaid());
                penalty = e.Penalty();
                discount = e.Discount();
                principal = e.Principal;
                interest = e.Interest;
                totalDue = e.TotalDue();
            }

            var dueDate = new Date(e.DueDate);
            var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');
            var monthDiff = app.utils.dateDiff(dueDate, dateNow, 'months');

            var detail =
            {
                InvoiceHeaderId: isNew ? e.InvoiceHeader.Id : e.InvoiceHeaderId,
                InvoiceHeaderKey: isNew ? e.InvoiceHeader.Key : e.InvoiceHeaderKey,
                SequenceNumber: e.SequenceNumber,
                DueDate: app.utils.formatDate(e.DueDate),
                PurchaseAgreementNumber: e.PurchaseAgreementNumber,
                InvoiceNumber: e.InvoiceNumber,
                Principal: e.Principal,
                PrincipalString: e.Principal.toCurrency(2, '.', ','),
                Interest: e.Interest,
                InterestString: e.Interest.toCurrency(2, '.', ','),
                MCF: e.MCF,
                MCFString: e.MCF.toCurrency(2, '.', ','),
                Penalty: isNew ? ko.observable(e.Penalty) : ko.observable(e.Penalty()),
                DiscountString: isNew ? ko.observable(e.Discount.toCurrency(2, '.', ',')) : ko.observable(e.DiscountString()),
                Discount: isNew ? ko.observable(e.Discount) : ko.observable(e.Discount()),
                TotalDueString: isNew ? ko.observable(totalDue.toCurrency(2, '.', ',')) : ko.observable(e.TotalDueString()),
                TotalDue: isNew ? ko.observable(totalDue) : ko.observable(e.TotalDue()),
                AmountPaidString: isNew ? ko.observable(amoundPaid.toCurrency(2, '.', ',')) : ko.observable(e.AmountPaidString()),
                AmountPaid: isNew ? ko.observable(amoundPaid.toCurrency(2, '.', ',')) : ko.observable(parseFloat(e.AmountPaid()).toFixed(2)),
                PreviousAmountPaid: isNew ? ko.observable(previousAmountPaid) : ko.observable(e.PreviousAmountPaid()),
                PreviousAmountPaidString: isNew ? ko.observable(previousAmountPaid.toCurrency(2, '.', ',')) : ko.observable(e.PreviousAmountPaidString()),
                IsAutomatic: isAutomatic,
                IsSetAmounts: isSetAmounts,
                IsWaived: isNew ? ko.observable(penalty == 0 ? true : false) : e.IsWaived,
                IsSetPenalty: isNew ? ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() ? isSetPenalty : false) : ko.observable(isSetPenalty),
                PenaltyString: isNew ? ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && penalty == 0 ? "Waived" : penalty.toCurrency(2, '.', ',')) : ko.observable(e.PenaltyString()),
                IsSetPenaltyAmount: isNew ? ko.observable(penalty != 0 ? true : false) : ko.observable(e.IsSetPenaltyAmount()),
                IsPenaltyStringShown: isNew ? ko.observable(penalty == 0 ? true : false) : ko.observable(e.IsPenaltyStringShown()),
                IsWaivedFunction: function (val) {
                    if (val.IsWaived() === false) {
                        val.IsSetPenaltyAmount(true);
                        val.IsPenaltyStringShown(false);
                        ComputePenalty(val);
                    } else {
                        var principal = app.utils.toFloatNumber(val.Principal);
                        var interest = app.utils.toFloatNumber(val.Interest);
                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty);
                        val.TotalDueString(totalAmountDue.toCurrency(2, '.', ','));
                        val.TotalDue(totalAmountDue);
                        val.PenaltyString('Waived');
                        val.Penalty(0);
                        val.IsWaived(true);
                        val.IsSetPenaltyAmount(false);
                        val.IsPenaltyStringShown(true);
                    }
                    ComputeSubtotal();
                    return true;
                }
            };
            //console.log(detail);
            return detail;

        }

        function ValidateAmountPaid() {

            var isValid = true;

            var total = 0;

            var amountPaid = parseFloat(self.OrEntryModel.AmountPaid());
            var invoicePaidCount = 0;

            var collection = new Dinqyjs.Collection(self.OrEntryModel.OrEntryDetails());

            var total = collection.sum(function (e) {
                var amountPaid = 0;
                if (e.AmountPaid == "function") {
                    amountPaid = e.AmountPaid();
                } else {
                    amountPaid = e.AmountPaid;
                }
                return amountPaid;
            })

            if (amountPaid > total) {
                self.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
                app.dialog.load('Message', '#MessageModal', 400);
                isValid = false;

            }

            return isValid;
        }

        function SaveItem() {
            
            if (self.OrEntryModel.isValid()) {
                if (ValidateAmountPaid()) {
                    isSaving = true;
                    var newData = [];
                    var amount;
                    $.each(self.OrEntryModel.OrEntryDetails(), function (index, data) {
                        var isAmountFunction = typeof data.AmountPaid == "function";
                        amount = app.utils.toFloatNumber(isAmountFunction ? data.AmountPaid() : data.AmountPaid).toFixed(8);
                        data.AmountPaid = amount;
                        newData.push(data);
                    });
                    self.OrEntryModel.OrEntryDetails(newData);
                    app.utils.ajax({
                        url: '../../api/Reference/CreateOrEntry',
                        type: 'POST',
                        async: false,
                        data: ko.toJSON(app.utils.cloneDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList)),
                        dataType: 'json'
                    }, function (response) {
                        if (app.utils.notNullOrUndefined(response)) {
                            app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving OR Entry', response.Message);
                            if (response.IsSuccess) {
                                //app.utils.clearDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList);
                                //self.OrEntryModel.errors.showAllMessages(false);
                                //self.OrEntryModel.ContractEntry(null);
                                //self.OrEntryModel.ContractEntryData(null);
                                //self.OrEntryModel.ProspectData(null);


                                //self.OrEntryModel.Source(null);
                                //SetDefaultValues();
                                //self.OrEntryModel.IsPaSelectShown(false);
                                app.utils.clearDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList);
                                self.OrEntryModel.errors.showAllMessages(false);
                                self.OrEntryModel.Prospect(null);
                                self.OrEntryModel.IsSetAmountVisible(true);
                                self.OrEntryModel.OrEntryDetails([]);
                                self.OrEntryModel.Source(null);
                                self.OrEntryModel.ContractEntryData(null);
                                self.OrEntryModel.ContractEntry(null);
                                self.OrEntryModel.IsPaSelectShown(false);

                                SetDefaultValues();

                                isSaving = false;
                                isProspectSearched = false;

                            }
                            //app.module.shared.IsAdding(false);
                        }
                    });

                }
            } else {
                self.OrEntryModel.errors.showAllMessages();
            }

        }
        //#endregion


    };


})(this.app, jQuery);