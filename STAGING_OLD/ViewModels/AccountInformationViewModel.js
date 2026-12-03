$(function () {

    var model = new Vue({
        el: '#accountInfoModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: 'http://192.168.8.22:8080/',
            AccountInformations: [],



        },
        methods: {
            GetInfo: function () {
                var model = this;
                var param = {
                    EmailAddress: userUN,
                    ProjectCodes: userPC
                };

                axios.post(this.APIURL + 'api/Reference/GetCustomerPortalAccountInfo', param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            OpenSOA: function (item) {
                var url = "~/../SOA?cutOffDate=" + item.DueDateFormatted + "&paNo=" + item.PurchaseAgreementNumber + "&projectCode=" + item.ProjectCode;
                window.open(url, "_blank");
            }
        },
        mounted: function () {
            this.GetInfo();
        }
    });

   

})