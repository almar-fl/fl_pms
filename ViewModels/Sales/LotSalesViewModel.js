(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};
    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
        AgentSelected: ko.observable(true)

    }
    ////#endregion

    //#region Initialization
    var viewportWidth = 900;
    var viewportHeight = $(window).height();
    $(function () {
        var viewModel = {};
        viewModel = new LotSalesViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('MessageModel', viewModel.MessageModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.HeldLotModel);
        ko.attach('HeldLotModel', viewModel.HeldLotModel);
        ko.validatedObservable(viewModel.ReservedLotModel);
        ko.attach('ReservedLotModel', viewModel.ReservedLotModel);
        ko.validatedObservable(viewModel.ContractEntryModel);
        ko.attach('ContractEntryModel', viewModel.ContractEntryModel);
        ko.attach('ProjectModel', viewModel.ProjectModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('AgentSelectionModel', viewModel.AgentSelectionModel);

        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //ko.attach('ProjectModel ', viewModel.ProjectModel);
        //#endregion

        viewModel.Init();
        $.fn.modal.Constructor.prototype.enforceFocus = function () { };


        $('#paymentTermTable, #billingDetailTable, #orDetailForm').on('hide.bs.collapse show.bs.collapse', function (event) {
            var parent = $(this).prop('id');
            if (event.type == 'hide') {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-right');
            } else {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-right').addClass('glyphicon-chevron-down');

            }
        });

        $(window).resize(function () {
            viewportHeight = $(window).height();
        });

        $('.numeric').autoNumeric('init');
    });

    //#endregion
    //#region Models

    var LotSalesViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var heldLotIsEdit = false;
        var noDatas = false;
        var errors = [];

        var isGenerating = false;
        var paymentPlanRawList = [];
        var paymentPlanCollection;

        var paymentPlanDetailRawList = [];
        var paymentPlanDetailCollection;


        var CollectorDetailList = [];
        var CollectorDetailCollection;
        var transactionTypeList = [];
        var transactionTypeCollection;

        var paymentPlanBaseList = [];
        var paymentPlanBaseCollection;

        var paymentModeRawList = [];
        var paymentModeCollection;

        var isLotDataLoaded = false;

        var oldAmount = 0;
        var oldPercentageValue = 0;
        var hasGenerated = false;
        //#endregion

        //#region Properties

        //#region Models

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.AgentSelectionModel = new AgentSelectionModel('AgentSelectionDialog');

        self.IndexModel = {
            ExceptionList: [
   'ExceptionList',
   'Cancel'
            ],
            Errors: ko.observableArray(),
            Cancel: function () {
                app.dialog.close("#errorModal");
            }
        }

        self.MessageModel = {
            Message: ko.observable(),
            Status: ko.observable(),
            Cancel: function () {
                app.dialog.close('#MessageModal');
            }
        }
        self.QueryModel = {
            Projects: ko.observableArray(),
            Project: ko.observable(),
            Phases: ko.observableArray(),
            Phase: ko.observable(),
            Sectors: ko.observableArray(),
            Sector: ko.observable(),
            Blocks: ko.observableArray(),
            Block: ko.observable(),
            LotClasses: ko.observableArray(),
            LotClass: ko.observable(),
            LotDescription: ko.observable(),
            LotStatuses: ko.observableArray(),
            LotStatus: ko.observable(),
            FirstName: ko.observable(),
            Surname: ko.observable(),
            ContractId: ko.observable(),
            IsStatusNotAvailable: ko.observable(true),
            IsBooked: ko.observable(false),
            Search: function () {
                FilterTable();
            }
        };

        self.HeldLotModel = {
            ExceptionList: [
               'ExceptionList',
               'RemarksList',
               'Save',
               'Cancel',
               'errors',
               'isAnyMessageShown',
               'isValid',
               'Genders',
               'HeldLotIsEdit',
               'Prospects'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            LotDescription: ko.observable(),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectCode: ko.observable(),
            Lot: ko.observable(),
            Prospect: ko.observable().extend({ required: true }),

            HoldTransactionNumber: ko.observable(),
            HoldTransactionDate: ko.observable(),
            ExpirationDate: ko.observable(),
            Remarks: ko.observable(),
            NumberOfHoldDaysToExpire: ko.observable(),
            NumberOfHoldDays: ko.observable(),
            HeldLotIsEdit: ko.observable(false),
            Save: function () {
                SaveHeldLot();
            },
            Cancel: function () {
                CancelHeldLot();
            }

        };

        self.ReservedLotModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'ReservedLotIsEdit',
                'Prospects',
                'Agents'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            LotDescription: ko.observable(),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectCode: ko.observable().extend({ required: true }),
            Lot: ko.observable(),
            LotPrice: ko.observable(),
            Prospect: ko.observable().extend({ required: true }),

            AgentName: ko.observable().extend({ required: true }),
            AgentCode: ko.observable(),
            AgentLevelCode: ko.observable(),
            Agent: ko.observable(),

            ReservationTransactionNumber: ko.observable(),
            ReservationTransactionDate: ko.observable().extend({ require: true }),
            ExpirationDate: ko.observable(),
            Remarks: ko.observable(),
            NumberOfHoldDays: ko.observable(),
            NumberOfHoldDaysToExpire: ko.observable(),
            ReservedLotIsEdit: ko.observable(false),
            IsPosted: ko.observable(false),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observableArray(),
            PaymentMode: ko.observable(),
            PaymentModes: ko.observableArray(),
            AmountPaid: ko.observable().extend({ digit: true, required: true }),
            OrDate: ko.observable().extend({ required: true }),
            OrNumber: ko.observable().extend({ required: true }),
            OrRemarks: ko.observable(),
            IsView: ko.observable(false),
            FromHold: ko.observable(false),
            Save: function () {
                SaveReservedLot();
            },
            Cancel: function () {
                CloseReservedLotDialog();
            }

        };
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
                'TransactionTypes',
                'PaymentPlanBases',
                'SpotCashOption',
                'Prospects',
                'Agents',
                'AddRow',
                'Generate'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            LotDescription: ko.observable(),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectCode: ko.observable().extend({ required: true }),
            Lot: ko.observable(),
            Prospect: ko.observable().extend({ required: true }),
            Agent: ko.observable(),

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
            ContractDate: ko.observable(0).extend({ required: true }),
            CoDate: ko.observable(),
            Remarks: ko.observable(),
            PaymentPlan: ko.observable(),
            PaymentPlans: ko.observableArray(),
            PaymentPlanDescription: ko.observable(),
            SubtotalAmount: ko.observable(),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observable(),
            ReservedLot: ko.observable(),
            IsPosted: ko.observable(false),
            PaymentTermDetails: ko.observableArray([]),
            BillingDetails: ko.observableArray(),
            TransactionTypes: ko.observableArray(),
            PaymentPlanBases: ko.observableArray(),
            ContractEntryIsEdit: ko.observable(false),
            IsHeldReservedLot: ko.observable(false),
            AddRow: function () {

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

                    StartDate: ko.observable(app.utils.formatDate(new Date())),
                    DisplayOrder: numberOfItems,
                    Remove: function () {
                        self.ContractEntryModel.PaymentTermDetails.destroy(this);
                    }
                };


                
                var paymentPlanBase = paymentPlanBaseCollection.first();


                row.PaymentPlanBaseName(paymentPlanBase.Name);
                row.PaymentPlanBaseId(paymentPlanBase.Id);
                row.PaymentPlanBaseKey(paymentPlanBase.Key);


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

                row.PercentValue.extend({ required: true });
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

                        var amount = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo()) * (percentValue / 100);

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

                        hasGenerated = false;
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
              ;
                self.ContractEntryModel.PaymentTermDetails.push(row);
            },
            Generate: function () {

                GenerateBillingDetails();
                loadgrandtotal();
            },
            Save: function () {
                SaveContractEntry();
            },
            Cancel: function () {
                CancelContractEntry();
            }

        };
        self.ProjectModel = {
            NumberOfHoldDays: ko.observable(),
            NumberOfHoldDaysToExpire: ko.observable(),
            NumberOfReservationDays: ko.observable(),
            Code: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable()
        }

        //#endregion

        //#region Methods

        self.Init = function () {
            //InitializeLotSalesTable();

            app.utils.turnOnBlocker();
            GetSelectedProject();
            InitializeDropDowns('GetPhases');
            InitializeDropDowns('GetSectors');
            InitializeDropDowns('GetBlocks');
            InitializeDropDowns('GetLotClassesForMasterFile');
            InitializeDropDowns('GetLotStatuses');
            InitializeDropDowns('GetProjectPaymentPlansWithDetailsByProject');
            InitializeDropDowns('GetCollectorDetails');
            InitializeDropDowns('GetPaymentModes');
            GetTransactionTypeCollection();
            GetPaymentPlanBaseCollection();
            app.utils.turnOffBlocker();

            if (errors.length > 0) {
                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
                noDatas = true;
            }

            $('#heldLotProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'HeldLotModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            $('#reservedLotProspectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect, 'ReservedLotModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });
            $('#reservedLotAgentName').keydown(function (e) {
                var agent = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(agent) && app.utils.stringNotNullOrEmpty(agent) && app.shared.AgentSelected()) {
                        LoadAgentSelection(agent, 'ReservedLotModel');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });

            $('#contractEntryProspectName').keydown(function (e) {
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
        };

        //#endregion

        //#endregion



        //#region Private Methods        

        //#region Model Related



        $('body').on({
            'focus': function () {
                oldPercentageValue = $(this).val();
            },
            'blur': function () {
                var totalPercentage = 0;
                $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {

                    totalPercentage = totalPercentage + app.utils.toFloatNumber(element.PercentValue());

                });

                if (totalPercentage > 100) {
                    self.MessageModel.Message('Total Percentage is more than 100.');
                    self.MessageModel.Status('warning');
                    app.dialog.load('Notification', '#MessageModal', 400);
                    $(this).val(oldPercentageValue);
                }

            }
        }, '.percentValueInput');


        $('body').on({
            'focus': function () {
                oldAmount = $(this).val();
            },
            'blur': function () {
                var totalAmount = 0;
                $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {

                    totalAmount = totalAmount + app.utils.toFloatNumber(element.Amount());

                });
                if (totalAmount > self.ContractEntryModel.NetTotalPriceTwo()) {
                    //self.MessageModel('Total Amount is should not be greater than '+self.ContractEntryModel.NetTotalPriceTwo() +'.','Error', true);
                    self.MessageModel.Message('Total Amount is should not be greater than ' + self.ContractEntryModel.NetTotalPriceTwo() + '.');
                    app.dialog.load('Notification', '#MessageModal');
                    $(this).val(oldAmount);
                }

            }
        }, '.amountInput');
        self.QueryModel.LotStatus.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data == "Available") {
                    self.QueryModel.IsStatusNotAvailable(false);
                    self.QueryModel.IsBooked(false);
                    self.QueryModel.FirstName(null);
                    self.QueryModel.Surname(null);
                    self.QueryModel.ContractId(null);

                } else if (data == "Booked") {
                    self.QueryModel.IsStatusNotAvailable(true);
                    self.QueryModel.IsBooked(true);
                    self.QueryModel.FirstName(null);
                    self.QueryModel.Surname(null);
                    self.QueryModel.ContractId(null);
                } else {
                    self.QueryModel.IsStatusNotAvailable(true);
                    self.QueryModel.IsBooked(false);
                    self.QueryModel.FirstName(null);
                    self.QueryModel.Surname(null);
                    self.QueryModel.ContractId(null);

                }
            }
        });



        self.ReservedLotModel.ReservationTransactionDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var reservationDays = self.ProjectModel.NumberOfReservationDays();
                var date = moment(data).add(reservationDays, 'days').format('MM/DD/YYYY');

                self.ReservedLotModel.ExpirationDate(date);
            }

        });
        self.HeldLotModel.HoldTransactionDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var holdDays = self.ProjectModel.NumberOfHoldDays();
                var date = moment(data).add(holdDays, 'days').format('MM/DD/YYYY');


                self.HeldLotModel.ExpirationDate(date);
            }

        });



        self.ContractEntryModel.DiscountOne.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne()) && isLotDataLoaded) {
                var ntp = self.ContractEntryModel.NetTotalPriceOne();

                var ntp1 = app.utils.toFloatNumber(ntp);
                var ntp2 = 0;
                var discount = data;
                var discount1 = app.utils.toFloatNumber(discount);
                var discount2 = app.utils.toFloatNumber(self.ContractEntryModel.DiscountTwo());
                if (app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo())) {

                    ntp2 = ntp1 - (discount1 + discount2);
                } else {
                    ntp2 = ntp1 - (discount1);
                }

                self.ContractEntryModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
            }
        });

        self.ContractEntryModel.DiscountTwo.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne()) && isLotDataLoaded) {
                var ntp = self.ContractEntryModel.NetTotalPriceOne();

                var ntp1 = app.utils.toFloatNumber(ntp);
                var ntp2 = 0;

                var discount = data;
                var discount2 = app.utils.toFloatNumber(discount);
                var discount1 = app.utils.toFloatNumber(self.ContractEntryModel.DiscountOne());
                if (app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne())) {
                    ntp2 = ntp1 - (discount1 + discount2);
                } else {
                    ntp2 = ntp1 - (discount2);
                }
                self.ContractEntryModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
            }
        });
        self.ContractEntryModel.PaymentPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && !app.utils.notNullOrUndefined(data.Key) && isLotDataLoaded) {


                //GenerateTermAndBillingDetails(data, self.ContractEntryModel.NetTotalPriceTwo(), self.ContractEntryModel.ContractDate(), null);
                GeneratePaymentTermDetails();
                loadgrandtotal();

                var id = ParseId(data);
                var first = paymentPlanCollection.first(function (element) {
                    return element.PaymentPlan.Id === id;
                });

                self.ContractEntryModel.PaymentPlanDescription(first.Description);

            }
        });
        self.ContractEntryModel.ContractDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan()) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceTwo)) {


                //GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), self.ContractEntryModel.NetTotalPriceTwo(), data, null);

                GeneratePaymentTermDetails();
                loadgrandtotal();

            }
        });


        self.ContractEntryModel.NetTotalPriceTwo.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.Lot())
                && isLotDataLoaded) {

                var ntp1 = self.ContractEntryModel.NetTotalPriceOne();
                var ntp2 = app.utils.toFloatNumber(data);
                var vatAccrued = 0;
                var vatAccruedTwo = 0;
                var mcfReserved = 0;
                var mcfReservedTwo = 0;

                var lot = GetLot(self.ContractEntryModel.Lot());

                var mcf = GetMcf(lot.Sector.Id + '_' + lot.Sector.Key);
                if (app.utils.notNullOrUndefined(mcf)) {
                    if (mcf.IsAmount) {
                        mcfReserved = mcf.Value;
                        mcfReservedTwo = mcf.Value;

                    } else if (mcf.IsPercent) {

                        var mcfPercent = (mcf.Value / 100);
                        var mcfValue = ntp1 * (mcf.Value / 100);
                        var mcfValueTwo = ntp2 * (mcf.Value / 100);

                        mcfReserved = mcfValue;
                        mcfReservedTwo = mcfValueTwo;

                        self.ContractEntryModel.McfPercent(mcfPercent);
                    }
                    self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
                } else {
                    app.dialog.close('#ContractEntryDialog');
                    app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                    errors = [];

                    var error = {
                        Table: 'Maintenance Care Fund',
                        Message: 'There was no maintenance care fund for sector in this lot ' + data.LotDescription + '. Please Contact IT Administrator.'
                    };
                    errors.push(error);

                    self.IndexModel.Errors(errors);
                    app.dialog.load('No Data Found', '#errorModal', 600);
                }

                var vat = GetVat('VAT');
                if (app.utils.notNullOrUndefined(vat)) {

                    var vatA = (ntp1 - mcfReserved) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);
                    var vatB = (ntp2 - mcfReservedTwo) / ((vat.PercentValue / 100) + 1) * (vat.PercentValue / 100);
                    vatAccrued = vatA;
                    vatAccruedTwo = vatB;
                    var vatPercent = (vat.PercentValue / 100);
                    self.ContractEntryModel.TaxSetup(vat.ComposedId);
                    self.ContractEntryModel.VatPercent(vatPercent);
                } else {
                    app.dialog.close('#ContractEntryDialog');
                    app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                    errors = [];

                    var error = {
                        Table: 'Tax Setup',
                        Message: 'There was no VAT in tax setup. Please Contact IT Administrator.'
                    };
                    errors.push(error);

                    self.IndexModel.Errors(errors);
                    app.dialog.load('No Data Found', '#errorModal', 600);
                }


                var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;
                self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));

                self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));

                if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                    //GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), data, self.ContractEntryModel.ContractDate(), null);
                    GeneratePaymentTermDetails();
                    loadgrandtotal();
                }

            }
        });
        function GetSelectedProject() {
            app.utils.ajax({
                url: '../../api/Reference/GetSelectedProject',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ProjectModel.NumberOfHoldDays(data.NumberOfHoldDays);
                    self.ProjectModel.NumberOfHoldDaysToExpire(data.NumberOfHoldDaysToExpire);
                    self.ProjectModel.NumberOfReservationDays(data.NumberOfReservationDays);
                    self.ProjectModel.Code(data.Code);
                    self.ProjectModel.Id(data.Id);
                    self.ProjectModel.Key(data.Key);
                }
            });
        }

        function HoldLot(data, status) {
            //$('#HeldLotModal').modal('show');

            app.dialog.load('Held Lot Form', '#HeldLotDialog', 600);

            app.utils.clearDataModel(self.HeldLotModel, self.HeldLotModel.ExceptionList);
            self.HeldLotModel.errors.showAllMessages(false);
            self.HeldLotModel.HeldLotIsEdit(false);
            self.HeldLotModel.Lot(data.Id + '_' + data.Key);
            self.HeldLotModel.LotDescription(data.LotDescription);
            self.HeldLotModel.HoldTransactionDate(moment().format('MM/DD/YYYY'));
            self.HeldLotModel.HoldTransactionNumber(self.ProjectModel.Id() + '_' + self.ProjectModel.Key());


        }
        function ViewHeldLot(data) {
            EditHeldLot(data);
            self.HoldLot.HeldLotIsEdit(false);
        }
        function EditHeldLot(data) {
            app.utils.ajax({
                url: '../../api/Reference/GetHeldLot',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.HeldLotModel, self.HeldLotModel.ExceptionList);

                    self.HeldLotModel.HoldTransactionDate(app.utils.formatDate(data.HoldTransactionDate));
                    self.HeldLotModel.ExpirationDate(app.utils.formatDate(data.ExpirationDate));

                    app.dialog.load('Held Lot Form', '#HeldLotDialog', 600);


                    self.HeldLotModel.HeldLotIsEdit(true);
                    heldLotIsEdit = true;
                    self.HeldLotModel.Prospects(data.ProspectCode);
                    var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);




                    self.HeldLotModel.ProspectCode(prospect.ProspectId);
                    self.HeldLotModel.ProspectFirstName(prospect.FirstName);
                    self.HeldLotModel.ProspectMiddleName(prospect.MiddleName);
                    self.HeldLotModel.ProspectSurname(prospect.Surname);
                    self.HeldLotModel.ProspectName(prospect.FullName);
                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.HeldLotModel.Lot(lot.ComposedId);
                    self.HeldLotModel.LotDescription(lot.LotDescription);


                }
            });
        }


        function SaveHeldLot() {
            if (self.HeldLotModel.isValid() && !noDatas) {
                app.utils.ajax({
                    url: heldLotIsEdit ? '../../api/Reference/UpdateHeldLot' : '../../api/Reference/CreateHeldLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.HeldLotModel, self.HeldLotModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Lot - Hold', response.Message);
                        if (response.IsSuccess) {

                            app.dialog.close('#HeldLotDialog');

                            app.utils.clearDataModel(self.HeldLotModel, self.HeldLotModel.ExceptionList);
                            self.DataTable.fnReloadAjax();
                            heldLotIsEdit = false;
                            self.HeldLotModel.HeldLotIsEdit(false);

                            self.HeldLotModel.errors.showAllMessages(false);
                        }

                    }
                });
            } else {
                self.HeldLotModel.errors.showAllMessages();
            }
        }
        function CancelHeldLot() {

            app.dialog.close('#HeldLotDialog');

            self.HeldLotModel.errors.showAllMessages(false);
            app.utils.clearDataModel(self.HeldLotModel, self.HeldLotModel.ExceptionList);
        }
        function CancelContractEntry() {

            //$('#ContractEntryModal').modal('hide');
            self.ContractEntryModel.errors.showAllMessages(false);
            app.dialog.close('#ContractEntryDialog');

        }

        function BookLot(data) {
            //$('#ContractEntryModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
            self.ContractEntryModel.errors.showAllMessages(false);
            self.ContractEntryModel.ContractDate(moment().format('MM/DD/YYYY'));
            isLotDataLoaded = false;
            self.ContractEntryModel.Lot(data.Id + '_' + data.Key);

            self.ContractEntryModel.LotDescription(data.LotDescription);
            self.ContractEntryModel.TransactionTypes(GetTransactionTypes());
            self.ContractEntryModel.PaymentPlanBases(GetPaymentPlanBases());

            var ntp1 = app.utils.toFloatNumber(data.TotalPrice) - app.utils.toFloatNumber(data.InventoryDiscount);
            self.ContractEntryModel.TotalPriceAmount(app.utils.toFloatNumber(data.TotalPrice));

            self.ContractEntryModel.InventoryDiscount(app.utils.toFloatNumber(data.InventoryDiscount));


            self.ContractEntryModel.NetTotalPriceOne(ntp1);

            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());

            self.ContractEntryModel.McfReserved(0.00);
            self.ContractEntryModel.VatAccrued(0.00);
            self.ContractEntryModel.McfReservedTwo(0.00);
            self.ContractEntryModel.VatAccruedTwo(0.00);
            self.ContractEntryModel.McfPercent(0.00);
            self.ContractEntryModel.VatPercent(0.00);

            self.ContractEntryModel.DiscountOne(0.00);
            self.ContractEntryModel.DiscountTwo(0.00);


            var salesDiscount = null;

            salesDiscount = GetSalesDiscount();
            if (app.utils.notNullOrUndefined(salesDiscount)) {
                if (salesDiscount.IsAmount) {
                    self.ContractEntryModel.DiscountOne(app.utils.toFloatNumber(salesDiscount.DiscountValue));




                }
            }


            var vatAccrued = 0;
            var mcfReserved = 0;
            var vatAccruedTwo = 0;
            var mcfReservedTwo = 0;
            var vatPercent = 0;
            var mcfPercent = 0;
            var ntp2 = ntp1 - app.utils.toFloatNumber(self.ContractEntryModel.DiscountOne());
            var mcf = GetMcf(data.Sector.Id + '_' + data.Sector.Key);
            if (app.utils.notNullOrUndefined(mcf)) {
                if (mcf.IsAmount) {
                    mcfReserved = mcf.Value;
                    mcfReservedTwo = mcf.Value;
                } else if (mcf.IsPercent) {

                    mcfPercent = (mcf.Value / 100);
                    var mcfValue2 = ntp2 * mcfPercent;

                    var mcfValue1 = ntp1 * mcfPercent;


                    mcfReserved = mcfValue1;

                    mcfReservedTwo = mcfValue2;


                    self.ContractEntryModel.McfPercent(mcfPercent);

                }
                self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Maintenance Care Fund',
                    Message: 'There was no maintenance care fund for sector in this lot ' + data.LotDescription + '. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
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
            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Tax Setup',
                    Message: 'There was no VAT in tax setup. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
            }

            var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;



            self.ContractEntryModel.DiscountTwo(0.00);
            //var lotListPrice = self.ContractEntryModel.NetTotalPriceTwo() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
            //var mcfReserved = self.ContractEntryModel.McfReserved();
            //var vatAccrued = self.ContractEntryModel.VatAccrued();
            var discountOne = self.ContractEntryModel.DiscountOne();
            var discountTwo = self.ContractEntryModel.DiscountTwo();



            var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
            var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

            var totalprice = parseFloat(self.ContractEntryModel.TotalPriceAmount());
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
        }

        function SaveContractEntry() {
            var message = { IsMessage: true, Message: null };
            message.Message = '<ul>';

            if (self.ContractEntryModel.isValid() && !noDatas && hasGenerated && ValidatePaymentTermDetails(message)) {
                app.utils.ajax({
                    url: '../../api/Reference/CreateDraftContractEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        //messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'Saving Contract Entry', '<ul><li>' + response.Message + '</li></ul>');

                        //app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract', response.Message);
                        if (response.IsSuccess) {

                            //$('#ContractEntryModal').modal('hide');
                            app.dialog.close('#ContractEntryDialog');

                            self.ContractEntryModel.errors.showAllMessages(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.DataTable.fnReloadAjax();
                        }
                        var messages = '<ul><li>' + response.Message + '</li>';
                        if (app.utils.notNullOrUndefined(response.PurchaseAgreementNumber) && response.IsSuccess) {
                            messages = messages + '<li>P.A No. : ' + response.PurchaseAgreementNumber + '</li>';

                        }
                        messageModel.Notify(response.IsSuccess ? 'success' : 'error', 'Saving Contract Entry', messages + '</ul>');

                    }
                });
            } else if (!self.ContractEntryModel.isValid()) {
                self.ContractEntryModel.errors.showAllMessages();
            } else if (!hasGenerated) {
                messageModel.Notify('warning', 'Contract Entry', '<ul><li>Please Generate Billing Details First.</li></ul>');

            } else {
                messageModel.Notify('warning', 'Contract Entry', message.Message);
            }


        }

        function BookHeldLot(data) {
            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
            self.ContractEntryModel.errors.showAllMessages(false);
            self.ContractEntryModel.ContractDate(moment().format('MM/DD/YYYY'));
            isLotDataLoaded = false;


            self.ContractEntryModel.Lot(data.Lot.Id + '_' + data.Lot.Key);
            var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
            self.ContractEntryModel.LotDescription(lot.LotDescription);
            if (app.utils.notNullOrUndefined(data.Prospect.Key)) {
                self.ContractEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                self.ContractEntryModel.ProspectName(prospect.FullName);
                self.ContractEntryModel.ProspectCode(prospect.ProspectId);
            }

            self.ContractEntryModel.TransactionTypes(GetTransactionTypes());
            self.ContractEntryModel.PaymentPlanBases(GetPaymentPlanBases());

            var ntp1 = app.utils.toFloatNumber(lot.TotalPrice) - app.utils.toFloatNumber(lot.InventoryDiscount);

            self.ContractEntryModel.TotalPriceAmount(app.utils.toFloatNumber(lot.TotalPrice));

            self.ContractEntryModel.InventoryDiscount(app.utils.toFloatNumber(lot.InventoryDiscount));


            self.ContractEntryModel.NetTotalPriceOne(ntp1);

            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());

            self.ContractEntryModel.McfReserved(0);
            self.ContractEntryModel.VatAccrued(0);
            self.ContractEntryModel.McfReservedTwo(0);
            self.ContractEntryModel.VatAccruedTwo(0);
            self.ContractEntryModel.McfPercent(0);
            self.ContractEntryModel.VatPercent(0);

            self.ContractEntryModel.DiscountOne(0);
            self.ContractEntryModel.DiscountTwo(0);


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
            var ntp2 = ntp1 - app.utils.toFloatNumber(self.ContractEntryModel.DiscountOne());

            var mcf = GetMcf(lot.Sector.Id + '_' + lot.Sector.Key);
            if (app.utils.notNullOrUndefined(mcf)) {
                if (mcf.IsAmount) {
                    mcfReserved = mcf.Value;
                    mcfReservedTwo = mcf.Value;
                } else if (mcf.IsPercent) {

                    mcfPercent = (mcf.Value / 100);

                    var mcfValue2 = ntp2 * mcfPercent;

                    var mcfValue1 = ntp1 * mcfPercent;


                    mcfReserved = mcfValue1;

                    mcfReservedTwo = mcfValue2;


                    self.ContractEntryModel.McfPercent(mcfPercent);

                }
                self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Maintenance Care Fund',
                    Message: 'There was no maintenance care fund for sector in this lot ' + data.LotDescription + '. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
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

            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Tax Setup',
                    Message: 'There was no VAT in tax setup. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
            }


            var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;



            self.ContractEntryModel.DiscountTwo(0.00);
            //var lotListPrice = self.ContractEntryModel.NetTotalPriceTwo() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
            //var mcfReserved = self.ContractEntryModel.McfReserved();
            //var vatAccrued = self.ContractEntryModel.VatAccrued();
            var discountOne = self.ContractEntryModel.DiscountOne();
            var discountTwo = self.ContractEntryModel.DiscountTwo();



            var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
            var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

            var totalprice = parseFloat(self.ContractEntryModel.TotalPriceAmount());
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

        }
        function ReleaseHeldLot(data) {
            if (confirm('Are you sure you want to Release ' + data.HoldTransactionNumber + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteHeldLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Held Lot - Release', response.Message);
                    if (response.IsSuccess) {
                        self.DataTable.fnReloadAjax();
                    }

                });
            }
        }

        function ReserveLot(data) {
            app.dialog.load('Reservation Entry Form', '#ReservedLotDialog', 700);

            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
            self.ReservedLotModel.errors.showAllMessages(false);

            self.ReservedLotModel.ReservedLotIsEdit(false);
            self.ReservedLotModel.FromHold(data.FromHold);
            if (app.utils.notNullOrUndefined(data.Lot)) {
                self.ReservedLotModel.Lot(data.Lot.Id + '_' + data.Lot.Key);
                var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                self.ReservedLotModel.LotPrice(lot.NetTotalPrice);

                self.ReservedLotModel.LotDescription(lot.LotDescription);
            }
            else {
                self.ReservedLotModel.Lot(data.Id + '_' + data.Key);
                var lot = GetLot(data.Id + '_' + data.Key);
                self.ReservedLotModel.LotPrice(lot.NetTotalPrice);

                self.ReservedLotModel.LotDescription(lot.LotDescription);

            }

            if (app.utils.notNullOrUndefined(data.Prospect)) {
                var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);


                self.ReservedLotModel.ProspectCode(prospect.ProspectId);
                self.ReservedLotModel.ProspectFirstName(prospect.FirstName);
                self.ReservedLotModel.ProspectMiddleName(prospect.MiddleName);
                self.ReservedLotModel.ProspectSurname(prospect.Surname);
                self.ReservedLotModel.ProspectName(prospect.FullName);
            } else {
                self.ReservedLotModel.ProspectName(undefined);
                self.ReservedLotModel.ProspectCode(undefined);


            }

            if (app.utils.notNullOrUndefined(data.Remarks)) {
                self.ReservedLotModel.Remarks(data.Remarks);
            }

            if (app.utils.notNullOrUndefined(data.FromHold)) {
                self.ReservedLotModel.FromHold(true);
            }
            self.ReservedLotModel.ReservationTransactionDate(moment().format('MM/DD/YYYY'));
            self.ReservedLotModel.PaymentModes(GetPaymentModes());
            self.ReservedLotModel.OrDate(moment().format('MM/DD/YYYY'));

        }
        function SaveReservedLot() {
            if (self.ReservedLotModel.isValid() && !noDatas) {
                app.utils.ajax({
                    url: self.ReservedLotModel.ReservedLotIsEdit() ? '../../api/Reference/UpdateReservedLot' : '../../api/Reference/CreateReservedLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Lot - Reserve', response.Message);
                        if (response.IsSuccess) {

                            app.dialog.close("#ReservedLotDialog");

                            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
                            self.DataTable.fnReloadAjax();
                            self.ReservedLotModel.ReservedLotIsEdit(false);
                            self.ReservedLotModel.FromHold(false);
                            self.HeldLotModel.errors.showAllMessages(false);
                        }

                    }
                });
            } else {
                self.HeldLotModel.errors.showAllMessages();
            }
        }

        function EditReservedLot(data) {
            app.utils.ajax({
                url: '../../api/Reference/GetReservedLotById',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.ReservedLotModel, self.ReservedLotModel.ExceptionList);

                    self.ReservedLotModel.ReservationTransactionDate(app.utils.formatDate(data.ReservationTransactionDate));
                    self.ReservedLotModel.ExpirationDate(app.utils.formatDate(data.ExpirationDate));
                    app.dialog.load('Reservation Entry Form', '#ReservedLotDialog', 700);

                    self.ReservedLotModel.ReservedLotIsEdit(true);

                    var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);


                    self.ReservedLotModel.ProspectCode(prospect.ProspectId);
                    self.ReservedLotModel.ProspectFirstName(prospect.FirstName);
                    self.ReservedLotModel.ProspectMiddleName(prospect.MiddleName);
                    self.ReservedLotModel.ProspectSurname(prospect.Surname);
                    self.ReservedLotModel.ProspectName(prospect.FullName);

                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);

                    self.ReservedLotModel.AgentName(agent.FullName);
                    self.ReservedLotModel.AgentLevelCode(agent.AgentLevelCode);
                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ReservedLotModel.Lot(lot.ComposedId);
                    self.ReservedLotModel.LotDescription(lot.LotDescription);
                    self.ReservedLotModel.LotPrice(lot.NetTotalPrice);


                }
            });

            app.utils.ajax({
                url: '../../api/Reference/GetOrEntryByReservedLot',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    self.ReservedLotModel.OrNumber(data.OrNumber);
                    self.ReservedLotModel.OrDate(app.utils.formatDate(data.OrDate));
                    self.ReservedLotModel.PaymentModes(GetPaymentModes());
                    self.ReservedLotModel.PaymentMode(data.PaymentMode.Id + '_' + data.PaymentMode.Key);

                    self.ReservedLotModel.AmountPaid(data.AmountPaid);
                    self.ReservedLotModel.OrRemarks(data.Remarks);




                }
            });
        }
        function ViewReservedLot(data) {
            if (app.utils.notNullOrUndefined(data)) {

                EditReservedLot(data);
                self.ReservedLotModel.IsView(true);
            }
        }
        function BookReservedLot(data) {

            app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
            self.ContractEntryModel.IsHeldReservedLot(true);
            self.ContractEntryModel.ContractDate(moment().format('MM/DD/YYYY'));
            isLotDataLoaded = false;
            self.ContractEntryModel.Lot(data.Lot.Id + '_' + data.Lot.Key);
            var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
            self.ContractEntryModel.LotDescription(lot.LotDescription);
            if (app.utils.notNullOrUndefined(data.Prospect.Key)) {
                self.ContractEntryModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                self.ContractEntryModel.ProspectName(prospect.FullName);
                self.ContractEntryModel.ProspectCode(prospect.ProspectId);
            }

            self.ContractEntryModel.TransactionTypes(GetTransactionTypes());
            self.ContractEntryModel.PaymentPlanBases(GetPaymentPlanBases());

            self.ContractEntryModel.ReservedLot(data.ComposedId);
            var ntp1 = app.utils.toFloatNumber(lot.TotalPrice) - app.utils.toFloatNumber(lot.InventoryDiscount);

            self.ContractEntryModel.TotalPriceAmount(app.utils.toFloatNumber(lot.TotalPrice));

            self.ContractEntryModel.InventoryDiscount(app.utils.toFloatNumber(lot.InventoryDiscount));


            self.ContractEntryModel.NetTotalPriceOne(ntp1);

            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());

            self.ContractEntryModel.McfReserved(0);
            self.ContractEntryModel.VatAccrued(0);
            self.ContractEntryModel.McfReservedTwo(0);
            self.ContractEntryModel.VatAccruedTwo(0);
            self.ContractEntryModel.McfPercent(0);
            self.ContractEntryModel.VatPercent(0);

            self.ContractEntryModel.DiscountOne(0);
            self.ContractEntryModel.DiscountTwo(0);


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
            var ntp2 = ntp1 - app.utils.toFloatNumber(self.ContractEntryModel.DiscountOne());

            var mcf = GetMcf(lot.Sector.Id + '_' + lot.Sector.Key);
            if (app.utils.notNullOrUndefined(mcf)) {
                if (mcf.IsAmount) {
                    mcfReserved = mcf.Value;
                    mcfReservedTwo = mcf.Value;
                } else if (mcf.IsPercent) {

                    mcfPercent = (mcf.Value / 100);

                    var mcfValue2 = ntp2 * mcfPercent;

                    var mcfValue1 = ntp1 * mcfPercent;


                    mcfReserved = mcfValue1;

                    mcfReservedTwo = mcfValue2;


                    self.ContractEntryModel.McfPercent(mcfPercent);

                }
                self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Maintenance Care Fund',
                    Message: 'There was no maintenance care fund for sector in this lot ' + data.LotDescription + '. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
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

            } else {
                app.dialog.close('#ContractEntryDialog');
                app.utils.clearDataModel(self.IndexModel, self.IndexModel.ExceptionList);
                errors = [];

                var error = {
                    Table: 'Tax Setup',
                    Message: 'There was no VAT in tax setup. Please Contact IT Administrator.'
                };
                errors.push(error);

                self.IndexModel.Errors(errors);
                app.dialog.load('No Data Found', '#errorModal', 600);
            }


            var lotListPrice = ntp2 - mcfReservedTwo - vatAccruedTwo;



            self.ContractEntryModel.DiscountTwo(0.00);
            //var lotListPrice = self.ContractEntryModel.NetTotalPriceTwo() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
            //var mcfReserved = self.ContractEntryModel.McfReserved();
            //var vatAccrued = self.ContractEntryModel.VatAccrued();
            var discountOne = self.ContractEntryModel.DiscountOne();
            var discountTwo = self.ContractEntryModel.DiscountTwo();



            var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
            var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

            var totalprice = parseFloat(self.ContractEntryModel.TotalPriceAmount());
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

        }
        function CancelReservedLot(data) {
            if (confirm('Are you sure you want to Cancel ' + data.ReservationTransactionNumber + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteReservedLot',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Reserve Lot - Cancel', response.Message);
                    if (response.IsSuccess) {
                        self.DataTable.fnReloadAjax();
                    }

                });
            }
        }
        function CloseReservedLotDialog() {

            app.dialog.close("#ReservedLotDialog");

            self.ReservedLotModel.errors.showAllMessages(false);
            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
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
                    //self.HeldLotModel.ProspectData(data);

                    //self.HeldLotModel.ProspectCode(data.ProspectId);
                    //self.HeldLotModel.ProspectFirstName(data.FirstName);
                    //self.HeldLotModel.ProspectMiddleName(data.MiddleName);
                    //self.HeldLotModel.ProspectSurname(data.Surname);
                    //self.HeldLotModel.ProspectName(data.FullName);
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

        function GetPaymentPlanDetails(paymentPlan) {
            var currentPaymentPlan = paymentPlanCollection.first(function (element) {
                return element.PaymentPlan.Id === ParseId(paymentPlan) && element.PaymentPlan.Key === ParseKey(paymentPlan);
            });
            return currentPaymentPlan.PaymentPlanDetails;
        }
        function GetPaymentPlans() {
            var newCollection = paymentPlanCollection.map(function (element) {
                return { Text: element.Code, Value: element.PaymentPlan.Id + '_' + element.PaymentPlan.Key }
            });



            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }
        function GetCollectorDetails() {
            var newCollection = CollectorDetailCollection.map(function (element) {
                return { Text: element.CollectorCode + ' - ' + element.CollectorName, Value: element.ComposedId }
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }
        function GetPaymentModes() {
            var newCollection = paymentModeCollection.map(function (element) {
                return { Text: element.Name, Value: element.Id + '_' + element.Key }
            });
            return newCollection.raw();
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
                netTotalPrice = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());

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
                    var amount = (element.PercentValue / 100) * netTotalPrice;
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
                        Remove: function () {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                            hasGenerated = false;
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
                            SetNewStartDates(paymentTerm);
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

                        //console.log(billingDueDate);
                        lastDate = billingDueDate;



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
        function GenerateBillingDetails() {

            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentTermDetails())) {
                var balance = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());

                var billingDetails = [];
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
                        //switch (x) {
                        //    case 0:
                        //        billingDueDate = element.StartDate();

                        //        break;
                        //    case 1:

                        //        switch (element.PaymentPlanBaseName()) {
                        //            case 'Daily':


                        //                billingDueDate = moment(lastDate).add((x + element.Interval()) - 1, 'days');
                        //                break;
                        //            case 'Monthly':

                        //                var date = moment(lastDate).add((x + element.Interval()) - 1, 'months').format();

                        //                var endDay = moment(date).endOf('month').date();
                        //                var dayOfStartDate = moment(element.StartDate()).date();

                        //                if (endDay < dayOfStartDate) {

                        //                    billingDueDate = moment(date).date(endDay);

                        //                }
                        //                else {
                        //                    billingDueDate = moment(date).date(dayOfStartDate);

                        //                }
                        //                break;

                        //        }
                        //        break;
                        //    default:
                        //        switch (element.PaymentPlanBaseName()) {
                        //            case "Daily":
                        //                billingDueDate = moment(lastDate).add(element.Interval(), 'days');

                        //                break;
                        //            case "Monthly":
                        //                var date = moment(lastDate).add(element.Interval(), 'months');

                        //                //var endDay = DateTime.DaysInMonth(lastDate.Year, lastDate.AddMonths(item.Interval).Month);
                        //                var endDay = moment(date).add(element.Interval(), 'months').endOf('month').date();

                        //                var dayOfStartDate = moment(element.StartDate()).date();

                        //                if (endDay < dayOfStartDate) {
                        //                    billingDueDate = moment(date).date(endDay);
                        //                }
                        //                else {
                        //                    billingDueDate = moment(date).date(dayOfStartDate);
                        //                }
                        //                //billingDueDate = lastDate.AddMonths(item.Interval);
                        //                break;
                        //        }
                        //        break;
                        //}

                        billingDetail.DueDate = app.utils.formatDate(billingDueDate);
                        lastDate = app.utils.formatDate(billingDueDate);
                        billingDetails.push(billingDetail);

                    }
                });

                self.ContractEntryModel.BillingDetails(billingDetails);
                hasGenerated = true;
            }
        }


        function GenerateTermAndBillingDetails(paymentTerm, netTotalPrice, contractDate, contractEntry) {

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
                invoiceHeaders = GetInvoiceHeaders(contractEntry);
                paymentTermDetails = GetPaymentTermDetails(contractEntry);
            }

            if (app.utils.notNullOrUndefined(invoiceHeaders) && app.utils.notNullOrUndefined(paymentTermDetails)) {
                $.each(paymentTermDetails, function (index, element) {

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


                $.each(invoiceHeaders, function (index, element) {

                    var detail =
                    {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        ComposedId: element.ComposedId,
                        Number: ko.observable(element.Number),
                        DueDate: ko.observable(element.DueDate),
                        Amortization: ko.observable(element.Amortization),
                        AmortizationString: ko.observable(element.Amortization.toCurrency(2, '.', ',')),
                        Interest: ko.observable(element.Interest),
                        InterestString: ko.observable(element.Interest.toCurrency(2, '.', ',')),
                        Principal: ko.observable(element.Principal),
                        PrincipalString: ko.observable(element.Principal.toCurrency(2, '.', ',')),
                        Balance: ko.observable(element.Balance),
                        BalanceString: ko.observable(element.Balance.toCurrency(2, '.', ',')),
                        AmountPaid: ko.observable(element.AmountPaid),
                        AmountPaidString: ko.observable(element.AmountPaid.toCurrency(2, '.', ',')),

                        PaymentTermDetailId: ko.observable(element.PaymentTermDetail.Id),
                        PaymentTermDetailKey: ko.observable(element.PaymentTermDetail.Key),
                        ContractEntry: ko.observable(element.ContractEntry),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode)
                    };
                    billingDetails.push(detail);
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
                        Amount: ko.observable((element.PercentValue / 100) * ntp),
                        NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                        InterestRate: ko.observable(element.InterestRate),
                        Interval: ko.observable(element.Interval),
                        PaymentPlanDetailBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanDetailBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetailBaseName: ko.observable(element.PaymentPlanBase.Name),
                        PaymentPlanDetailBase: ko.observable(element.PaymentPlanBase.Id + '_' + element.PaymentPlanBase.Key),
                        PaymentPlanDetailId: element.Id,
                        PaymentPlanDetailKey: element.Key,
                        PaymentPlanDetailTransactionTypeCode: element.TransactionTypeCode,
                        PercentValue: ko.observable(element.PercentValue),
                        TransactionType: element.TransactionType.Id + '_' + element.TransactionType.Key,
                        DisplayOrder: ko.observable(element.DisplayOrder),
                        Remove: function () {
                            self.ContractEntryModel.PaymentTermDetails.destroy(this);
                        }
                    }

                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {

                        var details = new Dinqyjs.Collection(billingDetails);
                        var detailsCollection = details.ascending(function (item) {
                            return new Date(item.DueDate);
                        });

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

                    var rate = ((paymentTermDetail.InterestRate() / 100) / 12);
                    var nper = paymentTermDetail.NumberOfInstallment();
                    var pv = paymentTermDetail.Amount();
                    var pmt = paymentTermDetail.InterestRate() === 0 ? (paymentTermDetail.Amount() / paymentTermDetail.NumberOfInstallment()) : app.utils.pmt(rate, nper, pv);

                    for (var x = 0; x < paymentTermDetail.NumberOfInstallment() ; x++) {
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
                                        var dayOfStartDate = moment(date.StartDate).date();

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

                                        //var endDay = DateTime.DaysInMonth(lastDate.Year, lastDate.AddMonths(item.Interval).Month);
                                        var endDay = moment(date).add(element.Interval, 'months').endOf('month').date();

                                        var dayOfStartDate = moment(paymentTerm.StartDate).date();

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


            self.ContractEntryModel.PaymentTermDetails(paymentTerms);
            self.ContractEntryModel.BillingDetails(billingDetails);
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
            if (!app.utils.notNullOrUndefined(isPosted)) isPosted = 0;
            app.utils.ajax({
                url: '../../api/Reference/GetPaymentTermDetailByContractEntry',
                type: 'GET',
                async: false,
                data: { contractEntry: sourceId, isPosted: isPosted },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    item = data;

                }
            });
            return item;
        }

        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module, module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection;

                if (module == 'GetBlocks') {
                    newCollection = collection.ascending(function (x) { return parseInt(x.Code) }).map(function (element) {
                        return element.Code;
                    }).distinct().map(function (element) { return { Text: element, Value: element } });
                } else {
                    newCollection = collection.map(function (element) {
                        return module != 'GetLotStatuses' ? element.Code : element.Name;
                    }).distinct().map(function (element) { return { Text: element, Value: element } });
                }
               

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
                        case "GetLotClassesForMasterFile":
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
                        case "GetPaymentModes":
                            paymentModeRawList = raw;
                            paymentModeCollection = collection;
                            break;
                    }
                }
                else {
                    switch (module) {
                        case "GetPhasesByProject":
                            self.QueryModel.Phases([]);

                            var error = {
                                Table: 'Phase',
                                Message: 'There was no phase found for this project. Please Contact IT Administrator.'
                            };
                            errors.push(error);
                            break;
                        case "GetSectorsByProject":

                            self.QueryModel.Sectors([]);
                            var error = {
                                Table: 'Sector',
                                Message: 'There was no sector found for this project. Please Contact IT Administrator.'
                            };
                            errors.push(error);
                            break;
                        case "GetBlocksByProject":

                            var error = {
                                Table: 'Block',
                                Message: 'There was no block found for this project. Please Contact IT Administrator.'
                            };
                            errors.push(error);
                            self.QueryModel.Blocks([]);
                            break;
                        case "GetLotClassesForMasterFile":
                            var error = {
                                Table: 'Lot Class',
                                Message: 'There was no lot class found for this project. Please Contact IT Administrator.'
                            };
                            errors.push(error);
                            self.QueryModel.LotClasses([]);;
                            break;
                        case "GetLotStatuses":
                            self.QueryModel.LotStatuses([]);
                            break;
                        case "GetProjectPaymentPlansWithDetailsByProject":
                            var error = {
                                Table: 'Payment Plan And Payment Plan Detail',
                                Message: 'There was no payment plan and detail found for this project. Please Contact IT Administrator.'
                            };
                            errors.push(error);
                            paymentPlanRawList = [];
                            break;
                        case "GetPaymentModes":
                            paymentModeRawList = [];

                            break;
                    }
                }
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
        function GetList(url, module) {
            var items = [];
            if (module != 'GetLotStatuses' && module != "GetPaymentModes") {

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
            } else if (module == 'GetLotStatuses') {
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
            } else if (module == 'GetPaymentModes') {
                app.utils.ajax({
                    url: '../../api/Reference/GetReferences',
                    type: 'GET',
                    async: false,
                    dataType: 'json',
                    data: { typeCode: 'PAYMENT_MODE' },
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
            switch (self.QueryModel.LotStatus()) {
                case "Available":
                    InitializeDataTable();
                    $('#bookLotTableContainer').hide();
                    $('#availableLotTableContainer').show();
                    $('#heldLotTableContainer').hide();

                    $('#reservedLotTableContainer').hide();
                    break;
                case "Hold":
                    InitializeDataTable();
                    $('#bookLotTableContainer').hide();
                    $('#availableLotTableContainer').hide();
                    $('#heldLotTableContainer').show();

                    $('#reservedLotTableContainer').hide();
                    break;
                case "Reserved":
                    InitializeDataTable();
                    $('#reservedLotTableContainer').show();
                    $('#availableLotTableContainer').hide();
                    $('#heldLotTableContainer').hide();
                    $('#bookLotTableContainer').hide();
                    break;
                case "Booked":
                    $('#bookLotTableContainer').show();
                    $('#availableLotTableContainer').hide();
                    $('#heldLotTableContainer').hide();
                    $('#reservedLotTableContainer').hide();
                    InitializeDataTable();
                    break;
                case "Booked Online":
                    $('#bookLotTableContainer').show();
                    $('#availableLotTableContainer').hide();
                    $('#heldLotTableContainer').hide();
                    $('#reservedLotTableContainer').hide();
                    InitializeDataTable();
                    break;
            }
        }

        function ValidatePaymentTermDetails(messages) {
            var isValid = true;
            var percentage = 0;
            var amount = 0;

            $.each(self.ContractEntryModel.PaymentTermDetails(), function (index, element) {
                percentage = percentage + app.utils.toFloatNumber(element.PercentValue());
                if (element.NumberOfInstallment() <= 0) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Number of Installment. Please Enter a number greater than zero.<li>'
                    messages.Message = messages.Message + message;
                    isValid = false;
                }

                if (element.PercentValue() <= 0) {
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

                if (element.Amount() <= 0) {
                    var message = '<li>Line ' + element.DisplayOrder + ': Invalid Amount. Please Enter a number greater than zero.<li>';
                    messages.Message = messages.Message + message;
                    isValid = false;
                }

                if (element.Amount().toString().indexOf(',') === -1) {
                    amount += parseFloat(element.Amount());
                } else {
                    var amountToDecimal = element.Amount().replace(',', '');
                    amount += parseFloat(amountToDecimal);
                }
            });

            var ntpTwo = self.ContractEntryModel.NetTotalPriceTwo().replace(',', '');
            if (parseFloat(ntpTwo) != amount) {
                var message = '<li>Payment Detail Amount (' + amount.toCurrency() + ') is not equal to Net Total Price 2 (' + self.ContractEntryModel.NetTotalPriceTwo() + ').<li>';

                messages.Message = messages.Message + message;
                isValid = false;
            }

            if (percentage < 100) {
                var message = '<li>Percentage is not equal to 100.Please input the correct percentage per Payment Term Detail<li>';
                messages.Message = messages.Message + message;
                isValid = false;
            }
            messages.Message = messages.Message + '</ul>';

            return isValid;
        }

        function ParseId(value) {
            var array = value.split("_");
            return array[0];
        }

        function ParseKey(value) {
            var array = value.split("_");
            return array[1];
        }

        function loadgrandtotal() {
            var totalAmount = 0;
            $('.amountInput').each(function () {
                var value = $(this).val();
                totalAmount += app.utils.toFloatNumber(value);
                self.ContractEntryModel.SubtotalAmount(totalAmount.toCurrency(2, '.', ','));
            });

        }

        //#endregion

        //#region Data Table

        function InitializeDataTable() {
            var table = null;
            var columns = [];
            if (app.utils.notNullOrUndefined(self.DataTable)) {
                self.DataTable.fnDestroy();

            }

            switch (self.QueryModel.LotStatus()) {
                case "Available":
                    table = "AvailableLotTable";

                    columns = [
                        { mDataProp: 'LotDescription' },
                        { mDataProp: 'TotalPrice' },
                        { mDataProp: 'InventoryDiscount' },
                        { mDataProp: 'NetTotalPrice' },
                        { mDataProp: 'NumberOfLots' }
                    ];
                    break;
                case "Hold":
                    table = "HeldLotTable";

                    columns = [
                        { mDataProp: 'HoldTransactionNumber' },
                        { mDataProp: 'LotDescription' },
                        { mDataProp: 'NumberOfLots' },
                        { mDataProp: 'ProspectCode' },
                        { mDataProp: 'ProspectName' },
                        { mDataProp: 'HoldTransactionDate' },
                        { mDataProp: 'NumberOfHoldDays' },
                    ];
                    break;
                case "Reserved":
                    table = "ReservedLotTable";

                    columns = [
                        { mDataProp: 'ReservationTransactionNumber' },
                        { mDataProp: 'LotDescription' },
                        { mDataProp: 'NumberOfLots' },
                        { mDataProp: 'ProspectCode' },
                        //{ mDataProp: 'ProspectName' },
                        { mDataProp: 'ProspectFirstName' },
                        { mDataProp: 'ProspectSurname' },
                        { mDataProp: 'NumberOfReservationDays' }
                    ];
                    break;
                case "Booked":
                    table = "BookLotTable";

                    columns = [
                       { mDataProp: 'LotDescription' },
                       { mDataProp: 'TotalPriceAmount' },
                       { mDataProp: 'InventoryDiscount' },
                       { mDataProp: 'NetTotalPriceOne' },
                       { mDataProp: 'PurchaseAgreementNumber' },
                       { mDataProp: 'ProspectName' },
                        { mDataProp: 'ContractDate' }
                    ];
                    break;
                case "Booked Online":
                    table = "BookLotTable";

                    columns = [
                       { mDataProp: 'LotDescription' },
                       { mDataProp: 'TotalPriceAmount' },
                       { mDataProp: 'InventoryDiscount' },
                       { mDataProp: 'NetTotalPriceOne' },
                       { mDataProp: 'PurchaseAgreementNumber' },
                       { mDataProp: 'ProspectName' },
                       { mDataProp: 'ContractDate' }
                    ];
                    break;
            }

            self.DataTable = $('#' + table).dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                aLengthMenu: [20, 50, 75, 100],
                iDisplayLength: 20,
                sAjaxSource: '../../api/Reference/GetLotSalesTableByFilter',
                aoColumns: columns,

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "Phase", Value: app.utils.notNullOrUndefined(self.QueryModel.Phase()) ? self.QueryModel.Phase() : null },
                        { FilterName: "Sector", Value: app.utils.notNullOrUndefined(self.QueryModel.Sector()) ? self.QueryModel.Sector() : null },
                        { FilterName: "Block", Value: app.utils.notNullOrUndefined(self.QueryModel.Block()) ? self.QueryModel.Block() : null },
                        { FilterName: "LotClass", Value: app.utils.notNullOrUndefined(self.QueryModel.LotClass()) ? self.QueryModel.LotClass() : null },
                        { FilterName: "Status", Value: app.utils.notNullOrUndefined(self.QueryModel.LotStatus()) ? self.QueryModel.LotStatus() : null },
                        { FilterName: "LotDescription", Value: app.utils.notNullOrUndefined(self.QueryModel.LotDescription()) ? self.QueryModel.LotDescription() : null },
                        { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.ContractId()) ? self.QueryModel.ContractId() : null },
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
                        containerId: table
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    if (self.QueryModel.LotStatus() == 'Available') {
                        data.BookLot = function (data) {
                            BookLot(data);
                        }
                        data.ReserveLot = function (data) {
                            ReserveLot(data);
                        }

                        data.HoldLot = function (data) {
                            HoldLot(data);
                        }
                        data.TotalPrice = data.TotalPrice.toCurrency(2, '.', ',');
                        data.InventoryDiscount = data.InventoryDiscount.toCurrency(2, '.', ',');
                        data.NetTotalPrice = data.NetTotalPrice.toCurrency(2, '.', ',');
                    }

                    if (self.QueryModel.LotStatus() == 'Reserved') {
                        data.BookReservedLot = function (data) {
                            BookReservedLot(data);
                        }
                        data.EditReservedLot = function (data) {
                            EditReservedLot(data);
                        }
                        data.ViewReservedLot = function (data) {
                            ViewReservedLot(data);
                        }
                        data.CancelReservedLot = function (data) {
                            CancelReservedLot(data);
                        }
                        data.IsPosted = data.IsPosted;
                        data.ReservationTransactionDate = app.utils.formatDate(data.ReservationTransactionDate);
                    }
                    if (self.QueryModel.LotStatus() == 'Hold') {
                        data.ReleaseHeldLot = function (data) {
                            ReleaseHeldLot(data);
                        }
                        data.EditHeldLot = function (data) {
                            EditHeldLot(data);
                        }
                        data.BookHeldLot = function (data) {
                            BookHeldLot(data);
                        }
                        data.ReserveHeldLot = function (data) {
                            data.FromHold = true;
                            ReserveLot(data);
                        }

                        data.HoldTransactionDate = app.utils.formatDate(data.HoldTransactionDate);
                    }

                    if (self.QueryModel.LotStatus() === 'Booked' || self.QueryModel.LotStatus() === 'Booked Online') {
                        data.ContractDate = app.utils.formatDate(data.ContractDate);
                        data.NetTotalPriceOne = data.NetTotalPriceOne.toCurrency(2, '.', ',');
                        data.TotalPriceAmount = data.TotalPriceAmount.toCurrency(2, '.', ',');
                        data.InventoryDiscount = data.InventoryDiscount.toCurrency(2, '.', ',');


                    }

                    ko.renderTemplate(table + 'Template', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function LoadProspectSelection(data, model) {

            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].ProspectName, Property: 'FullName' }, { UseBinder: true, Binder: self[model].Prospect, Property: 'ComposedId' }, { UseBinder: true, Binder: self[model].ProspectCode, Property: 'ProspectId' }];
            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadAgentSelection(data, model) {

            self.AgentSelectionModel.Properties = [{ UseBinder: true, Binder: self[model].AgentName, Property: 'FullName' }, { UseBinder: true, Binder: self[model].Agent, Property: 'ComposedId' }, { UseBinder: true, Binder: self[model].AgentCode, Property: 'AgentId' }, { UseBinder: true, Binder: self[model].AgentLevelCode, Property: 'AgentLevelCode' }];
            self.AgentSelectionModel.Init(data, null, true, null);
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);