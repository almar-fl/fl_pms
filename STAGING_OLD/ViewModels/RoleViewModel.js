$(function () {
    window.model = new Vue({
        el: '#roleManagement',
        data: {
            List: [],
            RoleAccessList: [],         
            BindingList: [],
            BindingListComplete: [],
            RoleBindings: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            RoleData: {
                Id: undefined,
                Code: '',
                Name: '',
                Description: '',
                IsActive: false
            },
            RoleAccessData: {
                Id: undefined,
                RoleId: undefined,
                AppModuleId: undefined,
                Bindings: '',
                SequenceNumber: 0
            },
            TableRoleFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Id: undefined
            },
            IsEdit: false,
            IsEditRoleAccess: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/Account/GetRoleList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.List = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            GetRoleAccessList: function () {
                var model = this.$data;

                return axios.post('../../api/Account/GetRoleAccessList', this.TableRoleFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.RoleAccessList = response.data.Data;
                            model.TableRoleFilterModel.PageIndex = response.data.PageIndex;
                            model.TableRoleFilterModel.TotalRows = response.data.TotalRows;

                            Metro.dialog.open('#roleAccessListDialog');
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableRoleFilterModel.PageIndex = this.TableRoleFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },
            TableRolePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetRoleAccessList();
            },
            TableRoleNextPage: function (val) {
                this.TableRoleFilterModel.PageIndex = this.TableRoleFilterModel.PageIndex + (val ? 1 : -1);
                this.GetRoleAccessList();
            },
            AddItem: function () {
                this.ClearData(false);
                Metro.dialog.open('#roleDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;

                axios.get('../../api/Account/GetRoleById?id=' + item.Id)
                    .then(response => {
                        model.RoleData = response.data;
                        Metro.dialog.open('#roleDialog');
                    });

            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.RoleData = {
                    Id: undefined,
                    Code: '',
                    Name: '',
                    Description: '',
                    IsActive: false
                }

                if (isClose) {
                    Metro.dialog.close('#roleDialog');
                }
            },
            Save: function () {
                var param = this.RoleData;
                var isSuccessful = this.ValidateModel(param, true);

                if (isSuccessful) {

                    axios.post(this.IsEdit ? '../../api/Account/UpdateRole' : '../../api/Account/CreateRole', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.ClearData(true);
                            }
                        });

                };
            },
            SaveRoleAccess: function () {
                var param = this.RoleAccessData;
                var selectedBindings = [];
                $.each(this.BindingList, function (i, v) {
                    if (v.IsSelected) {
                        selectedBindings.push(v.Binding);
                    }                    
                });

                param.RoleId = this.TableRoleFilterModel.Id;
                param.AppModuleId = $('#moduleMenus').val();
                param.Bindings = selectedBindings.length > 0 ? selectedBindings.join(',') : '';

                var isSuccessful = this.ValidateModel(param, false);

                if (isSuccessful) {

                    axios.post(this.IsEditRoleAccess ? '../../api/Account/UpdateRoleAccess' : '../../api/Account/CreateRoleAccess', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                this.GetRoleAccessList();
                                Metro.dialog.close('#roleAccessDialog');
                            }
                        });

                };
            },
            ViewAccessRights: function (item) {
                this.TableRoleFilterModel.Id = item.Id;
                this.GetRoleAccessList();
            },
            AddRoleAccess: function () {
                this.ClearRoleAccessData();
                this.GetAppModules();
                Metro.dialog.open('#roleAccessDialog');
            },
            EditRoleAccess: function (item) {
                this.ClearRoleAccessData();
                this.IsEditRoleAccess = true;
                var model = this;

                axios.all([axios.get('../../api/AppConfig/GetAllAppModules'),
                axios.get('../../api/Account/GetRoleAccessById?id=' + item.Id)])
                    .then(axios.spread(function (appModules, response) {
                        var selectVal = {};
                        selectVal[''] = 'Select';

                        $.each(appModules.data, function (i, v) {
                            selectVal[v.Id] = v.Name;                            
                        })

                        model.BindingListComplete = appModules.data;

                        var select = $('#moduleMenus').data('select');
                        select.data(selectVal);

                        model.RoleAccessData = response.data;
                        $('#moduleMenus').data('select').val(response.data.AppModuleId);
                        Metro.dialog.open('#roleAccessDialog');
                    }));
            },
            GetAppModules: function () {
                var model = this.$data;
                axios.get('../../api/AppConfig/GetAllAppModules')
                    .then(response => {
                        var selectVal = {};
                        selectVal[''] = 'Select';

                        if (response.data != undefined && response.data != null) {

                            $.each(response.data, function (i, v) {
                                selectVal[v.Id] = v.Name;
                            })
                        }

                        var select = $('#moduleMenus').data('select');
                        select.data(selectVal);
                        this.BindingListComplete = response.data;
                    });
            },
            ValidateModel: function (data, isForRole) {
                var isSuccessful = true;
                var messages = [];

                if (isForRole) {
                    if (data.Name == '') {
                        messages.push('Name is required.');
                        isSuccessful = false;
                    }

                    if (data.Code == '') {
                        messages.push('Code is required.');
                        isSuccessful = false;
                    }
                } else {
                    if (data.AppModuleId == null) {
                        messages.push('Module is required.');
                        isSuccessful = false;
                    }

                    if (data.SequenceNumber == '') {
                        messages.push('Sequence number is required.');
                        isSuccessful = false;
                    }
                }


                if (!isSuccessful) {
                    appNotifier.Show('error', 'Saving failed', messages);
                }

                return isSuccessful;
            },
            ClearRoleAccessData: function () {
                this.IsEditRoleAccess = false;
                this.RoleAccessData = {
                    Id: undefined,
                    AppModuleId: undefined,
                    Bindings: '',
                    SequenceNumber: 0
                }
            }
        },
        mounted: function () {
            Metro.init()
            this.GetList();
        }


    })
    window.vm = model;

    $('#moduleMenus').change(function () {
        var val = $(this).val();
        
        if (val != null && val != '') {   
            var completeList = window.model.BindingListComplete;
            var selectedRoleBinding = window.model.RoleAccessData.Bindings;
            var bindingList = [];
            
            var list = completeList.filter(function (v) { 
                return v.Id == val;
            });

            if (list.length > 0) {                
                $.each(list[0].Binding.split(","), function (i, v) {
                    var isSelected = app.stringNotNullorEmpty(selectedRoleBinding) && (selectedRoleBinding.split(',').indexOf(v) > -1);
                    bindingList.push({
                        Binding: v,
                        IsSelected: isSelected
                    })
                })
            }
            window.model.BindingList = bindingList;
            
        } else {
            window.model.BindingList = [];
        }
    });
})