$(function () {
    window.model = new Vue({
        el: '#appModuleManagement',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            AppModuleData: {
                Id: undefined,
                Code: '',
                Name: '',
                Description: '',
                Binding: '',
                Path: '',
                IsMenu: false
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetAppModuleList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.List = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            GetMenus: function () {
                var model = this.$data;
                axios.get('../../api/AppConfig/GetAppModuleMenus')
                    .then(response => {
                        var selectVal = {};
                        selectVal[null] = 'Select';

                        if (response.data != undefined && response.data != null) {

                            $.each(response.data, function (i, v) {
                                selectVal[v.Id] = v.Name;
                            })
                        }

                        var select = $('#moduleMenus').data('select');
                        select.data(selectVal);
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
                this.GetMenus();

                Metro.dialog.open('#appModuleDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.all([this.GetMenus(),
                axios.get('../../api/AppConfig/GetAppModuleById?id=' + item.Id)])
                    .then(axios.spread(function (menu, response) {                        
                        app.mapModel(response.data, model.AppModuleData);
                        if (app.notNullOrUndefined(response.data.ParentMenuId)) {
                            $('#moduleMenus').val(response.data.ParentMenuId);
                        }

                        Metro.dialog.open('#appModuleDialog');
                    }));
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.AppModuleData = {
                    Id: undefined,
                    Code: '',
                    Name: '',
                    Description: '',
                    Binding: '',
                    IsMenu: false,
                    Path: ''
                }

                if (isClose) {
                    Metro.dialog.close('#appModuleDialog');
                }
            },
            Save: function () {
                var param = this.AppModuleData;
                param.ParentMenuId = $('#moduleMenus').val();

                var isSuccessful = this.ValidateModel(param);

                if (isSuccessful) {

                    axios.post(this.IsEdit ? '../../api/AppConfig/EditAppModule' : '../../api/AppConfig/CreateAppModule', param)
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