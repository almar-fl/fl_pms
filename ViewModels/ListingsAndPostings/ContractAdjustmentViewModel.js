(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //}; 

    ////#endregion

    //#region Initialization

    var viewportWidth = 900;
    var viewportHeight = $(window).height();

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
        AgentSelected: ko.observable(true),
        LotSelected: ko.observable(true)
    }

    $(function () {
        var viewModel = {};
        viewModel = new ContractAdjustmentViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.ContractAdjustmentModel);
        ko.attach('ContractAdjustmentModel', viewModel.ContractAdjustmentModel);
        ko.attach('ProjectModel', viewModel.ProjectModel);
        ko.validatedObservable(viewModel.ContractEntryModel);
        ko.attach('ContractEntryModel', viewModel.ContractEntryModel);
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
        ko.attach('ReinstatementModel', viewModel.ReinstatementModel);
        ko.validatedObservable(viewModel.ErrorModel);
        ko.attach('ErrorModel', viewModel.ErrorModel);
        ko.validatedObservable(viewModel.ContractCancellationModel);
        ko.attach('ContractCancellationModel', viewModel.ContractCancellationModel);
        ko.attach('MessageModel', viewModel.MessageModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('AgentSelectionModel', viewModel.AgentSelectionModel);

        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        ko.attach('LotSelectionModel', viewModel.LotSelectionModel);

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
    });

    //#endregion

    //#region Models

    var ContractAdjustmentViewModel = function () {

        //#region Declarations

        var selectedData = '';
        var self = this;
        var isEdit = false;
        var heldLotIsEdit = false;
        var nextButtonSamePrice = false;
        var nextButtonDifferentPrice = false;

        var adjustmentType = '';
        var errorsInPost = null;
        var errorsInPostCollection;
        var paymentPlanRawList = [];
        var paymentPlanCollection;


        var CollectorDetailList = [];
        var CollectorDetailCollection;

        var contractAdjustmentTypeList = [];
        var contractAdjustmentTypeCollection;

        var creditDebitMemoEntries = [];
        var isFirstLoad = true;

        var timer;
        var items = 0;

        //#endregion 

        //#region Properties

        //#region Models

        self.MessageModel = {
            Message: ko.observable(),
            Cancel: function () {
                app.dialog.close('#MessageModal');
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

        self.IndexModel = {
            CheckAll: ko.observable(),
            PostedItems: ko.observable(0),
            SelectedItems: ko.observable(0),
            Percent: ko.observable('0%'),
            PostContracts: function () {
                var selected = [];
                errorsInPost = [];
                var selectedItemsCount = 0;
                var count = 0;
                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {
                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {

                        var data = $(this).val();
                        var dataArr = data.split('|');
                        var value = {
                            ContractAdjustmentId: dataArr[0].split('_')[0],
                            ContractAdjustmentKey: dataArr[0].split('_')[1],
                            ContractAdjustmentTypeId: dataArr[1].split('_')[0],
                            ContractAdjustmentTypeKey: dataArr[1].split('_')[1]
                        };
                        selected.push(value);
                    });
                    selectedItemsCount = selected.length;
                    $.each(selected, function (index, element) {
                        app.utils.ajax({
                            url: '../../api/Reference/PostContractAdjustment',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(element),
                            dataType: 'json',
                        }, function (response) {
                            if (app.utils.notNullOrUndefined(response)) {
                                count++;
                                var message = {
                                    Id: element.ContractAdjustmentId,
                                    Key: element.ContractAdjustmentKey,
                                    Message: response.Message,
                                    IsSuccess: response.IsSuccess
                                };

                                errorsInPost.push(message);
                                if (count == selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    self.ContractDataTable.fnReloadAjax();
                                }


                            }
                        });
                    });
                } else {
                    alert('No Selected Items');
                }





            }
        };

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.AgentSelectionModel = new AgentSelectionModel('AgentSelectionDialog');

        self.LotSelectionModel = new LotSelectionModel('LotSelectionDialog');

        self.QueryModel = {

            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            ProspectId: ko.observable(),
            DueDate: ko.observable(),
            DatePosted: ko.observable(),
            ContractAdjustmentType: ko.observable(),
            ContractAdjustmentTypes: ko.observableArray(),
            Status: ko.observable(),
            Statuses: ko.observableArray([{ Text: "Choose", Value: undefined }, { Text: "Unposted", Value: "Unposted" },
                { Text: "Posted", Value: "Posted" }
            ]),
            Search: function () {
                isFirstLoad = false;
                FilterTable();
            }
        };

        self.ContractAdjustmentModel = {
            ExceptionList: [
               'ExceptionList',
               'RemarksList',
               'Save',
               'Cancel',
               'errors',
               'isAnyMessageShown',
               'isValid',
               'Genders',
               'ContractAdjustmentIsEdit',
               'SpotCashOption',
               'IsCreate',
               'IsView',
               'Proceed',
               'Previous',
               'Restructure',
               'ChangeDueDate',
               'TransferOfRights',
               'ChangeLotLocation',
               'Cancellation',
               'PostContracts'
            ],
            TransactionDate: ko.observable(),
            AdjustmentRemarks: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable(),
            LotDescription: ko.observable().extend({ required: true }),
            ProceedChangeLotLocation: ko.observable(false),
            IsContractAdjustment: ko.observable(false),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable(),
            ProspectCode: ko.observable(),
            ContractAdjustmentType: ko.observable(),
            ContractAdjustmentTypes: ko.observableArray(),
            DatePosted: ko.observable(),
            DueDate: ko.observable(),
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
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            Prospects: function (searchTerm, callback) {

                if (app.utils.notNullOrUndefined(searchTerm)) {


                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetProspectsByProspectId',
                        async: false,
                        data: {
                            query: searchTerm
                        },
                    }).done(callback);

                }
            },
            Agent: ko.observable(),
            AgentData: ko.observable(),
            Agents: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm)) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetAgentsByAgentName',
                        data: {
                            query: searchTerm
                        },

                    }).done(callback);
                }
            },
            AgentName: ko.observable().extend({ required: true }),
            AgentCode: ko.observable(),
            AgentLevelCode: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            TotalPriceAmount: ko.observable(0).extend({ required: true }),
            InventoryDiscount: ko.observable(0).extend({ required: true }),
            DiscountOne: ko.observable(0).extend({ required: true }),
            DiscountTwo: ko.observable(0).extend({ required: true }),
            NetTotalPriceOne: ko.observable(0),
            NetTotalPriceTwo: ko.observable(0),
            CommissionableTotalPrice: ko.observable(0),
            VatAccrued: ko.observable(0).extend({ required: true }),
            VatAccruedTwo: ko.observable(0).extend({ required: true }),
            McfReserved: ko.observable(0).extend({ required: true }),
            McfReservedTwo: ko.observable(0).extend({ required: true }),
            McfPercent: ko.observable(0).extend({ required: true }),
            VatPercent: ko.observable(0).extend({ required: true }),
            LotListPrice: ko.observable(0).extend({ required: true }),
            ContractDate: ko.observable(0).extend({ required: true }),
            CoDate: ko.observable().extend({ required: true }),
            SpotCashOption: ko.observableArray([
                { Text: "Yes", Value: true },
                { Text: "No", Value: false }
            ]),
            SpotCash: ko.observable(),
            Remarks: ko.observable(),
            PaymentPlan: ko.observable(),
            PaymentPlanCode: ko.observable(),
            PaymentPlans: ko.observableArray(),
            PaymentPlanDescription: ko.observable(),
            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),
            CollectorDetail: ko.observable(),
            CollectorCode: ko.observable(),
            CollectorDetailName: ko.observable(),
            CollectorDetailDescription: ko.observable(),
            CollectorDetails: ko.observable(),
            IsPosted: ko.observable(false),
            ContractAdjustmentIsEdit: ko.observable(true),
            IsView: ko.observable(false),
            IsCreate: ko.observable(false),
            ContractEntry: ko.observable(),
            IsRestructureEnabled: ko.observable(false),
            IsChangeDueDateEnabled: ko.observable(false),
            IsTransferOfRightsEnabled: ko.observable(false),
            IsCancellationEnabled: ko.observable(false),
            IsReinstatementEnabled: ko.observable(false),
            IsChangeLotLocationEnabled: ko.observable(false),
            ProceedRestructure: ko.observable(false),
            IsVisibleContract: ko.observable(true),
            CreditDebitMemoEntries: ko.observableArray(),
            StartDate: ko.observable(),
            SubtotalAmount: ko.observable(),
            Save: function () {
                //SaveContractAdjustment();
            },
            Cancel: function () {
                CancelContractAdjustment();
            },
            Restructure: function () {

                adjustmentType = 'Restructure';
                //$('#ContractAdjustmentModal').modal('hide');
                //app.dialog.close('#ContractAdjustmentfDialog');
                app.dialog.close('#ContractAdjustmentDialog');
                ContractRestructure();
            },
            Proceed: function () {
                if (self.RestructureModel.isValid()) {
                    //app.dialog.close('Contract Entry Form', '#ContractEntryDialog', viewportWidth);
                    app.dialog.close('#ContractAdjustmentDialog');
                    ShowDebitMemoEntry();
                }
            },
            ProceedChangeLot: function () {
                if (self.ChangeLotLocationModel.isValid()) {
                    app.dialog.close('#ContractAdjustmentDialog');
                    self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeLotLocationModel.AdjustmentRemarks());
                    self.ContractAdjustmentModel.TransactionDate(self.ChangeLotLocationModel.TransactionDate());

                    var discountOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountOne());
                    var discountTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountTwo());
                    var mcfPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.McfPercent());
                    var vatPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.VatPercent());
                    var netTotalPriceOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceOne());
                    var netTotalPriceTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceTwo());

                    var mcfReserved = netTotalPriceOne * mcfPercent;
                    var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    var vatAccrued = vatA;
                    var vatAccruedTwo = vatB;


                    var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;

                    if (nextButtonSamePrice) {
                        ShowDebitMemoEntryChangeLotLocation();
                    } else if (nextButtonDifferentPrice) {
                        ShowCreditMemoEntryChangeLotLocation();
                    }
                    //GenerateTermAndBillingDetailsChangingPaymentPlan(self.ContractAdjustmentModel.PaymentPlan(), self.ChangeLotLocationModel.LotPrice(), self.ChangeLotLocationModel.StartDate()); --- replaced

                } else {
                    self.ChangeLotLocationModel.errors.showAllMessages();
                }
            },
            Previous: function () {
                self.ContractAdjustmentModel.IsView(false);
                self.ContractAdjustmentModel.ContractAdjustmentIsEdit(true);
                self.ContractAdjustmentModel.IsCreate(true);
                self.ContractAdjustmentModel.ProceedRestructure(false);
                self.ContractAdjustmentModel.IsVisibleContract(true);
                app.dialog.close('#ContractAdjustmentDialog');
                self.ContractAdjustmentModel.PaymentPlan(self.RestructureModel.PaymentPlan());
                self.ContractAdjustmentModel.CreditDebitMemoEntries([]);
                $('#RestructureModal').modal('show');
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

            },
            PostContracts: function () {
                var selected = [];
                $("input:checkbox[data-bind]:checked").each(function () {
                    selected.push($(this).val());
                });


            }

        };


        self.ReinstatementModel = {
            ExceptionList: [
                   'ExceptionList',
                   'RemarksList',
                   'Proceed',
                   'Cancel'
            ],
            IsAvailable: ko.observable(false),
            Response: ko.observable(),
            IsProcessing: ko.observable(true),
            Proceed: function () {
                ProceedContractReinstatement();
            },
            Cancel: function () {
                CancelContractReinstatement();
            }

        }

        self.RestructureModel = {
            ExceptionList: [
                   'ExceptionList',
                   'Next',
                   'Cancel'
            ],
            PaymentPlan: ko.observable().extend({ required: true }),
            PaymentPlans: ko.observableArray(),
            Next: function () {
                if (self.RestructureModel.isValid()) {
                    $('#RestructureModal').modal('hide');
                    //self.ContractAdjustmentModel.PaymentPlan(self.RestructureModel.PaymentPlan.Id + '_' + self.RestructureModel.PaymentPlan.Key);
                    self.ContractAdjustmentModel.PaymentPlan(self.RestructureModel.PaymentPlan());
                    self.ContractAdjustmentModel.IsView(true);
                    self.ContractAdjustmentModel.ContractAdjustmentIsEdit(false);
                    self.ContractAdjustmentModel.IsCreate(false);
                    self.ContractAdjustmentModel.PaymentPlanCode(GetPaymentPlan(self.RestructureModel.PaymentPlan()).Code);
                    self.ContractAdjustmentModel.PaymentPlanDescription(GetPaymentPlan(self.RestructureModel.PaymentPlan()).Description);
                    GenerateTermAndBillingDetailsRestructure(self.RestructureModel.PaymentPlan(), self.ContractAdjustmentModel.NetTotalPriceTwo(), self.ContractAdjustmentModel.ContractDate(), 1);
                    self.ContractAdjustmentModel.ProceedRestructure(true);
                    self.ContractAdjustmentModel.IsVisibleContract(false);
                    app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);
                    //ShowDebitMemoEntry();
                } else {
                    self.RestructureModel.errors.showAllMessages();
                }


            },
            Cancel: function () {
                CancelContractRestructure();
            }

        }
        self.ProjectModel = {
            NumberOfHoldDays: ko.observable(),
            NumberOfReservationDays: ko.observable(),
            Code: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable()
        }

        self.ChangeDueDateModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid'],
            DueDate: ko.observable(),
            AdjustmentRemarks: ko.observable(),
            Cancel: function () {
                CancelChangingDueDate();
            },
            Save: function () {
                self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeDueDateModel.AdjustmentRemarks());
                SaveDueDate();
            }
        }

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

        self.TransferOfRightsModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid'
            ],
            TransactionDate: ko.observable().extend({ required: true }),
            AdjustmentRemarks: ko.observable(),
            OldProspect: ko.observable(),
            ProspectId: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            LotDescription: ko.observable(),
            IsNextShown: ko.observable(),
            ProspectName: ko.observable().extend({ required: true }),
            ProspectData: ko.observable(),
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
            },
            Cancel: function () {
                CancelTransferOfRights();
            },
            Next: function () {
                if (self.TransferOfRightsModel.isValid()) {
                    app.dialog.close('#transferOfRightsMaintenance');
                    self.ContractAdjustmentModel.AdjustmentRemarks(self.TransferOfRightsModel.AdjustmentRemarks());
                    self.ContractAdjustmentModel.TransactionDate(self.TransferOfRightsModel.TransactionDate());
                    ShowDebitMemoEntryTransferOfRights();
                } else {
                    self.TransferOfRightsModel.errors.showAllMessages();

                }
            }
        };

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
            TransactionNumber: ko.observable(),
            Source: ko.observable(),
            Cancel: function () {
                CancelDebitMemoEntry();
            },
            Save: function () {

                if (app.utils.notNullOrUndefined(self.DebitMemoEntryModel.Amount())) {

                    if (self.DebitMemoEntryModel.Amount() != 0) {
                        SetCreditDebitMemoEntries(self.DebitMemoEntryModel, 'DM');

                    }

                }

                SaveItem();
            },

            Previous: function () {
                creditDebitMemoEntries = [];

                app.dialog.close('#debitMemoEntryMaintenance');

                if (nextButtonDifferentPrice) {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries('');
                    ShowCreditMemoEntryChangeLotLocation();
                }
                else if (nextButtonSamePrice) {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries('');
                    app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 550);
                } else if (adjustmentType == 'Restructure') {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries('');
                    app.dialog.close('#debitMemoEntryMaintenance');
                    $('#RestructureModal').modal('show');
                } else {
                    self.ContractAdjustmentModel.CreditDebitMemoEntries('');
                    app.dialog.load('Step 1 of 2: Transfer of Rights', '#transferOfRightsMaintenance', 550);
                }




            },
        };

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
            ContractEntry: ko.observable(),
            IsNextButtonShown: ko.observable(),
            HasSkipCreditMemo: ko.observable(false),
            IsNextToDebitMemoButtonShown: ko.observable(),
            IsPreviousButtonShown: ko.observable(),
            Cancel: function () {
                CancelCreditMemoEntry();
            },
            TransactionNumber: ko.observable(),
            Source: ko.observable(),
            Next: function (data, event) {
                if (adjustmentType == 'Restructure') {
                    if (self.CreditMemoEntryModel.isValid()) {
                        app.dialog.close('#creditMemoEntryMaintenance');
                        SetCreditMemoEntries(self.CreditMemoEntryModel);
                        ShowDebitMemoEntry(data);
                    } else {
                        self.CreditMemoEntryModel.errors.showAllMessages();
                    }

                }
                if (nextButtonDifferentPrice) {
                    if (self.CreditMemoEntryModel.isValid()) {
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
                    app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 550);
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

        self.ChangeLotLocationModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Next',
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
            //LotName: ko.observable().extend({ required: true }),
            //LotData: ko.observable(),
            //Lots: function (searchTerm, callback) {
            //    if (app.utils.notNullOrUndefined(searchTerm)) {
            //        $.ajax({
            //            dataType: "json",
            //            type: 'GET',
            //            url: '../../api/Reference/GetLotsByLotDescription',
            //            data: {
            //                query: searchTerm
            //            },

            //        }).done(callback);
            //    }
            //},
            IsSaveButtonShown: ko.observable(),
            IsNextButtonShown: ko.observable(),
            PaymentPlan: ko.observable().extend({ required: true }),
            PaymentPlans: ko.observable(),

            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),


            Cancel: function () {
                CancelChangeLotLocation();
            },
            Next: function () {
                if (self.ChangeLotLocationModel.isValid()) {
                    app.dialog.close('#changeLotLocationMaintenance');
                    self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeLotLocationModel.AdjustmentRemarks());
                    self.ContractAdjustmentModel.TransactionDate(self.ChangeLotLocationModel.TransactionDate());
                    self.ContractAdjustmentModel.StartDate(self.ChangeLotLocationModel.StartDate());
                    self.ContractAdjustmentModel.PaymentPlan(self.ChangeLotLocationModel.PaymentPlan());

                    self.ContractAdjustmentModel.IsPosted(false);
                    self.ContractAdjustmentModel.ProceedChangeLotLocation(true);
                    self.ContractAdjustmentModel.IsView(true);
                    self.ContractAdjustmentModel.ContractAdjustmentIsEdit(false);
                    self.ContractAdjustmentModel.IsCreate(true);
                    self.ContractAdjustmentModel.IsContractAdjustment(false);
                    self.ContractAdjustmentModel.IsVisibleContract(false);

                    var discountOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountOne());
                    var discountTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountTwo());
                    var mcfPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.McfPercent());
                    var vatPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.VatPercent());
                    var netTotalPriceOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceOne());
                    var netTotalPriceTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceTwo());

                    var mcfReserved = netTotalPriceOne * mcfPercent;
                    var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    var vatAccrued = vatA;
                    var vatAccruedTwo = vatB;


                    var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;
                    self.ContractAdjustmentModel.LotDescription(self.ChangeLotLocationModel.LotDescription());
                    self.ContractAdjustmentModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.PaymentPlanCode(GetPaymentPlan(self.ContractAdjustmentModel.PaymentPlan()).Code);

                    //if (nextButtonSamePrice) {
                    //    ShowDebitMemoEntryChangeLotLocation();
                    //} else if (nextButtonDifferentPrice) {
                    //    ShowCreditMemoEntryChangeLotLocation();
                    //}

                    //var paymentTermDetails = null;
                    //paymentTermDetails = GetPaymentTermDetails(self.ContractAdjustmentModel.ContractEntry(), 1);

                    loadgrandtotal();
                    app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth);
                } else {
                    self.ChangeLotLocationModel.errors.showAllMessages();
                    loadgrandtotal();
                }
            },
            ProceedChangeLot: function () {
                if (self.ChangeLotLocationModel.isValid()) {
                    app.dialog.close('#ContractAdjustmentDialog');
                    self.ContractAdjustmentModel.AdjustmentRemarks(self.ChangeLotLocationModel.AdjustmentRemarks());
                    self.ContractAdjustmentModel.TransactionDate(self.ChangeLotLocationModel.TransactionDate());

                    var discountOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountOne());
                    var discountTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.DiscountTwo());
                    var mcfPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.McfPercent());
                    var vatPercent = app.utils.toFloatNumber(self.ContractAdjustmentModel.VatPercent());
                    var netTotalPriceOne = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceOne());
                    var netTotalPriceTwo = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceTwo());

                    var mcfReserved = netTotalPriceOne * mcfPercent;
                    var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    var vatAccrued = vatA;
                    var vatAccruedTwo = vatB;


                    var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;

                    if (nextButtonSamePrice) {
                        ShowDebitMemoEntryChangeLotLocation();
                    } else if (nextButtonDifferentPrice) {
                        ShowCreditMemoEntryChangeLotLocation();
                    }
                    //GenerateTermAndBillingDetailsChangingPaymentPlan(self.ContractAdjustmentModel.PaymentPlan(), self.ChangeLotLocationModel.LotPrice(), self.ChangeLotLocationModel.StartDate()); --- replaced

                } else {
                    self.ChangeLotLocationModel.errors.showAllMessages();
                }
            },
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            isFirstLoad = true;
            //InitializeLotSalesTable();
            GetSelectedProject();
            //InitializeDropDowns('GetPhases');
            //InitializeDropDowns('GetSectors');
            //InitializeDropDowns('GetBlocks');
            //InitializeDropDowns('GetLotClasses');
            //InitializeDropDowns('GetLotStatuses');
            InitializeDropDowns('GetProjectPaymentPlansWithDetailsByProject');
            InitializeDropDowns('GetCollectorDetails');
            InitializeDropDowns('GetContractAdjustmentTypes');
            self.QueryModel.ContractAdjustmentTypes(GetContractAdjustmentTypes());
            //paymentPlanRawList = GetPaymentPlanList();
            //paymentPlanCollection = new Dinqyjs.Collection(paymentPlanRawList);
            InitializeDataTable();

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

        };

        //#endregion

        //#endregion


        //#region Change Due Date 

        function ChangeDueDate() {
            //$('#ContractAdjustmentModal').modal('hide');
            app.dialog.close('#ContractAdjustmentDialog');

            app.dialog.load('Change Due Date', '#changeDueDateMaintenance', 550);

            app.utils.clearDataModel(self.ChangeDueDateModel, self.ChangeDueDateModel.ExceptionList);
            self.ContractAdjustmentModel.errors.showAllMessages(false);

            self.ChangeDueDateModel.AdjustmentRemarks(self.ContractAdjustmentModel.AdjustmentRemarks());
            //SetChangeDueDate();
            //GetChangeDueDateContractAdjustmentType();
        }

        function CancelChangingDueDate() {
            app.dialog.close('#changeDueDateMaintenance');
            //$('#ContractAdjustmentModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);
        }

        function SaveDueDate() {
            if (self.ContractAdjustmentModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateContractAdjustment',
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

        //#region Transfer of Rights

        function CancelTransferOfRights() {
            app.dialog.close('#transferOfRightsMaintenance');
            //$('#ContractAdjustmentModal').modal('show');

            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);

        }

        function TransferOfRights() {
            creditDebitMemoEntries = [];
            self.TransferOfRightsModel.IsNextShown(false);

            //$('#ContractAdjustmentModal').modal('hide');
            app.dialog.close('#ContractAdjustmentDialog');

            app.dialog.load('Step 1 of 2: Transfer of Rights', '#transferOfRightsMaintenance', 500);
            app.utils.clearDataModel(self.TransferOfRightsModel, self.TransferOfRightsModel.ExceptionList);
            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);

            var date = self.ContractAdjustmentModel.TransactionDate();
            self.TransferOfRightsModel.AdjustmentRemarks(self.ContractAdjustmentModel.AdjustmentRemarks());
            self.TransferOfRightsModel.TransactionDate(app.utils.formatDate(date));
            self.TransferOfRightsModel.OldProspect(self.ContractAdjustmentModel.ProspectName());
            self.TransferOfRightsModel.PurchaseAgreementNumber(self.ContractAdjustmentModel.PurchaseAgreementNumber());
            self.TransferOfRightsModel.LotDescription(self.ContractAdjustmentModel.LotDescription());
        }

        //#endregion

        //#region Contract Restructure
        function ContractRestructure() {
            //creditDebitMemoEntries = [];
            //$('#RestructureModal').modal('show');
            //app.utils.clearDataModel(self.RestructureModel, self.RestructureModel.ExceptionList);
            //app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
            //app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);
            //self.RestructureModel.PaymentPlans(GetPaymentPlans());
            //GetRestructureContractAdjustmentType();
            app.dialog.close('#ContractAdjustmentDialog');
            $('#RestructureModal').modal('show');
            self.RestructureModel.PaymentPlans(GetPaymentPlans());
            GetRestructureContractAdjustmentType();

        }

        function CancelContractRestructure() {
            $('#RestructureModal').modal('hide');
            //app.utils.clearDataModel(self.RestructureModel, self.RestructureModel.ExceptionList);
            self.RestructureModel.PaymentPlan(undefined);
            self.RestructureModel.PaymentPlans([]);
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);
        }
        //#endregion

        //#region Contract Reinstatement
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
                    //$('#ContractAdjustmentModal').modal('hide');

                    app.dialog.close('#ContractAdjustmentDialog');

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
                        self.ReinstatementModel.IsAvailable(true);
                        self.ReinstatementModel.IsProcessing(false);
                    } else {
                        self.ReinstatementModel.IsAvailable(false);
                        self.ReinstatementModel.IsProcessing(false);
                    }
                }
            });
        }
        //#endregion



        //#region Change Lot Location

        //self.ChangeLotLocationModel.StartDate.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var dueDate = (GetLastPaidDueDate());
        //        if (app.utils.notNullOrUndefined(dueDate)) {
        //            self.ChangeLotLocationModel.StartDate(data);

        //            if (new Date(data) < new Date(dueDate)) {
        //                self.MessageModel.Message('Start Date must be greater than last paid due date (' + dueDate + ').');
        //                app.dialog.load('Message', '#MessageModal', 400);
        //                self.ChangeLotLocationModel.StartDate(null);
        //            }


        //        }
        //    }
        //});

        self.ChangeLotLocationModel.StartDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var dueDate = (GetLastPaidDueDate());
                if (app.utils.notNullOrUndefined(dueDate)) {
                    self.ChangeLotLocationModel.StartDate(data);
                    self.ChangeLotLocationModel.LastPaidDueDate(dueDate);
                    loadgrandtotal();

                    if (new Date(data) < new Date(dueDate)) {
                        self.MessageModel.Message('Start Date must be greater than last paid due date (' + dueDate + ').');
                        app.dialog.load('Message', '#MessageModal', 400);
                        self.ChangeLotLocationModel.StartDate(null);
                    }


                }
            }
        });

        function CancelChangeLotLocation() {
            app.dialog.close('#changeLotLocationMaintenance');
            //$('#ContractAdjustmentModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);

            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;
        }

        function ChangeLotLocation() {
            creditDebitMemoEntries = [];

            app.dialog.close('#ContractAdjustmentDialog');

            app.dialog.load('Change Lot Location', '#changeLotLocationMaintenance', 500);

            app.utils.clearDataModel(self.ChangeLotLocationModel, self.ChangeLotLocationModel.ExceptionList);
            app.utils.clearDataModel(self.CreditMemoEntryModel, self.CreditMemoEntryModel.ExceptionList);
            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);

            var date = self.ContractAdjustmentModel.TransactionDate();
            var startDate = self.ContractAdjustmentModel.StartDate();
            //var netTotalPrice = self.ContractAdjustmentModel.LotListPrice();

            var netTotalPrice = app.utils.toFloatNumber(self.ContractAdjustmentModel.NetTotalPriceOne());
            var discountOne = self.ContractAdjustmentModel.DiscountOne();
            var discountTwo = self.ContractAdjustmentModel.DiscountTwo();
            var discount = parseFloat(discountOne.indexOf(',') != -1 ? discountOne.replace(',', '') : discountOne) + parseFloat(discountTwo.indexOf(',') != -1 ? discountTwo.replace(',', '') : discountTwo);
            var total = netTotalPrice - discount;

            self.ChangeLotLocationModel.AdjustmentRemarks(self.ContractAdjustmentModel.AdjustmentRemarks());
            self.ChangeLotLocationModel.TransactionDate(app.utils.formatDate(date));
            self.ChangeLotLocationModel.StartDate(app.utils.formatDate(startDate));
            self.ChangeLotLocationModel.CurrentLotName(self.ContractAdjustmentModel.LotDescription());
            self.ChangeLotLocationModel.CurrentLotPrice(total.toCurrency(2, '.', ','));
            self.ChangeLotLocationModel.PaymentPlans(GetPaymentPlans());
        }

        function EvaluateLotLocationValues(price) {
            var lotPriceValue = 0;
            var lotPrice = self.ContractAdjustmentModel.TotalPriceAmount();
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

        function GetLastPaidDueDate() {
            var invoices = new Dinqyjs.Collection(self.ContractAdjustmentModel.BillingDetails()).ascending(function (e) {
                var date = new Date(e.DueDate);
                return date;
            }).where(function (e) {
                return e.AmountPaid === 0;
            }).take(1);

            if (invoices.raw().length >= 1) {
                return invoices.shift().DueDate;
            } else {
                return null;
            }
        }

        function SaveItem() {
            if (self.ContractAdjustmentModel.isValid()) {
                //self.ContractAdjustmentModel.ContractEntry(self.ContractAdjustmentModel.Id() + "_" + self.ContractAdjustmentModel.Key());
                app.utils.ajax({
                    url: '../../api/Reference/UpdateContractAdjustment',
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
                        }
                    }
                });
            } else {
                self.ContractAdjustmentModel.errors.showAllMessages();
            }
        }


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


        //#endregion


        //#region Contract Cancellation

        function CancelContractCancellation() {
            app.dialog.close('#cancelContractMaintenance');
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);
        }

        function ShowContractCancellation() {
            app.dialog.close('#ContractAdjustmentDialog');
            app.dialog.load('Contract Cancellation', '#cancelContractMaintenance', 550);
            app.utils.clearDataModel(self.ContractCancellationModel, self.ContractCancellationModel.ExceptionList);
            self.TransferOfRightsModel.errors.showAllMessages(false);

            var date = self.ContractAdjustmentModel.TransactionDate();

            self.ContractCancellationModel.AdjustmentRemarks(self.ContractAdjustmentModel.AdjustmentRemarks());
            self.ContractCancellationModel.TransactionDate(app.utils.formatDate(date));

        }

        function ContractCancellation() {
            self.ContractAdjustmentModel.AdjustmentRemarks(self.ContractCancellationModel.AdjustmentRemarks());

            app.utils.ajax({
                url: '../../api/Reference/UpdateContractAdjustment',
                type: 'POST',
                async: true,
                data: ko.toJSON(app.utils.cloneDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList)),
                dataType: 'json',
            }, function (response) {
                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Adjustment Cancellation', response.Message);
                if (response.IsSuccess) {
                    app.dialog.close('#cancelContractMaintenance');
                    self.ContractDataTable.fnReloadAjax();
                }
            });

        }

        //#endregion

        //#region Debit Memo Entry

        function CancelDebitMemoEntry() {
            app.dialog.close('#debitMemoEntryMaintenance');
            //$('#ContractAdjustmentModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);

            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;
        }

        function ShowDebitMemoEntryTransferOfRights() {
            GetDebitMemoEntryNumber();
            //var debitMemoType = GetDebitMemoType('TORPF');
            GetDebitMemoTypes();
            SetDebitMemoEntryValues("Transfer of Rights");
            if (!app.utils.notNullOrUndefined(self.DebitMemoEntryModel.Date())) {
                self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            }
            app.dialog.load('Step 2 of 2: Debit Memo', '#debitMemoEntryMaintenance', 500);

        }

        function ShowDebitMemoEntryChangeLotLocation() {
            GetDebitMemoEntryNumber();
            //var debitMemoType = GetDebitMemoType('PF');
            //self.DebitMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            GetDebitMemoTypes();
            SetDebitMemoEntryValues("Change Lot Location");
            self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            app.dialog.load('Debit Memo(Optional)', '#debitMemoEntryMaintenance', 550);
        }

        function ShowDebitMemoEntry() {

            //var debitMemoType = GetDebitMemoType('RPF');
            GetDebitMemoTypes();
            self.DebitMemoEntryModel.Prospect(self.ContractAdjustmentModel.Prospect());
            self.DebitMemoEntryModel.ProspectId(self.ContractAdjustmentModel.ProspectCode());
            self.DebitMemoEntryModel.PurchaseAgreementNumber(self.ContractAdjustmentModel.PurchaseAgreementNumber());
            //self.DebitMemoEntryModel.DebitMemoType(debitMemoType.ComposedId);
            self.DebitMemoEntryModel.ProspectName(self.ContractAdjustmentModel.ProspectName());
            //self.DebitMemoEntryModel.DebitMemoTypeDescription(debitMemoType.Description);
            self.DebitMemoEntryModel.ContractEntry(self.ContractAdjustmentModel.ContractEntry());

            self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            app.dialog.load('Debit Memo(Optional)', '#debitMemoEntryMaintenance', 550);
        }
        //#endregion

        //#region Credit Memo Entry

        function CancelCreditMemoEntry() {
            app.dialog.close('#creditMemoEntryMaintenance');
            //$('#ContractAdjustmentModal').modal('show');
            app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);

            nextButtonSamePrice = false;
            nextButtonDifferentPrice = false;
        }

        function ShowCreditMemoEntryChangeLotLocation() {
            GetCreditMemoEntryNumber();
            //var creditMemoType = GetCreditMemoType('PP');
            //self.CreditMemoEntryModel.Prospect(self.ContractEntryModel.Prospect());
            GetCreditMemoTypes();
            SetCreditMemoEntryValues();
            self.CreditMemoEntryModel.HasSkipCreditMemo(true);

            app.dialog.load('Credit Memo', '#creditMemoEntryMaintenance', 550);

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
            self.CreditMemoEntryModel.Prospect(self.ContractAdjustmentModel.Prospect());
            self.CreditMemoEntryModel.ProspectId(self.ContractAdjustmentModel.ProspectCode());
            self.CreditMemoEntryModel.PurchaseAgreementNumber(self.ContractAdjustmentModel.PurchaseAgreementNumber());
            self.CreditMemoEntryModel.ProspectName(self.ContractAdjustmentModel.ProspectName());
            self.CreditMemoEntryModel.CreditMemoType(creditMemoType.ComposedId);
            self.CreditMemoEntryModel.CreditMemoTypeDescription(creditMemoType.Description);
            self.CreditMemoEntryModel.ContractEntry(self.ContractAdjustmentModel.ContractEntry().Id + '_' + self.ContractAdjustmentModel.ContractEntry().Key);


            app.dialog.load('Credit Memo', '#creditMemoEntryMaintenance', 550);
            var creditMemoEntryDate = self.CreditMemoEntryModel.Date();
            var creditMemoEntryAmount = self.CreditMemoEntryModel.Amount();
            var creditMemoEntryRemarks = self.CreditMemoEntryModel.Remarks();

            //if (app.utils.notNullOrUndefined(creditMemoEntryDate) && app.utils.notNullOrUndefined(creditMemoEntryAmount) && app.utils.notNullOrUndefined(creditMemoEntryRemarks)) {
            //    self.CreditMemoEntryModel.IsNextButtonShown(true);
            //} else {
            //    self.CreditMemoEntryModel.IsNextButtonShown(false);
            //}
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
                        ContractAdjustmentId: self.ContractAdjustmentModel.Id(),
                        ContractAdjustmentKey: self.ContractAdjustmentModel.Key(),
                    };
            creditDebitMemoEntries.push(entry);
            self.ContractAdjustmentModel.CreditDebitMemoEntries(creditDebitMemoEntries);
        }

        //#endregion

        //#region Private Methods        

        //#region Model Related

        self.ChangeLotLocationModel.LotData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var netTotalPrice = parseFloat(data.TotalPrice);
                var discountOne = self.ContractAdjustmentModel.DiscountOne();
                var discountTwo = self.ContractAdjustmentModel.DiscountTwo();
                var discount = parseFloat(discountOne.indexOf(',') != -1 ? discountOne.replace(',', '') : discountOne) + parseFloat(discountTwo.indexOf(',') != -1 ? discountTwo.replace(',', '') : discountTwo);
                var total = netTotalPrice - discount;
                self.ContractAdjustmentModel.Lot(data.ComposedId);

                var ntp1 = app.utils.toFloatNumber(data.TotalPrice) - app.utils.toFloatNumber(data.InventoryDiscount);
                var ntp2 = ntp1 - app.utils.toFloatNumber(discountOne) - app.utils.toFloatNumber(discountTwo);
                self.ContractAdjustmentModel.NetTotalPriceOne(ntp1.toCurrency(2, '.', ','));
                self.ContractAdjustmentModel.NetTotalPriceTwo(ntp2.toCurrency(2, '.', ','));
                self.ChangeLotLocationModel.LotPrice(total.toCurrency(2, '.', ','));
                EvaluateLotLocationValues(data.TotalPrice);
            }

        });

        self.ChangeLotLocationModel.PaymentPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractAdjustmentModel.PaymentPlan(data);
                var id = ParseId(data);

                var first = paymentPlanCollection.first(function (element) {
                    return element.PaymentPlan.Id === id;
                });

                self.ContractAdjustmentModel.PaymentPlanDescription(first.Description);
            }

        });

        self.ChangeDueDateModel.DueDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractAdjustmentModel.DueDate(data);
            }
        });


        self.TransferOfRightsModel.ProspectData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.ProspectId(data.ProspectId);
                self.DebitMemoEntryModel.ProspectName(data.FullName);
                self.TransferOfRightsModel.IsNextShown(true);
                self.DebitMemoEntryModel.Prospect(data.ComposedId);
                self.ContractAdjustmentModel.Prospect(data.ComposedId);
                self.TransferOfRightsModel.ProspectId(data.ProspectId);

            } else {
                self.TransferOfRightsModel.IsNextShown(false);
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


        //self.ContractEntryModel.ProspectData.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        self.ContractEntryModel.ProspectName(data.FullName);
        //        self.ContractEntryModel.Prospect(data.ComposedId);
        //    }
        //});
        //self.ContractEntryModel.LotData.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        self.ContractEntryModel.Lot(data.ComposedId);
        //        self.ContractEntryModel.TotalPriceAmount(data.TotalPrice);
        //        self.ContractEntryModel.InventoryDiscount(data.InventoryDiscount);
        //    }
        //});

        //self.ContractEntryModel.PaymentPlan.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data) && !app.utils.notNullOrUndefined(data.Key)) {


        //        GeneratePaymentTermAndBillingDetails(data, (self.ContractEntryModel.TotalPriceAmount() - self.ContractEntryModel.InventoryDiscount()), self.ContractEntryModel.ContractDate());

        //    }
        //});

        function GetPaymentPlanDetails(paymentPlan) {
            var currentPaymentPlan = paymentPlanCollection.first(function (element) {
                return element.PaymentPlan.Id === ParseId(paymentPlan) && element.PaymentPlan.Key === ParseKey(paymentPlan);
            });

            return currentPaymentPlan.PaymentPlanDetails;
        }
        function GetPaymentPlan(paymentPlan) {
            var currentPaymentPlan = paymentPlanCollection.first(function (element) {
                return element.PaymentPlan.Id === ParseId(paymentPlan) && element.PaymentPlan.Key === ParseKey(paymentPlan);
            });

            return currentPaymentPlan;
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

        function GetSelectedProject() {
            app.utils.ajax({
                url: '../../api/Reference/GetSelectedProject',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ProjectModel.NumberOfHoldDays(data.NumberOfHoldDays);
                    self.ProjectModel.NumberOfReservationDays(data.NumberOfReservationDays);
                    self.ProjectModel.Code(data.Code);
                    self.ProjectModel.Id(data.Id);
                    self.ProjectModel.Key(data.Key);
                }
            });
        }

        function ErrorMessage(element) {
            if (app.utils.notNullOrUndefined(element)) {
                app.utils.clearDataModel(self.ErrorModel, self.ErrorModel.ExceptionList);


                self.ErrorModel.Message(element.Message);
                $('#ErrorMessageModal').modal('show');
            }
        }
        function SetCreditMemoEntryValues() {
            self.CreditMemoEntryModel.ProspectId(self.ContractAdjustmentModel.ProspectCode());
            self.CreditMemoEntryModel.PurchaseAgreementNumber(self.ContractAdjustmentModel.PurchaseAgreementNumber());
            self.CreditMemoEntryModel.ProspectName(self.ContractAdjustmentModel.ProspectName());
            //self.CreditMemoEntryModel.CreditMemoType(creditMemoType.ComposedId);
            //self.CreditMemoEntryModel.CreditMemoTypeDescription(creditMemoType.Description);
            self.CreditMemoEntryModel.ContractEntry(self.ContractAdjustmentModel.ContractEntry().Id + '_' + self.ContractAdjustmentModel.ContractEntry().Key);

            self.CreditMemoEntryModel.Date(moment().format('MM/DD/YYYY'));

            //GetCreditMemoEntryModel(creditMemoType, "Previous Payments");
        }

        function GetCreditMemoEntryModel(creditMemoType, type) {
            var contractAdjustmentComposedId = self.ContractAdjustmentModel.Id() + '_' + self.ContractAdjustmentModel.Key();
            if (app.utils.notNullOrUndefined(contractAdjustmentComposedId) && app.utils.notNullOrUndefined(creditMemoType)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetContractAdjustmentCreditMemo',
                    type: 'GET',
                    async: false,
                    data: { ContractAdjustment: contractAdjustmentComposedId, CreditMemoType: creditMemoType.ComposedId },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        if (type == "Previous Payments") {
                            self.CreditMemoEntryModel.Amount(data.Amount.toFixed(2));
                            self.CreditMemoEntryModel.Date(app.utils.formatDate(data.Date));
                            self.CreditMemoEntryModel.Remarks(data.Remarks);
                        }
                    }
                });
            }
        }

        function SetDebitMemoEntryValues(debitMemoType, type) {
            self.DebitMemoEntryModel.PurchaseAgreementNumber(self.ContractAdjustmentModel.PurchaseAgreementNumber());
            //self.DebitMemoEntryModel.DebitMemoType(debitMemoType.ComposedId);
            //self.DebitMemoEntryModel.DebitMemoTypeDescription(debitMemoType.Description);
            self.DebitMemoEntryModel.ContractEntry(self.ContractAdjustmentModel.ContractEntry());
            if (type == "Change Lot Location") {
                self.DebitMemoEntryModel.ProspectId(self.ContractAdjustmentModel.ProspectCode());
                self.DebitMemoEntryModel.ProspectName(self.ContractAdjustmentModel.ProspectName());
                self.DebitMemoEntryModel.Prospect(self.ContractAdjustmentModel.Prospect());
                self.DebitMemoEntryModel.ContractEntry(self.ContractAdjustmentModel.ContractEntry());

                var contractAdjustmentComposedId = self.ContractAdjustmentModel.Id() + '_' + self.ContractAdjustmentModel.Key();

                //if (app.utils.notNullOrUndefined(contractAdjustmentComposedId) && app.utils.notNullOrUndefined(debitMemoType)) {
                //    app.utils.ajax({
                //        url: '../../api/Reference/GetContractAdjustmentDebitMemo',
                //        type: 'GET',
                //        async: true,
                //        data: { ContractAdjustment: contractAdjustmentComposedId, DebitMemoType: debitMemoType.ComposedId },
                //        dataType: 'json',
                //    }, function (data) {
                //        if (app.utils.notNullOrUndefined(data)) {
                //            self.DebitMemoEntryModel.Amount(data.Amount);
                //            self.DebitMemoEntryModel.Date(app.utils.formatDate(data.Date));
                //            self.DebitMemoEntryModel.Remarks(data.Remarks);
                //        }
                //    });
                //}
            }

        }

        function AddItem() {
            //$('#ContractAdjustmentModal').modal('show');
            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);


            self.ContractEntryModel.errors.showAllMessages(false);
            //self.ContractEntryModel.ProspectCode('PR1-PS0000001');
            self.ContractEntryModel.IsCreate(true);
            self.ContractEntryModel.ContractEntryIsEdit(false);
            self.ContractEntryModel.IsView(false);
            self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
            self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
        }

        function SaveContractEntry() {
            var url;
            if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryIsEdit() == false) {
                url = '../../api/Reference/CreateDraftContractEntry';
            } else if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryIsEdit()) {
                url = '../../api/Reference/UpdateDraftContractEntry';
            } else {
                url = '../../api/Reference/CreateDraftContractEntry';
            }
            if (self.ContractEntryModel.isValid()) {
                app.utils.ajax({
                    url: url,
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract (Draft)', response.Message);
                        if (response.IsSuccess) {

                            //$('#ContractAdjustmentModal').modal('hide');
                            app.dialog.close('#ContractAdjustmentDialog');

                            self.ContractEntryModel.IsCreate(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                        }

                    }
                });
            } else
                self.ContractEntryModel.errors.showAllMessages();
        }


        function EditContractAdjustment(data) {
            loadgrandtotal();
            var contractAdjustmentType = data.ContractAdjustmentTypeName;
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);

            app.utils.ajax({
                url: '../../api/Reference/GetContractAdjustment',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                loadgrandtotal();
                if (app.utils.notNullOrUndefined(data)) {
                    self.ContractAdjustmentModel.IsVisibleContract(true);
                    app.utils.inheritDataModel(data, self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
                    loadgrandtotal();
                    isEdit = true;
                    loadgrandtotal();
                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);
                    self.ContractAdjustmentModel.AgentCode(agent.AgentId);
                    self.ContractAdjustmentModel.AgentName(agent.FullName);

                    self.ContractAdjustmentModel.AgentData(agent);

                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractAdjustmentModel.LotDescription(lot.LotDescription);
                    self.ContractAdjustmentModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractAdjustmentModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);
                    self.ContractAdjustmentModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    self.ContractAdjustmentModel.PaymentPlanCode(data.PaymentPlanCode);
                    self.ContractAdjustmentModel.CollectorCode(data.CollectorDetailCode);
                    self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractAdjustmentModel.CoDate(app.utils.formatDate(data.CoDate));
                    self.ContractAdjustmentModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ContractAdjustmentType.Id + '_' + data.ContractAdjustmentType.Key);
                    self.ContractAdjustmentModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                    EnableContractAdjustmentButtons(data.ContractAdjustmentTypeName);

                    self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(self.ContractAdjustmentModel.ContractDate()));
                    self.ContractAdjustmentModel.CoDate(app.utils.formatDate(self.ContractAdjustmentModel.CoDate()));

                    //if (contractAdjustmentType == 'Change Lot Location') {
                    //    GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.StartDate);
                    //} else {
                    //    GeneratePaymentTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.ContractDate, data.DueDate, data.ContractEntry.Id + '_' + data.ContractEntry.Key);

                    //}


                    //var discountOne = self.ContractAdjustmentModel.DiscountOne();
                    //var discountTwo = self.ContractAdjustmentModel.DiscountTwo();
                    //var mcfPercent = self.ContractAdjustmentModel.McfPercent();
                    //var vatPercent = self.ContractAdjustmentModel.VatPercent();

                    var discountOne = data.DiscountOne;
                    var discountTwo = data.DiscountTwo
                    var mcfPercent = data.McfPercent;
                    var vatPercent = data.VatPercent;

                    var netTotalPriceOne = lot.TotalPrice - lot.InventoryDiscount;
                    var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

                    var mcfReserved = netTotalPriceOne * mcfPercent;
                    var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    var vatAccrued = vatA;
                    var vatAccruedTwo = vatB;


                    var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;

                    var totalprice = lot.TotalPrice;
                    var inventoryDiscount = lot.InventoryDiscount;

                    self.ContractAdjustmentModel.PaymentTermDetails([]);
                    self.ContractAdjustmentModel.BillingDetails([]);

                    if (contractAdjustmentType == 'Change Lot Location' || contractAdjustmentType == 'Restructure') {
                        GetPaymentTermAndBillingDetails(data);
                    } else if (contractAdjustmentType == 'Reinstatement') {
                        var ptd = GetPaymentTermDetails(data.ComposedId, 1, true);
                        self.ContractAdjustmentModel.IsReinstatementEnabled(false);
                        if (app.utils.notNullOrUndefined(ptd)) {
                            GetPaymentTermAndBillingDetails(data);
                        } else {
                            GenerateTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.ContractEntry.Id + '_' + data.ContractEntry.Key, data.DueDate, data.ContractAdjustmentTypeName);
                        }                        
                    }
                    else {
                        GenerateTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.ContractEntry.Id + '_' + data.ContractEntry.Key, data.DueDate, data.ContractAdjustmentTypeName);
                    }


                    self.ContractAdjustmentModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.TotalPriceAmount(totalprice.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.InventoryDiscount(inventoryDiscount.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.DiscountOne(discountOne.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.DiscountTwo(discountTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));

                    loadgrandtotal();

                    app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);
                }
            });
        }

        // #region ViewContract
        function ViewContract(data) {
            loadgrandtotal();
            var contractAdjustmentType = data.ContractAdjustmentTypeName;
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            app.utils.ajax({
                url: '../../api/Reference/GetContractAdjustment',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    // #region Old
                    //app.utils.inheritDataModel(data, self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
                    //self.ContractAdjustmentModel.IsVisibleContract(true);
                    //isEdit = false;
                    //loadgrandtotal();
                    //var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);


                    //self.ContractAdjustmentModel.AgentCode(agent.AgentId);
                    //self.ContractAdjustmentModel.AgentName(agent.FullName);

                    //self.ContractAdjustmentModel.AgentData(agent);

                    //var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    //self.ContractAdjustmentModel.LotDescription(lot.LotDescription);
                    //self.ContractAdjustmentModel.Lot(lot.Id + '_' + lot.Key);
                    //self.ContractAdjustmentModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);
                    //self.ContractAdjustmentModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    //self.ContractAdjustmentModel.PaymentPlanCode(data.PaymentPlanCode);
                    //self.ContractAdjustmentModel.CollectorCode(data.CollectorDetailCode);
                    //self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    //self.ContractAdjustmentModel.CoDate(app.utils.formatDate(data.CoDate));
                    //self.ContractAdjustmentModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    //self.ContractAdjustmentModel.ContractAdjustmentType(data.ContractAdjustmentType.Id + '_' + data.ContractAdjustmentType.Key);
                    //self.ContractAdjustmentModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);

                    //EnableContractAdjustmentButtons(data.ContractAdjustmentTypeName);

                    //self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(self.ContractAdjustmentModel.ContractDate()));
                    //self.ContractAdjustmentModel.CoDate(app.utils.formatDate(self.ContractAdjustmentModel.CoDate()));

                    ////if (contractAdjustmentType == 'Change Lot Location') {
                    ////    GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.StartDate);
                    ////} else {
                    ////    GeneratePaymentTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.ContractDate, data.DueDate, data.ContractEntry.Id + '_' + data.ContractEntry.Key);

                    ////}

                    ////if (contractAdjustmentType == 'Change Lot Location') {
                    ////    GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.StartDate, 0);
                    ////    loadgrandtotal();
                    ////} else {
                    ////    GenerateTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.ContractEntry.Id + '_' + data.ContractEntry.Key, data.DueDate, data.ContractAdjustmentTypeName);
                    ////    loadgrandtotal();
                    ////}

                    //var discountOne = data.DiscountOne;
                    //var discountTwo = data.DiscountTwo
                    //var mcfPercent = data.McfPercent;
                    //var vatPercent = data.VatPercent;

                    //var netTotalPriceOne = lot.TotalPrice - lot.InventoryDiscount;
                    //var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

                    //var mcfReserved = netTotalPriceOne * mcfPercent;
                    //var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    //var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    //var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    //var vatAccrued = vatA;
                    //var vatAccruedTwo = vatB;


                    //var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;

                    //var totalprice = lot.TotalPrice;
                    //var inventoryDiscount = lot.InventoryDiscount;
                    // #endregion
                    self.ContractAdjustmentModel.IsVisibleContract(true);
                    app.utils.inheritDataModel(data, self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
                    isEdit = false;
                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);
                    self.ContractAdjustmentModel.AgentCode(agent.AgentId);
                    self.ContractAdjustmentModel.AgentName(agent.FullName);

                    self.ContractAdjustmentModel.AgentData(agent);

                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractAdjustmentModel.LotDescription(lot.LotDescription);
                    self.ContractAdjustmentModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractAdjustmentModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);
                    self.ContractAdjustmentModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    self.ContractAdjustmentModel.PaymentPlanCode(data.PaymentPlanCode);
                    self.ContractAdjustmentModel.CollectorCode(data.CollectorDetailCode);
                    self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractAdjustmentModel.CoDate(app.utils.formatDate(data.CoDate));
                    self.ContractAdjustmentModel.ContractEntry(data.ContractEntry.Id + '_' + data.ContractEntry.Key);
                    self.ContractAdjustmentModel.ContractAdjustmentType(data.ContractAdjustmentType.Id + '_' + data.ContractAdjustmentType.Key);
                    self.ContractAdjustmentModel.Prospect(data.Prospect.Id + '_' + data.Prospect.Key);
                    EnableContractAdjustmentButtons(data.ContractAdjustmentTypeName);

                    self.ContractAdjustmentModel.ContractDate(app.utils.formatDate(self.ContractAdjustmentModel.ContractDate()));
                    self.ContractAdjustmentModel.CoDate(app.utils.formatDate(self.ContractAdjustmentModel.CoDate()));

                    //if (contractAdjustmentType == 'Change Lot Location') {
                    //    GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.StartDate);
                    //} else {
                    //    GeneratePaymentTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPrice, data.ContractDate, data.DueDate, data.ContractEntry.Id + '_' + data.ContractEntry.Key);

                    //}

                    loadgrandtotal();

                    //var discountOne = self.ContractAdjustmentModel.DiscountOne();
                    //var discountTwo = self.ContractAdjustmentModel.DiscountTwo();
                    //var mcfPercent = self.ContractAdjustmentModel.McfPercent();
                    //var vatPercent = self.ContractAdjustmentModel.VatPercent();

                    var discountOne = data.DiscountOne;
                    var discountTwo = data.DiscountTwo
                    var mcfPercent = data.McfPercent;
                    var vatPercent = data.VatPercent;

                    var netTotalPriceOne = lot.TotalPrice - lot.InventoryDiscount;
                    var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

                    var mcfReserved = netTotalPriceOne * mcfPercent;
                    var mcfReservedTwo = netTotalPriceTwo * mcfPercent;

                    var vatA = (netTotalPriceOne - mcfReserved) / ((vatPercent) + 1) * (vatPercent);
                    var vatB = (netTotalPriceTwo - mcfReservedTwo) / ((vatPercent) + 1) * (vatPercent);

                    var vatAccrued = vatA;
                    var vatAccruedTwo = vatB;


                    var lotListPrice = netTotalPriceTwo - mcfReservedTwo - vatAccruedTwo;

                    var totalprice = lot.TotalPrice;
                    var inventoryDiscount = lot.InventoryDiscount;

                    self.ContractAdjustmentModel.PaymentTermDetails([]);
                    self.ContractAdjustmentModel.BillingDetails([]);

                    if (contractAdjustmentType == 'Change Lot Location') {

                        //GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.StartDate, 0);
                        //GenerateTermAndBillingDetailsChangeLotLocation(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, netTotalPriceTwo, data.StartDate, 0);
                        GetPaymentTermAndBillingDetails(data);

                        loadgrandtotal();
                    } else if (contractAdjustmentType == 'Restructure') {
                        //console.log(data.NetTotalPriceTwo);
                        //GenerateTermAndBillingDetailsRestructure(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, netTotalPriceTwo, data.ContractDate, 0);
                        GetPaymentTermAndBillingDetails(data);
                        loadgrandtotal();
                    }
                    else {
                        GenerateTermAndBillingDetails(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key, data.NetTotalPriceTwo, data.ContractEntry.Id + '_' + data.ContractEntry.Key, data.DueDate, data.ContractAdjustmentTypeName);
                        loadgrandtotal();
                    }
                    loadgrandtotal();

                    //var lotListPrice = self.ContractAdjustmentModel.NetTotalPriceTwo() - self.ContractAdjustmentModel.McfReserved() - self.ContractAdjustmentModel.VatAccrued();
                    //var mcfReserved = self.ContractAdjustmentModel.McfReserved();
                    //var vatAccrued = self.ContractAdjustmentModel.VatAccrued();
                    //var discountOne = self.ContractAdjustmentModel.DiscountOne();
                    //var discountTwo = self.ContractAdjustmentModel.DiscountTwo();

                    //var netTotalPriceOne = self.ContractAdjustmentModel.NetTotalPriceOne();
                    //var netTotalPriceTwo = netTotalPriceOne - (discountOne + discountTwo);

                    //var totalprice = self.ContractAdjustmentModel.TotalPriceAmount();
                    //var inventoryDiscount = self.ContractAdjustmentModel.InventoryDiscount();


                    self.ContractAdjustmentModel.TotalPriceAmount(totalprice.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.InventoryDiscount(inventoryDiscount.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.DiscountOne(discountOne.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.DiscountTwo(discountTwo.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                    self.ContractAdjustmentModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));
                    //$('#ContractAdjustmentModal').modal('show');

                    self.ContractAdjustmentModel.IsRestructureEnabled(false);
                    self.ContractAdjustmentModel.IsChangeDueDateEnabled(false);
                    self.ContractAdjustmentModel.IsTransferOfRightsEnabled(false);
                    self.ContractAdjustmentModel.IsCancellationEnabled(false);
                    self.ContractAdjustmentModel.IsReinstatementEnabled(false);
                    self.ContractAdjustmentModel.IsChangeLotLocationEnabled(false);

                    app.dialog.load('Contract Entry Form', '#ContractAdjustmentDialog', viewportWidth, viewportHeight);

                }
            });
        }

        function DeleteContractAdjustment(data) {
            if (confirm('Are you sure you want to remove ' + data.PurchaseAgreementNumber + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteContractAdjustment',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Contract Adjustment Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ContractDataTable.fnReloadAjax();
                    }

                });
            }
        }
        //#endregion

        function CancelContractAdjustment() {
            //$('#ContractAdjustmentModal').modal('hide');

            app.dialog.close('#ContractAdjustmentDialog');
            app.utils.clearDataModel(self.ContractAdjustmentModel, self.ContractAdjustmentModel.ExceptionList);
            self.ContractAdjustmentModel.errors.showAllMessages(false);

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

        function GetDebitMemoEntryNumber() {
            app.utils.ajax({
                url: '../../api/Reference/GetDebitMemoByContractAdjustment',
                type: 'GET',
                async: false,
                data: { contractAdjustment: self.ContractAdjustmentModel.Id() + '_' + self.ContractAdjustmentModel.Key() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.DebitMemoEntryModel.TransactionNumber(data.TransactionNumber);
                } else {
                    self.DebitMemoEntryModel.TransactionNumber('System Generated');
                }

            });
        }

        function GetCreditMemoEntryNumber() {
            app.utils.ajax({
                url: '../../api/Reference/GetCreditMemoByContractAdjustment',
                type: 'GET',
                async: false,
                data: { contractAdjustment: self.ContractAdjustmentModel.Id() + '_' + self.ContractAdjustmentModel.Key() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.CreditMemoEntryModel.TransactionNumber(data.TransactionNumber);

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
                        self.CreditMemoEntryModel.CreditMemoTypes(mapItem);
                    }
                    else {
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



        function loadgrandtotal() {
            var totalAmount = 0;
            $('.amountInput').each(function () {
                var value = $(this).text();
                totalAmount += app.utils.toFloatNumber(value);
                self.ContractAdjustmentModel.SubtotalAmount(totalAmount.toCurrency(2, '.', ','));

            });
        }

        //function GetMCF(obj) {

        //}
        function GetPaymentPlans() {
            var newCollection = paymentPlanCollection.map(function (element) {
                return { Text: element.Code, Value: element.PaymentPlan.Id + '_' + element.PaymentPlan.Key }
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
            return newCollection.raw();
        }

        function GetPaymentPlanCode() {
            var newCollection = paymentPlanCollection.first(function (element) {
                return { Text: element.Code, Value: element.PaymentPlan.Id + '_' + element.PaymentPlan.Key }
            });
            return element.Code;
        }

        function GetCollectorDetails() {
            var newCollection = CollectorDetailCollection.map(function (element) {
                return { Text: element.Code, Value: element.Id + '_' + element.Key }
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }
        function GetContractAdjustmentTypes() {
            var newCollection = contractAdjustmentTypeCollection.map(function (element) {
                return { Text: element.Name, Value: element.Id + '_' + element.Key }
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }

        function GetSumPreviousPaymentsCreditMemo() {
            if (app.utils.notNullOrUndefined(self.ContractEntryModel.PurchaseAgreementNumber()) &&
                app.utils.notNullOrUndefined(self.ContractEntryModel.Id()) && app.utils.notNullOrUndefined(self.ContractEntryModel.Key())) {
                var contractEntryComposedId = self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key();

                app.utils.ajax({
                    url: '../../api/Reference/GetBillingDetailsBy',
                    type: 'GET',
                    async: false,
                    data: { contractEntry: contractEntryComposedId, type: 'paid' },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        var total = 0;
                        $(data).each(function () {
                            total += data.Amount;
                        });


                    }
                });
            }
        }

        function GenerateTermAndBillingDetails(paymentTerm, netTotalPrice, contractEntry, dueDate, caType) {
            var ntp = app.utils.toFloatNumber(netTotalPrice);
            //Untouched or Unmogeneratediefied Payment Terms and Billing/Invoices
            var paymentTermDetails = null;
            var invoiceHeaders = null;

            //modified Payment Terms and Billing Details for Viewing
            var billingDetails = [];
            var paymentTerms = [];

            
            if (app.utils.notNullOrUndefined(contractEntry)) {
                invoiceHeaders = GetInvoiceHeaders(contractEntry, 1, false);
                paymentTermDetails = GetPaymentTermDetails(contractEntry, false);
            }

            
            var totalMCF = app.utils.toFloatNumber(self.ContractAdjustmentModel.McfReservedTwo());
            var balance = ntp;

            $.each(paymentTermDetails, function (index, element) {
                var detail =
                {
                    Id: element.Id,
                    CompositeKey: element.Key,
                    Amount: ko.observable(element.Amount),
                    AmountString: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                    NumberOfInstallment: ko.observable(element.NumberOfInstallment),
                    InterestRate: ko.observable(element.InterestRate),
                    StartDate: ko.observable(app.utils.formatDate(element.StartDate)),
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
                };
                paymentTerms.push(detail);

                var rate = ((element.InterestRate / 100) / 12);
                var nper = element.NumberOfInstallment;
                var pv = element.Amount;
                var pmt = element.InterestRate === 0 ? (element.Amount / element.NumberOfInstallment) : app.utils.pmt(rate, nper, pv);
                var mcfStart = nper - element.MCFInstallment;
                var isComputeMCF = false;
                var mcf = 0;

                if (element.MCFInstallment > 0 && nper == element.MCFInstallment) {
                    isComputeMCF = true;
                }
                var invoices = new Dinqyjs.Collection(invoiceHeaders).where(function (e) {
                    return e.PaymentTermDetail.Id == element.Id || e.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000';
                }).ascending(function (e) {
                    var date = new Date(e.DueDate);
                    return date;
                }, function (e) {
                    return e.Number;
                });


                if (caType == 'Change Due Date') {
                    GenerateNewDueDate(paymentTerms, invoiceHeaders, ntp, dueDate);
                } else {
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

                            if ((mcfStart > 0 && i >= mcfStart) || isComputeMCF) {
                                mcf = totalMCF / element.MCFInstallment;
                                principal = principal - mcf;
                            }

                            pv = pv - (principal + mcf);
                            balance = mcf == 0 ? balance - principal : balance - (principal + mcf);
                            var assumedBalance = Math.abs(balance);
                            //invoiceDetail.Balance = balance;
                        }

                        if (app.utils.notNullOrUndefined(invoiceDetail)) {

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
                                TransactionTypeCode: ko.observable(transactionTypeCode),
                                MCF: ko.observable(invoiceDetail.MCF),
                                MCFString: ko.observable(invoiceDetail.MCF.toCurrency(2, '.', ','))
                            };
                            console.log(detail);
                            billingDetails.push(detail);
                        }
                    });

                    self.ContractAdjustmentModel.PaymentTermDetails(paymentTerms);
                    self.ContractAdjustmentModel.BillingDetails(billingDetails);
                }
            });

        }


        function GenerateNewDueDate(paymentTerm, invoiceHeaders, ntp, newDueDate) {
            var balance = ntp;
            var billingDetails = [];
            var dueDate = newDueDate;
            var paymentTerms = new Dinqyjs.Collection(paymentTerm).ascending(function (element) {

                var date = new Date(element.StartDate());
                return date;
            });

            $.each(paymentTerms.raw(), function (index, item) {

                var rate = ((item.InterestRate() / 100) / 12);
                var nper = item.NumberOfInstallment();
                var pv = item.Amount();
                var pmt = item.InterestRate() === 0 ? (item.Amount() / item.NumberOfInstallment()) : app.utils.pmt(rate, nper, pv);


                var invoices = new Dinqyjs.Collection(invoiceHeaders).where(function (element) {
                    return element.PaymentTermDetail.Id == item.Id || element.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000';;
                }).ascending(function (element) {
                    var date = new Date(element.DueDate);
                    return date;
                }, function (element) {
                    return element.Number;
                });

                var billingDueDate = new Date();
                $.each(invoices.raw(), function (i, element) {
                    var invoiceDetail = element.InvoiceDetails[0];

                    var amountPaid = app.utils.notNullOrUndefined(invoiceDetail) ? app.utils.toFloatNumber(invoiceDetail.AmountPaid) : 0;

                    var date1 = app.utils.formatDate(element.DueDate);
                    var date2 = app.utils.formatDate(item.StartDate());
                    if (amountPaid == 0 && date1 == date2) {
                        item.StartDate(app.utils.formatDate(dueDate));
                    }
                    var transactionTypeCode;
                    if (element.Remarks == 'Interment Entry') {
                        transactionTypeCode = 'ITR';
                    } else if (element.Source == 'Debit Memo') {
                        transactionTypeCode = 'DM';
                    } else {
                        transactionTypeCode = element.TransactionTypeCode;
                        var interest = pv * rate;
                        var principal = pmt - interest;
                        pv = pv - principal;
                        balance = balance - principal;
                        var assumedBalance = Math.abs(balance);
                    }

                    if (app.utils.notNullOrUndefined(invoiceDetail)) {
                        var detail =
                   {
                       Id: element.Id,
                       CompositeKey: element.Key,
                       ComposedId: element.ComposedId,
                       Number: invoiceDetail.SequenceNumber,
                       DueDate: amountPaid == 0 && element.Source == 'Contract Entry' ? ko.observable(app.utils.formatDate(dueDate)) : ko.observable(app.utils.formatDate(element.DueDate)),
                       Amortization: ko.observable(invoiceDetail.Amount),
                       AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                       Interest: ko.observable(invoiceDetail.Interest),
                       InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                       Principal: ko.observable(invoiceDetail.Principal),
                       PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                       Balance: element.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000' ? ko.observable(invoiceDetail.Amount) : ko.observable(invoiceDetail.Balance),
                       BalanceString: element.PaymentTermDetail.Id == '00000000-0000-0000-0000-000000000000' ? ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')) : ko.observable(assumedBalance.toCurrency(2, '.', ',')),
                       AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                       AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
                       PaymentTermDetailId: ko.observable(element.PaymentTermDetail.Id),
                       PaymentTermDetailKey: ko.observable(element.PaymentTermDetail.Key),
                       ContractEntry: ko.observable(element.ContractEntry),
                            TransactionTypeCode: ko.observable(transactionTypeCode),
                            MCFString: ko.observable(invoiceDetail.MCF.toCurrency(2, '.', ',')),
                   };


                        billingDetails.push(detail);

                        if (amountPaid == 0 && element.Source == 'Contract Entry') {
                            if (item.PaymentPlanBaseName() == 'Monthly') {
                                var date = moment(dueDate).add(item.Interval(), 'months');
                                var endDay = moment(dueDate).add(item.Interval(), 'months').endOf('month').date();
                                var dayOfStartDate = moment(newDueDate).date();

                                if (endDay < dayOfStartDate) {
                                    billingDueDate = moment(date).date(endDay);
                                } else {
                                    billingDueDate = moment(date).date(dayOfStartDate);
                                }


                            } else {
                                billingDueDate = moment(dueDate).add(item.Interval(), 'days');
                            }
                            dueDate = billingDueDate;
                        }
                    }

                });
            });


            self.ContractAdjustmentModel.PaymentTermDetails(paymentTerm);
            self.ContractAdjustmentModel.BillingDetails(billingDetails);
        }


        //Get Invoice Headers using Contract Entry Id & Key
        function GetInvoiceHeaders(sourceId, isPosted, isPaymentTermChanged) {
            var url = isPaymentTermChanged == true ? '../../api/Reference/GetDraftInvoiceHeadersBySource' : '../../api/Reference/GetInvoiceHeadersBySource';
            var item = null;
            app.utils.ajax({
                url: url,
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

        //function GetPaymentTermDetails(sourceId) {
        //    var item = null;
        //    app.utils.ajax({
        //        url: '../../api/Reference/GetPaymentTermDetailByContractEntry',
        //        type: 'GET',
        //        async: false,
        //        data: { contractEntry: sourceId },
        //        dataType: 'json',
        //    }, function (data) {
        //        if (app.utils.notNullOrUndefined(data)) {
        //            item = data;
        //        }
        //    });
        //    return item;
        //}

        function GetPaymentTermDetails(sourceId, isPaymentTermChanged) {

            var url = isPaymentTermChanged == true ? '../../api/Reference/GetPaymentTermDetailByContractAdjustment' : '../../api/Reference/GetPaymentTermDetailByContractEntry';

            var item = null;

            app.utils.ajax({
                url: url = url,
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

        function EnableContractAdjustmentButtons(type) {
            switch (type) {
                case "Restructure":
                    self.ContractAdjustmentModel.IsRestructureEnabled(true);
                    loadgrandtotal();
                    break;
                case "Transfer of Rights":
                    self.ContractAdjustmentModel.IsTransferOfRightsEnabled(true);
                    break;
                case "Change Lot Location":
                    self.ContractAdjustmentModel.IsChangeLotLocationEnabled(true);
                    break;
                case "Contract Cancellation":
                    self.ContractAdjustmentModel.IsCancellationEnabled(true);
                    break;
                case "Reinstatement":
                    self.ContractAdjustmentModel.IsReinstatementEnabled(true);
                    break;
                case "Change Due Date":
                    self.ContractAdjustmentModel.IsChangeDueDateEnabled(true);
                    break;
            }
        }

        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module, module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return module != 'GetLotStatuses' ? element.Code : element.Name;
                }).distinct().map(function (element) { return { Text: element, Value: element } });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    switch (module) {

                        case "GetProjectPaymentPlansWithDetailsByProject":
                            paymentPlanRawList = raw;
                            paymentPlanCollection = collection;
                            break;
                        case "GetCollectorDetails":
                            CollectorDetailList = raw;
                            CollectorDetailCollection = collection;
                            break;
                        case "GetContractAdjustmentTypes":
                            contractAdjustmentTypeList = raw;
                            contractAdjustmentTypeCollection = collection;
                            break;
                    }
                }
                else {
                    switch (module) {

                        case "GetProjectPaymentPlansWithDetailsByProject":
                            paymentPlanRawList = [];
                            break;

                        case "GetCollectorDetails":
                            CollectorDetailList = [];
                            break;
                        case "GetContractAdjustmentTypes":
                            contractAdjustmentTypeList = [];
                            break;
                    }
                }
            }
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
            var invoiceHeaders = GetInvoiceHeaders(self.ContractAdjustmentModel.ContractEntry(), 1, true);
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
                            TransactionTypeCode: ko.observable(transactionTypeCode),
                            MCF: ko.observable(invoiceDetail.MCF),
                            MCFString: invoiceDetail.MCF.toCurrency(2, '.', ','),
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
                    MCFInstallment: element.MCFInstallment,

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

        function GenerateTermAndBillingDetailsChangeLotLocation(paymentTerm, netTotalPrice, contractDate, isForSaving) {
            //modified Payment Terms and Billing Details for Viewing
            loadgrandtotal();
            var billingDetails = [];
            var paymentTerms = [];

            var paymentTermDetails = null;
            paymentTermDetails = GetPaymentTermDetails(self.ContractAdjustmentModel.ContractEntry(), 1);

            var ntp = app.utils.toFloatNumber(netTotalPrice);
            var balanceOriginal = ntp;
            var totalAmountPaid = 0.00;
            var paymentPlanDetails = GetPaymentPlanDetails(paymentTerm);
            var paymentPlanDetailsCollection = new Dinqyjs.Collection(paymentPlanDetails);
            var invoiceHeaders = GetInvoiceHeaders(self.ContractAdjustmentModel.ContractEntry(), 1, true);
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
                            StartDate: ko.observable(app.utils.formatDate(element.StartDate)),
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
                    AmountString: ((element.PercentValue / 100) * ntp).toCurrency(2, '.', ','),
                    NumberOfInstallment: element.NumberOfInstallment,
                    InterestRate: element.InterestRate,
                    Interval: element.Interval,
                    //StartDate: element.StartDate,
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
                        //StartDate: paymentTermDetail.StartDate,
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

            self.ContractAdjustmentModel.PaymentTermDetails(paymentTerms);
            self.ContractAdjustmentModel.BillingDetails(billingDetails);
        }

        function GetPaymentTermAndBillingDetails(data) {
            var billingDetails = [];
            var paymentTerms = [];

            var paymentTermDetails = GetPaymentTermDetails(data.ComposedId, true);
            var invoiceHeaders = GetInvoiceHeaders(data.ComposedId, data.IsPosted, true);

            if (app.utils.notNullOrUndefined(paymentTermDetails) && app.utils.notNullOrUndefined(invoiceHeaders)) {
                var ptds = new Dinqyjs.Collection(paymentTermDetails).ascending(function (element) {
                    return element.DisplayOrder;
                });


                ptds.each(function (element, index) {
                    var paymentTermDetail = {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        Amount: ko.observable(element.Amount.toCurrency(2, '.', ',')),
                        AmountString: ko.observable(element.Amount.toCurrency(2, '.', ',')),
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
                            self.ContractAdjustmentModel.PaymentTermDetails.destroy(this);
                            hasGenerated = false;
                            self.ContractAdjustmentModel.PaymentTermDetails.remove(e);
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
                        }
                    });

                    self.ContractAdjustmentModel.PaymentTermDetails.push(paymentTermDetail);
                });


                var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                    var date = new Date(e.DueDate); //change january 15, 2016
                    return date;
                }, function (e) {
                    return e.Number;
                });


                var totalPayment = invoices.sum(function (e) {
                    return e.DraftInvoiceDetails[0].Principal;
                });

                totalPayment = app.utils.toFloatNumber(totalPayment);

                $.each(invoices.raw(), function (i, item) {
                    var invoiceDetail = item.DraftInvoiceDetails[0];
                    var transactionTypeCode;
                    if (item.Remarks == 'Interment Entry') {
                        transactionTypeCode = 'ITR';
                    } else if (item.Source == 'Debit Memo') {
                        transactionTypeCode = 'DM';
                    } else {
                        transactionTypeCode = item.TransactionTypeCode;

                    }

                    totalPayment = totalPayment - app.utils.toFloatNumber(invoiceDetail.Principal);
                    var assumedBalance = Math.abs(totalPayment);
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
                        PaymentTermDetailId: ko.observable(item.DraftPaymentTermDetail.Id),
                        PaymentTermDetailKey: ko.observable(item.DraftPaymentTermDetail.Key),
                        ContractAdjustment: ko.observable(item.ContractAdjustment),
                        TransactionTypeCode: ko.observable(transactionTypeCode),
                        MCF: ko.observable(invoiceDetail.MCF),
                        MCFString: ko.observable(invoiceDetail.MCF.toCurrency(2, '.', ','))

                    };

                    self.ContractAdjustmentModel.BillingDetails.push(detail);
                });


            }

        }

        function GetList(url, module) {
            var items = [];
            if (module != 'GetLotStatuses' && module != 'GetContractAdjustmentTypes') {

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
            } else if (module == 'GetContractAdjustmentTypes') {
                app.utils.ajax({
                    url: '../../api/Reference/GetReferences',
                    type: 'GET',
                    async: false,
                    dataType: 'json',
                    data: { typeCode: 'C_A_T' },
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

        function ClearInterval(numberOfItems, itemNumber) {
            if (numberOfItems == itemNumber) {
                clearInterval(timer);
                $('#ContractPosting').modal('hide');
                self.ContractDataTable.fnReloadAjax();
            }
        }
        //#endregion

        //#region Data Table

        function InitializeDataTable() {


            self.ContractDataTable = $('#ContractAdjustmentTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetContractAdjustmentsByFilter',
                aoColumns: [
                    { mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'ProspectSurname' },
                    { mDataProp: 'ProspectFirstName' },
                    { mDataProp: 'ProspectMiddleName' },
                    { mDataProp: 'ProspectCode' },
                    { mDataProp: 'ContractAdjustmentType' },
                    { mDataProp: 'DueDateString' },
                    { mDataProp: 'IsPosted' },
                    { mDataProp: 'DatePostedString' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                    { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                    { FilterName: "ProspectMiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                    { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                    { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.ProjectModel.Code()) ? self.ProjectModel.Code() : null },
                    { FilterName: "ContractAdjustmentType", Value: app.utils.notNullOrUndefined(self.QueryModel.ContractAdjustmentType()) ? self.QueryModel.ContractAdjustmentType() : null },
                    { FilterName: "DueDate", Value: app.utils.notNullOrUndefined(self.QueryModel.DueDate()) ? self.QueryModel.DueDate() : null },
                    { FilterName: "Status", Value: app.utils.notNullOrUndefined(self.QueryModel.Status()) ? self.QueryModel.Status() : null },
                    { FilterName: "DatePosted", Value: app.utils.notNullOrUndefined(self.QueryModel.DatePosted()) ? self.QueryModel.DatePosted() : null },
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
                        containerId: 'ContractAdjustmentTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.Delete = function (data) {

                        DeleteContractAdjustment(data);

                    };


                    data.Edit = function (data) {
                        EditContractAdjustment(data);
                    };

                    data.IsPosted = data.IsPosted ? true : false;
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

                    data.ViewContract = function (data) {
                        ViewContract(data);
                    };
                    ko.renderTemplate('ContractAdjustmentTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);