$(function () {

    var model = new Vue({
        el: '#otherInfoModel',
        data: {
            PersonalInfo: {
                Id: 0,
                FirstName: '',
                MiddleName: '',
                LastName: '',
                EmailAddress: '',
                MobileNo: ''
            },
            AccountInfo: {
                PANo: '',
                Lot: '',
                Site: ''
            },
            Payments: [],
            Bills: [],
            HasCO: false,
            HasBAF: false,
            HasPA: false
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            SampleGet: function () {
                axios.get(url)
                    .then(response => {

                    });
            },
            GetAccountInfo: function () {
                //axios.get('../../api/Transaction/GetOtherInfo?id=' + uid + '&paNo=' + pa + '&projectCode=' + pc)
                axios.get('../../api/Transaction/GetOtherInfo?paNo=' + pa + '&projectCode=' + pc)

                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var data = response.data;
                            var personalInfo = this.PersonalInfo;
                            var accountInfo = this.AccountInfo;

                            personalInfo.FirstName = data.FirstName;
                            personalInfo.MiddleName = data.MiddleName;
                            personalInfo.LastName = data.LastName;
                            personalInfo.EmailAddress = data.EmailAddress;
                            personalInfo.MobileNo = data.MobileNo;

                            accountInfo.PANo = data.PANo;
                            accountInfo.Site = data.Site;
                            accountInfo.Lot = data.Lot;

                            if (app.notNullOrUndefined(data.Bills) && data.Bills.length > 0) {
                                this.Bills = data.Bills;
                            }

                            this.HasCO = data.HasCO;
                            this.HasBAF = data.HasBAF;
                            this.HasPA = data.HasPA;
                        }
                    });
            },
            OpenSOA: function (item) {
                var url = "~/../SOA?cutOffDate=" + item.DueDate + "&paNo=" + this.AccountInfo.PANo + "&projectCode=" + pc;
                window.open(url, "_blank");
            },
            GetLastPayments: function () {
                //axios.get('../../api/Transaction/GetLastPaymentsPosted?id=' + uid + '&paNo=' + this.AccountInfo.PANo + '&projectCode=' + pc)
                //    .then(response => {
                //        this.Payments = [];

                //        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                //            this.Payments = response.data;
                //        }

                //    });

                axios.get('../../api/Transaction/GetLastPaymentsPosted?paNo=' + this.AccountInfo.PANo + '&projectCode=' + pc)
                    .then(response => {
                        this.Payments = [];

                        if (app.notNullOrUndefined(response.data) && response.data.Payments.length > 0) {
                            this.Payments = response.data.Payments;
                        }

                    });
            },
            OpenDocument: function (type) {
                this.CheckIfFileExists(this.AccountInfo.PANo, type);

            },
            CheckIfFileExists: function (pa, type) {
                axios.get('../../api/Transaction/CheckIfFileExist?type=' + type + '&pa=' + pa)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var url = "~/../OpenDocument?pa=" + pa + "&type=" + type + '&pc=' + pc;
                            window.open(url, "_blank");
                        } else {
                            appNotifier.Show('error', 'File Not Existing', ['File does not exist. Please contact our support to check your file.']);
                        }

                    });
            }
        },
        mounted: function () {
            this.GetAccountInfo();
        }
    });

})