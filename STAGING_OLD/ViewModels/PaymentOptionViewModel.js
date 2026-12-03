$(function () {

    var model = new Vue({
        el: '#paymentOptionModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            PhaseSectorLegendPath: '',
            ImagePath: '',
            PersonalInfo: {
                Id: 0,
                FirstName: '',
                MiddleName: '',
                LastName: '',
                EmailAddress: '',
                MobileNo: ''
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            AccountInformations: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                EmailAddress: '',
                Username: userUN,
                ProjectCodes: userPC
            }
        },
        methods: {
            PaySOA: function (item) {
                var param = {
                    PurchaseAgreementNumber: $("#PurchaseAgreementNumber").val(),
                    ProjectCode: $("#ProjectCode").val(),
                    MerchantId: $("#MerchantId").val(),
                    Amount: $("#Amount").val(),
                    OrderRef: $("#OrderRef").val(),
                    CurrCode: $("#CurrCode").val(),
                    MPSMode: $("#MPSMode").val(),
                    PayType: $("#PayType").val(),
                    Language: $("#Language").val(),
                    PayMethod: $("#PayMethod").val(),
                    SecureHash: $("#SecureHash").val(),
                    DueDate: $("#DueDate").val()
                };

                axios.post('../../api/Transaction/SOAPayment', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();

                            var data = response.data;
                            $('#merchantId').val(data.MerchantId);
                            $('#amount').val(data.Amount);
                            $('#orderRef').val(data.OrderRef);
                            $('#currCode').val(data.CurrCode);
                            $('#mpsMode').val(data.MPSMode);
                            $('#payType').val(data.PayType);
                            $('#lang').val(data.Language);
                            $('#payMethod').val(data.PayMethod);
                            $('#secureHash').val(data.SecureHash);

                            $('#successUrl').val(item.SuccessURL);
                            $('#failUrl').val(item.FailURL);
                            $('#cancelUrl').val(item.CancelURL);
                            this.$refs.form.submit();
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });



            },
        },
        mounted: function () {
            //this.GetInfo();


        },
        watch: {
        },
        created: function () {


        }
    });
})
