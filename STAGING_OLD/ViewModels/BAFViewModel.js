$(function () {
    var model = new Vue({
        el: '#bafModel',
        data: {
            Provinces: [],
            TownsOrCities: [],
            Districts: [],
            Barangays: [],
            PaymentOptions: [],
            CivilStatuses: [],
            BillingAddresses: [],
            BuyerInfo: {
                Id: undefined,
                CompositeKey: '',
                ComposedId: '',
                IsProspectExisting: false,
                Surname: '',
                FirstName: '',
                MiddleName: '',
                EmailAddress: '',
                MobileNo: '',
                TelephoneNo: '',
                ProvinceId: '',
                ProvinceKey: '',
                TownOrCityId: '',
                TownOrCityKey: '',
                DistrictId: undefined,
                DistrictKey: undefined,
                BarangayId: '',
                BarangayKey: '',
                Street: '',
                NationalityId: '',
                NationalityKey: '',
                DateOfBirth: '',
                PlaceOfBirth: '',
                CivilStatusId: '',
                CivilStatusKey: '',
                PostalAddressTypeId: '',
                PostalAddressTypeKey: '',
                Gender: ''
            },
            AdditionalInfo: {
                Surname: '',
                FirstName: '',
                MiddleName: '',
                Relationship: '',
                DateOfBirth: ''
            },
            OfficeInfo: {
                Name: '',
                Province: '',
                TownOrCity: '',
                District: '',
                Barangay: '',
                Street: ''
            },
            LotInfo: {
                Class: '',
                Area: '',
                SectorBlock: '',
                LotNo: '',
                Discount: 0,
                DiscountDecimal: 0,
                TotalPrice: 0,
                TotalPriceDecimal: 0,
                PaymentTerm: '',
                Remarks: '',
                LotDescription: '',
                SC: '',
                UM: '',
                AM: ''
            },
            PaymentInfo: {
                PaymentOption: '',
                CardName: '',
                CardNo: '',
                CSC: '',
                ExpiryDate: '',
                IsCreditCardPayment: false
            },
            PaymentTermDetails: [],
            BillingDetails: [],
            ValueSetupModel: {
                Province: '',
                TownCity: '',
                District: '',
                Barangay: '',
                Nationality: '',
                DateOfBirth: '',
                CivilStatus: '',
                PostalAddressType: '',
                Gender: ''
            },
            Agents: [],
            PaymentPlans: [],
            SelectedPaymentTerm: '',
            SelectedPaymentOption: ''
        },
        methods: {
            GetLotInfo: function (lotKey, isExisting) {
                if (isExisting == "false" || isExisting == false) {
                    isExisting = false;
                } else {
                    isExisting = true;
                }

                var info = this.LotInfo;
                this.BuyerInfo.IsProspectExisting = isExisting;

                axios.get('../api/MapMapping/GetPMSLot?lotKey=' + lotKey)
                    .then(response => {
                        var data = response.data;
                        console.log(data);
                        info.Class = data.LotClassCode;
                        info.Area = data.PhaseCode;
                        info.SectorBlock = data.SectorCode + ' ' + data.BlockCode;
                        info.LotNo = data.LotNumber;
                        info.TotalPrice = formatNumber(data.TotalPrice - data.InventoryDiscount);
                        info.TotalPriceDecimal = data.TotalPrice - data.InventoryDiscount;
                        info.LotDescription = data.LotDescription;
                    });
            },
            LoadDefaultData: function (lotKey, isExisting) {
                var model = this;

                axios.all([
                    axios.get('../api/MapMapping/GetPMSProvinces'),
                    axios.get('../api/MapMapping/GetPMSTownOrCities'),
                    axios.get('../api/MapMapping/GetPMSDistricts'),
                    axios.get('../api/MapMapping/GetPMSBarangays'),
                    axios.get('../api/MapMapping/GetPMSNationalities'),
                    axios.get('../api/MapMapping/GetPMSCivilStatuses'),
                    axios.get('../api/MapMapping/GetPMSGenders'),
                    axios.get('../api/MapMapping/GetPMSPaymentPlans'),
                    axios.get('../api/MapMapping/GetPMSPostalAddressTypes'),
                    axios.get('../api/MapMapping/GetAgentHierarchy'),
                    axios.get('../api/AppConfig/GetReferenceByTypeCode?code=' + 'PAYMENT_OPTION'),
                    model.GetLotInfo(lotKey, isExisting),
                ])
                    .then(axios.spread(function (provinces, towns, districts, barangays, nationalities, civilStatuses, genders, paymentPlans, postalAddress, agentHierarchy, paymentOptions) {
                        model.Provinces = provinces.data;
                        model.TownsOrCities = towns.data;
                        model.Districts = districts.data;
                        model.Barangays = barangays.data;
                        model.PaymentPlans = paymentPlans.data;

                        SetDropdown('buyerProvince', provinces.data);
                        SetDropdown('officeProvince', provinces.data);
                        SetDropdown('nationality', nationalities.data);
                        SetDropdown('civilStatus', civilStatuses.data);
                        SetDropdown('gender', genders.data);
                        SetDropdown('paymentTerms', paymentPlans.data);
                        SetDropdown('postalAddressTypes', postalAddress.data);
                        SetDropdown('paymentOptions', paymentOptions.data);

                        model.Agents = agentHierarchy.data;
                        model.PaymentOptions = paymentOptions.data;
                        model.CivilStatuses = civilStatuses.data;
                        model.BillingAddresses = postalAddress.data;
                    }));
            },
            GetPaymentTerms: function (paymentPlan) {
                this.PaymentTermDetails = [];
                var model = this;
                axios.get('../api/MapMapping/GetPMSPaymentPlanDetails?paymentPlan=' + paymentPlan)
                    .then(response => {
                        var terms = [];

                        $.each(response.data, function (i, v) {
                            terms.push({
                                Id: UUID.generate(),
                                CompositeKey: moment().format('YYYYMMDD'),
                                PaymentPlanDetailId: v.Id,
                                PaymentPlanDetailKey: v.CompositeKey,
                                Interval: v.Interval,
                                Amount: 0,
                                StartDate: '',
                                PercentValue: v.PercentValue,
                                NumberOfInstallment: v.NumberOfInstallment,
                                InterestRate: v.InterestRate,
                                PaymentPlanBaseId: v.PaymentPlanBaseId,
                                PaymentPlanBaseKey: v.PaymentPlanBaseKey,
                                TransactionTypeId: v.TransactionTypeId,
                                TransactionTypeKey: v.TransactionTypeKey,
                                TransactionTypeCode: v.TransactionTypeCode,
                                PaymentPlanBaseName: v.PaymentPlanBaseName,
                                DisplayOrder: v.DisplayOrder,
                                Discount: 0,
                                DiscountPercent: v.DiscountPercent
                            });

                            model.PaymentTermDetails = terms;
                        });

                        Vue.nextTick(function () {
                            model.ShowBilling(false);
                        }.bind(model));
                    });
            },
            ShowBilling: function (isShow) {
                var model = this;
                var lotPrice = parseFloat(this.LotInfo.TotalPriceDecimal);
                var balance = parseFloat(this.LotInfo.TotalPriceDecimal);
                var discountedPrice = lotPrice;
                var billingDetails = [];
                var total = 0;
                var discount = 0;

                $.each(this.PaymentTermDetails, function (i, v) {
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
                            AmortizationString: formatNumber(pmt.toFixed(2)),
                            Balance: assumedBalance,
                            BalanceString: formatNumber(assumedBalance.toFixed(2)),
                            Interest: interest,
                            InterestString: formatNumber(interest.toFixed(2)),
                            Principal: principal,
                            PrincipalString: formatNumber(principal.toFixed(2)),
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
                            detail.PrincipalString = formatNumber(detail.Principal.toFixed(2))
                        } else if (parseFloat(detail.Ammortization.toFixed(2)) < (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2)))) {
                            var toDeduct = (parseFloat(detail.Interest.toFixed(2)) + parseFloat(detail.Principal.toFixed(2))) - parseFloat(detail.Ammortization.toFixed(2));
                            detail.Principal = detail.Principal - toDeduct;
                            detail.PrincipalString = formatNumber(detail.Principal.toFixed(2))
                        }

                        total += parseFloat(detail.Principal.toFixed(2));

                        if (parseFloat(detail.BalanceString) == 0) {
                            if (total < discountedPrice) {
                                var toAdd = discountedPrice - total;

                                detail.Principal = detail.Principal + toAdd;
                                detail.Ammortization = detail.Ammortization + toAdd;
                                detail.PrincipalString = formatNumber(detail.Principal.toFixed(2));
                                detail.AmortizationString = formatNumber(detail.Ammortization.toFixed(2));

                            } else if (total > discountedPrice && ((total - discountedPrice) <= 1)) {
                                var toDeduct = total - discountedPrice;

                                detail.Principal = detail.Principal - toDeduct;
                                detail.Ammortization = detail.Ammortization - toDeduct;
                                detail.PrincipalString = formatNumber(detail.Principal.toFixed(2));
                                detail.AmortizationString = formatNumber(detail.Ammortization.toFixed(2));
                            };
                        }

                        detail.DueDate = moment(dueDate).format('L');
                        billingDetails.push(detail);
                    }
                })

                model.BillingDetails = billingDetails;
                this.LotInfo.DiscountDecimal = discount;
                this.LotInfo.Discount = formatNumber(discount);
                this.LotInfo.Total = formatNumber(parseFloat(model.TotalPrice) - parseFloat(discount));
                if (isShow) {
                    Metro.dialog.open('#billingDialog');
                }
            },
            ValidateBuyerInfo: function () {
                //$('#tab2').click();
                //$('#lotInfoTab2').attr("class", "active");

                if (app.ValidateForm('#buyerInfoForm')) {
                    $('#tab2').click();
                    $('#lotInfoTab1').attr("class", "");
                    $('#lotInfoTab2').attr("class", "active bg-modified-green fg-white");
                } else {
                    $('#lotInfoTab2').attr("class", "disabled");
                }
            },
            ProceedToPayment: function () {
                $('#tab3').click();
                $('#lotInfoTab2').attr("class", "");
                $('#lotInfoTab3').attr("class", "active bg-modified-green fg-white");

                this.PaymentInfo.ExpiryDate = moment($('#expiryDate').val()).format('MM/YY');
            },
            BookLot: function () {
                var isBuyerInfoValid = app.ValidateForm('#buyerInfoForm');
                if (isBuyerInfoValid) {
                    var param = {
                        Prospect: {},
                        ContractEntry: {},
                        BusinessEmployerInformation: {},
                        PaymentTermDetails: [],
                        Invoices: [],
                        Beneficiary: {},
                        IsBuyerExisting: this.BuyerInfo.IsProspectExisting,
                        LotNo: this.LotInfo.LotNo,
                        AgentSC: GetDropdownName('SC', 'agents'),
                        AgentUM: GetDropdownName('UM', 'agents'),
                        AgentAM: GetDropdownName('AM', 'agents')
                    };

                    param.Prospect = BuyerInfoVal(this.BuyerInfo);
                    param.Prospect.MobileNumber = this.BuyerInfo.MobileNo;
                    param.Prospect.TelephoneNumber = this.BuyerInfo.TelephoneNo;

                    param.Beneficiary = OtherInfoVal(this.AdditionalInfo);
                    param.BusinessEmployerInformation = OfficeInfoVal(this.OfficeInfo);

                    param.ContractEntry = ContractInvoVal(this.LotInfo);

                    param.PaymentTermDetails = this.PaymentTermDetails;
                    param.Invoices = this.BillingDetails;

                    axios.post('../../api/MapMapping/BookLot', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Booking Successful' : 'Booking Failed', response.data.Messages);
                            var projectCode = response.data.ProjectCode;

                            if (response.data.IsSuccessful) {
                                Metro.activity.open({
                                    type: 'cycle',
                                    overlayColor: '#fff',
                                    overlayAlpha: 1,
                                    text: '<div class=\'mt-2 text-leader\'>' + response.data.Messages[0] + '</div>',
                                });
                                setTimeout(function () {
                                    window.location.href = "../Home/Phase?projectCode=" + projectCode;
                                }, 8000);
                            } else {
                                Metro.dialog.close('#summaryDialog');
                            }
                        });

                } else {
                    if (!isBuyerInfoValid) {
                        $('#tab1').click();
                    } else {
                        $('#tab3').click();
                    }
                    appNotifier.Show('error', 'Booking Failed', ['Please check if all input is valid.']);
                }
            },
            MakeValueUpperCase: function (obj) {
                var val = $('#' + obj).val();
                if (app.stringNotNullorEmpty(val)) {
                    var upperCaseVal = val.toUpperCase();
                    $('#' + obj).val(upperCaseVal);
                }
            },
            GetOtherInfo: function (prospectId) {
                axios.get('../api/MapMapping/GetPMSProspectOtherInfo?prospect=' + prospectId)
                    .then(response => {
                        var data = response.data;

                        if (data.BusinessEmployerInformations.length > 0) {
                            var info = data.BusinessEmployerInformations[0];
                            var province = info.ProvinceId + '_' + info.ProvinceKey;
                            var townCity = info.TownOrCityId + '_' + info.TownOrCityKey;
                            var barangay = info.BarangayId + '_' + info.BarangayKey;

                            this.OfficeInfo.Name = info.Name;
                            this.OfficeInfo.Street = info.Street;

                            $('#officeProvince').data('select').val(province);
                            $('#officeTownCity').data('select').val(townCity);

                            if (app.notNullOrUndefined(info.DistrictId) && app.stringNotNullorEmpty(info.DistrictKey)) {
                                var district = info.DistrictId + '_' + info.DistrictKey;
                                $('#officeDistrict').data('select').val(district);
                            }

                            $('#officeBarangay').data('select').val(barangay);
                        }

                        if (data.Beneficiaries.length > 0) {
                            var otherInfo = data.Beneficiaries[0];
                            this.AdditionalInfo.FirstName = otherInfo.FirstName;
                            this.AdditionalInfo.MiddleName = otherInfo.MiddleName;
                            this.AdditionalInfo.Surname = otherInfo.Surname;
                            this.AdditionalInfo.Relationship = otherInfo.Relationship;
                            $('#addInfoBirthDate').data('calendarpicker').val(moment(otherInfo.DateOfBirth).format('L'))
                        }
                    });
            },
            ViewSummary: function () {
                var isBuyerInfoValid = app.ValidateForm('#buyerInfoForm');
                var isPaymentValid = ValidatePayment(this.PaymentInfo.IsCreditCardPayment);

                if (isBuyerInfoValid && isPaymentValid) {
                    this.GetPaymentTermText();
                    this.GetPaymentOptionText();
                    Metro.dialog.open('#summaryDialog');
                } else {
                    if (!isBuyerInfoValid) {
                        $('#tab1').click();
                    } else {
                        $('#tab3').click();
                    }
                    appNotifier.Show('error', 'Booking Failed', ['Please check if all input is valid.']);
                }
            },
            GetPaymentTermText: function () {
                var val = $('#paymentTerms').val();
                var selected = '';
                var array = this.PaymentPlans.filter(function (x) {
                    return x.Id + '_' + x.CompositeKey == val;
                });

                if (app.notNullOrUndefined(array) && array.length > 0) {
                    selected = array[0].Description;
                }

                this.SelectedPaymentTerm = selected;
            },
            GetPaymentOptionText: function () {
                var val = $('#paymentOptions').val();
                var selected = '';
                var array = this.PaymentOptions.filter(function (x) {
                    return x.Id == val;
                });

                if (app.notNullOrUndefined(array) && array.length > 0) {
                    selected = array[0].Name;
                }

                this.SelectedPaymentOption = selected;
            }
        },
        mounted: function () {
            Metro.init()

            var lotKey = getURLVariables().lotKey;
            var isExisting = getURLVariables().isExisting;

            this.LoadDefaultData(lotKey, isExisting);
        },
        computed: {
            ComputedNTP: function () {
                var discount = this.LotInfo.DiscountDecimal;
                var totalPrice = this.LotInfo.TotalPriceDecimal;
                var ntp = parseFloat(totalPrice) - parseFloat(discount);
                return formatNumber(ntp);
            }
        },
        watch: {
            'ValueSetupModel.Province': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#buyerProvince').data('select').val(val);
                }
            },
            'ValueSetupModel.TownCity': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#buyerTownCity').data('select').val(val);
                }
            },
            'ValueSetupModel.District': function (val) {
                if (this.BuyerInfo.IsProspectExisting && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
                    $('#buyerDistrict').data('select').val(val);
                }
            },
            'ValueSetupModel.Barangay': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#buyerBarangay').data('select').val(val);
                }
            },
            'ValueSetupModel.Gender': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#gender').data('select').val(val);
                }
            },
            'ValueSetupModel.Nationality': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#nationality').data('select').val(val);
                }
            },
            'ValueSetupModel.CivilStatus': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#civilStatus').data('select').val(val);
                }
            },
            'ValueSetupModel.PostalAddressType': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#postalAddressTypes').data('select').val(val);
                }
            },
            'ValueSetupModel.DateOfBirth': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    $('#birthDate').data('calendarpicker').val(moment(val).format('L'))
                }
            },
            'BuyerInfo.ComposedId': function (val) {
                if (this.BuyerInfo.IsProspectExisting) {
                    this.GetOtherInfo(val);
                }
            }

        }


    })

    function formatNumber(num) {
        return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
    }

    function BuyerInfoVal(val) {
        var buyerInfo = val;

        var buyerProvince = $('#buyerProvince').val();
        var buyerTownCity = $('#buyerTownCity').val();
        var buyerDistrict = $('#buyerDistrict').val();
        var buyerBarangay = $('#buyerBarangay').val();
        var nationality = $('#nationality').val();
        var civilStatus = $('#civilStatus').val();
        var postalAddressType = $('#postalAddressTypes').val();
        var gender = $('#gender').val();

        var birthDate = $('#birthDate').data('calendarpicker').val();
        buyerInfo.DateOfBirth = moment(birthDate).format('L');
        buyerInfo.ProvinceId = app.getIdKey(buyerProvince).Id;
        buyerInfo.ProvinceKey = app.getIdKey(buyerProvince).Key;
        buyerInfo.TownOrCityId = app.getIdKey(buyerTownCity).Id;
        buyerInfo.TownOrCityKey = app.getIdKey(buyerTownCity).Key;

        if (app.notNullOrUndefined(buyerDistrict) && app.stringNotNullorEmpty(buyerDistrict)) {
            buyerInfo.DistrictId = app.getIdKey(buyerDistrict).Id;;
            buyerInfo.DistrictKey = app.getIdKey(buyerDistrict).Key;
        }

        buyerInfo.BarangayId = app.getIdKey(buyerBarangay).Id;
        buyerInfo.BarangayKey = app.getIdKey(buyerBarangay).Key;
        buyerInfo.NationalityId = app.getIdKey(nationality).Id;
        buyerInfo.NationalityKey = app.getIdKey(nationality).Key;
        buyerInfo.CivilStatusId = app.getIdKey(civilStatus).Id;
        buyerInfo.CivilStatusKey = app.getIdKey(civilStatus).Key;
        buyerInfo.Gender = gender;
        buyerInfo.PostalAddressTypeId = app.getIdKey(postalAddressType).Id;
        buyerInfo.PostalAddressTypeKey = app.getIdKey(postalAddressType).Key;

        buyerInfo.FirstName = buyerInfo.FirstName.toUpperCase();

        buyerInfo.BarangayCode = GetDropdownName(buyerBarangay, 'barangay');
        buyerInfo.ProvinceCode = GetDropdownName(buyerProvince, 'province');
        buyerInfo.TownOrCityCode = GetDropdownName(buyerTownCity, 'towncity');
        buyerInfo.CivilStatusCode = GetDropdownName(civilStatus, 'civilstatus');
        buyerInfo.PostalAddressTypeCode = GetDropdownName(postalAddressType, 'billingaddress');

        if (app.notNullOrUndefined(buyerInfo.MiddleName) && app.stringNotNullorEmpty(buyerInfo.MiddleName)) {
            buyerInfo.MiddleName = buyerInfo.MiddleName.toUpperCase();
        }
        buyerInfo.Surname = buyerInfo.Surname.toUpperCase();
        if (app.notNullOrUndefined(buyerInfo.Street) && app.stringNotNullorEmpty(buyerInfo.Street)) {
            buyerInfo.Street = buyerInfo.Street.toUpperCase();
        }

        if (app.notNullOrUndefined(buyerInfo.PlaceOfBirth) && app.stringNotNullorEmpty(buyerInfo.PlaceOfBirth)) {
            buyerInfo.PlaceOfBirth = buyerInfo.PlaceOfBirth.toUpperCase();
        }

        return buyerInfo;
    }

    function OfficeInfoVal(val) {
        var officeInfo = val;
        if (app.notNullOrUndefined(val.Name) && app.stringNotNullorEmpty(val.Name)) {
            var officeProvince = $('#officeProvince').val();
            var officeTownCity = $('#officeTownCity').val();
            var officeDistrict = $('#officeDistrict').val();
            var officeBarangay = $('#officeBarangay').val();

            if (app.notNullOrUndefined(officeInfo.Name) && app.stringNotNullorEmpty(officeInfo.Name)) {
                officeInfo.Name = officeInfo.Name.toUpperCase();
            }

            officeInfo.ProvinceId = app.getIdKey(officeProvince).Id;
            officeInfo.ProvinceKey = app.getIdKey(officeProvince).Key;
            officeInfo.TownOrCityId = app.getIdKey(officeTownCity).Id;
            officeInfo.TownOrCityKey = app.getIdKey(officeTownCity).Key;

            if (app.notNullOrUndefined(officeDistrict) && app.stringNotNullorEmpty(officeDistrict)) {
                officeInfo.DistrictId = app.getIdKey(officeDistrict).Id;;
                officeInfo.DistrictKey = app.getIdKey(officeDistrict).Key;
            }

            officeInfo.BarangayId = app.getIdKey(officeBarangay).Id;
            officeInfo.BarangayKey = app.getIdKey(officeBarangay).Key;

            if (app.notNullOrUndefined(officeInfo.Street) && app.stringNotNullorEmpty(officeInfo.Street)) {
                officeInfo.Street = officeInfo.Street.toUpperCase();
            }

            officeInfo.BarangayCode = GetDropdownName(officeBarangay, 'barangay');
            officeInfo.ProvinceCode = GetDropdownName(officeProvince, 'province');
            officeInfo.TownOrCityCode = GetDropdownName(officeTownCity, 'towncity');
        } else {
            officeInfo = null;
        }

        return officeInfo;
    }

    function OtherInfoVal(val) {
        var otherInfo = val;

        if (app.notNullOrUndefined(otherInfo.FirstName) && app.stringNotNullorEmpty(otherInfo.FirstName)) {
            if (app.notNullOrUndefined(otherInfo.FirstName) && app.stringNotNullorEmpty(otherInfo.FirstName)) {
                otherInfo.FirstName = otherInfo.FirstName.toUpperCase();
            }

            if (app.notNullOrUndefined(otherInfo.MiddleName) && app.stringNotNullorEmpty(otherInfo.MiddleName)) {
                otherInfo.MiddleName = otherInfo.MiddleName.toUpperCase();
            }

            if (app.notNullOrUndefined(otherInfo.Surname) && app.stringNotNullorEmpty(otherInfo.Surname)) {
                otherInfo.Surname = otherInfo.Surname.toUpperCase();
            }

            if (app.notNullOrUndefined(otherInfo.Relationship) && app.stringNotNullorEmpty(otherInfo.Relationship)) {
                otherInfo.Relationship = otherInfo.Relationship.toUpperCase();
            }

            var birthDate = $('#addInfoBirthDate').data('calendarpicker').val();
            otherInfo.DateOfBirth = moment(birthDate).format('L');
        } else {
            otherInfo = null;
        }

        return otherInfo;
    }

    function ContractInvoVal(val) {
        var contractInfo = val;
        var paymentPlan = $('#paymentTerms').val();
        var lot = getURLVariables().lotKey;

        contractInfo.PaymentPlanId = app.getIdKey(paymentPlan).Id;
        contractInfo.PaymentPlanKey = app.getIdKey(paymentPlan).Key;
        contractInfo.LotId = app.getIdKey(lot).Id;
        contractInfo.LotKey = app.getIdKey(lot).Key;

        contractInfo.PhaseCode = model.LotInfo.Area;
        contractInfo.LotClassCode = model.LotInfo.Class;
        contractInfo.SectorCode = model.LotInfo.SectorBlock;
        contractInfo.PaymentPlanDescription = model.SelectedPaymentTerm;

        return contractInfo;
    }

    function ValidatePayment(isCreditCardPayment) {
        var validator = Metro.validator;
        validator.reset('#paymentInfoForm');

        var inputs = ['paymentOptions'];
        var count = 0;

        if (isCreditCardPayment) {
            inputs.push('cardName');
            inputs.push('cardNo');
            inputs.push('cardCSC');
        }

        $.each(inputs, function (e, v) {
            var field = $('#' + v);
            if (!validator.validate(field, undefined)) {
                count++;
            }
        });
        return count == 0;
    }

    function GetDropdownName(id, type) {
        var result = '';
        var filteredArray = [];

        switch (type) {
            case "barangay":
                filteredArray = model.Barangays.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == id;
                });
                break;
            case "province":
                filteredArray = model.Provinces.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == id;
                });
                break;
            case "towncity":
                filteredArray = model.TownsOrCities.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == id;
                });             
                break;
            case "civilstatus":
                filteredArray = model.CivilStatuses.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == id;
                }); 
                break;
            case "billingaddress":
                filteredArray = model.BillingAddresses.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == id;
                }); 
                break;
            case "agents":
                filteredArray = model.Agents.filter(function (x) {
                    return x.AgentLevel == id;
                }); 
                break;
        }

        if (filteredArray.length > 0) {
            if (type == "agents") {
                result = filteredArray[0].AgentName;
            } else {
                result = filteredArray[0].Code;
            }      
        }

        return result;
    }

    $('#tab1').click(function () {
        $('#lotInfoTab1').attr("class", "active bg-modified-green fg-white");
        $('#lotInfoTab2').attr("class", "disabled");
        $('#lotInfoTab3').attr("class", "disabled");

        model.PaymentInfo = {
            PaymentOption: '',
            CardName: '',
            CardNo: '',
            CSC: '',
            ExpiryDate: '',
            IsCreditCardPayment: false
        };
    });

    $('#tab2').click(function () {
        $('#lotInfoTab2').attr("class", "active bg-modified-green fg-white");
        $('#lotInfoTab3').attr("class", "disabled");

        model.PaymentInfo = {
            PaymentOption: '',
            CardName: '',
            CardNo: '',
            CSC: '',
            ExpiryDate: '',
            IsCreditCardPayment: false
        };

        model.PaymentInfo.ExpiryDate = moment($('#expiryDate').val()).format('MM/YY');
    });

    $('#buyerProvince').change(function () {
        var val = $(this).val();
        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            SetAddress('buyerTownCity', model.TownsOrCities, val);
        } else {
            SetAddress('buyerTownCity', [], val);
        }
    });

    $('#buyerTownCity').change(function () {
        var val = $(this).val();
        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            SetAddress('buyerDistrict', model.Districts, val);
            SetAddress('buyerBarangay', model.Barangays, val);

        } else {
            SetAddress('buyerDistrict', [], val);
            SetAddress('buyerBarangay', [], val);
        }
    });

    $('#officeProvince').change(function () {
        var val = $(this).val();
        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            SetAddress('officeTownCity', model.TownsOrCities, val);
        } else {
            SetAddress('officeTownCity', [], val);
        }
    });

    $('#officeTownCity').change(function () {
        var val = $(this).val();
        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            SetAddress('officeDistrict', model.Districts, val);
            SetAddress('officeBarangay', model.Barangays, val);

        } else {
            SetAddress('officeDistrict', [], val);
            SetAddress('officeBarangay', [], val);
        }
    });


    $('#paymentTerms').change(function () {
        var val = $(this).val();
        model.GetPaymentTerms(val);

    })

    $('#paymentOptions').change(function () {
        var val = $(this).val();
        var filtered = [];

        filtered = model.PaymentOptions.filter(function (v) {
            return v.Id == val && v.Code == "PAYMENT_OPTION_CREDIT_CARD";
        })

        model.PaymentInfo.IsCreditCardPayment = filtered.length > 0;

        if (model.PaymentInfo.IsCreditCardPayment) {

            model.PaymentInfo.CardName = '';
            model.PaymentInfo.CardNo = '';
            model.PaymentInfo.CSC = '';
        }
    });

    $('#cardExpiryDate').change(function () {
        var val = $(this).val();
        model.PaymentInfo.ExpiryDate = moment(val).format('MM/YY')
    })

    function SetDropdown(id, list) {
        var selectVal = {};

        if (id != 'paymentTerms') {
            selectVal[''] = 'Select';
        }

        $.each(list, function (i, v) {
            if (id == "paymentTerms") {

                selectVal[v.Id + '_' + v.CompositeKey] = v.Description;
            } else if (id == "gender") {
                selectVal[v.Code] = v.Description;
            }
            else if (id == 'paymentOptions') {
                selectVal[v.Id] = v.Name;
            }
            else {
                selectVal[v.Id + '_' + v.CompositeKey] = v.Code;
            }
        })

        var select = $('#' + id).data('select');
        select.data(selectVal);
    }

    function SetAddress(id, list, val) {
        var filtered = [];

        if (app.notNullOrUndefined(list) && list.length > 0) {
            filtered = list.filter(function (v) {
                switch (id) {
                    case "buyerTownCity":
                        return (v.ProvinceId + '_' + v.ProvinceKey) == val;
                        break;
                    case "buyerDistrict":
                        return (v.TownOrCityId + '_' + v.TownOrCityKey) == val;
                        break;
                    case "buyerBarangay":
                        return (v.TownOrCityId + '_' + v.TownOrCityKey) == val;
                    case "officeTownCity":
                        return (v.ProvinceId + '_' + v.ProvinceKey) == val;
                        break;
                    case "officeDistrict":
                        return (v.TownOrCityId + '_' + v.TownOrCityKey) == val;
                        break;
                    case "officeBarangay":
                        return (v.TownOrCityId + '_' + v.TownOrCityKey) == val;
                }
            });
        }

        SetDropdown(id, filtered);

    }

    $('#customerName').keydown(function (e) {
        var prospect = $(this).val();
        var code = e.keyCode || e.which;

        if (code === 9 || code === 13) {
            e.preventDefault();
            var data = model;

            if (app.notNullOrUndefined(prospect) && app.stringNotNullorEmpty(prospect)) {
                customerSelectionModel.Properties = [
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'Id', ToProperty: 'Id' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'CompositeKey', ToProperty: 'CompositeKey' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'ComposedId', ToProperty: 'ComposedId' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'Surname', ToProperty: 'Surname' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'FirstName', ToProperty: 'FirstName' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'MiddleName', ToProperty: 'MiddleName', IsValueSet: false, ValueId: '', Type: '' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'EmailAddress', ToProperty: 'EmailAddress' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'MobileNumber', ToProperty: 'MobileNo' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'TelephoneNumber', ToProperty: 'TelephoneNo' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'Province', ToProperty: 'Province' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'TownCity', ToProperty: 'TownCity' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'District', ToProperty: 'District' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'Barangay', ToProperty: 'Barangay' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'Street', ToProperty: 'Street' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'Nationality', ToProperty: 'Nationality' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'DateOfBirth', ToProperty: 'DateOfBirth' },
                    { UseBinder: true, Binder: data.BuyerInfo, FromProperty: 'PlaceOfBirth', ToProperty: 'PlaceOfBirth' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'CivilStatus', ToProperty: 'CivilStatus' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'PostalAddressType', ToProperty: 'PostalAddressType' },
                    { UseBinder: true, Binder: data.ValueSetupModel, FromProperty: 'Gender', ToProperty: 'Gender' },
                ];


                customerSelectionModel.Init(prospect, '');
            }
        }
    });

    function getURLVariables() {
        var vars = [], hash;
        var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
        for (var i = 0; i < hashes.length; i++) {
            hash = hashes[i].split('=');
            vars.push(hash[0]);
            vars[hash[0]] = hash[1];
        }
        return vars;
    }

    window.vm = model;
})