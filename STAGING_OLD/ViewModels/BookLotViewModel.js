
$(function () {
    var totalSteps = 4;

    var model = new Vue({
        el: '#bookLotModel',
        data: {
            APIURL: pscAPI,
            //APIURL: 'http://localhost:51470/',
            HasAgreedToThePolicy: false,
            LotInfo: {
                NumberOfLots: 0,
                LotDescription: '',
                LotPrice: 0,
                LotPriceFormatted: '',
                DiscountDecimal: 0
            },
            CustomerInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Province: '',
                TownCity: '',
                District: '',
                Barangay: '',
                Street: '',
                EmailAddress: '',
                MobileNo: '',
                DateOfBirth: '',
                Occupation: '',
                CivilStatus: '',
                Gender: '',
                Nationality: '',
                PostalAddressType: '',
                PaymentTermIdKey: undefined
            },
            ErrorModel: {
                IAcceptAndAgreeMessage: '',
                PaymentTermsErrorMessage: '',
                AdvancePaymentErrorMessage: ''
            },
            PaymentTerms: [],
            PaymentTermDetails: [],
            BillingDetails: [],
            AdvancePayment: 0,
            GrandTotal: 0,
            IsValid: true
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            GetLot: function () {
                axios.get(this.APIURL + 'api/Reference/GetLot?id=' + lotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (app.notNullOrUndefined(response.data)) {
                                var totalPrice = response.data.TotalPrice - response.data.InventoryDiscount;

                                this.LotInfo = response.data;
                                this.LotInfo.LotPrice = totalPrice;
                                this.LotInfo.LotPriceFormatted = app.formatNumber(totalPrice, 0);
                            }

                        }
                    });
            },
            GetCustomerInfo: function () {
                axios.get('../../api/Transaction/GetCustomerBy?email=' + un)
                    .then(response => {
                        var data = response.data;
                        if (app.notNullOrUndefined(data)) {
                            this.CustomerInfo = data;
                            var info = this.CustomerInfo;
                            info.DateOfBirth = moment(data.BirthDate).format('L');
                            info.MobileNo = data.MobileNumber;
                        }
                    });
            },
            GetPaymentTerms: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectPaymentPlansBy?projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                                var mapItem = $.map(response.data, function (item) {
                                    return result = {
                                        Text: item.Description,
                                        Value: (item.PaymentPlan.Id + '_' + item.PaymentPlan.Key)
                                    };
                                });

                                mapItem.unshift({ Text: 'Choose', Value: undefined });

                                this.PaymentTerms = mapItem;
                            };
                        }
                    });
            },
            GenerateBillingDetails: function () {
                var paymentPlan = this.CustomerInfo.PaymentTermIdKey;
                var model = this;
                model.BillingDetails = [];
                model.PaymentTermDetails = [];

                if (app.notNullOrUndefined(paymentPlan)) {
                    axios.get(this.APIURL + 'api/Reference/GetPaymentPlanDetailsBy?paymentPlan=' + paymentPlan + '&projectCode=' + pc)
                        .then(response => {
                            var terms = [];
                            $.each(response.data, function (i, v) {
                                terms.push({
                                    Id: app.generateUUID(),
                                    CompositeKey: moment().format('YYYYMMDD'),
                                    PaymentPlanDetailId: v.Id,
                                    PaymentPlanDetailKey: v.Key,
                                    Interval: v.Interval,
                                    Amount: 0,
                                    StartDate: '',
                                    PercentValue: v.PercentValue,
                                    NumberOfInstallment: v.NumberOfInstallment,
                                    InterestRate: v.InterestRate,
                                    PaymentPlanBaseId: v.PaymentPlanBase.Id,
                                    PaymentPlanBaseKey: v.PaymentPlanBase.Key,
                                    TransactionTypeId: v.TransactionType.Id,
                                    TransactionTypeKey: v.TransactionType.Key,
                                    TransactionTypeCode: v.TransactionTypeCode,
                                    PaymentPlanBaseName: v.PaymentPlanBaseName,
                                    DisplayOrder: v.DisplayOrder,
                                    Discount: 0,
                                    DiscountPercent: v.DiscountPercent
                                });

                                model.PaymentTermDetails = terms;
                            });

                            model.GenerateBilling(terms);
                        });
                }

            },
            GenerateBilling: function (terms) {
                var model = this;
                var lotPrice = parseFloat(this.LotInfo.LotPrice);
                var balance = parseFloat(this.LotInfo.LotPrice);
                var discountedPrice = lotPrice;
                var billingDetails = [];
                var total = 0;
                var discount = 0;

                $.each(terms, function (i, v) {
                    var date = new Date();
                    if (i > 0 && billingDetails.length > 0) {
                        var lastDate = moment(Enumerable.From(billingDetails).LastOrDefault().DueDate, ['MM/DD/YYYY'])
                        date = lastDate.add(1, 'months');
                    }
                    v.StartDate = moment(date);
                    var interestRate = (v.InterestRate / 100) / 12;
                    var nper = v.NumberOfInstallment;
                    var amount = lotPrice * (v.PercentValue / 100);
                    discount = amount * (v.DiscountPercent / 100);
                    amount = amount - discount;
                    balance = balance - discount;
                    discountedPrice = discountedPrice - discount;

                    var pmt = interestRate == 0 ? (amount / nper) : app.ComputePMT(interestRate, nper, amount);
                    v.Amount = amount;
                    v.Discount = discount;


                    for (var i = 0; i < nper; i++) {
                        var interest = amount * interestRate;
                        var principal = pmt - interest;
                        amount = amount - principal;
                        balance = balance - principal;

                        var assumedBalance = Math.abs(balance);
                        var detail = {
                            Number: i + 1,
                            TransactionTypeCode: v.TransactionTypeCode,
                            Ammortization: pmt,
                            AmortizationString: app.formatNumber(pmt, 2),
                            Balance: assumedBalance,
                            BalanceString: app.formatNumber(assumedBalance, 2),
                            Interest: interest,
                            InterestString: app.formatNumber(interest, 2),
                            Principal: principal,
                            PrincipalString: app.formatNumber(principal, 2),
                            PaymentTermDetailId: v.Id,
                            PaymentTermDetailKey: v.CompositeKey,
                        }

                        detail.TransDescription = detail.TransactionTypeCode + ' ' + detail.Number.toString() + ' of ' + nper;

                        var dueDate = new Date();
                        if (i == 0) {
                            dueDate = date;
                        } else {
                            var interval = v.Interval == 1 || v.Interval == 0 ? 0 : v.Interval - 1;
                            var dueDateAdd = moment(date, ['MM/DD/YYYY']);
                            dueDate = dueDateAdd.add(i + interval, 'months').format('MM/DD/YYYY');
                        }

                        if (parseFloat(detail.Ammortization.toFixed(2)) > (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2)))) {
                            var toAdd = parseFloat(detail.Ammortization.toFixed(2)) - (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2)));
                            detail.Principal = detail.Principal + toAdd;
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                        } else if (parseFloat(detail.Ammortization.toFixed(2)) < (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2)))) {
                            var toDeduct = (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2))) - parseFloat(detail.Ammortization.toFixed(2));
                            detail.Principal = detail.Principal - toDeduct;
                            detail.PrincipalString = app.formatNumber(detail.Principal, 2)
                        }

                        total += parseFloat(detail.Principal.toFixed(2));

                        if (parseFloat(detail.BalanceString) == 0) {
                            if (total < discountedPrice) {
                                var toAdd = discountedPrice - total;

                                detail.Principal = detail.Principal + toAdd;
                                detail.Ammortization = detail.Ammortization + toAdd;
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                                detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);

                            } else if (total > discountedPrice && ((total - discountedPrice) <= 1)) {
                                var toDeduct = total - discountedPrice;

                                detail.Principal = detail.Principal - toDeduct;
                                detail.Ammortization = detail.Ammortization - toDeduct;
                                detail.PrincipalString = app.formatNumber(detail.Principal, 2);
                                detail.AmortizationString = app.formatNumber(detail.Ammortization, 2);
                            };
                        }

                        detail.DueDate = moment(dueDate).format('L');
                        billingDetails.push(detail);
                    }
                })

                model.BillingDetails = billingDetails;
                this.LotInfo.DiscountDecimal = discount;
                this.LotInfo.Discount = app.formatNumber(discount, 2);
                this.LotInfo.LotPriceFormatted = app.formatNumber((parseFloat(model.LotInfo.LotPrice) - parseFloat(discount)), 0);

            },
            CheckTempTransaction: function () {

                axios.get('../../api/Transaction/CheckTempTransaction?lot=' + lotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        this.IsValid = response.data.IsValid;
                        if (!response.data.IsValid) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);

                        }
                    });


            },
            NextStep: function (step) {
                axios.get('../../api/Transaction/CheckTempTransaction?lot=' + lotIdKey + '&projectCode=' + pc)
                    .then(response => {
                        var errorModel = this.ErrorModel;
                        var currentStep = step;
                        step = step + 1;

                        var isValid = true;

                        if (step == 2) {
                            isValid = this.ValidateStep(1);
                        }

                        if (step == 4) {
                            isValid = this.ValidateStep(3);

                        }

                        if (!isValid || !response.data.IsValid) {

                            if (!response.data.IsValid) {
                                var message = response.data.Messages[0];
                                message = message + ' You will be redirected to lot booking.';
                                appNotifier.Show('error', 'Lot Booking Failed', message);

                                $('#loadingSpinner').fadeIn();

                                setTimeout(function () {
                                    window.location.href = "../LotBooking";
                                }, 8000);
                            }

                            return false;

                        } else {

                            if (step == 2) {
                                if (!app.stringNotNullorEmpty(this.CustomerInfo.FirstName)) {
                                    this.GetCustomerInfo();
                                };
                            }

                            if (step == 3) {
                                if (this.PaymentTerms.length == 0) {
                                    this.GetPaymentTerms();
                                };
                            }

                            for (var i = 1; i <= totalSteps; i++) {

                                if (i <= currentStep || i == step) {

                                    $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                                    $('#label' + 1).removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                                }
                                //else {
                                //    $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                                //    $('#label' + 1).removeClass().addClass('btn btn-circle btn-outline-dark no-hover font-weight-bold p-0 m-0 mb-1');
                                //}

                                $('#step' + i).removeClass().addClass('tab-pane fade');
                            }

                            $('#header' + step).addClass('active');
                            $('#step' + step).addClass('show active');
                        }
                    });



            },
            PreviousStep: function (step) {
                var currentStep = step;

                step = step - 1;
                for (var i = 1; i <= totalSteps; i++) {
                    if (i <= step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link pl-0 pr-0');
                        $('#header' + 1).children('label.btn').removeClass().addClass('btn btn-circle btn-outline-light no-hover font-weight-bold p-0 m-0 mb-1');
                    }
                    else {
                        $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                    }

                    $('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');

            },
            CreateTempLotBooking: function () {
                var totalToPay = 0;
                this.ErrorModel.AdvancePaymentErrorMessage = '';

                if (this.GrandTotal.indexOf(',') > -1) {
                    totalToPay = this.GrandTotal.replace(/,/g, "");
                    totalToPay = parseFloat(totalToPay);
                }

                if (totalToPay > this.LotInfo.LotPrice) {
                    this.ErrorModel.AdvancePaymentErrorMessage = 'Your payment will exceed to the Total Lot Price.';
                } else {

                    var advancePayment = 0;
                    if (app.stringNotNullorEmpty($('#advancePayment').val()) && app.notNullOrUndefined($('#advancePayment').val())) {
                        var advancePaymentString = $('#advancePayment').val();
                        if (advancePaymentString.indexOf(',') > -1) {
                            advancePaymentString = advancePaymentString.replace(/,/g, "");
                        }

                        advancePayment = parseFloat(advancePaymentString);
                    };
                    var param = {
                        AdvancePayment: advancePayment,
                        Lot: lotIdKey,
                        ProjectCode: pc,
                        EmailAddress: un,
                        PaymentPlan: this.CustomerInfo.PaymentTermIdKey,
                        PaymentTermDetails: this.PaymentTermDetails,
                        BillingDetails: this.BillingDetails
                    };

                    axios.post('../../api/Transaction/CreateTempBooking', param)
                        .then(response => {
                            if (!response.data.IsSuccessful) {
                                appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                                return false;
                            } else {
                                var item = response.data;

                                $('#merchantId').val(item.MerchantId);
                                $('#amount').val(item.Amount);
                                $('#orderRef').val(item.OrderRef);
                                $('#currCode').val(item.CurrCode);
                                $('#mpsMode').val(item.MPSMode);
                                $('#successUrl').val(item.SuccessURL);
                                $('#failUrl').val(item.FailURL);
                                $('#cancelUrl').val(item.CancelURL);
                                $('#payType').val(item.PayType);
                                $('#lang').val(item.Language);
                                $('#payMethod').val(item.PayMethod);
                                $('#secureHash').val(item.SecureHash);

                                this.$refs.form.submit();
                            }
                        });
                }


            },
            ValidateStep: function (step) {
                var result = true;
                switch (step) {
                    case 1:
                        if (!this.HasAgreedToThePolicy) {
                            this.ErrorModel.IAcceptAndAgreeMessage = 'You must agree to the policy to continue.';
                            result = false;
                        } else {
                            this.ErrorModel.IAcceptAndAgreeMessage = '';
                        }
                        break;
                    case 3:
                        if (!app.notNullOrUndefined(this.CustomerInfo.PaymentTermIdKey)) {
                            this.ErrorModel.PaymentTermsErrorMessage = 'You must select a payment term.';
                            result = false;
                        } else {
                            this.ErrorModel.PaymentTermsErrorMessage = '';
                        }
                        break;
                }
                return result;
            }

        },
        mounted: function () {
            $("#advancePayment").hide();
            $('#advancePayment').val('');
            $('#advancePayment').mask('#,##0.00', { reverse: true });
            this.GetLot();
        },
        computed: {
            TotalToPay: function () {
                var result = 0;

                if (this.BillingDetails.length > 0) {
                    var billing = Enumerable.From(this.BillingDetails).OrderBy(function (x) {
                        return moment(x.DueDate);
                    }).ToArray();

                    if (billing.length > 0) {
                        result = billing[0].Ammortization;
                    }
                }

                this.GrandTotal = app.formatNumber(isNaN(result) ? 0 : result, 2);
                return app.formatNumber(isNaN(result) ? 0 : result, 2);
            }
        }
    });

    $('#advancePayment').keyup(function () {

        var result = 0;
        var amountToPayString = model.TotalToPay.toString();
        if (amountToPayString.indexOf(',') > -1) {
            amountToPayString = amountToPayString.replace(/,/g, "");
        };

        var advancePaymentString = 0;
        if (app.stringNotNullorEmpty($(this).val()) && app.notNullOrUndefined($(this).val())) {
            advancePaymentString = $(this).val().toString();

            if (advancePaymentString.indexOf(',') > -1) {

                advancePaymentString = advancePaymentString.replace(/,/g, "");
            };
        }

        var advancePayment = isNaN(parseFloat(advancePaymentString)) ? 0 : parseFloat(advancePaymentString);

        var amountToPay = parseFloat(amountToPayString);

        result = amountToPay + advancePayment;


        model.AdvancePayment = advancePayment;

        model.GrandTotal = app.formatNumber(isNaN(result) ? 0 : result, 2);
    })
})
$(function () {
    $("#APcheckbox").click(function () {
        if ($(this).is(":checked")) {
            $("#advancePayment").show();
        } else {
            $("#advancePayment").hide();
        }
    });
});

$(document).on('click', 'a.scroll-top', function (e) {
    var $anchor = $(this);
    $('html, body').stop().animate({
        scrollTop: ($($anchor.attr('href')).offset().top)
    }, 0, 'easeInOutExpo');
    e.preventDefault();
});