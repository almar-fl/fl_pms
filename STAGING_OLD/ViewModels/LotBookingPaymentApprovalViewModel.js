$(function () {

    var model = new Vue({
        el: '#lotBookingApprovalModel',
        data: {
            ApprovalList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: 'BAC'
            },
        },
        methods: {
            GetList: function () {
                var model = this;

                axios.post('../../api/Administration/GetListLotBookingPaymentApprovalTable', model.TableFilterModel)
                    .then(response => {
                        this.ApprovalList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },
            Approve: function (id) {
                axios.get('../../api/Administration/ApproveLotPayment?id=' + id)
                    .then(response => {
                        console.log(response);
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Lot Booking Payment Approval Succesful' : 'Lot Booking Payment Approval Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                        }
                    });
            },
            Cancel: function (id) {
                console.log(id);

            }
            
        },
        mounted: function () {
            this.GetList()
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetList();
            }
        },
        created: function () {

            this.debouncedGetList = _.debounce(this.GetList, 500);

        }
    });

})