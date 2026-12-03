$(function () {

    var model = new Vue({
        el: '#intermentAppointmentModel',
        data: {
            APIURL: pscAPI,
            Appointments: [],
            RequestList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            RequestTableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                EmailAddress: userUN,
                ProjectCodes: userPC
            }
        },
        methods: {
            GetAppointmentList: function () {
                var model = this;

                axios.post('../../api/Transaction/GetIntermentAppointmentTable', model.TableFilterModel)
                    .then(response => {
                        this.Appointments = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            GetRequestList: function () {
                var model = this;

                axios.post(this.APIURL + 'api/Reference/GetCustomerPortalCustomerAccountsTable', model.RequestTableFilterModel)
                    .then(response => {
                        this.RequestList = response.data.Data;
                        this.RequestTableFilterModel.PageIndex = response.data.PageIndex;
                        this.RequestTableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            RequestAppointment: function () {
                //axios.get('../../api/Transaction/CheckPendingAppointment?paNo=' + item.PurchaseAgreementNumber)
                //    .then(response => {
                //        if (response.data.IsSuccessful) {
                //            window.location.href = "/IntermentAppointment/RequestAppointment?pa=" + item.PurchaseAgreementNumber + '&pc=' + item.ProjectCode;
                //        } else {
                //            appNotifier.Show('error', 'Appointment Failed', response.data.Messages);
                //        }
                //    });

                window.location.href = "/IntermentAppointment/RequestAppointment";
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAppointmentList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAppointmentList();
            },
            RequestTablePageClick: function (val) {
                this.RequestTableFilterModel.PageIndex = val;
                this.GetRequestList();
            },
            RequestTableNextPage: function (val) {
                this.RequestTableFilterModel.PageIndex = this.RequestTableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetRequestList();
            },
            ViewAppointment: function (item) {
                window.location.href = "/IntermentAppointment/ViewAppointment?id=" + item.Id;
            },
            CancelAppointment: function (item) {
                var param = {
                    Id: item.Id,
                    StatusAction: 'Cancel'
                }
                axios.post('../../api/Administration/ChangeIntermentAppointmentStatus', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Appointment Cancellation Successful' : 'Appointment Cancellation Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetAppointmentList();
                        }
                    });
            }

        },
        mounted: function () {
           
            this.GetAppointmentList();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetAppointmentList();
            },
            'RequestTableFilterModel.SearchTerm': function () {
                this.RequestTableFilterModel.PageIndex = 0;
                this.debouncedGetRequestList();
            },
            'RequestTableFilterModel.NumberOfRows': function (val) {
                this.RequestTableFilterModel.NumberOfRows = val;
                this.RequestTableFilterModel.TotalRows = 0;

                this.GetRequestList();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetAppointmentList, 500);
            this.debouncedGetRequestList = _.debounce(this.GetRequestList, 500);

        }
    });

})