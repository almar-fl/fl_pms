(function (app, $) {

    //#region Initialization

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
    }

    $(function () {
        var viewModel = {};
        viewModel = new CreditMemoEntryViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.CreditMemoEntryModel);
        ko.attach('CreditMemoEntryModel', viewModel.CreditMemoEntryModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion

        viewModel.Init();

    });

    //#endregion

    //#region Models

    var CreditMemoEntryViewModel = function () {

        //#region Declarations


        var selectedData = '';
        var self = this;
        var isEdit = false;
        var setAmounts = false;
        var orEntryDetailsCollection;
        var isSetPenaltyAmount = false;
        var isProspectSearched = false;
        //#endregion

        //#region Properties

        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.CreditMemoEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'SetAmount', 'Reset', 'Apply'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            ComposedId: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntry: ko.observable().extend({ required: true }),
            Contracts: ko.observableArray([]),
            ContractEntryData: ko.observable(),
            CreditMemoType: ko.observable().extend({ required: true }),
            CreditMemoTypes: ko.observable(),
            Date: ko.observable().extend({ required: true }),
            Amount: ko.observable().extend({ required: true }),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observable(),
            SubtotalAmountPaid: ko.observable(),
            SubtotalPrincipal: ko.observable(),
            SubtotalInterest: ko.observable(),
            SubtotalMCF: ko.observable(),
            SubtotalPenalty: ko.observable(),
            SubtotalDiscount: ko.observable(),
            SubtotalTotalDue: ko.observable(),
            SixSubtotalTotalDue: ko.observable(),
            SubtotalPreviousAmountPaid: ko.observable(),
            Remarks: ko.observable(),
            IsPaSelectShown: ko.observable(),
            IsPaNumberSearchShown: ko.observable(),
            OrEntryDetails: ko.observableArray(),
            Allocation: ko.observable(),
            Allocations: ko.observable(),
            IsApplyShown: ko.observable(),
            Save: function () {
                SaveItem();
            },
            SetAmount: function () {
                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.CreditMemoEntryModel.ContractEntry();
                var orDate = self.CreditMemoEntryModel.Date();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, false, true, true);
                    ComputeSubtotal()
                    self.CreditMemoEntryModel.IsApplyShown(true);;
                }
            },
            Apply: function () {
                ComputeSubtotal();
                var details = self.CreditMemoEntryModel.OrEntryDetails();
                self.CreditMemoEntryModel.IsApplyShown(false);
                var newDetails = [];
                $.each(details, function (index, element) {
                    //var penalty = String(element.Penalty());
                    //penalty = penalty.indexOf(',') != -1 ? penalty.replace(',', '') : penalty;
                    //var totalDue = element.TotalDue();
                    //var amount = element.AmountPaid(;)

                    var penalty = element.Penalty();
                    var discount = element.Discount();
                    var principal = element.Principal;
                    var interest = element.Interest;
                    var value = app.utils.toFloatNumber(penalty);
                    var discount = app.utils.toFloatNumber(discount);
                    var totalDue = principal + interest - discount;
                    //var value = parseFloat(penalty);
                    //var value = parseFloat(element.Penalty).toFixed(8);
                    if (element.Penalty() != 0) {
                        //element.Penalty = ko.observable(value);
                        element.PenaltyString = ko.observable(value.toCurrency(2, '.', ','));
                        element.TotalDue((app.utils.toFloatNumber(totalDue) + value).toCurrency(2, '.', ','));
                        element.TotalDueString((app.utils.toFloatNumber(totalDue) + value).toCurrency(2, '.', ','));
                        ComputeSubtotal();
                    } else {
                        element.IsWaived(true);
                        element.Penalty(0);
                        element.PenaltyString = ko.observable('Waived');
                        ComputeSubtotal();
                    }
                    element.IsSetPenaltyAmount(false);
                    element.IsSetPenalty(false);
                    element.IsPenaltyStringShown(true);
                    element.IsSetAmounts(false);
                    element.IsAutomatic(true);
                    //element.AmountPaidString(amount.toCurrency(2, '.', ','));
                    ComputeSubtotal();
                    newDetails.push(element);
                });

                self.CreditMemoEntryModel.OrEntryDetails(newDetails);
            },
            Reset: function () {

                var selectedDueDate = $('#filterDate').val();
                var contractEntry = self.CreditMemoEntryModel.ContractEntry();
                var orDate = self.CreditMemoEntryModel.Date();
                if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                    GeneratePayments(contractEntry, selectedDueDate, orDate, true, false, false);
                    self.CreditMemoEntryModel.IsApplyShown(false);
                    ComputeSubtotal();
                }
                var amount = 0;
                self.CreditMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
                ComputeSubtotal();
            }

        };

        self.IndexModel = {
            PenaltyDays: ko.observable()
        }

        self.ValidPostingModel = {
            ExceptionList: [
                'ExceptionList',
                'errors',
            ],
            DateFrom: ko.observable(),
            DateTo: ko.observable()
        }
        //#endregion

        //#region Methods

        self.Init = function () {
            SetDefaultValues();
            GetPenaltyDays();
            ComputeSubtotal();
            LoadValidPostingPeriod();
            $('#creditMemoEntryProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect);
                    }
                }
            });


            $('#creditMemoEntryPANumber').keydown(function (e) {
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
                        data: { projectCode: proj, Module: "Credit Memo" },
                        dataType: 'json',
                    }, function (data2) {
                        if (app.utils.notNullOrUndefined(data2)) {
                            if (data2.length > 0) {

                                dt = data2[0];

                                if (dt.StringModules.includes("Credit Memo")) {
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
        //#endregion

        //#endregion

        //#region Subscriptions
        self.CreditMemoEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                //self.CreditMemoEntryModel.IsPaNumberSearchShown(false);
                self.CreditMemoEntryModel.Prospect(data);
                if (isProspectSearched) {
                    GetContractEntryByProspect(data);
                }
            }
        });

        self.CreditMemoEntryModel.Amount.subscribe(function (data) {
            ComputeSubtotal();
            if (setAmounts) return;
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.CreditMemoEntryModel.ContractEntry()) && app.utils.notNullOrUndefined(orEntryDetailsCollection)) {
                IsApplyShown();
                ComputeSubtotal();
                switch (self.CreditMemoEntryModel.Allocation()) {
                    case 'Automatic':
                        ComputeSubtotal();
                        var amountPaid = self.CreditMemoEntryModel.Amount();
                        orEntryDetailsCollection.each(function (element, index) {

                            var principal = app.utils.toFloatNumber(element.Principal);
                            var interest = app.utils.toFloatNumber(element.Interest);
                            var penalty = app.utils.toFloatNumber(element.Penalty);
                            var discount = app.utils.toFloatNumber(element.Discount);
                            var mcf = app.utils.toFloatNumber(element.MCF);
                            var totalDue = (principal + interest + penalty + mcf) - discount;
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

                        ComputeSubtotal();

                        var totalDueString = self.CreditMemoEntryModel.SubtotalTotalDue();
                        var sixTotalDueString = self.CreditMemoEntryModel.SixSubtotalTotalDue();
                        var totalDString = app.utils.toFloatNumber(totalDueString);
                        var sixTotalDString = app.utils.toFloatNumber(sixTotalDueString);
                        var selectedDueDate = $('#filterDate').val();
                        var paidAmountString = self.CreditMemoEntryModel.Amount();
                        var orEntrydetails;

                        if (paidAmountString > sixTotalDString) {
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
                            var paidAmount = app.utils.notNullOrUndefined(e.AmountPaid) ? parseFloat(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? parseFloat(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? app.utils.toFloatNumber(e.Penalty) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? app.utils.toFloatNumber(e.Discount) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            //var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (parseFloat(e.TotalDue) + penalty) - discount : 0.00;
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
                                MCF: e.MCF,
                                MCFString: e.MCF.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                PenaltyString: ko.observable(e.Penalty.toCurrency(2, '.', ',')),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                Discount: ko.observable(e.Discount),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(paidAmount.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(paidAmount),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
                                IsAutomatic: ko.observable(true),
                                IsSetAmounts: ko.observable(e.IsSetAmounts),
                                //IsWaived: ko.observable(e.IsWaived),
                                IsWaived: ko.observable(penalty == 0 ? true : false),
                                IsSetPenalty: ko.observable(e.IsSetPenalty),
                                IsSetPenaltyAmount: ko.observable(false),
                                IsPenaltyStringShown: ko.observable(true),
                                IsWaivedFunction: function (val) {
                                    if (val.IsWaived() == false) {
                                        val.IsSetPenaltyAmount(true);
                                        val.IsPenaltyStringShown(false);
                                        ComputePenalty(val);
                                        ComputeSubtotal()
                                    } else {
                                        //var principal = val.Principal.indexOf(',') != -1 ? val.Principal.replace(',', '') : val.Principal;
                                        //var interest = val.Interest.indexOf(',') != -1 ? val.Interest.replace(',', '') : val.Interest;
                                        var principal = val.Principal;
                                        var interest = val.Interest;
                                        var discount = val.Discount;
                                        var penalty = val.Penalty;
                                        //var totalAmountDue = parseFloat(principal) + parseFloat(interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - app.utils.toFloatNumber(discount);
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString('Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                        ComputePenalty(val);
                                        ComputeSubtotal();
                                    }
                                    return true;
                                },
                            };
                            details.push(detail);
                        });
                        self.CreditMemoEntryModel.OrEntryDetails([]);
                        self.CreditMemoEntryModel.OrEntryDetails(details);
                        ComputeSubtotal();
                        break;
                    case 'Manual':
                        ComputeSubtotal();
                        break;
                }
            }
        });

        //self.CreditMemoEntryModel.ContractEntryData.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        IsApplyShown();
        //        self.CreditMemoEntryModel.ContractEntry(data.ComposedId);
        //        self.CreditMemoEntryModel.ProspectId(data.ProspectCode);
        //        self.CreditMemoEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
        //        self.CreditMemoEntryModel.ProspectName(data.ProspectName);
        //        self.CreditMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);

        //        GetContractEntry(data.ComposedId);

        //        var selectedDueDate = $('#filterDate').val();
        //        var orDate = self.CreditMemoEntryModel.Date();
        //        var allocation = self.CreditMemoEntryModel.Allocation();
        //        if (allocation == 'Automatic') {
        //            GeneratePayments(data.ComposedId, selectedDueDate, orDate, true, false, false);
        //        } else {
        //            GeneratePayments(data.ComposedId, selectedDueDate, orDate, false, false, false);
        //        }

        //    }
        //});

        $('#prospectName').on('keyup', function () {
            ComputeSubtotal();
            if ($(this).val().length <= 0) {
                IsApplyShown();
                self.CreditMemoEntryModel.IsPaNumberSearchShown(true);
                self.CreditMemoEntryModel.IsPaSelectShown(false);
                self.CreditMemoEntryModel.ProspectId(null);
                if (app.utils.notNullOrUndefined(self.CreditMemoEntryModel.PurchaseAgreementNumber())) {
                    self.CreditMemoEntryModel.PurchaseAgreementNumber(null);
                    self.CreditMemoEntryModel.ContractEntry(null);
                }
                self.CreditMemoEntryModel.Contracts([]);
            } else {
                ComputeSubtotal();
                self.CreditMemoEntryModel.IsPaNumberSearchShown(false);
                self.CreditMemoEntryModel.IsPaSelectShown(true);
            }

            ComputeSubtotal();

        });

        $('#filterDate').on('change', function () {
            var selected = $(this).val();
            var contractEntry = self.CreditMemoEntryModel.ContractEntry();
            var orDate = self.CreditMemoEntryModel.Date();
            if (app.utils.notNullOrUndefined(orDate) && app.utils.notNullOrUndefined(contractEntry)) {
                var allocation = self.CreditMemoEntryModel.Allocation();
                if (allocation == 'Automatic') {
                    GeneratePayments(contractEntry, selected, orDate, true, false, false);
                    ComputeSubtotal();
                } else {
                    GeneratePayments(contractEntry, selected, orDate, false, false, false);
                    ComputeSubtotal();
                }
            }
        });

        self.CreditMemoEntryModel.ContractEntry.subscribe(function (data) {
            self.CreditMemoEntryModel.errors.showAllMessages(false);
            if (app.utils.notNullOrUndefined(data)) {
                var prospect = self.CreditMemoEntryModel.Prospect();
                if (app.utils.notNullOrUndefined(prospect) && !isProspectSearched) {
                    GetContractEntryByProspect(prospect);
                }
                IsApplyShown();
                var selectedDueDate = $('#filterDate').val();
                var orDate = self.CreditMemoEntryModel.Date();
                self.CreditMemoEntryModel.ContractEntry(data);
                
                //var prospect = self.CreditMemoEntryModel.ProspectName();
                self.CreditMemoEntryModel.IsPaNumberSearchShown(false);
                if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0 && app.utils.notNullOrUndefined(prospect)) {
                    var allocation = self.CreditMemoEntryModel.Allocation();
                    if (allocation == 'Automatic') {
                        GeneratePayments(data, selectedDueDate, orDate, true, false, false);
                        ComputeSubtotal();
                    } else {
                        GeneratePayments(data, selectedDueDate, orDate, false, false, false);
                        ComputeSubtotal();
                    }
                } else {
                    self.CreditMemoEntryModel.OrEntryDetails([]);
                }
                GetCollectorDetail(data);
            }
            //else {
            //    self.CreditMemoEntryModel.OrEntryDetails([]);
            //    SetDefaultValues();
            //}
        });

        //self.CreditMemoEntryModel.Date.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        if (data.length > 0) {
        //            var selectedDueDate = $('#filterDate').val();
        //            var contractEntry = self.CreditMemoEntryModel.ContractEntry();
        //            if (app.utils.notNullOrUndefined(contractEntry)) {
        //                var allocation = self.CreditMemoEntryModel.Allocation();
        //                if (allocation == 'Automatic') {
        //                    GeneratePayments(contractEntry, selectedDueDate, data, true, false, false);
        //                    ComputeSubtotal();
        //                } else {
        //                    GeneratePayments(contractEntry, selectedDueDate, data, false, false, false);
        //                    ComputeSubtotal();
        //                }
        //            } else {
        //                self.CreditMemoEntryModel.OrEntryDetails([]);
        //            }
        //        } else {
        //            self.CreditMemoEntryModel.OrEntryDetails([]);
        //        }
        //    } else {
        //        self.CreditMemoEntryModel.OrEntryDetails([]);
        //    }
        //});


        self.CreditMemoEntryModel.Allocation.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var allocation = GetAllocationBy(data);
                var selectedDueDate = $('#filterDate').val();
                var paNo = self.CreditMemoEntryModel.ContractEntry();
                var prospect = self.CreditMemoEntryModel.ProspectName();
                var orDate = self.CreditMemoEntryModel.Date();
                switch (allocation.Name) {
                    case 'Automatic':
                        if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0 && app.utils.notNullOrUndefined(paNo) && app.utils.notNullOrUndefined(prospect)) {
                            GeneratePayments(paNo, selectedDueDate, orDate, true, false, false);
                            var amount = 0;
                            self.CreditMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
                            ComputeSubtotal();
                        } else {
                            self.CreditMemoEntryModel.OrEntryDetails([]);
                            ComputeSubtotal();
                        }
                        break;
                    case 'Manual':
                        if (app.utils.notNullOrUndefined(orDate) && orDate.length > 0 && app.utils.notNullOrUndefined(paNo) && app.utils.notNullOrUndefined(prospect)) {
                            GeneratePayments(paNo, selectedDueDate, orDate, false, false, false);
                            //ComputeTotalPaid();
                            ComputeSubtotal();
                        } else {
                            self.CreditMemoEntryModel.OrEntryDetails([]);
                            ComputeSubtotal();
                        }
                        break;
                }

            } else {
                self.CreditMemoEntryModel.OrEntryDetails([]);
            }
        });
        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Credit Memo Entry

        function SaveItem() {
            if (self.CreditMemoEntryModel.isValid()) {
                var newData = [];
                var amount;
                $.each(self.CreditMemoEntryModel.OrEntryDetails(), function (index, data) {
                    amount = parseFloat(data.AmountPaid()).toFixed(8);
                    data.AmountPaid = amount;
                    newData.push(data);
                });
                self.CreditMemoEntryModel.OrEntryDetails(newData);

                app.utils.ajax({
                    url: '../../api/Reference/CreateCreditMemoEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Credit Memo Entry', response.Message);
                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
                            self.CreditMemoEntryModel.ContractEntry(null);
                            SetDefaultValues();
                            self.CreditMemoEntryModel.errors.showAllMessages(false);

                            self.CreditMemoEntryModel.IsPaSelectShown(false);

                            isProspectSearched = false;
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.CreditMemoEntryModel.errors.showAllMessages();
            }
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
            var amountPaid = self.CreditMemoEntryModel.Amount();
            if (app.utils.notNullOrUndefined(contractEntry)) {
                ComputeSubtotal();
                app.utils.ajax({
                    url: '../../api/Reference/GetPayments',
                    type: 'GET',
                    async: true,
                    dataType: 'json',
                    containerId: 'creditMemoEntryMaintenance',
                    data: { ContractEntry: contractEntry, DueDate: dueDate, OrDate: orDate },
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        ComputeSubtotal();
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
                                AmountPaid: parseFloat(element.AmountPaid),
                                PreviousAmountPaid: paidAmount,
                                IsAutomatic: isAutomatic,
                                IsSetAmounts: isSetAmounts,
                                IsSetPenalty: isSetPenalty,
                                IsWaived: ko.observable(element.Penalty == 0 ? true : false),
                                IsSetPenaltyAmount: ko.observable(false),
                                MCF: element.MCF,
                                PenaltyString: parseInt(dateDiff) >= self.IndexModel.PenaltyDays() && element.Penalty == 0 ? "Waived" : element.Penalty.toCurrency(2, '.', ',')
                            };
                            payments.push(detail);
                        });


                        orEntryDetailsCollection = new Dinqyjs.Collection(payments);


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
                        var total = 0;

                        var orEntrydetails;
                        if (!app.utils.stringNotNullOrEmpty(selectedDueDate.trim())) {
                            orEntrydetails = orEntryDetailsCollection.take(6).raw();
                        } else {
                            orEntrydetails = orEntryDetailsCollection.raw();
                        }

                        $.each(orEntrydetails, function (i, e) {
                            var paidAmount = app.utils.notNullOrUndefined(e.AmountPaid) ? parseFloat(e.AmountPaid) : 0.00;
                            var previousAmountPaid = app.utils.notNullOrUndefined(e.PreviousAmountPaid) ? parseFloat(e.PreviousAmountPaid) : 0.00;
                            var penalty = app.utils.notNullOrUndefined(e.Penalty) ? parseFloat(e.Penalty) : 0.00;
                            var discount = app.utils.notNullOrUndefined(e.Discount) ? parseFloat(e.Discount) : 0.00;
                            var principal = app.utils.notNullOrUndefined(e.Principal) ? app.utils.toFloatNumber(e.Principal) : 0.00;
                            var interest = app.utils.notNullOrUndefined(e.Interest) ? app.utils.toFloatNumber(e.Interest) : 0.00;
                            var totalDue = e.TotalDue;
                            //var totalDue = app.utils.notNullOrUndefined(e.TotalDue) ? (parseFloat(e.TotalDue) + penalty) - discount : 0.00;
                            dueDate = new Date(e.DueDate);
                            //dueDate = new Date('07/13/2015');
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
                                Principal: e.Principal,
                                PrincipalString: e.Principal.toCurrency(2, '.', ','),
                                Interest: e.Interest,
                                InterestString: e.Interest.toCurrency(2, '.', ','),
                                MCF: e.MCF,
                                MCFString: e.MCF.toCurrency(2, '.', ','),
                                Penalty: ko.observable(e.Penalty),
                                DiscountString: ko.observable(e.Discount.toCurrency(2, '.', ',')),
                                Discount: ko.observable(e.Discount),
                                TotalDueString: ko.observable(totalDue.toCurrency(2, '.', ',')),
                                TotalDue: ko.observable(totalDue),
                                AmountPaidString: ko.observable(paidAmount.toCurrency(2, '.', ',')),
                                AmountPaid: ko.observable(paidAmount),
                                PreviousAmountPaid: ko.observable(previousAmountPaid),
                                PreviousAmountPaidString: ko.observable(previousAmountPaid.toCurrency(2, '.', ',')),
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
                                    } else {
                                        var principal = app.utils.toFloatNumber(val.Principal);
                                        var interest = app.utils.toFloatNumber(val.Interest);
                                        var totalAmountDue = app.utils.toFloatNumber(principal) + app.utils.toFloatNumber(interest) + app.utils.toFloatNumber(penalty) - app.utils.toFloatNumber(discount);
                                        val.TotalDueString(totalAmountDue.toCurrency(2, '.', ','));
                                        val.TotalDue(totalAmountDue.toCurrency(2, '.', ','));
                                        val.PenaltyString('Waived');
                                        val.Penalty(0);
                                        val.IsWaived(true);
                                        val.IsSetPenaltyAmount(false);
                                        val.IsPenaltyStringShown(true);
                                    }
                                    return true;
                                },
                            };
                            details.push(detail);
                        });

                        self.CreditMemoEntryModel.OrEntryDetails([]);
                        self.CreditMemoEntryModel.OrEntryDetails(details);
                        ComputeSubtotal();
                        //self.CreditMemoEntryModel.Amount(total.toCurrency(2, '.', ','));
                    } else {
                        self.CreditMemoEntryModel.OrEntryDetails([]);
                        ComputeSubtotal();
                    }

                    $("table#paymentTable input.totalPaid").on('keyup', function () {
                        total = 0;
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

        function GetCreditMemoTypes() {
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoTypes',
                type: 'GET',
                async: true,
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
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.CreditMemoEntryModel.CreditMemoTypes(mapItem);
                    }
                    else {
                        self.CreditMemoEntryModel.CreditMemoTypes([]);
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
                    }
                    else {
                        self.CreditMemoEntryModel.Allocations([]);
                    }
                }
            });
        }

        function IsApplyShown() {
            if (app.utils.notNullOrUndefined(self.CreditMemoEntryModel.IsApplyShown())) {
                self.CreditMemoEntryModel.IsApplyShown(false);
            } else {
                var isApplyShown = self.CreditMemoEntryModel.IsApplyShown();
                self.CreditMemoEntryModel.IsApplyShown(isApplyShown);
            }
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
                        self.CreditMemoEntryModel.Contracts(mapItem);
                    }
                    else if (mapItem.length > 1) {
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.CreditMemoEntryModel.Contracts(mapItem);
                    } else {
                        self.CreditMemoEntryModel.Contracts([]);
                    }
                } else {
                    self.CreditMemoEntryModel.Contracts([]);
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
                        self.CreditMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    }

                });
            } else {
                self.CreditMemoEntryModel.CollectorDetails([]);
            }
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
                        self.CreditMemoEntryModel.Contracts(result);
                    } else {
                        self.CreditMemoEntryModel.Contracts([]);
                    }
                } else {
                    self.CreditMemoEntryModel.Contracts([]);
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
            var sixTotalTotalDue = 0;
            var totalMCF = 0;

            $(".paidAmount").each(function () {
                var value = $(this).text();
                //value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalPaidAmount += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalAmountPaid(totalPaidAmount.toCurrency(2, '.', ','));
            });

            $(".subPrincipal").each(function () {
                var value = $(this).text();
                totalPrincipal += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalPrincipal(totalPrincipal.toCurrency(2, '.', ','));
                //totalPrincipal += parseFloat($(this).text());
            });
            $(".subInterest").each(function () {
                var value = $(this).text();
                totalInterest += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalInterest(totalInterest.toCurrency(2, '.', ','));
            });

            $(".subMCF").each(function () {
                var value = $(this).text();
                totalMCF += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalMCF(totalMCF.toCurrency(2, '.', ','));
            });

            $(".subPenalty").each(function () {
                var value = $(this).text();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalPenalty += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalPenalty(totalPenalty.toCurrency(2, '.', ','));

            });
            $(".subDiscount").each(function () {
                var value = $(this).text();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                totalDiscount += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalDiscount(totalDiscount.toCurrency(2, '.', ','));
            });
            $(".subTotalDue").each(function () {
                var value = $(this).text();
                totalTotalDue += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalTotalDue(totalTotalDue.toCurrency(2, '.', ','));
            });
            $(".subPreviousAmountPaid").each(function () {
                var value = $(this).text();
                totalPreviousAmount += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SubtotalPreviousAmountPaid(totalPreviousAmount.toCurrency(2, '.', ','));
            });
            $(".subTotalDue").each(function () {
                var value = $(this).text();
                sixTotalTotalDue += app.utils.toFloatNumber(value);
                self.CreditMemoEntryModel.SixSubtotalTotalDue(sixTotalTotalDue.toCurrency(2, '.', ','));
            });


        }

        function ComputePenalty(data) {
            var penaltyPercentage = parseFloat(GetPenaltySetUp()) / 100;
            //var dateNow = new Date(moment().format('11/15/2015'));
            var dateNow = new Date(moment().format('MM/DD/YYYY'));
            //var dateNow = new Date('11/15/2015');
            var dueDate = new Date(data.DueDate);
            //var dueDate = new Date('08/13/2015')
            //var diff = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days') / self.IndexModel.PenaltyDays()); // old
            var days = parseInt(app.utils.dateDiff(dueDate, dateNow, 'days'));
            var principal = data.Principal;
            var interest = data.Interest;
            var discount = data.Discount();
            var amount = parseFloat(principal) + parseFloat(data.Interest) - parseFloat(data.PreviousAmountPaid());
            var totalDue = data.TotalDue();
            //if (diff > 0) { // old
            if (days > 0) {
                var diff = parseInt((app.utils.dateDiff(dueDate, dateNow, 'days') / 30 + 1));
                var value = amount * Math.pow((1 + penaltyPercentage), diff) - amount;
                var penalty = parseFloat(value);
                data.Penalty(penalty.toCurrency(2, '.', ','));
                data.PenaltyString(penalty.toCurrency(2, '.', ','));

                amount = principal + interest + penalty - discount;
                data.TotalDue(amount);
                data.TotalDueString(amount.toCurrency(2, '.', ','));
            }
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
                        self.CreditMemoEntryModel.CollectorDetails(mapItem);
                    }
                    else {
                        self.CreditMemoEntryModel.CollectorDetails([]);
                    }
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

        function ComputeTotalPaid() {
            var total = 0;
            $('.totalPaid').each(function () {
                var value = $(this).val();
                value = value.indexOf(',') != -1 ? value.replace(',', '') : value;
                total += parseFloat(value);
            });
            self.CreditMemoEntryModel.Amount(total.toCurrency(2, '.', ','));
        }

        function SetDefaultValues() {
            GetCreditMemoTypes();
            GetCollectors();
            GetAllocations();
            IsApplyShown();
            var amount = 0;

            self.CreditMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            self.CreditMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.IsPaNumberSearchShown(true);

            self.CreditMemoEntryModel.SubtotalPrincipal(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalInterest(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalMCF(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalPenalty(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalAmountPaid(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalDiscount(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalTotalDue(amount.toCurrency(2, '.', ','));
            self.CreditMemoEntryModel.SubtotalPreviousAmountPaid(amount.toCurrency(2, '.', ','));

            ComputeSubtotal();
        }

        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.CreditMemoEntryModel.ProspectName, Property: 'FullName' },
                    { UseBinder: true, Binder: self.CreditMemoEntryModel.ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self.CreditMemoEntryModel.Prospect, Property: 'ComposedId' }];
            self.ProspectSelectionModel.Init(data, null);
            isProspectSearched = true;
        }

        function LoadContractEntrySelection(paNumber, lotDescription) {
            self.ContractEntrySelectionModel.Properties = [
                { UseBinder: true, Binder: self.CreditMemoEntryModel.Prospect, Property: 'Prospect' },
                { UseBinder: true, Binder: self.CreditMemoEntryModel.ContractEntry, Property: 'ComposedId' },
                { UseBinder: true, Binder: self.CreditMemoEntryModel.ProspectName, Property: 'ProspectName' },
                { UseBinder: true, Binder: self.CreditMemoEntryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }                
            ];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }
        //#endregion

        //#endregion

        //#endregion


    };
})(this.app, jQuery);