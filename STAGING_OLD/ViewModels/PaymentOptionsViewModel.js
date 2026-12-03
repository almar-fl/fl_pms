$(function () {

    var model = new Vue({
        el: '#paymentOptionModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            SOAHeader: {
                FullName: '',
                ContactNo: '',
                FullAddress: '',
                CollectorName: '',
                PANo: '',
                LotDescription: '',
                NTP2: 0,
                ContractDate: '',
                PaymentPlan: '',
                PrincipalBalance: 0,
                CurrentMAP: 0,
                PreviousMonthBalance: 0,
                MAP: 0,
                DueDate: '',
                Penalty: 0,
                TransactionType: '',
                CutOffDate: ''
            },
            SOAPastDue: {
                PreviousMonthDue: 0,
                PreviousPayments: 0,
                TotalInterest: 0,
                TotalPrincipal: 0,
                PreviousMonthDueFormatted: '0',
                PreviousPaymentsFormatted: '0',
            },
            TotalAmountDue: 0,
            SOAPayment: [],
            IsPayable: false


        },
        methods: {
            GetSOAData: function () {
                var params = app.getURLVariables(window);
                var cutOffDate = params.cutOffDate;
                var paNo = params.paNo;
                var projectCode = params.projectCode;
                var status = params.status;
                this.IsPayable = app.notNullOrUndefined(status) && app.stringNotNullorEmpty(status) && status.toLowerCase() == 'unpaid';

                axios.get('../../api/Transaction/GetSOADetailForPayment?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode)
                    .then(response => {
                        console.log(response.data);
                        var data = response.data;
                        if (data.IsValid) {
                            this.SOAHeader = data.SOAHeader;
                            this.SOAPastDue = data.SOAPastDue;

                            this.TotalAmountDue = data.TotalAmountDue;                       
                        } 
                    });
            },
            Pesopay: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: 40518.32,
                    SOADueDate: item.CutOffDate
                };

                var startURL = window.location.protocol + '//' + window.location.host;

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

                            $('#successUrl').val(startURL + '/Payment/Success');
                            $('#failUrl').val(startURL + '/Payment/Cancelled');
                            $('#cancelUrl').val(startURL + '/Payment/Failed');
                            this.$refs.form.submit();
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            },

            Dragonpay: function () {
                var item = this.SOAHeader;
                var params = app.getURLVariables(window);
                var projectCode = params.projectCode;
                //var x = item.CurrentMAP;
                //x = x.replace(/,/g, '');
                //var y = item.Penalty;
                //y = y.replace(/,/g, '');
                //var payAmount = parseFloat(x) + parseFLoat(y);
                //alert(payAmount.toFixed(2));

                var param = {
                    PurchaseAgreementNumber: item.PANo,
                    ProjectCode: projectCode,
                    Amount: this.TotalAmountDue,
                    SOADueDate: item.CutOffDate,
                };

                var startURL = window.location.protocol + '//' + window.location.host;

                axios.post('../../api/Transaction/DragonpaySOAPayment', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {

                            $('#loading-wrapper').fadeIn();

                            var item = response.data;
                            //Test Account
                            //var merchantid = 'FLDI';
                            //var password = 'aJ5wfJUdHevmHN8';
                            //Live Account
                            var merchantid = dragonpayUsername.toString();
                            var password = dragonpayPassword.toString();
                            var txnid = item.OrderRef.toString();
                            var amount = this.TotalAmountDue.toFixed(2);
                            var ccy = 'PHP';
                            var description = this.SOAHeader.LotDescription;
                            var email = '';
                            var param1 = 'SOA';
                            var param2 = $('#pa').val();
                            var digest = sha1(merchantid + ':' + txnid + ':' + amount + ':' + ccy + ':' + description + ':' + email + ':' + password);
                            alert(amount);
                            window.location.href = dragonpayURL + '?merchantid=' + merchantid + '&txnid=' + txnid + '&amount=' + amount + '&ccy=' + ccy + '&description=' + description + '&email=' + email + '&param1=' + param1 +  '&param2=' + param2 + '&digest=' + digest;
                        } else {
                            appNotifier.Show('error', 'Payment Failed', response.data.Messages);
                        }
                    });

            }
        },
        mounted: function () {
            this.GetSOAData();
        }
    });



})