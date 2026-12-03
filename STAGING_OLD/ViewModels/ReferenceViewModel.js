

$(function () {
    window.model = new Vue({
        el: '#referenceManagement',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            ReferenceData: {
                Id: undefined,
                Code: '',
                Name: ''
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetReferenceList', this.TableFilterModel)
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
                this.GetReferenceTypes();

                Metro.dialog.open('#referenceDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.get('../../api/AppConfig/GetReferenceById?id=' + item.Id)
                    .then(response => {
                        model.ReferenceData = response.data;
                        Metro.dialog.open('#referenceDialog');
                    });
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.ReferenceData = {
                    Id: undefined,
                    Code: '',
                    Name: ''
                }

                var select = $('#referenceTypes').data('select');
                select.reset();

                if (isClose) {
                    Metro.dialog.close('#referenceDialog');
                }
            },
            GetReferenceTypes: function () {
                axios.get('../../api/AppConfig/GetAllReferenceTypes')
                    .then(response => {
                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Id] = v.Name;
                        })

                        var select = $('#referenceTypes').data('select');
                        select.data(selectVal);
                    });
            },
            Save: function () {
                var param = this.ReferenceData;
                if (app.ValidateForm('#mainForm')) {

                    param.ReferenceTypeId = $('#referenceTypes').val();

                    axios.post(this.IsEdit ? '../../api/AppConfig/EditReference' : '../../api/AppConfig/CreateReference', param)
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