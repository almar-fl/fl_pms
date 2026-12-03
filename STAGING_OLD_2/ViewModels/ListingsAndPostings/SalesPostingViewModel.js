(function (app, $) {


    $(function () {
        var viewModel = {};
        viewModel = new SalesPostingViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.ContractEntryModel);
        ko.attach('ContractEntryModel', viewModel.ContractEntryModel);
        ko.validatedObservable(viewModel.ReservedLotModel);
        ko.attach('ReservedLotModel', viewModel.ReservedLotModel);
        ko.validatedObservable(viewModel.ErrorModel);
        ko.attach('ErrorModel', viewModel.ErrorModel);
        //#endregion

        viewModel.Init();

        $('#paymentTermTable, #billingDetailTable, #orDetailForm').on('hide.bs.collapse show.bs.collapse', function (event) {
            var parent = $(this).prop('id');
            if (event.type == 'hide') {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-down').addClass('glyphicon-chevron-right');
            } else {
                $('a[href="#' + parent + '"]').find('i').removeClass('glyphicon-chevron-right').addClass('glyphicon-chevron-down');

            }
        });
    });
    var viewportWidth = 900;
    var viewportHeight = $(window).height();

    var SalesPostingViewModel = function () {

        //#region -- Variable Declarations --

        var self = this;


        var paymentPlanRawList = [];
        var paymentPlanCollection;

        var collectorDetailList = [];
        var collectorDetailCollection;

        var paymentModeRawList = [];
        var paymentModeCollection;

        var isLotDataLoaded = false;

        var errorsInPost = null;
        var timer;
        var items = 0;

        var isEdit = false;
        var isFirstLoad = false;

        var currentPaymentPlan;

        //#endregion

        //#region -- Models --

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

                    //$('#PostingModal').modal('show');


                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);

                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {

                        var data = $(this).val();
                        var dataArr = data.split('|');
                        var value = {
                            Id: dataArr[0].split('_')[0],
                            Key: dataArr[0].split('_')[1],
                            Type: dataArr[1]
                        };
                        selected.push(value);
                    });


                    selectedItemsCount = selected.length;
                    $.each(selected, function (index, element) {
                        app.utils.ajax({
                            url: '../../api/Reference/PostSales',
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

                                if (count === selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Successfully Posted', response.Message);
                                    self.ContractDataTable.fnReloadAjax();
                                }
                            }
                        });
                    });


                } else {
                    //alert('No Selected Item');

                    messageModel.Notify('warning', 'No Selected Items', '<ul><li>No Selected Message</li></ul>');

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
            SalesType: ko.observable(),
            LotDescription: ko.observable(),
            SalesTypes: ko.observableArray([{ Text: "Contract", Value: "Contract" },
            { Text: "Reservation", Value: "Reservation" }
            ]),
            PostStatus: ko.observable(),
            PostStatuses: ko.observableArray([{ Text: "Unposted", Value: "False" },
            { Text: "Posted", Value: "True" }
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
                'IsView', 'EnableInputs',
                'Prospects',
                'Agents',
                'Lots'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            LotDescription: ko.observable().extend({ required: true }),
            ProspectFirstName: ko.observable(),
            ProspectSurname: ko.observable(),
            ProspectMiddleName: ko.observable(),
            ProspectName: ko.observable(),
            ProspectCode: ko.observable().extend({ required: true }),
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
                        url: '../../api/Reference/GetProspectsByProspectName',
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
                            query: searchTerm,
                            scOnly: true,
                            agentLevel: null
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
            ContractDate: ko.observable().extend({ required: true }),
            CoDate: ko.observable(),
            NetTotalPriceOne: ko.observable(),
            NetTotalPriceTwo: ko.observable(),
            Remarks: ko.observable(),
            PaymentPlan: ko.observable(),
            PaymentPlans: ko.observableArray(),
            PaymentPlanDescription: ko.observable(),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observable(),
            IsPosted: ko.observable(false),
            IsCancelled: ko.observable(false),
            NetTotalPrice: ko.observable(),
            PaymentTermDetails: ko.observableArray(),
            BillingDetails: ko.observableArray(),
            ContractEntryIsEdit: ko.observable(false),
            IsView: ko.observable(false),
            IsCreate: ko.observable(false),
            IsContractAdjustment: ko.observable(false),
            EnableInputs: ko.observable(true),
            Save: function () {
                SaveContractEntry();
            },
            Cancel: function () {
                CancelContractEntry();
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
                'ReservedLotIsEdit'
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
            LotPrice: ko.observable(),
            Prospect: ko.observable(),
            ProspectData: ko.observable(),
            AgentirstName: ko.observable(),
            AgentSurname: ko.observable(),
            AgentMiddleName: ko.observable(),
            AgentName: ko.observable().extend({ required: true }),
            AgentCode: ko.observable(),
            AgentLevelCode: ko.observable(),
            Agent: ko.observable(),
            AgentData: ko.observable(),
            Agents: function (searchTerm, callback) {

                if (app.utils.notNullOrUndefined(searchTerm)) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetAgentsByAgentName',
                        data: {
                            query: searchTerm,
                            scOnly: true,
                            agentLevel: null
                        }

                    }).done(callback);

                }
            },
            ReservationTransactionNumber: ko.observable(),
            ReservationTransactionDate: ko.observable().extend({ require: true }),
            ExpirationDate: ko.observable(),
            Remarks: ko.observable(),
            NumberOfHoldDays: ko.observable(),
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

        //#endregion

        //#region -- Init Function --
        self.Init = function () {

            isFirstLoad = true;

            InitializeDropDowns('GetProjectPaymentPlansWithDetailsByProject');

            InitializeDropDowns('GetCollectorDetails');
            InitializeDropDowns('GetPaymentModes');


            InitializeDataTable();

        };
        //#endregion

        //#region -- Functions --


        function EditItem(data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data.SalesType === 'Reservation') {
                    EditReservedLot(data);
                    self.ReservedLotModel.IsView(false);
                } else {
                    EditContractEntry(data);
                }
            }
        }
        function ViewItem(data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data.SalesType === 'Reservation') {
                    EditReservedLot(data);
                    self.ReservedLotModel.IsView(true);
                } else {
                    ViewContractEntry(data);
                }
            }
        }
        function DeleteItem(data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data.SalesType === 'Reservation') {
                    CancelReservedLot(data);
                } else {
                    DeleteContractEntry(data);
                }
            }
        }

        function SaveContractEntry() {
            var url;
            if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryModel.ContractEntryIsEdit() == false) {
                url = '../../api/Reference/CreateDraftContractEntry';
            } else if (self.ContractEntryModel.IsPosted() == false && self.ContractEntryModel.ContractEntryIsEdit()) {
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

                            $('#ContractEntryModal').modal('hide');
                            self.ContractEntryModel.IsCreate(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                        }

                    }
                });
            } else
                self.ContractEntryModel.errors.showAllMessages();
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

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Contract- Posting', response.Message);
                        if (response.IsSuccess) {

                            $('#ContractEntryModal').modal('hide');
                            self.ContractEntryModel.IsCreate(false);
                            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                        }

                    }
                });
            } else {
                self.ContractEntryModel.errors.showAllMessages();
            }

        }
        function EditContractEntry(obj) {
            var url;
            if (obj.IsPosted) {
                self.ContractEntryModel.IsView(false);
                self.ContractEntryModel.ContractEntryIsEdit(true);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(true);
                url = '../../api/Reference/GetContractEntry';


            } else {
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
                data: { id: obj.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                    //$('#ContractEntryModal').modal('show');
                    app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);
                    isEdit = true;
                    var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                    self.ContractEntryModel.ProspectCode(prospect.ProspectId);
                    self.ContractEntryModel.ProspectFirstName(prospect.FirstName);
                    self.ContractEntryModel.ProspectMiddleName(prospect.MiddleName);
                    self.ContractEntryModel.ProspectSurname(prospect.Surname);
                    self.ContractEntryModel.ProspectName(prospect.FullName);

                    self.ContractEntryModel.ProspectData(prospect);

                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);


                    self.ContractEntryModel.AgentCode(agent.AgentId);
                    self.ContractEntryModel.AgentName(agent.FullName);

                    self.ContractEntryModel.AgentData(agent);

                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractEntryModel.LotDescription(lot.LotDescription);
                    self.ContractEntryModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
                    self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
                    self.ContractEntryModel.NetTotalPrice(lot.NetTotalPrice);
                    self.ContractEntryModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractEntryModel.CoDate(app.utils.formatDate(data.CoDate));

                    self.ContractEntryModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);
                    //console.log('Pasok - Phase 3 pP');

                    self.ContractEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);

                    //console.log('Pasok - Phase 4 CD');
                    currentPaymentPlan = data.PaymentPlan.Id + '_' + data.PaymentPlan.Key;

                    self.ContractEntryModel.NetTotalPrice(data.NetTotalPrice);

                    //*** OLD
                    //var lotListPrice = self.ContractEntryModel.NetTotalPrice() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
                    //var mcfReserved = self.ContractEntryModel.McfReserved();
                    //var vatAccrued = self.ContractEntryModel.VatAccrued();
                    //var salesDiscountVal = self.ContractEntryModel.SalesDiscount();

                    //var totalprice = self.ContractEntryModel.TotalPriceAmount();
                    //var inventoryDiscount = self.ContractEntryModel.InventoryDiscount();
                    //var netTotalPrice = self.ContractEntryModel.NetTotalPrice();
                    //****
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
                    self.ContractEntryModel.SalesDiscount(salesDiscountVal.toCurrency(2, '.', ','));
                    self.ContractEntryModel.McfReserved(mcfReserved.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccrued(vatAccrued.toCurrency(2, '.', ','));
                    self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                    self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                    self.ContractEntryModel.NetTotalPrice(netTotalPrice.toCurrency(2, '.', ','));

                    GeneratePaymentTermAndBillingDetails(currentPaymentPlan, netTotalPrice, self.ContractEntryModel.ContractDate(), data.ComposedId);

                }
            });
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
                        MCFInstallment: ko.observable(element.MCFInstallment),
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
                        MCF: ko.observable(element.MCF.toCurrency(2, '.', ',')),
                        ContractEntry: ko.observable(element.ContractEntry),
                        TransactionTypeCode: ko.observable(element.TransactionTypeCode)
                    };


                    billingDetails.push(detail);
                });


                self.ContractEntryModel.PaymentTermDetails(paymentTerms);
                self.ContractEntryModel.BillingDetails(billingDetails);
            });
        }


        function ViewContractEntry(obj) {
            isLotDataLoaded = false;
            var url;
            if (obj.IsPosted) {
                self.ContractEntryModel.IsView(true);
                self.ContractEntryModel.ContractEntryIsEdit(false);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(false);
                url = '../../api/Reference/GetContractEntryByPurchaseAgreementNumber';
            } else {
                self.ContractEntryModel.IsView(true);
                self.ContractEntryModel.ContractEntryIsEdit(false);
                self.ContractEntryModel.IsCreate(false);
                self.ContractEntryModel.IsContractAdjustment(false);

                url = '../../api/Reference/GetDraftContractEntryByPurchaseAgreementNumber';
            }


            self.ContractEntryModel.EnableInputs(EnableDisableInput(true, false));
            app.utils.ajax({
                url: url,
                type: 'GET',
                async: true,
                data: { paNumber: obj.PurchaseAgreementNumber },
                dataType: 'json'
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
                    //$('#ContractEntryModal').modal('show');
                    app.dialog.load('Contract Entry Form', '#ContractEntryDialog', viewportWidth, viewportHeight);

                    isEdit = false;


                    self.ContractEntryModel.MaintenanceCareFundDetail(data.MaintenanceCareFundDetail);
                    self.ContractEntryModel.TaxSetup(data.TaxSetup);

                    //var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);

                    self.ContractEntryModel.ProspectCode(data.ProspectCode);
                    self.ContractEntryModel.ProspectFirstName(data.ProspectFirstName);
                    self.ContractEntryModel.ProspectMiddleName(data.ProspectMiddleName);
                    self.ContractEntryModel.ProspectSurname(data.ProspectSurname);
                    self.ContractEntryModel.ProspectName(data.ProspectName);

                    //self.ContractEntryModel.ProspectData(prospect);

                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);


                    self.ContractEntryModel.AgentCode(agent.AgentId);
                    self.ContractEntryModel.AgentName(agent.FullName);

                    self.ContractEntryModel.AgentData(agent);

                    var lot = GetLot(data.Lot.Id + '_' + data.Lot.Key);
                    self.ContractEntryModel.LotDescription(lot.LotDescription);
                    self.ContractEntryModel.Lot(lot.Id + '_' + lot.Key);
                    self.ContractEntryModel.PaymentPlans(GetPaymentPlans());
                    self.ContractEntryModel.CollectorDetails(GetCollectorDetails());
                    self.ContractEntryModel.NetTotalPrice(lot.NetTotalPrice);
                    self.ContractEntryModel.ContractDate(app.utils.formatDate(data.ContractDate));
                    self.ContractEntryModel.CoDate(app.utils.formatDate(data.CoDate));

                    self.ContractEntryModel.PaymentPlan(data.PaymentPlan.Id + '_' + data.PaymentPlan.Key);
                    //console.log('Pasok - Phase 3 pP');

                    self.ContractEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);

                    //console.log('Pasok - Phase 4 CD');
                    currentPaymentPlan = data.PaymentPlan.Id + '_' + data.PaymentPlan.Key;

                    self.ContractEntryModel.NetTotalPriceOne(data.NetTotalPriceOne);



                    // ****** OLD
                    //var lotListPrice = self.ContractEntryModel.NetTotalPriceTwo() - self.ContractEntryModel.McfReserved() - self.ContractEntryModel.VatAccrued();
                    //var mcfReserved = self.ContractEntryModel.McfReserved();
                    //var vatAccrued = self.ContractEntryModel.VatAccrued();
                    //var salesDiscountVal = self.ContractEntryModel.DiscountOne();
                    //var discountTwo = self.ContractEntryModel.DiscountTwo();
                    //var netTotalPriceOne = self.ContractEntryModel.NetTotalPriceOne();
                    //var netTotalPriceTwo = self.ContractEntryModel.NetTotalPriceTwo();

                    //var totalprice = self.ContractEntryModel.TotalPriceAmount();
                    //var inventoryDiscount = self.ContractEntryModel.InventoryDiscount();
                    //********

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


                    //console.log(netTotalPrice);
                    isLotDataLoaded = true;
                    GenerateTermAndBillingDetails(currentPaymentPlan, netTotalPriceTwo, self.ContractEntryModel.ContractDate(), data.ComposedId, data.isPosted);

                }
            });
        }
        function DeleteContractEntry(data) {
            if (confirm('Are you sure you want to remove ' + data.PurchaseAgreementNumber + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteDraftContractEntry',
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
        function CancelContractEntry() {
            //$('#ContractEntryModal').modal('hide');

            app.dialog.close('#ContractEntryDialog');

            app.utils.clearDataModel(self.ContractEntryModel, self.ContractEntryModel.ExceptionList);
            self.ContractEntryModel.errors.showAllMessages(false);
        }


        function ReserveLot(data) {
            $('#ReservedLotModal').modal('show');
            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
            self.ReservedLotModel.errors.showAllMessages(false);
            self.ReservedLotModel.ReservedLotIsEdit(false);
            self.ReservedLotModel.Lot(data.Id + '_' + data.Key);
            self.ReservedLotModel.LotDescription(data.LotDescription);
            self.ReservedLotModel.LotPrice(data.NetTotalPrice);
            self.ReservedLotModel.ProspectName(undefined);
            self.ReservedLotModel.ProspectCode(undefined);
            self.ReservedLotModel.ProspectData(undefined);
            self.ReservedLotModel.ReservationTransactionDate(moment().format('MM/DD/YYYY'));
            self.ReservedLotModel.PaymentModes(GetPaymentModes());
            self.ReservedLotModel.OrDate(moment().format('MM/DD/YYYY'));

        }
        function SaveReservedLot() {
            if (self.ReservedLotModel.isValid()) {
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

                            $('#ReservedLotModal').modal('hide');
                            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
                            self.ContractDataTable.fnReloadAjax();
                            self.ReservedLotModel.HeldLotIsEdit(false);

                            self.ReservedLotModel.errors.showAllMessages(false);
                        }

                    }
                });
            } else {
                self.ReservedLotModel.errors.showAllMessages();
            }
        }

        function EditReservedLot(obj) {
            app.utils.ajax({
                url: '../../api/Reference/GetReservedLotById',
                type: 'GET',
                async: true,
                data: { id: obj.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.ReservedLotModel, self.ReservedLotModel.ExceptionList);

                    self.ReservedLotModel.ReservationTransactionDate(app.utils.formatDate(data.ReservationTransactionDate));
                    self.ReservedLotModel.ExpirationDate(app.utils.formatDate(data.ExpirationDate));

                    $('#ReservedLotModal').modal('show');

                    self.ReservedLotModel.ReservedLotIsEdit(true);
                    var prospect = GetProspect(data.Prospect.Id + '_' + data.Prospect.Key);
                    //self.ReservedLotModel.ProspectData(prospect);

                    self.ReservedLotModel.ProspectCode(prospect.ProspectId);
                    self.ReservedLotModel.ProspectFirstName(prospect.FirstName);
                    self.ReservedLotModel.ProspectMiddleName(prospect.MiddleName);
                    self.ReservedLotModel.ProspectSurname(prospect.Surname);
                    self.ReservedLotModel.ProspectName(prospect.FullName);

                    var agent = GetAgent(data.Agent.Id + '_' + data.Agent.Key);
                    self.ReservedLotModel.AgentData(agent);
                    self.ReservedLotModel.AgentCode(agent.AgentId);
                    self.ReservedLotModel.AgentLevelCode(agent.AgentLevelCode);

                    self.ReservedLotModel.AgentName(agent.FullName);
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
                data: { id: obj.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    self.ReservedLotModel.OrNumber(data.OrNumber);
                    self.ReservedLotModel.OrDate(app.utils.formatDate(data.OrDate));
                    self.ReservedLotModel.PaymentModes(GetPaymentModes());
                    self.ReservedLotModel.AmountPaid(data.AmountPaid);
                    self.ReservedLotModel.OrRemarks(data.Remarks);
                    self.ReservedLotModel.PaymentMode(data.PaymentMode.Id + '_' + data.PaymentMode.Key);




                }
            });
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
                        self.ContractDataTable.fnReloadAjax();
                    }

                });
            }
        }
        function CloseReservedLotDialog() {

            $('#ReservedLotModal').modal('hide');
            app.utils.clearDataModel(self.ReservedLotModel, self.ReservedLotModel.ExceptionList);
        }


        function GetPaymentPlanDetails(paymentPlan) {
            var currentPaymentPlan = paymentPlanCollection.first(function (element) {
                return element.PaymentPlan.Id === ParseId(paymentPlan) && element.PaymentPlan.Key === ParseKey(paymentPlan);
            });
            return currentPaymentPlan.PaymentPlanDetails;
        }

        function GenerateTermAndBillingDetails(paymentTerm, netTotalPrice, contractDate, contractEntry, isPosted) {
            if (!isLotDataLoaded) return;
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
                        StartDate: ko.observable(app.utils.formatDate(element.StartDate)),
                        PaymentPlanDetailBaseId: ko.observable(element.PaymentPlanBase.Id),
                        PaymentPlanDetailBaseKey: ko.observable(element.PaymentPlanBase.Key),
                        PaymentPlanDetailBaseName: ko.observable(element.PaymentPlanBaseName),
                        //PaymentPlanDetailId: ko.observable(element.PaymentPlanDetail.Id),
                        //PaymentPlanDetailKey: ko.observable(element.PaymentPlanDetail.Key),
                        PaymentPlanDetail: app.utils.notNullOrUndefined(element.PaymentPlan) ? ko.observable(element.PaymentPlan.Id + '_' + element.PaymentPlan.Key) : ko.observable(null),
                        PaymentPlanDetailId: app.utils.notNullOrUndefined(element.PaymentPlan) ? ko.observable(element.PaymentPlan.Id) : ko.observable(null),
                        PaymentPlanDetailKey: app.utils.notNullOrUndefined(element.PaymentPlan) ? ko.observable(element.PaymentPlan.Key) : ko.observable(null),

                        PaymentPlanDetailTransactionTypeCode: ko.observable(element.TransactionTypeCode),
                        TransactionType: ko.observable(element.TransactionType.Id + '_' + element.TransactionType.Key),
                        TransactionTypeId: ko.observable(element.TransactionType.Id),
                        TransactionTypeKey: ko.observable(element.TransactionType.Key),
                        MCFInstallment: ko.observable(element.MCFInstallment)

                    };


                    paymentTerms.push(detail);
                });

                var invoices = new Dinqyjs.Collection(invoiceHeaders).ascending(function (e) {
                    var date = new Date(e.DueDate); //change january 15, 2016
                    return date;
                }, function (e) {
                    return e.Number;
                });

                var totalPayment = invoices.sum(function (e) {
                    return e.InvoiceDetails[0].Principal;
                });

                totalPayment = app.utils.toFloatNumber(totalPayment);

                $.each(invoiceHeaders, function (index, element) {

                    var invoiceDetail = element.InvoiceDetails[0];
                    //invoiceDetail.Balance = 0;
                    totalPayment = totalPayment - app.utils.toFloatNumber(invoiceDetail.Principal);
                    var assumedBalance = Math.abs(totalPayment);
                    var detail =
                    {
                        Id: element.Id,
                        CompositeKey: element.Key,
                        ComposedId: element.ComposedId,
                        Number: invoiceDetail.SequenceNumber,
                        DueDate: ko.observable(app.utils.formatDate(element.DueDate)),
                        Amortization: ko.observable(invoiceDetail.Amount),
                        AmortizationString: ko.observable(invoiceDetail.Amount.toCurrency(2, '.', ',')),
                        Interest: ko.observable(element.Interest),
                        InterestString: ko.observable(invoiceDetail.Interest.toCurrency(2, '.', ',')),
                        MCF: ko.observable(invoiceDetail.MCF),
                        MCFString: ko.observable(invoiceDetail.MCF.toCurrency(2, '.', ',')),
                        Principal: ko.observable(invoiceDetail.Principal),
                        PrincipalString: ko.observable(invoiceDetail.Principal.toCurrency(2, '.', ',')),
                        Balance: ko.observable(invoiceDetail.Balance),
                        BalanceString: ko.observable(assumedBalance.toCurrency(2, '.', ',')),
                        //BalanceString: ko.observable(invoiceDetail.Balance.toCurrency(2, '.', ',')),
                        AmountPaid: ko.observable(invoiceDetail.AmountPaid),
                        AmountPaidString: ko.observable(invoiceDetail.AmountPaid.toCurrency(2, '.', ',')),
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
                    var paymentTermDetail = {
                        Id: UUID.generate(),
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
                        DisplayOrder: element.DisplayOrder,
                        MCFInstallment: element.MCFInstallment
                    }
                    console.log(element);
                    if (firstItem === 1) {
                        paymentTermDetail.StartDate = ko.observable(contractDate);
                    } else {



                        var date = lastDate;

                        var endDateOfTheMonth = moment(date).clone().endOf('month').date();;

                        switch (element.PaymentPlanBaseName) {
                            case "Daily":
                                paymentTermDetail.StartDate = ko.observable(endDateOfTheMonth === moment(date).date() ? moment(date).startOf('month') : moment(date).add(1, 'days'));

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
                        var interest = balance * rate;
                        var principal = pmt - interest;

                        var amountPaid = 0.00;
                        var billingDetail = {
                            Id: UUID.generate(),
                            CompositeKey: moment().format('YYYYMMDD'),
                            Number: x + 1,
                            TransactionTypeCode: element.TransactionTypeCode,
                            Amortization: pmt,
                            AmortizationString: pmt.toCurrency(2, '.', ','),
                            Balance: balance,
                            BalanceString: balance.toCurrency(2, '.', ','),
                            Interest: interest,
                            InterestString: interest.toCurrency(2, '.', ','),
                            MCF: 0,
                            MCFString: amountPaid.toCurrency(2, '.', ','),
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

                                        var dayOfStartDate = moment(date.StartDate).date();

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

                        billingDetail.DueDate = ko.observable(app.utils.formatDate(billingDueDate));
                        lastDate = billingDueDate;
                        billingDetails.push(billingDetail);

                    }

                    paymentTerms.push(paymentTermDetail);
                    firstItem++;
                });
            }


            var bds = new Dinqyjs.Collection(billingDetails).ascending(function (element) {
                var date = new Date(element.DueDate());
                return date;
            }, function (element) {
                return element.Number;

            });

            self.ContractEntryModel.PaymentTermDetails(paymentTerms);
            self.ContractEntryModel.BillingDetails(bds.raw());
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

        function GetPaymentModes() {
            var newCollection = paymentModeCollection.map(function (element) {
                return { Text: element.Name, Value: element.Id + '_' + element.Key }
            });
            return newCollection.raw();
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


        function GetPaymentPlans() {

            var newCollection = paymentPlanCollection.map(function (element) {
                return { Text: element.Code, Value: element.PaymentPlan.Id + '_' + element.PaymentPlan.Key };
            });


            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();
        }


        function GetCollectorDetails() {
            var newCollection = collectorDetailCollection.map(function (element) {
                return { Text: element.CollectorCode + ' - ' + element.CollectorName, Value: element.ComposedId };
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });


            return newCollection.raw();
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
                            collectorDetailList = raw;
                            collectorDetailCollection = collection;
                            break;
                        case "GetPaymentModes":
                            paymentModeRawList = raw;
                            paymentModeCollection = collection;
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
                        case "GetPaymentModes":
                            paymentModeRawList = [];
                            break;
                    }
                }
            }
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

            self.ContractDataTable.fnReloadAjax();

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

        //#endregion

        //#region -- Data Table Function --

        function InitializeDataTable() {


            self.ContractDataTable = $('#SalesPostingTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetSalesPostingByFilter',
                aoColumns: [
                    { mDataProp: 'ProspectSurname' },
                    { mDataProp: 'ProspectFirstName' },
                    { mDataProp: 'ProspectMiddleName' },
                    { mDataProp: 'ProspectCode' },
                    { mDataProp: 'IsPosted' },
                    { mDataProp: 'DatePostedString' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "ProspectFirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "ProspectSurname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "ProspectMiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "SalesType", Value: app.utils.notNullOrUndefined(self.QueryModel.SalesType()) ? self.QueryModel.SalesType() : null },
                        { FilterName: "DatePosted", Value: app.utils.notNullOrUndefined(self.QueryModel.DatePosted()) ? self.QueryModel.DatePosted() : null },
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
                        containerId: 'SalesPostingTable'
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

                    data.View = function (data) {
                        ViewItem(data);
                    }

                    if (app.utils.notNullOrUndefined(errorsInPost)) {
                        var result = $.grep(errorsInPost, function (e) { return e.Id === data.Id; });

                        if (result.length > 0) {
                            data.ErrorMessage = function () {
                                ErrorMessage(result[0]);
                            }


                            data.ErrorMessageIsVisible = result[0].IsSuccess;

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

                    ko.renderTemplate('SalesPostingTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion

        //#region Subscriptions 


        //#region -- Index Model --

        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="Post"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="Post"]:visible').prop('checked', false); // Checks it
                }

            }

        });


        //#endregion
        //#region -- Contract Entry --

        self.ContractEntryModel.DiscountOne.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())) {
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
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())) {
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

        self.ContractEntryModel.NetTotalPriceTwo.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(self.ContractEntryModel.NetTotalPriceOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountOne())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.DiscountTwo())
                && app.utils.notNullOrUndefined(self.ContractEntryModel.Lot())
                && isLotDataLoaded == true) {

                var ntp1 = self.ContractEntryModel.NetTotalPriceOne();
                var ntp2 = app.utils.toFloatNumber(data);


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

                        self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
                        self.ContractEntryModel.McfPercent(mcfPercent);

                    }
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

                self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                    GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), data, self.ContractEntryModel.ContractDate(), null);

                }
            }
        });

        self.ContractEntryModel.ProspectData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractEntryModel.ProspectName(data.FullName);
                self.ContractEntryModel.Prospect(data.ComposedId);
                self.ContractEntryModel.ProspectCode(data.ProspectId);
            }
        });

        self.ContractEntryModel.AgentData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.ContractEntryModel.AgentName(data.FullName);
                self.ContractEntryModel.AgentCode(data.AgentId);
                self.ContractEntryModel.Agent(data.ComposedId);
                self.ContractEntryModel.AgentLevelCode(data.AgentLevelCode);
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
                var ntp2 = ntp1 - app.utils.toFloatNumber(self.ContractEntryModel.DiscountOne()) - app.utils.toFloatNumber(self.ContractEntryModel.DiscountTwo());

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

                        self.ContractEntryModel.MaintenanceCareFundDetail(mcf.ComposedId);
                        self.ContractEntryModel.McfPercent(mcfPercent);

                    }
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
                self.ContractEntryModel.VatAccrued(vatAccruedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.McfReservedTwo(mcfReservedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.VatAccruedTwo(vatAccruedTwo.toCurrency(2, '.', ','));
                self.ContractEntryModel.LotListPrice(lotListPrice.toCurrency(2, '.', ','));
                self.ContractEntryModel.NetTotalPriceOne(netTotalPriceOne.toCurrency(2, '.', ','));
                self.ContractEntryModel.NetTotalPriceTwo(netTotalPriceTwo.toCurrency(2, '.', ','));


                isLotDataLoaded = true;
            }
        });

        self.ContractEntryModel.ContractDate.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {


                var netTotalPrice = self.ContractEntryModel.NetTotalPriceOne();

                if (app.utils.notNullOrUndefined(netTotalPrice)) {
                    if (netTotalPrice.toString().indexOf(',') === -1) {
                        netTotalPrice = netTotalPrice;
                    } else {
                        netTotalPrice = netTotalPrice.toString().replace(',', '');
                    }


                }
                if (!isEdit) {
                    if (app.utils.notNullOrUndefined(self.ContractEntryModel.PaymentPlan())) {
                        GenerateTermAndBillingDetails(self.ContractEntryModel.PaymentPlan(), netTotalPrice, data, null);

                    }
                }
            }
        });

        self.ContractEntryModel.PaymentPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data) && !app.utils.notNullOrUndefined(data.Key)) {

                var contractEntry = app.utils.notNullOrUndefined(self.ContractEntryModel.Id()) ? self.ContractEntryModel.Id() + '_' + self.ContractEntryModel.Key() : null;

                var netTotalPrice = app.utils.toFloatNumber(self.ContractEntryModel.NetTotalPriceTwo());




                if (!isEdit) {
                    GenerateTermAndBillingDetails(data, netTotalPrice, self.ContractEntryModel.ContractDate(), contractEntry);

                }


                if (data != currentPaymentPlan) {
                    GenerateTermAndBillingDetails(data, netTotalPrice, self.ContractEntryModel.ContractDate(), contractEntry);
                    currentPaymentPlan = data;
                }


                var id = ParseId(data);

                var first = paymentPlanCollection.first(function (element) {
                    return element.PaymentPlan.Id === id;
                });
                console.log(first);
                self.ContractEntryModel.PaymentPlanDescription(first.Description);
            }
        });

        //#endregion
        //#endregion
    };
})(this.app, jQuery);