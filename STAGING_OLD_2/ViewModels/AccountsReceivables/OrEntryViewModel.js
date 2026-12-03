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

        //$('body').on('keyup', 'input.paidAmount', function () {
        //    var total = 0;
        //    var amountPaid = app.utils.toFloatNumber(viewModel.OrEntryModel.AmountPaid());
        //    $(".paidAmount").each(function () {
        //        var value = $(this).val();
        //        value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
        //        total += app.utils.toFloatNumber(value);
        //    });

        //    if (total != amountPaid) {
        //        viewModel.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
        //        app.dialog.load('Message', '#MessageModal', 400);
        //    } else {
        //        app.dialog.close('#MessageModal');
        //    }

        //});


    });

    //#endregion

    //#region Models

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
        //#endregion

        //#region Properties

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
            SubTotalMCF: ko.observable(),
            SubtotalPenalty: ko.observable(),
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
            IsPaNumberSearchShown: ko.observable(),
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
            Discount: ko.observable(0),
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
                self.OrEntryModel.IsSetAmountVisible(false);
                self.OrEntryModel.IsEnableInput(true);
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, true);
                    //ComputeTotalPaid();
                    ComputeSubtotal();
                }

            },
            Reset: function () {
                ComputeSubtotal();
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                isReset = true;
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, true, false, true);
                    ComputeSubtotal();
                }
                var amount = 0;
                //self.OrEntryModel.AmountPaid(amount.toCurrency(2, '.', ','));
                ComputeSubtotal();
            },
            Apply: function () {
                if (ValidateAmountPaid()) {
                    var details = self.OrEntryModel.OrEntryDetails();
                    self.OrEntryModel.IsSetAmountVisible(true);
                    var totalPenalty = 0;
                    var totalPenaltyAndDiscount = app.utils.toFloatNumber(self.OrEntryModel.SubtotalPenalty()) - app.utils.toFloatNumber(self.OrEntryModel.SubtotalDiscount());
                    totalPenalty = totalPenaltyAndDiscount;
                    //var amountPaid = Math.round(app.utils.toFloatNumber(self.OrEntryModel.AmountPaid()));

                    var amountPaid = parseFloat(parseFloat(self.OrEntryModel.AmountPaid()).toFixed(2));

                    $.each(details, function (index, element) {

                        //var penalty = element.Penalty().indexOf(',') != -1 ? element.Penalty().replace(',', '') : element.Penalty();
                        //var totalDue = element.TotalDue().indexOf(',') != -1 ? element.TotalDue().replace(',', '') : element.TotalDue();
                        var penalty = element.Penalty();
                        var discount = element.Discount();
                        var principal = element.Principal;
                        var interest = element.Interest;
                        var previousAmountPaid = element.PreviousAmountPaid();
                        var paidAmount = element.AmountPaid();
                        var value = app.utils.toFloatNumber(penalty);
                        var discount = app.utils.toFloatNumber(discount);
                        var total = principal + interest - discount;

                        if (!app.utils.notNullOrUndefined(element.SequenceNumber)) {
                            total = element.TotalDue();
                        }

                        if (element.Penalty() != 0) {
                            element.PenaltyString = ko.observable(value.toCurrency(2, '.', ','));
                            element.TotalDue((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));
                            element.TotalDueString((app.utils.toFloatNumber(total) + value).toCurrency(2, '.', ','));


                            var oldTotalDue = app.utils.toFloatNumber(element.TotalDueString()) - (penalty - discount);
                            var totalPreviousAndPaid = app.utils.toFloatNumber(previousAmountPaid) + app.utils.toFloatNumber(paidAmount);
                            var totalDueString = app.utils.toFloatNumber(element.TotalDueString());

                        } else {
                            element.IsWaived(true);
                            element.Penalty(0);
                            element.PenaltyString = ko.observable('Waived');

                        }
                        var newTotalDueString = app.utils.toFloatNumber(totalDueString) - app.utils.toFloatNumber(previousAmountPaid)
                        var totalToPay = app.utils.toFloatNumber(paidAmount) + app.utils.toFloatNumber(penalty);

                        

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

                        //if (oldTotalDue != totalDueString && amountPaid <= newTotalDueString) {
                        //    element.AmountPaid(amountPaid.toCurrency(2, '.', ','));
                        //}

                        //else if (oldTotalDue != totalDueString && amountPaid > newTotalDueString) {
                        //    amountPaid = app.utils.toFloatNumber(paidAmount) + app.utils.toFloatNumber(penalty)
                        //    element.AmountPaid(amountPaid.toCurrency(2, '.', ','));

                        //}
                        //else if (oldTotalDue == totalDueString && paidAmount <= totalPenaltyAndDiscount
                        //    && paidAmount != 0) {
                        //    amountPaid = 0;
                        //    element.AmountPaid(amountPaid.toCurrency(2, '.', ','));
                        //}

                        //else if (oldTotalDue == totalDueString && paidAmount >= totalPenaltyAndDiscount
                        //   && paidAmount != 0) {                   
                        //    amountPaid = paidAmount - totalPenalty;
                        //    if (totalPenalty <= 0) {
                        //        amountPaid = paidAmount;
                        //    }

                        //    element.AmountPaid(amountPaid.toCurrency(2, '.', ','));

                        //    totalPenalty -= paidAmount;
                        //}

                        self.OrEntryModel.IsSaveButtonVisible(true);
                        element.IsSetPenaltyAmount(true); // false
                        element.IsSetPenalty = true;
                        element.IsPenaltyStringShown(false); // true
                        element.IsSetAmounts = setAmounts;
                        self.OrEntryModel.IsEnableInput(false);

                        //added as of 8/24/2015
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
        self.TestValidateAmount = function () {
            ValidateAmountPaid();
        }
        //#endregion

        //#region Methods

        self.Init = function () {
            SetDefaultValues();
            GetPenaltyDays();
            ComputeSubtotal();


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

        //#endregion

        //#endregion

        //#region Subscriptions


        self.OrEntryModel.Prospect.subscribe(function (data) {
            if (isSaving) return;
            if (app.utils.notNullOrUndefined(data)) {
                self.OrEntryModel.IsPaSelectShown(true);
                self.OrEntryModel.IsPaNumberSearchShown(false);
                self.OrEntryModel.Prospect(data);
                GetContractEntryByProspect(data);
            }
        });

        //Auto compute
        self.OrEntryModel.AmountPaid.subscribe(function (data) {
            ComputeSubtotal();


            if (isSaving) return;
            if (setAmounts) return;
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.OrEntryModel.ContractEntry()) && app.utils.notNullOrUndefined(orEntryDetailsCollection)) {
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
                            var totalDue = principal + interest + penalty - discount;
                            //var totalToPay = app.utils.toFloatNumber(totalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);
                            var totalToPay = app.utils.toFloatNumber(element.TotalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);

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
                        var sixTotalDueString = self.OrEntryModel.SixSubtotalTotalDue();
                        var sixTotalDString = app.utils.toFloatNumber(sixTotalDueString);
                        var selectedDueDate = $('#filterDate').val();
                        var paidAmountString = self.OrEntryModel.AmountPaid();
                        var orEntrydetails;


                        if (paidAmountString > sixTotalDString) {
                            self.OrEntryModel.SixSubtotalTotalDue();
                            orEntrydetails = orEntryDetailsCollection.raw();
                            ComputeSubtotal();

                        }

                        else {
                            orEntrydetails = orEntryDetailsCollection.take(6).raw();
                            ComputeSubtotal();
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
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (app.utils.toFloatNumber(e.TotalDue) + penalty) - discount : 0.00;
                            var totalDue = e.TotalDue;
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
        });


        $('#filterDate').on('change', function () {
            if (isSaving) return;
            isFilter = true;
            var selected = $(this).val();
            var contractEntry = self.OrEntryModel.ContractEntry();
            var orDate = self.OrEntryModel.OrDate();
            if (app.utils.notNullOrUndefined(contractEntry)) {
                var allocation = self.OrEntryModel.Allocation();
                if (allocation == 'Automatic') {
                    GeneratePayments(contractEntry, selected, orDate, true, false, false);
                } else {
                    GeneratePayments(contractEntry, selected, orDate, false, false, false);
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
                self.OrEntryModel.Source(data);
                //GetLotDescription(data);
                //if (!GetBalance(data)) {
                //    app.dialog.load('Message', '#MessageModal', 400);
                //    self.MessageModel.Message('Payment Over');
                //    self.OrEntryModel.IsSaveButtonVisible(false);
                //    return;
                //} else {
                //    self.OrEntryModel.IsSaveButtonVisible(true);
                //}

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


                GetCollectorDetail(data);
            } else {
                self.OrEntryModel.OrEntryDetails([]);
                SetDefaultValues();
                self.OrEntryModel.IsPaNumberSearchShown(false);
            }

        });




        $('#prospectName').on('keyup', function () {
            ComputeSubtotal();
            if (isSaving) return;
            if ($(this).val().length <= 0) {
                self.OrEntryModel.IsPaNumberSearchShown(true);
                self.OrEntryModel.IsPaSelectShown(false);
                if (app.utils.notNullOrUndefined(self.OrEntryModel.PurchaseAgreementNumber())) {
                    ComputeSubtotal();
                    self.OrEntryModel.PurchaseAgreementNumber(null);
                    self.OrEntryModel.ContractEntry(null);
                }
                ComputeSubtotal();
                self.OrEntryModel.LotDescription(null);
                self.OrEntryModel.Contracts([]);
            } else {
                ComputeSubtotal();
                self.OrEntryModel.IsPaNumberSearchShown(false);
                self.OrEntryModel.IsPaSelectShown(true);
            }

            ComputeSubtotal();

        });

        self.OrEntryModel.Allocation.subscribe(function (data) {
            if (isSaving) return;
            if (app.utils.notNullOrUndefined(data)) {
                var allocation = GetAllocationBy(data);
                var selectedDueDate = $('#filterDate').val();
                var paNo = self.OrEntryModel.ContractEntry();
                var orDate = self.OrEntryModel.OrDate();
                switch (allocation.Name) {
                    case 'Automatic':
                        if (app.utils.notNullOrUndefined(paNo)) {
                            GeneratePayments(paNo, selectedDueDate, orDate, true, false, false);
                            //var amount = 0;
                            //self.OrEntryModel.Amount(amount.toCurrency(2, '.', ','));
                            ComputeSubtotal();

                        } else {
                            self.OrEntryModel.OrEntryDetails([]);
                            ComputeSubtotal();
                        }
                        break;
                    case 'Manual':
                        if (app.utils.notNullOrUndefined(paNo)) {
                            self.OrEntryModel.IsEnableInput(true);
                            self.OrEntryModel.IsSetAmountVisible(false);
                            GeneratePayments(paNo, selectedDueDate, orDate, false, false, false);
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
                ComputeSubtotal();
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Or Entry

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
                                //self.OrEntryModel.OrEntryDetails([]);
                                //isSaving = false;
                                app.utils.clearDataModel(self.OrEntryModel, self.OrEntryModel.ExceptionList);
                                self.OrEntryModel.errors.showAllMessages(false);
                                self.OrEntryModel.ContractEntry(null);

                                SetDefaultValues();

                                self.OrEntryModel.IsPaSelectShown(false);
                                isSaving = false;
                                self.OrEntryModel.IsSetAmountVisible(true);
                            }
                            //app.module.shared.IsAdding(false);
                        }
                    });

                }
            } else
                self.OrEntryModel.errors.showAllMessages();
        }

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



        function GeneratePayments(contractEntry, dueDate, orDate, isAutomatic, isSetAmounts, isSetPenalty) {

            var selectedDueDate = dueDate;

            setAmounts = isSetAmounts;

            var amountPaid = self.OrEntryModel.AmountPaid();

            if (isReset || isFilter || app.utils.notNullOrUndefined(contractEntry) && (app.utils.notNullOrUndefined(self.OrEntryModel.OrEntryDetails()) || self.OrEntryModel.OrEntryDetails().length == 0)) {
                ComputeSubtotal();
                //if (isReset || app.utils.notNullOrUndefined(contractEntry) && (!app.utils.notNullOrUndefined(self.OrEntryModel.OrEntryDetails()) || self.OrEntryModel.OrEntryDetails().length == 0)) {
                //var oeds = new Dinqyjs.Collection(self.OrEntryModel.OrEntryDetails());

                app.utils.ajax({
                    url: '../../api/Reference/GetPayments',
                    type: 'GET',
                    async: true,
                    dataType: 'json',
                    containerId: 'orEntryMaintenance',
                    data: { ContractEntry: contractEntry, DueDate: selectedDueDate, type: 'OR Entry' }
                }, function (data) {

                    if (app.utils.notNullOrUndefined(data)) {
                        // added today

                        var oeds = new Dinqyjs.Collection(data);
                        ComputeSubtotal();
                        var payments = [];
                        var dateNow = new Date(moment().format('MM/DD/YYYY'));
                        $.each(data, function (index, element) {
                            var paNo = element.PurchaseAgreementNumber;
                            dueDate = app.utils.formatDate(element.DueDate);
                            var invoiceNo = element.InvoiceNumber;
                            var invoiceId = element.InvoiceHeader.Id;
                            var invoiceKey = element.InvoiceHeader.Key;
                            var paidAmount = app.utils.notNullOrUndefined(element.PreviousAmountPaid) ? app.utils.toFloatNumber(element.PreviousAmountPaid) : 0.00;
                            //added today
                            var oed = oeds.first(function (element) {
                                return element.InvoiceNumber == invoiceNo;
                            });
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
                                AmountPaid: app.utils.toFloatNumber(element.AmountPaid),
                                PreviousAmountPaid: paidAmount,
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsSetPenalty: isSetPenalty,
                                IsWaived: ko.observable(element.Penalty == 0 ? true : false),
                                IsSetPenaltyAmount: ko.observable(false),
                                PenaltyString: new Date(dueDate) <= dateNow && element.Penalty == 0 ? "Waived" : element.Penalty.toCurrency(2, '.', ','),
                                MCF: element.MCF
                            };
                            payments.push(detail);

                        });
                        orEntryDetailsCollection = new Dinqyjs.Collection(payments);


                        orEntryDetailsCollection.each(function (element, index) {

                            var totalToPay = app.utils.toFloatNumber(element.TotalDue) - app.utils.toFloatNumber(element.PreviousAmountPaid);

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

                        var orEntrydetails;
                        if (!app.utils.stringNotNullOrEmpty(selectedDueDate.trim())) {
                            var count = orEntryDetailsCollection.where(function (x) { return x.AmountPaid > 0 }).count();
                            if (count > 0) {
                                orEntrydetails = orEntryDetailsCollection.take(count).raw();
                            } else {
                                orEntrydetails = orEntryDetailsCollection.take(6).raw();
                            }

                            ComputeSubtotal();
                        } else {
                            orEntrydetails = orEntryDetailsCollection.raw();
                            ComputeSubtotal();
                        }

                        var details = [];

                        $.each(orEntrydetails, function (i, e) {
                            var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid) ? app.utils.toFloatNumber(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? app.utils.toFloatNumber(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var totalDue = e.TotalDue;

                            //var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (app.utils.toFloatNumber(e.TotalDue) + penalty) - discount : 0.00;
                            dueDate = new Date(e.DueDate);
                            //dueDate = new Date('07/13/2015');
                            var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');
                            var monthDiff = app.utils.dateDiff(dueDate, dateNow, 'months');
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
                                MCF: e.MCF,
                                MCFString: e.MCF.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                PenaltyString: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                Discount: ko.observable(e.Discount),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsWaived: ko.observable(penalty == 0 ? true : false),
                                IsSetPenalty: ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() ? isSetPenalty : false),
                                PenaltyString: ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && penalty == 0 ? "Waived" : penalty.toCurrency(2, '.', ',')),
                                IsSetPenaltyAmount: ko.observable(false),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {


                                    if (val.IsWaived() == false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal();
                                    } else {
                                        var principal = app.utils.toFloatNumber(val.Principal);
                                        var interest = app.utils.toFloatNumber(val.Interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - discount;
                                        val.TotalDueString(totalAmountDue.toCurrency(2, '.', ','));
                                        val.TotalDue(totalAmountDue);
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


                        ComputeSubtotal();




                    } else {
                        self.OrEntryModel.OrEntryDetails([]);
                        //ComputeSubtotal();
                        SetDefaultValues();
                        self.OrEntryModel.IsPaNumberSearchShown(false);
                    }


                });
            }
            else {
                ComputeSubtotal();
                var details = [];
                var orEntrydetails = self.OrEntryModel.OrEntryDetails();
                $.each(orEntrydetails, function (i, e) {
                    var amoundPaid = app.utils.notNullOrUndefined(e.AmountPaid()) ? app.utils.toFloatNumber(e.AmountPaid()) : 0.00;
                    var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid()) ? app.utils.toFloatNumber(e.PreviousAmountPaid()) : 0.00;
                    var penalty = app.utils.notNullOrUndefined(e.Penalty()) ? app.utils.toFloatNumber(e.Penalty()) : 0.00;
                    var discount = app.utils.notNullOrUndefined(e.Discount()) ? app.utils.toFloatNumber(e.Discount()) : 0.00;
                    var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                    var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                    var totalDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - app.utils.toFloatNumber(discount);
                    //var totalDue = app.utils.notNullOrUndefined(e.TotalDue()) ? (app.utils.toFloatNumber(e.TotalDue()) + penalty) - discount : 0.00;
                    dueDate = new Date(e.DueDate);
                    //dueDate = new Date('07/13/2015');
                    var dateNow = new Date();
                    var dateDiff = app.utils.dateDiff(dueDate, dateNow, 'days');
                    var monthDiff = app.utils.dateDiff(dueDate, dateNow, 'months');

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
                        MCF: e.MCF,
                        MCFString: e.MCF.toCurrency(2, '.', ','),
                        Penalty: ko.observable(penalty),
                        PenaltyString: ko.observable(penalty.toCurrency(2, '.', ',')),
                        DiscountString: ko.observable(discount.toCurrency(2, '.', ',')),
                        Discount: ko.observable(discount),
                        TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                        TotalDue: ko.observable(totalDue),
                        AmountPaidString: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                        AmountPaid: ko.observable(amoundPaid.toCurrency(2, '.', ',')),
                        PreviousAmountPaid: ko.observable(previousAmountPaid),
                        PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                        IsAutomatic: isAutomatic,
                        IsSetAmounts: isSetAmounts,
                        IsWaived: ko.observable(penalty == 0 ? true : false),
                        IsSetPenalty: ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() ? isSetPenalty : false),
                        PenaltyString: ko.observable(parseInt(monthDiff) >= 0 || parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && penalty == 0 ? "Waived" : penalty.toCurrency(2, '.', ',')),
                        IsSetPenaltyAmount: ko.observable(penalty != 0 ? true : false), // updated 9/3/2105
                        IsPenaltyStringShown: ko.observable(penalty == 0 ? true : false), // updated 9/3/2105
                        IsWaivedFunction: function (val) {

                            if (val.IsWaived() == false) {
                                val.IsSetPenaltyAmount(true);
                                val.IsPenaltyStringShown(false);
                                ComputePenalty(val);
                                ComputeSubtotal();
                            } else {
                                var principal = app.utils.toFloatNumber(val.Principal);
                                var interest = app.utils.toFloatNumber(val.Interest);
                                var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - app.utils.toFloatNumber(discount);
                                val.TotalDueString(totalAmountDue.toCurrency(2, '.', ','));
                                val.TotalDue(totalAmountDue);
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

                ComputeSubtotal();

            }

        }

        //function ComputePenalty(data) {
        //    var penaltyPercentage = app.utils.toFloatNumber(GetPenaltySetUp()) / 100;
        //    //var dateNow = new Date(moment().format('11/15/2015'));
        //    var dateNow = new Date(moment().format('MM/DD/YYYY'));
        //    var dueDate = new Date(data.DueDate);
        //    //var dueDate = new Date('08/13/2015')
        //    var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30); // old
        //    var diffTwo = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30 + 1);
        //    var days = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days'));
        //    var principal = data.Principal;
        //    var interest = data.Interest;
        //    var amount = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(data.Interest) - app.utils.toFloatNumber(data.PreviousAmountPaid());
        //    var totalDue = data.TotalDue();
        //    var discount = data.Discount();

        //    //if (diff > 0) { // old

        //    //        var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
        //    //        var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
        //    //        data.Penalty(penalty);
        //    //        data.PenaltyString(penalty.toCurrency(2, '.', ','));
        //    //        //amount = principal + interest + penalty - discount;
        //    //        //data.TotalDue(amount);
        //    //        amount = parseFloat(totalDue) + penalty;
        //    //        data.TotalDue(amount.toCurrency(2, '.', ','));
        //    //        data.TotalDueString(amount.toCurrency(2, '.', ','));
        //    if (diff == 0 && days < 31) {
        //        var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
        //        var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
        //        data.Penalty(penalty);
        //        data.PenaltyString(penalty.toCurrency(2, '.', ','));
        //        //amount = principal + interest + penalty - discount;
        //        //data.TotalDue(amount);
        //        amount = parseFloat(totalDue) + penalty;
        //        data.TotalDue(amount.toCurrency(2, '.', ','));
        //        data.TotalDueString(amount.toCurrency(2, '.', ','));
        //    }
        //    else if (diff > 0 && days > 31) {
        //        var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
        //        var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
        //        data.Penalty(penalty);
        //        data.PenaltyString(penalty.toCurrency(2, '.', ','));
        //        //amount = principal + interest + penalty - discount;
        //        //data.TotalDue(amount);
        //        amount = parseFloat(totalDue) + penalty;
        //        data.TotalDue(amount.toCurrency(2, '.', ','));
        //        data.TotalDueString(amount.toCurrency(2, '.', ','));
        //    }

        //    else if (diff > 0 && days <= 31) {
        //        var value = amount * Math.pow((1 + penaltyPercentage), diff) - amount;
        //        var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
        //        data.Penalty(penalty);
        //        data.PenaltyString(penalty.toCurrency(2, '.', ','));
        //        //amount = principal + interest + penalty - discount;
        //        //data.TotalDue(amount);
        //        amount = parseFloat(totalDue) + penalty;
        //        data.TotalDue(amount.toCurrency(2, '.', ','));
        //        data.TotalDueString(amount.toCurrency(2, '.', ','));
        //    }



        //    //}
        //}

        function ComputePenalty(data) {
            var penaltyPercentage = app.utils.toFloatNumber(GetPenaltySetUp()) / 100;
            //var dateNow = new Date(moment().format('11/15/2015'));
            var dateNow = new Date(moment().format('MM/DD/YYYY'));
            var dueDate = new Date(data.DueDate);
            //var dueDate = new Date('08/13/2015')
            var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30); // old
            var diffTwo = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / 30 + 1);
            var days = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days'));
            var principal = data.Principal;
            var interest = data.Interest;
            var amount = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(data.Interest) - app.utils.toFloatNumber(data.PreviousAmountPaid());
            var totalDue = data.TotalDue();
            var discount = data.Discount();
            //if (diff > 0) { // old
            //        var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
            //        var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
            //        data.Penalty(penalty);
            //        data.PenaltyString(penalty.toCurrency(2, '.', ','));
            //        //amount = principal + interest + penalty - discount;
            //        //data.TotalDue(amount);
            //        amount = parseFloat(totalDue) + penalty;
            //        data.TotalDue(amount.toCurrency(2, '.', ','));
            //        data.TotalDueString(amount.toCurrency(2, '.', ','));            
            if (diff == 0 && days < 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                //amount = principal + interest + penalty - discount;
                //data.TotalDue(amount);
                amount = parseFloat(totalDue) + penalty;
                data.TotalDue(amount.toCurrency(2, '.', ','));
                data.TotalDueString(amount.toCurrency(2, '.', ','));
            }
            else if (diff > 0 && days > 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                //amount = principal + interest + penalty - discount;
                //data.TotalDue(amount);
                amount = parseFloat(totalDue) + penalty;
                data.TotalDue(amount.toCurrency(2, '.', ','));
                data.TotalDueString(amount.toCurrency(2, '.', ','));
            }

            else if (diff > 0 && days <= 31) {
                var value = amount * Math.pow((1 + penaltyPercentage), diffTwo) - amount;
                var penalty = app.utils.toFloatNumber(value.toCurrency(2, '.', ','));
                data.Penalty(penalty);
                data.PenaltyString(penalty.toCurrency(2, '.', ','));
                //amount = principal + interest + penalty - discount;
                //data.TotalDue(amount);
                amount = parseFloat(totalDue) + penalty;
                data.TotalDue(amount.toCurrency(2, '.', ','));
                data.TotalDueString(amount.toCurrency(2, '.', ','));
            }
            //}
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

            $(".subMCF").each(function () {
                var value = $(this).val();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalMCF += app.utils.toFloatNumber(value);
                self.OrEntryModel.SubTotalMCF(totalMCF.toCurrency(2, '.', ','));
            })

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

        function GetContractEntryByProspect(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntryByProspect',
                type: 'GET',
                async: false,
                data: { prospect: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    //var mapItem = $.map(data, function (item) {
                    //    return result = {
                    //        Text: item.PurchaseAgreementNumber,
                    //        Value: (item.Id + '_' + item.Key)
                    //    };
                    //});
                    //if (mapItem.length > 0) {
                    //    self.OrEntryModel.Contracts(mapItem);
                    //} else {
                    //    self.OrEntryModel.Contracts([]);
                    //}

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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.OrEntryModel.Contracts(mapItem);
                    } else {
                        self.OrEntryModel.Contracts([]);
                    }

                } else {
                    self.OrEntryModel.Contracts([]);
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
                    var result = [];
                    var item = {
                        Text: data.PurchaseAgreementNumber,
                        Value: (data.Id + '_' + data.Key)
                    };
                    result.push(item);
                    if (result.length > 0) {
                        self.OrEntryModel.Contracts(result);
                    } else {
                        self.OrEntryModel.Contracts([]);
                    }
                } else {
                    self.OrEntryModel.Contracts([]);

                }
            });
        }

        function GetCollectors() {
            console.log("collector function triggered.");
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetails',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var initialValue;
                    var mapItem = $.map(data, function (item) {
                        console.log(data);

                        if (item.CollectorCode.toUpperCase().indexOf('O') < 0) {
                            return result = {
                                Text: item.CollectorCode + ' - ' + item.CollectorName,
                                Value: (item.Id + '_' + item.Key)
                            };
                        } else {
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

        function GetCollectorDetail(id) {
            if (app.utils.notNullOrUndefined(id)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetContractEntry',
                    type: 'GET',
                    async: true,
                    data: { id: id },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        self.OrEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    }

                });
            } else {
                self.OrEntryModel.CollectorDetails();
            }
        }

        function GetLotDescription(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntry',
                type: 'GET',
                async: true,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.OrEntryModel.LotDescription(data.LotDescription);
                }

            });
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

        //function ValidateAmountPaid() {

        //    var isValid = true;

        //    var total = 0;
        //    var amountPaid = Math.round(app.utils.toFloatNumber(self.OrEntryModel.AmountPaid()));
        //    $(".paidAmount").each(function () {
        //        var value = $(this).val();
        //        total += app.utils.toFloatNumber(value);
        //    });
        //    var totalTwo = app.utils.toFloatNumber(total);
        //    var roundedTotalTwo = Math.round(app.utils.toFloatNumber(totalTwo));
        //    //if (totalTwo != (amountPaid) || totalTwo < (amountPaid)) {
        //    //    self.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
        //    //    app.dialog.load('Message', '#MessageModal', 400);
        //    //    isValid = false;

        //    //}
        //    if (roundedTotalTwo != (amountPaid)) {
        //        self.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
        //        app.dialog.load('Message', '#MessageModal', 400);
        //        isValid = false;

        //    }
        //    else {

        //    }

        //    return isValid;
        //}

        //function ValidateAmountPaid() {

        //    var isValid = true;

        //    var total = 0;

        //    var amountPaid = parseFloat(self.OrEntryModel.AmountPaid());
        //    var invoicePaidCount = 0;

        //    $.each(self.OrEntryModel.OrEntryDetails(), function (index, value) {
        //        var invoicePrincipal = parseFloat(value.Principal.toString().replace(/,/g, ''));
        //        var invoiceInterest = parseFloat(value.Interest.toString().replace(/,/g, ''));
        //        var computedPenalty = parseFloat(value.Penalty().toString().replace(/,/g, ''));
        //        var invoiceDiscount = parseFloat(value.Discount().toString().replace(/,/g, ''));
        //        var invoicePreviousAmountPaid = parseFloat(value.PreviousAmountPaid().toString().replace(/,/g, ''));
        //        var invoiceAmountPaid = parseFloat(value.AmountPaid().toString().replace(/,/g, ''));
        //        var totalDue = parseFloat(value.TotalDue().toString().replace(/,/g, ''));

        //        if (invoiceAmountPaid != 0) {
        //            var computedAmount = (invoicePrincipal + computedPenalty + invoiceInterest) - invoicePreviousAmountPaid - invoiceDiscount;
        //            if (invoiceAmountPaid < computedAmount && index != 0) {
        //                if ((amountPaid - total) < computedAmount) {
        //                    total += amountPaid - total;
        //                } else if (computedAmount > invoiceAmountPaid){
        //                    total += computedAmount;
        //                }
        //                else {
        //                    total += invoiceAmountPaid;

        //                }
        //            } else {
        //                if (!app.utils.notNullOrUndefined(value.SequenceNumber) || (invoiceAmountPaid < computedAmount && computedPenalty == 0) || (value.SequenceNumber == 1 && invoicePrincipal == 0)) {
        //                    total += invoiceAmountPaid;
        //                } else {
        //                    total += computedAmount;

        //                }                        
        //            }
        //        }                
        //    });

        //    total = parseFloat(parseFloat(total).toFixed(2));


        //    if (amountPaid > total) {
        //        self.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
        //        app.dialog.load('Message', '#MessageModal', 400);
        //        isValid = false;

        //    }
        //    else {

        //    }


        //    return isValid;
        //}

        function ValidateAmountPaid() {

            var isValid = true;

            var total = 0;

            var amountPaid = parseFloat(self.OrEntryModel.AmountPaid());
            var invoicePaidCount = 0;

            $.each(self.OrEntryModel.OrEntryDetails(), function (index, value) {
                var invoicePrincipal = formatNumber(value.Principal);
                var invoiceInterest = formatNumber(value.Interest);
                var computedPenalty = formatNumber(value.Penalty);
                var invoiceDiscount = formatNumber(value.Discount);
                var invoicePreviousAmountPaid = formatNumber(value.PreviousAmountPaid);
                var invoiceAmountPaid = formatNumber(value.AmountPaid);
                var totalDue = formatNumber(value.TotalDue);

                if (invoiceAmountPaid != 0) {
                    var computedAmount = (totalDue + computedPenalty) - invoicePreviousAmountPaid - invoiceDiscount;

                    computedAmount = formatNumber(computedAmount);

                    if (invoiceAmountPaid < computedAmount && index != 0) {
                        if ((amountPaid - total) < computedAmount) {
                            total += amountPaid - total;
                        } else if (computedAmount > invoiceAmountPaid) {
                            total += computedAmount;
                        }
                        else {
                            total += invoiceAmountPaid;

                        }

                    } else {
                        if (!app.utils.notNullOrUndefined(value.SequenceNumber) || (invoiceAmountPaid < computedAmount && computedPenalty == 0) || (value.SequenceNumber == 1 && invoicePrincipal == 0)) {
                            total += invoiceAmountPaid;
                        } else {
                            //total += computedAmount;
                            total += computedAmount + invoicePreviousAmountPaid;                            
                        }


                    }
                }
            });

            total = parseFloat(parseFloat(total).toFixed(2));


            if (amountPaid > total) {
                self.MessageModel.Message('Total Paid Amount is not equal to Amount Paid');
                app.dialog.load('Message', '#MessageModal', 400);
                isValid = false;

            }
            else {

            }


            return isValid;
        }

        function GetBalance(composedId) {
            var haveBalances = true;
            app.utils.ajax({
                url: '../../api/Reference/GetInvoiceHeadersBySource',
                type: 'GET',
                async: true,
                data: { source: composedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    var collection = new Dinqyjs.Collection(data);
                    var totalAmountPaid = collection.sum(function (element) {
                        return element.InvoiceDetails[0].AmountPaid;
                    });
                    var totalAmount = collection.sum(function (element) {
                        return element.InvoiceDetails[0].Amount;
                    });

                    totalAmount = app.utils.toFloatNumber(totalAmount);
                    totalAmountPaid = app.utils.toFloatNumber(totalAmountPaid);
                    if (((totalAmount - 1) <= totalAmountPaid) || (totalAmount == totalAmountPaid)) {
                        haveBalances = false;
                    }

                }

                return haveBalances;
            });
            return haveBalances;
        }

        //function ComputeTotalPaid() {
        //    var total = 0;
        //    $('.totalPaid').each(function () {
        //        var value = $(this).val();
        //        value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
        //        total += app.utils.toFloatNumber(value);
        //    });
        //    self.OrEntryModel.AmountPaid(total.toCurrency(2, '.', ','));



        //}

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

            ComputeSubtotal();

        }

        function LoadProspectSelection(data, model) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.OrEntryModel.ProspectName, Property: 'FullName' },
                { UseBinder: true, Binder: self.OrEntryModel.ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self.OrEntryModel.Prospect, Property: 'ComposedId' }];

            self.ProspectSelectionModel.ProspectData = self.OrEntryModel.ProspectData;
            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadContractEntrySelection(paNumber, lotDescription) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.OrEntryModel.ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self.OrEntryModel.ProspectId, Property: 'ProspectCode' }, { UseBinder: true, Binder: self.OrEntryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.OrEntryModel.ContractEntry, Property: 'ComposedId' }, { UseBinder: true, Binder: self.OrEntryModel.Prospect, Property: 'Prospect' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);



        }
        //#endregion

        //#endregion



        //#endregion
        function formatNumber(obj) {

            if (isFunction(obj)) {
                obj = obj();
            } else {
                obj = obj;
            }

            var result = 0;
            if (app.utils.notNullOrUndefined(obj)) {
                result = obj.toString().replace(/,/g, '');
                result = parseFloat(result).toFixed(2);
                result = parseFloat(result);
                if (isNaN(result)) {
                    result = 0;
                }
            }
            return result;
        }
        function isFunction(functionToCheck) {
            var getType = {};
            return functionToCheck && getType.toString.call(functionToCheck) === '[object Function]';
        }

    };
})(this.app, jQuery);