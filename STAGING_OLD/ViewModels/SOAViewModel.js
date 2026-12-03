$(function () {

    var model = new Vue({
        el: '#soaModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: 'http://192.168.8.22:8080/',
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
            SOAPastDue: [],
            SOAPayment: []



        },
        methods: {
            GetData: function () {
                var model = this;
                var params = app.getURLVariables(window);
                var cutOffDate = params.cutOffDate;
                var paNo = params.paNo;
                var projectCode = params.projectCode;

                axios.all([
                    axios.get(this.APIURL + 'api/Reference/GetCustomerPortalSOAHeader?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode),
                    axios.get(this.APIURL + 'api/Reference/GetCustomerPortalSOAPastDue?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode),
                    axios.get(this.APIURL + 'api/Reference/GetCustomerPortalSOAPayment?cutOffDate=' + cutOffDate + '&paNo=' + paNo + '&projectCode=' + projectCode),

                ])
                    .then(axios.spread(function (soaHeaderData, soaPastDueData, soaPaymentData) {
                        var soaHeader = Enumerable.From(soaHeaderData.data);


                        if (app.notNullOrUndefined(soaHeader) && soaHeaderData.data.length > 0) {
                            model.SOAHeader = {
                                FullName: soaHeader.First().FullName,
                                ContactNo: soaHeader.First().ContactNo,
                                FullAddress: soaHeader.First().FullAddress,
                                CollectorName: soaHeader.First().CollectorName,
                                PANo: soaHeader.First().PANo,
                                LotDescription: soaHeader.First().LotDescription,
                                NTP2: app.formatNumber(soaHeader.First().NTP2, 2),
                                ContractDate: soaHeader.First().ContractDate,
                                PaymentPlan: soaHeader.First().PaymentPlan,
                                PrincipalBalance: soaHeader.First().PrincipalBalance,
                                CurrentMAP: app.formatNumber(soaHeader.Sum(function (x) { return x.CurrentMAP }), 2),
                                PreviousMonthBalance: app.formatNumber(soaHeader.Sum(function (x) { return x.PreviousMonthBalance }), 2),
                                MAP: app.formatNumber(soaHeader.First().MAP, 2),
                                DueDate: soaHeader.First().DueDate,
                                Penalty: app.formatNumber(soaHeader.Sum(function (x) { return x.Penalty }), 2),
                                TransactionType: soaHeader.First().TransactionType,
                                CutOffDate: soaHeader.First().CutOffDate
                            }
                        }

                        model.SOAPastDue = soaPastDueData.data;
                        model.SOAPayment = soaPaymentData.data;


                        var soaPayments = Enumerable.From(soaPaymentData.data);
                        var principalPayment = soaPayments.Sum(function (x) {
                            return x.Principal;
                        });

                        console.log(principalPayment);
                    }));


            }
        },
        mounted: function () {
            this.GetData();
        },
        computed: {
            TotalDue: function () {

                var penalty = this.SOAHeader.Penalty.toString().replace(",", "");
                var currentMap = this.SOAHeader.CurrentMAP.toString().replace(",", "");
                var prevBalance = this.SOAHeader.PreviousMonthBalance.toString().replace(",", "");
                var total = parseFloat(penalty) + parseFloat(currentMap) + parseFloat(prevBalance);
                return app.formatNumber(total, 2);
            },
            PrincipalBalance: function () {
                var ntp2 = this.SOAHeader.NTP2.toString().replace(",", "");
                var principalPayment = 0;
                if (this.SOAPayment.length > 0) {
                    var soaPayments = Enumerable.From(this.SOAPayment);
                    principalPayment = soaPayments.Sum(function (x) {
                        return x.Principal;
                    });
                }

                var total = ntp2 - principalPayment;
                return app.formatNumber(total, 2);
               
            }
        }
    });



})