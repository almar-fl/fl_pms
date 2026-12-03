$(function () {
    window.model = new Vue({
        el: '#appConfigManagement',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            AppConfigData: {
                Id: undefined,
                Code: '',
                Name: '',
                Value: ''
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetAppConfigList', this.TableFilterModel)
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
                Metro.dialog.open('#appConfigDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.get('../../api/AppConfig/GetAppConfigById?id=' + item.Id)
                    .then(response => {
                        model.AppConfigData = response.data;
                        Metro.dialog.open('#appConfigDialog');
                    });
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.AppConfigData = {
                    Id: undefined,
                    Code: '',
                    Name: '',
                    Value: ''
                }

                if (isClose) {
                    Metro.dialog.close('#appConfigDialog');
                }
            },
            Save: function () {
                var param = this.AppConfigData;

                var isSuccessful = this.ValidateModel(param);

                if (isSuccessful) {

                    axios.post(this.IsEdit ? '../../api/AppConfig/EditAppConfig' : '../../api/AppConfig/CreateAppConfig', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.ClearData(true);
                            }
                        });

                };

            },
            ValidateModel: function (data) {
                var isSuccessful = true;
                var messages = [];

                if (data.Name == '') {
                    messages.push('Name is required.');
                    isSuccessful = false;
                }

                if (data.Code == '') {
                    messages.push('Code is required.');
                    isSuccessful = false;
                }

                if (data.Value == '') {
                    messages.push('Value is required.');
                    isSuccessful = false;
                }

                if (!isSuccessful) {
                    appNotifier.Show('error', 'Saving failed', messages);
                }

                return isSuccessful;
            }
        },
        mounted: function () {
            Metro.init()
            this.GetList();
        }


    })
    window.vm = model;
})