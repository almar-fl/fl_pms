(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //}; 

    ////#endregion

    //#region Initialization

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
    }


    $(function () {
        var viewModel = {};
        viewModel = new IntermentInquiryViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MarbleMarkerDetailsModel);
        ko.attach('MarbleMarkerDetailsModel', viewModel.MarbleMarkerDetailsModel);
        ko.validatedObservable(viewModel.IntermentEntryModel);
        ko.attach('IntermentEntryModel', viewModel.IntermentEntryModel);
        ko.validatedObservable(viewModel.IntermentDetailsModel);
        ko.attach('IntermentDetailsModel', viewModel.IntermentDetailsModel);
        ko.validatedObservable(viewModel.OrderOfPaymentModel);
        ko.attach('OrderOfPaymentModel', viewModel.OrderOfPaymentModel);
        ko.validatedObservable(viewModel.ErrorModel);
        ko.attach('ErrorModel', viewModel.ErrorModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion

        viewModel.Init();

        $.fn.modal.Constructor.prototype.enforceFocus = function () { };
    });

    //#endregion

    //#region Models

    var IntermentInquiryViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var canProceed = false;
        var netTotalPrice = 0;
        var totalAmountPaid = 0;
        var overdue = 0;
        var isLawnLot = false;
        var errorsInPost = null;
        var numberOfLots = 0;
        var totalAmount = 0;
        var penalty = 0;
        //#endregion 

        //#region Properties

        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.IndexModel = {
            CheckAll: ko.observable(),
            PostedItems: ko.observable(0),
            SelectedItems: ko.observable(0),
            Percent: ko.observable('0%'),
            PostInterments: function () {
                var selected = [];
                errorsInPost = [];
                var selectedItemsCount = 0;
                var count = 0;
                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {

                    //$('#PostingModal').modal('show');


                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);

                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {

                        var data = $(this).val();

                        var value = {
                            Id: data.split('_')[0],
                            Key: data.split('_')[1]
                        };
                        selected.push(value);
                    });



                    selectedItemsCount = selected.length;
                    $.each(selected, function (index, element) {
                        app.utils.ajax({
                            url: '../../api/Reference/PostInterments',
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

                                errorsInPost.push(message);

                                if (count == selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    self.IntermentInquiryTable.fnReloadAjax();
                                }

                            }
                        });
                    });


                } else {
                    alert('No Selected Item');

                }





            },
            Close: function () {
                $('#PostingModal').modal('hide');
            }

        };


        self.QueryModel = {
            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            DatePosted: ko.observable(),
            ContractEntries: ko.observable(),
            LotDescription: ko.observable(),
            TransactionDateFrom: ko.observable(),
            TransactionDateTo: ko.observable(),
            IntermentDateFrom: ko.observable(),
            IntermentDateTo: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            PostStatus: ko.observable(),
            PostStatuses: ko.observableArray([{ Text: "Unposted", Value: "False" },
               { Text: "Posted", Value: "True" }
            ]),
            Search: function () {
                FilterTable();
            }
        };

        self.IntermentEntryModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'Next', 'IntermentOrderTypes', 'Cancel'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            TransactionDate: ko.observable().extend({ required: true }),
            IntermentOrderTypes: ko.observableArray([{ Text: "Pre-Need", Value: "PreNeed" },
                            { Text: "At-Need", Value: "AtNeed" },
                            { Text: "Special At-Need", Value: "SpecialAtNeed" }]),
            IntermentOrderType: ko.observable(),
            IsPosted: ko.observable(),
            CoNumber: ko.observable(),
            Overdue: ko.observable(),
            HasOverOutstandingBalance: ko.observable(false),
            OverOutsandingBalanceError: ko.observable(),
            HasReachedMaximumTransaction: ko.observable(false),
            ReachedMaximumTransactionError: ko.observable(),
            OutstandingBalance: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectId: ko.observable(),
            Prospect: ko.observable().extend({ required: true }),
            ProspectData: ko.observable(),
            TotalBalance: ko.observable(),
            IsPaNumberSearchShown: ko.observable(),          
            Contracts: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ContractEntry: ko.observable().extend({ required: true }),
            ContractEntryData: ko.observable(),
            LotDescription: ko.observable(),
            OrderOfPayments: ko.observableArray(),
            IntermentDetails: ko.observableArray(),
            MarbleMarkerDetails: ko.observableArray(),
            PenaltyAmount: ko.observable(),           
            Next: function () {
                //NextToOrderOfPayment();
                NextToIntermentDetails();
            },
            Cancel: function () {
                CancelIntermentEntry();
            }
        }

        self.OrderOfPaymentModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'Next', 'Previous', 'Cancel', 'Add', 'HasNoIntermentFeeMessage', 'CancelInterment'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            IntermentFees: ko.observableArray(),
            NotMandatoryAndDeletedFees: ko.observableArray(),
            HasNoData: ko.observable(false),
            HasNoIntermentFeeMessage: ko.observable('Please add atleast one (1) fee to continue.'),
            IsPosted: ko.observable(),
            Add: function () {
                AddFee();
            },
            Next: function () {
                //NextToIntermentDetails();
                NextToMarbleMarkerDetails();
            },
            Previous: function () {
                //PreviousToBuyerInformation();
                PreviousToIntermentDetail();
            },
            Cancel: function () {
                CancelAddingIntermentFee();
            },
            CancelInterment: function () {
                CancelIntermentEntry();
            }

        }

        self.MarbleMarkerDetailsModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'MarbleLetterings', 'MarbleColors', 'Cancel'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            MarbleLetterings: ko.observableArray([{ Text: "Times New Roman", Value: "TimesNewRoman" }, { Text: "Italic", Value: "Italic" }]),
            MarbleLettering: ko.observable(),
            MarbleColors: ko.observableArray([{ Text: "White", Value: "White" }]),
            MarbleColor: ko.observable(),
            NamesOfDeceased: ko.observableArray(),
            MessageOnHeadStone: ko.observable(),
            Remark: ko.observable(),
            Illustration: ko.observable(),
            IsPosted: ko.observable(),
            Save: function () {
                SaveItem();
            },
            Previous: function () {
                //PreviousToIntermentDetail();
                PreviousToOrderOfPayment();
            },
            Cancel: function () {
                CancelIntermentEntry();
            }
        };

        self.IntermentDetailsModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid', 'Next', 'Previous', 'Add', 'TypesOfDay', 'Cancel'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            IntermentDetails: ko.observableArray(),
            DateOfInterment: ko.observable().extend({ required: true }),
            TimeOfInterment: ko.observable().extend({ required: true }),
            IsFirstInterment: ko.observable(),
            IsSecondInterment: ko.observable(),
            FirstInterment: ko.observable(),
            SecondInterment: ko.observable(),
            IsPosted: ko.observable(),
            AboveGround: ko.observable(),
            TemporaryInterment: ko.observable(),
            IsSeniorCitizen: ko.observable(),
            Address: ko.observable(),
            IntermentRemarks: ko.observable().extend({ required: true }),
            MessageOnHeadStone: ko.observable().extend({ required: true }),
            HasNotReachedMaximumDetail: ko.observable(true),
            HasNoData: ko.observable(false),
            HasNoIntermentDetailMessage: ko.observable('Please add atleast one (1) new detail to continue.'),
            TypeOfDay: ko.observable(),
            TypesOfDay: ko.observableArray([{ Text: "Weekday", Value: "Weekday" },
            { Text: "Weekend", Value: "Weekend" },
            { Text: "Holiday", Value: "Holiday" }]),
            SeniorCitizenIdNumber: ko.observable(),
            Add: function () {
                AddIntermentDetail();
            },
            Next: function () {
                //NextToMarbleMarkerDetails();
                NextToOrderOfPayment();
            },
            Previous: function () {
                //PreviousToOrderOfPayment();
                PreviousToBuyerInformation();

            },
            Cancel: function () {
                CancelIntermentEntry();
            }
        }

        self.ErrorModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'Close'
            ],
            Message: ko.observable(),
            Close: function () {
                $('#ErrorMessageModal').modal('hide');
            }
        };



        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeDataTable();

            $('#prospectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect);
                    }
                }
            });


            $('#paNo').keydown(function (e) {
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


        self.IntermentEntryModel.ProspectName.subscribe(function (data) {
            if (data == null || data.length == 0) {
                app.utils.clearDataModel(self.IntermentEntryModel, self.IntermentEntryModel.ExceptionList);
                self.IntermentEntryModel.errors.showAllMessages(false);
                self.IntermentEntryModel.IsPaNumberSearchShown(true);
                self.IntermentEntryModel.TransactionDate(moment().format('MM/DD/YYYY'));
            }
        });

        self.IntermentDetailsModel.IsSeniorCitizen.subscribe(function (data) {
            if (!data) {
                self.IntermentDetailsModel.SeniorCitizenIdNumber('');
            }
        });

        self.IntermentEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IntermentEntryModel.Prospect(data);
                self.IntermentEntryModel.IsPaNumberSearchShown(false);
                GetContractEntryByProspect(data);
            } else {
                self.IntermentEntryModel.IsPaNumberSearchShown(true);
                self.IntermentEntryModel.ContractEntry(null);
            }
        });

        self.IntermentEntryModel.ContractEntry.subscribe(function (data) {
            var total = 0;
            if (app.utils.notNullOrUndefined(data)) {
                GetLotDescription(data);
                GetTotalAmountPaid(data);
                GetNetTotalPrice(data);
                AssessValue();

                //total = netTotalPrice - totalAmountPaid;
                total = totalAmount - totalAmountPaid;

                self.IntermentEntryModel.OutstandingBalance(total.toCurrency(2, '.', ','));

                GetInvoices(data);
                GetPenalty();

                ComputeTotalBalance();
            }
        });


        //#endregion

        //#region Private Methods        

        //#region Buyer Information

        function NextToOrderOfPayment() {
            if (self.IntermentDetailsModel.isValid()) {
                var errors = 0;
                var intermentDetails = [];
                $.each(self.IntermentDetailsModel.IntermentDetails(), function (index, element) {
                    var detail = {
                        Id: element.Id,
                        CompositeKey: element.CompositeKey,
                        DateOfInterment: self.IntermentDetailsModel.DateOfInterment(),
                        TimeOfInterment: self.IntermentDetailsModel.TimeOfInterment(),
                        NameOfDeceased: element.NameOfDeceased(),
                        DateOfBirth: element.DateOfBirth(),
                        DateOfDeath: element.DateOfDeath(),
                        MessageOnHeadStone: self.IntermentDetailsModel.MessageOnHeadStone(),
                        IntermentBodyType: element.IntermentBodyType(),
                        FirstInterment: self.IntermentDetailsModel.FirstInterment(),
                        SecondInterment: self.IntermentDetailsModel.SecondInterment(),
                        AboveGround: self.IntermentDetailsModel.AboveGround(),
                        TemporaryInterment: self.IntermentDetailsModel.TemporaryInterment(),
                        IsSeniorCitizen: self.IntermentDetailsModel.IsSeniorCitizen(),
                        Address: element.Address(),
                        TypeOfDay: self.IntermentDetailsModel.TypeOfDay(),
                        SeniorCitizenIdNumber: self.IntermentDetailsModel.SeniorCitizenIdNumber(),
                        IsOldRecord: element.IsOldRecord(),
                        IntermentRemarks: self.IntermentDetailsModel.IntermentRemarks()
                    }
                    if (element.isValid()) {
                        errors = 0;
                        intermentDetails.push(detail);
                    } else {
                        errors += 1;
                        element.errors.showAllMessages();
                    }

                });
                if (errors == 0) {
                    if (app.utils.notNullOrUndefined(self.IntermentDetailsModel.IntermentDetails()) || self.IntermentDetailsModel.IntermentDetails().length > 0) {
                        var newRecordCount = CountNewRecordIntermentDetail(intermentDetails);
                        if (newRecordCount == 0 && self.IntermentDetailsModel.IsPosted() == false) {
                            self.IntermentDetailsModel.HasNoData(true);
                        } else {
                            self.IntermentDetailsModel.HasNoData(false);
                            self.IntermentEntryModel.IntermentDetails(intermentDetails);
                            $("ul.nav-tabs li.active").next("li").find("a[href='#orderOfPayment']").trigger("click");
                            GetNotMandatoryFees();
                        }
                    } else {
                        self.IntermentDetailsModel.HasNoData(true);
                    }
                }
            } else {
                self.IntermentDetailsModel.errors.showAllMessages();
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
                    if (mapItem.length > 0) {
                        self.IntermentEntryModel.Contracts(mapItem);
                    } else {
                        self.IntermentEntryModel.Contracts([]);
                    }
                } else {
                    self.IntermentEntryModel.Contracts([]);
                    self.IntermentEntryModel.ContractEntry(null);
                    self.IntermentEntryModel.LotDescription(null);
                    self.IntermentEntryModel.Overdue(null);
                    self.IntermentEntryModel.PenaltyAmount(null);
                    self.IntermentEntryModel.OutstandingBalance(null);
                    numberOfLots = 0;

                }

            });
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
                    self.IntermentEntryModel.LotDescription(data.LotDescription);
                    self.IntermentEntryModel.CoNumber(data.CONumber);
                    GetLot(data.Lot.Id + '_' + data.Lot.Key);
                }

            });
        }

        function GetLot(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetLot',
                type: 'GET',
                async: false,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.NumberOfLots == 1) {
                        isLawnLot = true;
                    }
                }
            });
        }

        function AssessValue() {
            var percentOfNetTotalPrice = netTotalPrice * 0.25;

            if ((netTotalPrice > totalAmountPaid && (netTotalPrice - totalAmountPaid) > 1) && isLawnLot == true) {
                canProceed = false;
            }
            else if ((totalAmountPaid >= percentOfNetTotalPrice || (netTotalPrice - totalAmountPaid) <= 1) && isLawnLot == false) {
                canProceed = true;
            }
            else if (totalAmountPaid >= netTotalPrice || (netTotalPrice - totalAmountPaid) <= 1) {
                canProceed = true;
            }
        }

        function HasReachedMaxTrx() {
            var trx = GetIntermentByPaNo(self.IntermentEntryModel.ContractEntry());
            var trxCount = trx.length;
            numberOfLots = trx.length > 0 ? trx[0].NumberOfLots : 0;

            if (isLawnLot == true) {
                if (app.utils.notNullOrUndefined(trxCount)) {
                    if (trxCount < 2) {
                        return false;
                    } else {
                        return true;
                    }
                } else {
                    return false;
                }
            } else {
                var maxTrx = parseInt(numberOfLots) * 2;
                if (app.utils.notNullOrUndefined(trxCount)) {
                    if (trxCount != maxTrx && trxCount < maxTrx) {
                        return false;
                    } else {
                        return true;
                    }
                } else {
                    return false;
                }
            }
        }

        function GetIntermentByPaNo(contract) {
            var item = 0;

            app.utils.ajax({
                url: '../../api/Reference/GetIntermentsByContract',
                type: 'GET',
                async: false,
                data: { contract: contract },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    item = data;
                }
            });

            return item;
        }

        //#region Order Of Payment
        function NextToIntermentDetails() {
            if (self.IntermentEntryModel.isValid()) {
                if (canProceed == true) {
                    var cantAddTrx = HasReachedMaxTrx();
                    if (cantAddTrx == false) {
                        GetIntermentDetails();

                        if (self.IntermentDetailsModel.FirstInterment() == true) {
                            self.IntermentDetailsModel.IsFirstInterment(true);
                            self.IntermentDetailsModel.IsSecondInterment(false);
                        }
                        else if (self.IntermentDetailsModel.SecondInterment() == true) {
                            self.IntermentDetailsModel.IsFirstInterment(false);
                            self.IntermentDetailsModel.IsSecondInterment(true);
                        } else if (self.IntermentDetailsModel.SecondInterment() == false && self.IntermentDetailsModel.FirstInterment() == false) {
                            self.IntermentDetailsModel.IsFirstInterment(false);
                            self.IntermentDetailsModel.IsSecondInterment(false);
                        }
                        $("ul.nav-tabs li.active").next("li").find("a[href='#intermentDetails']").trigger("click");
                    } else {
                        self.IntermentEntryModel.HasReachedMaximumTransaction(true);
                        self.IntermentEntryModel.ReachedMaximumTransactionError('Maximum interment transaction has been reached for the selected contract.');
                    }

                } else {
                    self.IntermentEntryModel.HasOverOutstandingBalance(true);
                    self.IntermentEntryModel.OverOutsandingBalanceError('Please settle your balance to continue.');
                }
            } else {
                self.IntermentEntryModel.errors.showAllMessages();
            }
        }

        function PreviousToBuyerInformation() {
            $("ul.nav-tabs li.active").prev("li").find("a[href='#buyerInformation']").trigger("click");
        }

        function GenerateIntermentFees(data) {
            var intermentFees = [];
            var fee;
            if (app.utils.notNullOrUndefined(data)) {
                $.each(data, function (index, element) {
                    fee =
                     {
                         IntermentSetupId: element.IntermentSetupId,
                         IntermentSetupKey: element.IntermentSetupKey,
                         IntermentFeeName: element.IntermentFeeName,
                         IsReadOnly: self.IntermentEntryModel.IsPosted() == true ? ko.observable(false) : ko.observable(true),
                         Amount: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                         Remarks: ko.observable(element.Remark),
                         Delete: function (i, e) {
                             DeleteIntermentFee(i);
                         }
                     };
                    intermentFees.push(fee);
                });
                self.OrderOfPaymentModel.IntermentFees(intermentFees);
            }
        }

        function CancelAddingIntermentFee() {
            app.dialog.close('#notMandatoryIntermentFeesMaintenance');
            ValidateIntermentOrderOfPayment();
        }

        function CancelInterment() {
            app.dialog.close('#intermentEntryMaintenance');
        }

        function AddFee() {
            app.dialog.load('Interment Fees', '#notMandatoryIntermentFeesMaintenance', 1000);
        }

        function GetNotMandatoryFees() {
            var mandatoryFees;
            var fees = [];
            mandatoryFees = GetIntermentFees();
            $.each(mandatoryFees, function (index, element) {
                var fee =
                {
                    IntermentSetupId: element.Id,
                    IntermentSetupKey: element.Key,
                    IntermentFeeName: element.NameOfFee,
                    IsReadOnly: ko.observable(true),
                    Amount: ko.observable(element.Amount),
                    Remarks: ko.observable(),
                    AddNonMandatoryFee: function (i, e) {
                        AddNotMandatoryAndDeletedFees(i);
                    }
                };
                fees.push(fee);
            });

            var madatoryFeeCollection = new Dinqyjs.Collection(fees);
            var intermentFees = self.OrderOfPaymentModel.IntermentFees();

            var difference = madatoryFeeCollection.difference(intermentFees, function (x, y) {
                return x.IntermentSetupId === y.IntermentSetupId;
            });
            self.OrderOfPaymentModel.NotMandatoryAndDeletedFees(difference.raw());
        }

        function GetIntermentFees() {
            var items;
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentSetupsBy',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    items = data;

                }
            });
            return items;

        }

        function DeleteIntermentFee(data) {
            var intermentFees = self.OrderOfPaymentModel.IntermentFees();
            intermentFees = jQuery.grep(intermentFees, function (value) {
                return value.IntermentFeeName != data.IntermentFeeName;
            });

            self.OrderOfPaymentModel.IntermentFees(intermentFees);

            var deletedIntermentFee = GetIntermentSetupByName(data.IntermentFeeName);
            var notMandatoryAndDeletedFees = self.OrderOfPaymentModel.NotMandatoryAndDeletedFees();
            var newIntermentFees = [];
            var fee;

            if (app.utils.notNullOrUndefined(notMandatoryAndDeletedFees)) {
                if (notMandatoryAndDeletedFees.length > 0) {
                    $.each(notMandatoryAndDeletedFees, function (index, element) {
                        fee =
                        {
                            IntermentSetupId: element.IntermentSetupId,
                            IntermentSetupKey: element.IntermentSetupId,
                            IntermentFeeName: element.IntermentFeeName,
                            Amount: element.Amount,
                            AddNonMandatoryFee: function (i, e) {
                                AddNotMandatoryAndDeletedFees(i);
                            }
                        };
                        newIntermentFees.push(fee);
                    });
                }
            }
            fee =
            {
                IntermentSetupId: deletedIntermentFee.IntermentSetupId,
                IntermentSetupKey: deletedIntermentFee.IntermentSetupId,
                IntermentFeeName: deletedIntermentFee.NameOfFee,
                Amount: deletedIntermentFee.Amount.toCurrency(2, '.', ','),
                AddNonMandatoryFee: function (i, e) {
                    AddNotMandatoryAndDeletedFees(i);
                }
            };
            newIntermentFees.push(fee);
            self.OrderOfPaymentModel.NotMandatoryAndDeletedFees(newIntermentFees);
        }

        function GetIntermentSetupByName(name) {
            var items;
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentSetupByName',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { name: name }
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    items = data;
                }
            });
            return items;
        }

        function AddNotMandatoryAndDeletedFees(data) {
            var notMandatoryAndDeletedFees = self.OrderOfPaymentModel.NotMandatoryAndDeletedFees();
            notMandatoryAndDeletedFees = jQuery.grep(notMandatoryAndDeletedFees, function (value) {
                return value.IntermentFeeName != data.IntermentFeeName;
            });

            self.OrderOfPaymentModel.NotMandatoryAndDeletedFees(notMandatoryAndDeletedFees);

            var deletedIntermentFee = GetIntermentSetupByName(data.IntermentFeeName);
            var intermentFees = self.OrderOfPaymentModel.IntermentFees();
            var newIntermentFees = [];
            var fee;

            if (app.utils.notNullOrUndefined(intermentFees)) {
                if (intermentFees.length > 0) {
                    $.each(intermentFees, function (index, element) {
                        fee =
                        {
                            IntermentSetupId: element.IntermentSetupId,
                            IntermentSetupKey: element.IntermentSetupKey,
                            IntermentFeeName: element.IntermentFeeName,
                            Amount: ko.observable(element.Amount()),
                            Remarks: ko.observable(element.Remarks()),
                            IsReadOnly: self.IntermentEntryModel.IsPosted() == true ? ko.observable(false) : ko.observable(true),
                            Delete: function (i, e) {
                                DeleteIntermentFee(i);
                            }
                        };
                        newIntermentFees.push(fee);
                    });
                }
            }
            fee =
            {
                IntermentSetupId: deletedIntermentFee.Id,
                IntermentSetupKey: deletedIntermentFee.Key,
                IntermentFeeName: deletedIntermentFee.NameOfFee,
                Amount: ko.observable(deletedIntermentFee.Amount.toCurrency(2, '.', ',')),
                Remarks: ko.observable(),
                IsReadOnly: self.IntermentEntryModel.IsPosted() == true ? ko.observable(false) : ko.observable(true),
                Delete: function (i, e) {
                    DeleteIntermentFee(i);
                }
            };
            newIntermentFees.push(fee);
            self.OrderOfPaymentModel.IntermentFees(newIntermentFees);
        }
        //#endregion

        //#region Interment Details

        function NextToMarbleMarkerDetails() {
            if (self.OrderOfPaymentModel.isValid()) {
                var orderOfPayment = [];
                if (app.utils.notNullOrUndefined(self.OrderOfPaymentModel.IntermentFees()) && self.OrderOfPaymentModel.IntermentFees().length > 0) {
                    self.OrderOfPaymentModel.HasNoData(false);
                    $.each(self.OrderOfPaymentModel.IntermentFees(), function (index, element) {
                        var detail = {
                            Amount: element.Amount(),
                            Remark: element.Remarks(),
                            IntermentSetupId: element.IntermentSetupId,
                            IntermentSetupKey: element.IntermentSetupKey,
                        }
                        orderOfPayment.push(detail);
                    });
                    self.OrderOfPaymentModel.HasNoData(false);
                    self.IntermentEntryModel.OrderOfPayments(orderOfPayment);

                    var namesOfDeceased = [];
                    $.each(self.IntermentDetailsModel.IntermentDetails(), function (index, element) {
                        var dateOfbirth = moment(element.DateOfBirth()).format('LL');
                        //var dateOfInterment = element.DateOfInterment() == null ? moment(self.IntermentDetailsModel.DateOfInterment()).format('LL') : moment(element.DateOfInterment()).format('LL');
                        var dateOfDeath = moment(element.DateOfDeath()).format('LL');
                        var detail = {
                            NameOfDeceased: element.NameOfDeceased(),
                            DateOfBirth: dateOfbirth,
                            DateOfDeath: dateOfDeath
                        }
                        namesOfDeceased.push(detail);
                    });
                    self.MarbleMarkerDetailsModel.NamesOfDeceased(namesOfDeceased);
                    self.MarbleMarkerDetailsModel.MessageOnHeadStone(self.IntermentDetailsModel.MessageOnHeadStone());
                    $("ul.nav-tabs li.active").next("li").find("a[href='#marbleMarkerDetails']").trigger("click");
                } else {
                    self.OrderOfPaymentModel.HasNoData(true);
                }
            } else {
                self.OrderOfPaymentModel.errors.showAllMessages();
            }
        }

        function PreviousToOrderOfPayment() {
            self.IntermentEntryModel.OrderOfPayments([]);
            $("ul.nav-tabs li.active").prev("li").find("a[href='#orderOfPayment']").trigger("click");
        }

        function CancelIntermentEntry() {
            app.dialog.close('#intermentEntryMaintenance');
        }

        function AddIntermentDetail() {
            self.IntermentDetailsModel.HasNoData(false);
            var detail =
            {
                IsOldRecord: ko.observable(false),
                IsReadOnly: ko.observable(true),
                NameOfDeceased: ko.observable().extend({ required: true }),
                DateOfBirth: ko.observable().extend({ required: true }),
                DateOfDeath: ko.observable().extend({ required: true }),
                DateOfInterment: ko.observable(null),
                IntermentBodyTypes: ko.observableArray([
                    { Text: "F", Value: "F" },
                    { Text: "FB", Value: "FB" },
                    { Text: "FBB", Value: "FBB" },
                    { Text: "B", Value: "B" },
                    { Text: "BB", Value: "BB" },
                    { Text: "BBB", Value: "BBB" }
                ]),
                IntermentBodyType: ko.observable().extend({ required: true }),
                Address: ko.observable().extend({ required: true }),
                IsSeniorCitizen: ko.observable(),
                SeniorCitizenIdNumber: ko.observable(),
                Age: ko.observable(),
                Delete: function (i, e) {
                    DeleteIntermentDetails(i);
                }

            };
            ko.validatedObservable(detail);


            self.IntermentDetailsModel.IntermentDetails.push(detail);

            detail.DateOfBirth.subscribe(function (data) {
                if (app.utils.notNullOrUndefined(data) && app.utils.stringNotNullOrEmpty(data)) {
                    var dateOfDeath = detail.DateOfDeath();
                    detail.DateOfBirth(data);
                    if (app.utils.notNullOrUndefined(dateOfDeath) && app.utils.stringNotNullOrEmpty(dateOfDeath)) {
                        var ageComputed = isNaN(dateDiffInYears(new Date(data), new Date(dateOfDeath))) ? null : dateDiffInYears(new Date(data), new Date(dateOfDeath));
                        //if (ageComputed >= 60) {
                        //    detail.IsSeniorCitizen(true);
                        //} else {
                        //    detail.IsSeniorCitizen(false);
                        //}
                        detail.Age(ageComputed);
                    } else {
                        detail.Age(null);
                        //detail.IsSeniorCitizen(false);
                    }
                } else {
                    detail.Age(null);
                    //detail.IsSeniorCitizen(false);
                }
            });


            detail.DateOfDeath.subscribe(function (data) {
                if (app.utils.notNullOrUndefined(data) && app.utils.stringNotNullOrEmpty(data)) {
                    var dateOfBirth = detail.DateOfBirth();
                    detail.DateOfDeath(data);
                    if (app.utils.notNullOrUndefined(dateOfBirth) && app.utils.stringNotNullOrEmpty(dateOfBirth)) {
                        var ageComputed = isNaN(dateDiffInYears(new Date(dateOfBirth), new Date(data))) ? null : dateDiffInYears(new Date(dateOfBirth), new Date(data));
                        //if (ageComputed >= 60) {
                        //    detail.IsSeniorCitizen(true);
                        //} else {
                        //    detail.IsSeniorCitizen(false);
                        //}
                        detail.Age(ageComputed);
                    } else {
                        detail.Age(null);
                        //detail.IsSeniorCitizen(false);
                    }
                } else {
                    detail.Age(null);
                    //detail.IsSeniorCitizen(false);
                }
            });

            if (isLawnLot == true) {
                AssessMaximumTransaction();
            }

            $('.datetime_picker').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-150:c+66' });
        }

        //#endregion

        function ValidateIntermentOrderOfPayment() {
            var intermentFeeCount = self.OrderOfPaymentModel.IntermentFees().length;
            if (intermentFeeCount > 0) {
                self.OrderOfPaymentModel.HasNoData(false);
            } else {
                self.OrderOfPaymentModel.HasNoData(true);
            }
        }

        function CountNewRecordIntermentDetail(intermentDetail) {
            var collection = new Dinqyjs.Collection(intermentDetail);
            var count = collection.where(function (element) {
                return element.IsOldRecord == false;
            }).count();

            return count;
        }

        function dateDiffInYears(birthDate, deathDate) {
            var ynew = deathDate.getFullYear();
            var mnew = deathDate.getMonth();
            var dnew = deathDate.getDate();
            var yold = birthDate.getFullYear();
            var mold = birthDate.getMonth();
            var dold = birthDate.getDate();
            var diff = ynew - yold;
            if (mold > mnew) diff--;
            else {
                if (mold == mnew) {
                    if (dold > dnew) diff--;
                }
            }
            return diff;
        }

        //#region MarbleMarkerDetail


        function AssessMaximumTransaction() {
            var intermentDetails = self.IntermentDetailsModel.IntermentDetails();
            intermentDetails = new Dinqyjs.Collection(intermentDetails).where(function (element) {
                return element.IsReadOnly() == true;
            });

            if (app.utils.notNullOrUndefined(intermentDetails.raw())) {
                if (intermentDetails.raw().length == 3) {
                    self.IntermentDetailsModel.HasNotReachedMaximumDetail(false);
                } else {
                    self.IntermentDetailsModel.HasNotReachedMaximumDetail(true);
                }
            }
        }

        function DeleteIntermentDetails(data) {
            var intermentDetails = self.IntermentDetailsModel.IntermentDetails();
            intermentDetails = new Dinqyjs.Collection(intermentDetails).clearWhere(function (element) {
                return element.DateOfBirth() == data.DateOfBirth() && element.NameOfDeceased() == data.NameOfDeceased() && element.IsReadOnly() == true;
            });
            self.IntermentDetailsModel.IntermentDetails(intermentDetails.raw());

            if (isLawnLot == true) {
                AssessMaximumTransaction();
            }
        }

        function PreviousToIntermentDetail() {
            self.IntermentEntryModel.IntermentDetails([]);
            $("ul.nav-tabs li.active").prev("li").find("a[href='#intermentDetails']").trigger("click");
        }

        function SetMarbleMarker() {
            var marbleMarker = [];
            var detail = {
                MarbleLettering: self.MarbleMarkerDetailsModel.MarbleLettering(),
                MarbleColor: self.MarbleMarkerDetailsModel.MarbleColor,
                Remark: self.MarbleMarkerDetailsModel.Remark()
            };
            marbleMarker.push(detail);

            self.IntermentEntryModel.MarbleMarkerDetails(marbleMarker);
        }

        function SaveItem() {
            if (self.MarbleMarkerDetailsModel.isValid()) {
                SetMarbleMarker();
                app.utils.ajax({
                    url: '../../api/Reference/UpdateInterment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.IntermentEntryModel, self.IntermentEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Updating Interment Entry', response.Message);
                        if (response.IsSuccess) {
                            self.IntermentInquiryTable.fnReloadAjax();
                            CancelIntermentEntry();
                        } else {
                            self.IntermentEntryModel.MarbleMarkerDetails([]);
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.MarbleMarkerDetailsModel.errors.showAllMessages();
            }
        }

        //#endregion

        function GetNetTotalPrice(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntry',
                type: 'GET',
                async: false,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var totalPrice = data.TotalPriceAmount;
                    var discountOne = data.DiscountOne;
                    var inventoryDiscount = data.InventoryDiscount;
                    var discountTwo = data.DiscountTwo;

                    netTotalPrice = (parseFloat(totalPrice) - parseFloat(inventoryDiscount)) - (parseFloat(discountOne) - parseFloat(discountTwo));

                }
            });
        }

        function GetTotalAmountPaid(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetInvoiceHeadersBySource',
                type: 'GET',
                async: false,
                data: { source: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var total = 0;
                    var amount = 0;
                    var penalty = 0;

                    $.each(data, function (index, element) {
                        $.each(element.InvoiceDetails, function (i, e) {
                            total += e.AmountPaid;
                            amount += e.Amount;
                            //interest += e.Interest;
                            //penalty += e.Penalty;
                        });
                    });

                    //totalAmountPaid = parseFloat(total) - (parseFloat(interest) + parseFloat(penalty));
                    totalAmountPaid = parseFloat(total);
                    totalAmount = parseFloat(amount);
                }
            });
        }

        function GetInvoices(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetInvoiceHeadersBySource',
                type: 'GET',
                async: false,
                data: { source: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var total = 0;
                    var dateNow = moment().format('MM/DD/YYYY');
                    var dueDate;
                    var totalPenalty = 0;
                    $.each(data, function (index, element) {
                        $.each(element.InvoiceDetails, function (i, e) {
                            dueDate = new Date(element.DueDate);
                            dateNow = new Date(dateNow);
                            if (e.AmountPaid <= 0 && dueDate < dateNow) {
                                total += e.Amount;
                            }
                            if (e.AmountPaid == 0) {
                                totalPenalty += e.Penalty;
                            }
                        });

                    });
                    penalty = parseFloat(totalPenalty);
                    overdue = parseFloat(total);
                    self.IntermentEntryModel.Overdue(overdue.toCurrency(2, '.', ','));
                }
            });
        }

        function GetPenalty() {
            app.utils.ajax({
                url: '../../api/Reference/GetPenaltySetupByProject',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var total = 0;
                    total = (data.Percentage / 100) * penalty;
                    self.IntermentEntryModel.PenaltyAmount(total.toCurrency(2, '.', ','));
                } else {
                    self.IntermentEntryModel.PenaltyAmount(penalty.toCurrency(2, '.', ','));
                }
            });
        }

        function ComputeTotalBalance() {
            var total = 0;
            var outstandingBalance = parseFloat(totalAmount) - parseFloat(totalAmountPaid);
            total = parseFloat(overdue) + parseFloat(penalty) + outstandingBalance;
            self.IntermentEntryModel.TotalBalance(total.toCurrency(2, '.', ','));
        }

        function GetIntermentDetails() {
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentDetailByContractEntry',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { contractEntry: self.IntermentEntryModel.ContractEntry() },
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var intermentId = self.IntermentEntryModel.Id() + '_' + self.IntermentEntryModel.Key();
                    var intermentDetails = [];
                    $.each(data, function (index, element) {
                        var dateOfBirth = app.utils.notNullOrUndefined(element.DateOfBirth) ? app.utils.formatDate(element.DateOfBirth) : null;
                        var deteOfDeath = app.utils.notNullOrUndefined(element.DateOfDeath) ? app.utils.formatDate(element.DateOfDeath) : null;
                        var ageComputed = dateDiffInYears(new Date(dateOfBirth), new Date(deteOfDeath));
                        var detail =
                        {
                            Id: element.Id,
                            CompositeKey: element.Key,
                            IsOldRecord: element.IsPosted == true ? ko.observable(true) : ko.observable(false),
                            IsReadOnly: element.IsPosted == true ? ko.observable(true) : element.Interment.Id + '_' + element.Interment.Key == intermentId ? ko.observable(true) : ko.observable(false),
                            NameOfDeceased: ko.observable(element.NameOfDeceased).extend({ required: true }),
                            DateOfInterment: ko.observable(element.DateOfInterment),
                            DateOfBirth: ko.observable(dateOfBirth).extend({ required: true }),
                            DateOfDeath: ko.observable(deteOfDeath).extend({ required: true }),
                            IntermentBodyTypes: ko.observableArray([
                                { Text: "F", Value: "F" },
                                { Text: "FB", Value: "FB" },
                                { Text: "FBB", Value: "FBB" },
                                { Text: "B", Value: "B" },
                                { Text: "BB", Value: "BB" },
                                { Text: "BBB", Value: "BBB" }
                            ]),
                            IntermentBodyType: ko.observable(element.IntermentBodyType),
                            TypeOfDay: ko.observable(element.TypeOfDay),
                            Address: ko.observable(element.Address).extend({ required: true }),
                            //IsSeniorCitizen: ko.observable(element.IsSeniorCitizen),
                            //SeniorCitizenIdNumber: ko.observable(element.SeniorCitizenIdNumber),
                            Age: ko.observable(ageComputed),
                            Delete: function (i, e) {
                                DeleteIntermentDetails(i);
                            }
                        };

                        ko.validatedObservable(detail);

                        intermentDetails.push(detail);
                    });
                    self.IntermentDetailsModel.IntermentDetails(intermentDetails);
                    self.IntermentEntryModel.IntermentDetails(intermentDetails);
                    $('.datetime_picker').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-150:c+66' });
                }
            });
        }
        //#endregion

        //#endregion

        //#endregion

        //#region Model Related

        //self.IndexModel.CheckAll.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {

        //        if (data) {
        //            $('input[title="Post"]:visible').prop('checked', true); // Checks it

        //        } else {
        //            $('input[title="Post"]:visible').prop('checked', false); // Checks it
        //        }

        //    }

        //});
        function ErrorMessage(element) {

            if (app.utils.notNullOrUndefined(element)) {
                app.utils.clearDataModel(self.ErrorModel, self.ErrorModel.ExceptionList);

                self.ErrorModel.Message(element.Message);
                $('#ErrorMessageModal').modal('show');
            }
        }

        function FilterTable() {
            self.IntermentInquiryTable.fnReloadAjax();
        }

        function EditItem(item) {
            app.utils.clearDataModel(self.IntermentEntryModel, self.IntermentEntryModel.ExceptionList);
            app.utils.clearDataModel(self.OrderOfPaymentModel, self.OrderOfPaymentModel.ExceptionList);
            app.utils.clearDataModel(self.IntermentDetailsModel, self.IntermentDetailsModel.ExceptionList);
            app.utils.clearDataModel(self.MarbleMarkerDetailsModel, self.MarbleMarkerDetailsModel.ExceptionList);
            $("ul.nav-tabs").first('li').find("a[href='#buyerInformation']").trigger("click");
            app.utils.ajax({
                url: '../../api/Reference/GetInterment',
                type: 'GET',
                async: true,
                data: { id: item.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    //GetContractEntryByProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                    self.IntermentEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                    self.IntermentEntryModel.ProspectId(data.ProspectCode);
                    self.IntermentEntryModel.ProspectName(data.ProspectName);
                    self.IntermentEntryModel.Id(data.Id);
                    self.IntermentEntryModel.Key(data.Key);
                    self.IntermentEntryModel.IsPosted(data.IsPosted);
                    //self.IntermentEntryModel.ProspectId(data.ProspectCode);
                    //app.utils.inheritDataModel(data, self.IntermentEntryModel, self.IntermentEntryModel.ExceptionList);
                    self.IntermentEntryModel.OrderOfPayments([]);
                    self.IntermentEntryModel.IntermentDetails([]);
                    self.IntermentEntryModel.MarbleMarkerDetails([]);

                    self.IntermentDetailsModel.IsPosted(data.IsPosted);
                    self.OrderOfPaymentModel.IsPosted(data.IsPosted);
                    self.MarbleMarkerDetailsModel.IsPosted(data.IsPosted);
                    self.IntermentEntryModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    self.IntermentEntryModel.TransactionDate(app.utils.formatDate(data.TransactionDate));

                    GenerateIntermentFees(data.OrderOfPayments);
                    GenerateIntermentDetails(data);
                    GenerateMarbleMarkerDetails(data);

                    AssessMaximumTransaction();
                    var title;
                    if (data.IsPosted == true) {
                        title = 'View Posted Interment';
                        self.IntermentDetailsModel.HasNotReachedMaximumDetail(false);
                    } else {
                        title = 'Edit Interment Entry';
                    }
                    app.dialog.load(title, '#intermentEntryMaintenance', 1000);

                }
            });
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.IntermentOrderNumber + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteInterment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Interment Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.IntermentInquiryTable.fnReloadAjax();
                    }
                });
            }
        }

        $('#ptTimeSelectSetButton a').click(function () {
            var timeOfInterment = $(".time_picker").val();

            self.IntermentDetailsModel.TimeOfInterment(timeOfInterment);
        });


        function GenerateIntermentDetails(data) {
            if (app.utils.notNullOrUndefined(data)) {
                var details = [];
                var firstInterment;
                var secondInterment;
                var aboveGround;
                var temporary;
                var typeOfDay;
                var intermentRemarks;
                var messageOnHeadStone;
                var isSeniorCitizen;
                var seniorCitizenIdNumber;

                firstInterment = data.IntermentDetails[0].FirstInterment;
                secondInterment = data.IntermentDetails[0].SecondInterment;
                aboveGround = data.IntermentDetails[0].AboveGround;
                temporary = data.IntermentDetails[0].TemporaryInterment;
                typeOfDay = data.IntermentDetails[0].TypeOfDay;
                intermentRemarks = data.IntermentDetails[0].IntermentRemarks;
                messageOnHeadStone = data.IntermentDetails[0].MessageOnHeadStone;

                //self.IntermentDetailsModel.IntermentDetails(details);
                self.IntermentDetailsModel.DateOfInterment(app.utils.formatDate(data.DateOfInterment));

                self.IntermentDetailsModel.TypeOfDay(typeOfDay);
                self.IntermentDetailsModel.FirstInterment(firstInterment);
                self.IntermentDetailsModel.SecondInterment(secondInterment);
                self.IntermentDetailsModel.AboveGround(aboveGround);
                self.IntermentDetailsModel.TemporaryInterment(temporary);
                self.IntermentDetailsModel.IntermentRemarks(intermentRemarks);
                self.IntermentDetailsModel.MessageOnHeadStone(messageOnHeadStone);
                self.IntermentDetailsModel.IsSeniorCitizen(data.IsSeniorCitizen);
                self.IntermentDetailsModel.SeniorCitizenIdNumber(data.SeniorCitizenIdNumber);
                $('.datetime_picker').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-150:c+66' });
                self.IntermentDetailsModel.TimeOfInterment(moment(data.TimeOfInterment).format('h:mm a'));

            } else {
                self.IntermentEntryModel.IntermentDetails([]);
            }
        }

        function GenerateMarbleMarkerDetails(data) {
            self.MarbleMarkerDetailsModel.Remark(data.Remark);
        }
        //#endregion

        //#region Association

        //#endregion

        //#region Data Table

        function InitializeDataTable() {
            self.IntermentInquiryTable = $('#IntermentInquiryTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetIntermentTableByFilter',
                aoColumns: [
                    { mDataProp: 'ProspectSurname' },
                    { mDataProp: 'ProspectFirstName' },
                    { mDataProp: 'ProspectMiddleName' },
                    { mDataProp: 'Id' },
                    { mDataProp: 'IsPosted' }
                    //{ mDataProp: 'DatePostedString' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                    { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                    { FilterName: "ProspectMiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                    { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                    { FilterName: "DatePosted", Value: app.utils.notNullOrUndefined(self.QueryModel.DatePosted()) ? self.QueryModel.DatePosted() : null },
                    { FilterName: "LotDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.LotDescription()) ? self.QueryModel.LotDescription() : null },
                    { FilterName: "TransactionDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateFrom()) ? self.QueryModel.TransactionDateFrom() : null },
                    { FilterName: "TransactionDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateTo()) ? self.QueryModel.TransactionDateTo() : null },
                    { FilterName: "IntermentDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.IntermentDateFrom()) ? self.QueryModel.IntermentDateFrom() : null },
                    { FilterName: "IntermentDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.IntermentDateTo()) ? self.QueryModel.IntermentDateTo() : null },
                    { FilterName: "PostStatus", Value: app.utils.notNullOrUndefined(self.QueryModel.PostStatus()) ? self.QueryModel.PostStatus() : null }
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
                        containerId: 'IntermentInquiryTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.Delete = function (data) {
                        DeleteItem(data);
                    };


                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    data.ViewPosted = function (data) {
                        EditItem(data);
                    };

                    if (app.utils.notNullOrUndefined(errorsInPost)) {

                        var result = $.grep(errorsInPost, function (e) { return e.Id === data.Id; });

                        if (result.length > 0) {

                            data.ErrorMessage = function () {

                                ErrorMessage(result[0]);
                            }
                            data.ErrorMessageIsVisible = true;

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


                    data.DateOfInterment = app.utils.formatDate(data.DateOfInterment);
                    data.TimeOfInterment = moment(data.TimeOfInterment).format('h:mm a');

                    ko.renderTemplate('IntermentInquiryTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }


        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.IntermentEntryModel.ProspectName, Property: 'FullName' },
                { UseBinder: true, Binder: self.IntermentEntryModel.ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self.IntermentEntryModel.Prospect, Property: 'ComposedId' }];

            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadContractEntrySelection(paNumber) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.IntermentEntryModel.CoNumber, Property: 'CONumber' }, { UseBinder: true, Binder: self.IntermentEntryModel.ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self.IntermentEntryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.IntermentEntryModel.ContractEntry, Property: 'ComposedId' }, { UseBinder: true, Binder: self.IntermentEntryModel.Prospect, Property: 'Prospect' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);