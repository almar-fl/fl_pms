(function (app, $) {

    //#region Initialization
    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true),
    }

    $(function () {
        var viewModel = {};
        viewModel = new DebitMemoEntryViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.DebitMemoEntryModel);
        ko.attach('DebitMemoEntryModel', viewModel.DebitMemoEntryModel);

        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);
        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var DebitMemoEntryViewModel = function () {

        //#region Declarations

        var self = this;

        //#endregion

        //#region Properties

        //#region Models
        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');
        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');
        self.DebitMemoEntryModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'isValid'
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
            DiscountPercent: ko.observable(),
            TaxPercent: ko.observable(),
            Save: function () {
                SaveItem();
            }
        };

        //#endregion

        //#region Methods
        self.ValidPostingModel = {
            ExceptionList: [
                'ExceptionList',
                'errors',
            ],
            DateFrom: ko.observable(),
            DateTo: ko.observable()
        }

        self.Init = function () {

            SetDefaultValues();
            LoadValidPostingPeriod()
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
                        data: { projectCode: proj, Module: "Debit Memo" },
                        dataType: 'json',
                    }, function (data2) {
                        if (app.utils.notNullOrUndefined(data2)) {
                            if (data2.length > 0) {

                                dt = data2[0];

                                if (dt.StringModules.includes("Debit Memo")) {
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

        self.DebitMemoEntryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.DebitMemoEntryModel.IsPaNumberSearchShown(false);
                self.DebitMemoEntryModel.Prospect(data);
                GetContractEntryByProspect(data);
            }
        });

        self.DebitMemoEntryModel.ContractEntry.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetLotDescription(data);
            }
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

                var discount = self.DebitMemoEntryModel.DiscountPercent();
                var discountSetup = self.DebitMemoEntryModel.DiscountPlan();

                self.DebitMemoEntryModel.Amount(input);
                ComputeTaxAmount(tax, input, taxSetup);
                ComputeDiscountAmount(discount, input, discountSetup);

                ComputeTotalAmount();
            }
        });


        self.DebitMemoEntryModel.DiscountPlan.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetDiscountPlanAmount(data);
            } else {
                var amount = 0;
                self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));
                self.DebitMemoEntryModel.DiscountPercent('');               
            }
        });

        self.DebitMemoEntryModel.TaxSetup.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                GetTaxAmount(data);
            } else {
                var amount = 0;
                self.DebitMemoEntryModel.Tax(amount.toCurrency(2, '.', ','));
                self.DebitMemoEntryModel.TaxPercent('');
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Debit Memo Entry

        function SaveItem() {
            if (self.DebitMemoEntryModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/CreateDebitMemoEntry',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Debit Memo Entry', response.Message);
                        if (response.IsSuccess) {
                            app.utils.clearDataModel(self.DebitMemoEntryModel, self.DebitMemoEntryModel.ExceptionList);
                            self.DebitMemoEntryModel.errors.showAllMessages(false);

                            SetDefaultValues();
                            self.DebitMemoEntryModel.IsPaSelectShown(false);
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {
                self.DebitMemoEntryModel.errors.showAllMessages();

            }
        }

        //#region Association

        function GetDiscountPlans() {
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlansByProject',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var initialValue;

                    var mapItem = $.map(data, function (item) {
                        if (item.Code != 'NA') {
                            return result = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: (item.Id + '_' + item.Key)
                            };
                        } else {
                            initialValue = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: (item.Id + '_' + item.Key)
                            }
                        }
                    });

                    if (mapItem.length > 0) {
                        if (app.utils.notNullOrUndefined(initialValue)) {
                            mapItem.unshift(initialValue);
                        }
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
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
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var initialValue;
                    var mapItem = $.map(data, function (item) {
                        if (item.Code.toUpperCase() != 'VAT') {
                            return result = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: (item.Id + '_' + item.Key)
                            };
                        } else {
                            initialValue = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: (item.Id + '_' + item.Key)
                            };
                        }                       
                    });
                    if (mapItem.length > 0) {
                        if (app.utils.notNullOrUndefined(initialValue)) {
                            mapItem.unshift(initialValue);
                        }
                        //mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.DebitMemoEntryModel.TaxSetups(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.TaxSetups([]);
                    }
                }
            });
        }

        function GetContractEntryByProspect(id) {
            if (app.utils.notNullOrUndefined(id)) {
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
                            GetLotDescription(self.DebitMemoEntryModel.ContractEntry());
                        } else if (mapItem.length > 1) {
                            mapItem.unshift({ Text: 'Choose', Value: undefined });
                            self.DebitMemoEntryModel.Contracts(mapItem);
                            GetLotDescription(self.DebitMemoEntryModel.ContractEntry());
                        } else {
                            self.DebitMemoEntryModel.Contracts([]);
                        }
                    } else {
                        self.DebitMemoEntryModel.Contracts([]);
                    }

                });

            }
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
                            item.CollectorCode;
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
                        self.DebitMemoEntryModel.CollectorDetails(mapItem);
                    }
                    else {
                        self.DebitMemoEntryModel.CollectorDetails([]);
                    }
                }
            });
        }

        function GetLotDescription(id) {

            if (app.utils.notNullOrUndefined(id)) {
                app.utils.ajax({
                    url: '../../api/Reference/GetContractEntry',
                    type: 'GET',
                    async: false,
                    data: { id: id },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {

                        self.DebitMemoEntryModel.LotDescription(data.LotDescription);
                        self.DebitMemoEntryModel.CollectorDetail(data.CollectorDetail.Id + '_' + data.CollectorDetail.Key);
                    }

                });
            } else {
                self.DebitMemoEntryModel.LotDescription('');
            }
        }

        function GetDiscountPlanAmount(id) {
            app.utils.ajax({
                url: '../../api/Reference/GetDiscountPlan',
                type: 'GET',
                async: false,
                data: { id: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var amount = self.DebitMemoEntryModel.Amount();
                    self.DebitMemoEntryModel.DiscountPercent(data.DiscountValue);
                    ComputeDiscountAmount(data.DiscountValue, amount, data.ComposedId);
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
                    self.DebitMemoEntryModel.Tax(amount.toCurrency(2, '.', ','));
                }

            });
        }

        function ComputeTotalAmount() {
            var amount = self.DebitMemoEntryModel.Amount();
            var discount = self.DebitMemoEntryModel.Discount();
            var defaultVal = 0;
            if (app.utils.notNullOrUndefined(amount) && app.utils.notNullOrUndefined(discount)) {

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

            } else {
                self.DebitMemoEntryModel.TotalAmount(defaultVal.toCurrency(2, '.', ','));
            }
        }

        function ComputeTaxAmount(tax, amount, taxSetup) {
            var total = 0;
            if (app.utils.notNullOrUndefined(taxSetup)) {
                var percentage = (parseFloat(tax) / 100).toFixed(2);
                amount = amount.indexOf(',') != -1 ? amount.replace(',', '') : amount;

                total = (parseFloat(amount) / 1.12) * percentage;
            }
            self.DebitMemoEntryModel.Tax(total.toCurrency(2, '.', ','));
        }

        function ComputeDiscountAmount(disc, amount, discountSetup) {
            var total = 0;
            if (app.utils.notNullOrUndefined(discountSetup)) {
                var percentage = (parseFloat(disc) / 100).toFixed(2);
                amount = amount.indexOf(',') != -1 ? amount.replace(',', '') : amount;
                total = parseFloat(amount) * percentage;
            }
            self.DebitMemoEntryModel.Discount(total.toCurrency(2, '.', ','));
            ComputeTotalAmount();
        }

        function SetDefaultValues() {
            GetTaxSetups();
            GetDebitMemoTypes();
            GetDiscountPlans();
            GetCollectors();

            var amount = 0;
            self.DebitMemoEntryModel.Date(moment().format('MM/DD/YYYY'));
            self.DebitMemoEntryModel.DueDate(moment().format('MM/DD/YYYY'));
            self.DebitMemoEntryModel.Amount(amount.toCurrency(2, '.', ','));
            self.DebitMemoEntryModel.Tax(amount.toCurrency(2, '.', ','));
            self.DebitMemoEntryModel.Discount(amount.toCurrency(2, '.', ','));
            self.DebitMemoEntryModel.TotalAmount(amount.toCurrency(2, '.', ','));
            self.DebitMemoEntryModel.IsPaNumberSearchShown(true);
        }


        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.DebitMemoEntryModel.ProspectName, Property: 'FullName' },
                    { UseBinder: true, Binder: self.DebitMemoEntryModel.ProspectId, Property: 'ProspectId' }, { UseBinder: true, Binder: self.DebitMemoEntryModel.Prospect, Property: 'ComposedId' }];
            self.ProspectSelectionModel.Init(data, null);
        }

        function LoadContractEntrySelection(paNumber) {
            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.DebitMemoEntryModel.ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self.DebitMemoEntryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }, { UseBinder: true, Binder: self.DebitMemoEntryModel.ContractEntry, Property: 'ComposedId' }, { UseBinder: true, Binder: self.DebitMemoEntryModel.Prospect, Property: 'Prospect' }, , { UseBinder: true, Binder: self.DebitMemoEntryModel.ProspectId, Property: 'ProspectCode' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }

        //#endregion

        //#endregion

        //#endregion


    };
})(this.app, jQuery);