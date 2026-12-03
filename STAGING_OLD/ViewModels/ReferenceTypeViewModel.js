

$(function () {
    window.model = new Vue({
        el: '#referenceTypeManagement',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            ReferenceTypeData: {
                Id: undefined,
                Code: '',
                Name: ''
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetReferenceTypeList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.List = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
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
            AddItem: function () {
                this.ClearData(false);

                Metro.dialog.open('#referenceTypeDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.get('../../api/AppConfig/GetReferenceTypeById?id=' + item.Id)
                    .then(response => {
                        model.ReferenceTypeData = response.data;
                        Metro.dialog.open('#referenceTypeDialog');
                    });
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.ReferenceTypeData = {
                    Id: undefined,
                    Code: '',
                    Name: ''
                }

                if (isClose) {
                    Metro.dialog.close('#referenceTypeDialog');
                }
            },
            Save: function () {
                var param = this.ReferenceTypeData;
                if (app.ValidateForm('#mainForm')) {

                    axios.post(this.IsEdit ? '../../api/AppConfig/EditReferenceType' : '../../api/AppConfig/CreateReferenceType', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.ClearData(true);
                            }
                        });
                }
            }
        },
        mounted: function () {
            Metro.init()
            this.GetList();
        }


    })
    window.vm = model;
})