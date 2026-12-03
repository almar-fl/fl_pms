$(function () {

    window.model = new Vue({
        el: '#userManagement',
        data: {
            AgentList: [],
            UserList: [],
            UserProjectList: [],
            UserRoleList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: ''
            },
            TableUserRoleFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Id: undefined
            },
            UserData: {
                Id: '00000000-0000-0000-0000-000000000000',
                AgentId: '',
                AgentName: '',
                Username: '',
                FirstName: '',
                MiddleName: '',
                LastName: '',
                EmailAddress: '',
                AgentId: '',
                SecurityAnswer: '',
                IsActive: false,
                IsSearched: false,
                IsSingleSearch: true,
                IsHeadOfficeUser: false
            },
            UserRoleData: {
                Id: undefined,
                RoleId: undefined,
                IsMainRole: false
            },
            UserProjectsData: {
                Id: undefined,
                UserId: undefined,
                ProjectCode: ''
            },
            IsEdit: false,
            IsEditUserRole: false,
            IsShowList: false,
            ProfileLoading: false,
            ShowProfile: false,
            IsProjectsLoaded: false,
            UserProject: {
                AgentId: undefined,
                AgentKey: '',
                ProjectCode: ''
            }
        },
        created: function () {
            this.debouncedSearchAgent = _.debounce(this.SearchAgents, 500)
        },
        methods: {
            GetUserList: function () {
                var model = this.$data;
                model.TableFilterModel.Project = $('#projects').val();

                return axios.post('../../api/Account/GetUserList', model.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.UserList = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            GetUserRoleList: function () {
                var model = this.$data;
                return axios.post('../../api/Account/GetUserRoleList', this.TableUserRoleFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.UserRoleList = response.data.Data;
                            model.TableUserRoleFilterModel.PageIndex = response.data.PageIndex;
                            model.TableUserRoleFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetUserList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetUserList();
            },
            TableUserRolePageClick: function (val) {
                this.TableUserRoleFilterModel.PageIndex = val;
                this.GetUserRoleList();
            },
            TableUserRoleNextPage: function (val) {
                this.TableUserRoleFilterModel.PageIndex = this.TableUserRoleFilterModel.PageIndex + (val ? 1 : -1);
                this.GetUserRoleList();
            },
            AddItem: function () {
                this.ClearData(false);
                Metro.dialog.open('#userDialog');
            },
            EditItem: function (item) {
                var model = this.$data;
                this.ClearData(false);
                this.IsEdit = true;

                axios.get('../../api/Account/GetUserById?id=' + item.Id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            model.UserData = response.data;
                            Metro.dialog.open('#userDialog');
                        }
                    });
            },
            ClearData: function (isCloseDialog) {
                this.IsEdit = false;
                this.UserProjectList = [];
                this.UserData = {
                    Id: '00000000-0000-0000-0000-000000000000',
                    Username: '',
                    FirstName: '',
                    MiddleName: '',
                    LastName: '',
                    EmailAddress: '',
                    IsActive: false
                }

                this.UserProjectsData = {
                    Id: undefined,
                    UserId: undefined,
                    ProjectCode: ''
                }

                this.UserProject = {
                    AgentId: undefined,
                    AgentKey: '',
                    ProjectCode: ''
                }

                var select = $('#userProjects').data('select');
                select.reset();

                if (isCloseDialog) {
                    Metro.dialog.close('#userDialog');
                }

            },
            GetSecurityQuestions: function () {
                var code = 'SECURITY_QUESTION';

                axios.get('../../api/AppConfig/GetReferenceByTypeCode?code=' + code)
                    .then(response => {

                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Id] = v.Name;
                        })

                        var select = $('#securityQuestions').data('select');
                        select.data(selectVal);
                    });
            },
            AddProject: function (item) {
                this.ClearData(false);
                this.UserProjectsData.UserId = item.Id;

                axios.get('../../api/Account/GetUserProjects?userId=' + item.Id)
                    .then(response => {
                        this.UserProjectList = response.data;
                        Metro.dialog.open('#projectListDialog');
                    });

            },
            Save: function () {
                var param = this.UserData;
                if (!this.IsEdit) {
                    var userProjects = [];
                    this.UserProject.UserId = this.UserData.Id;
                    userProjects.push(this.UserProject);
                    param.UserProjects = userProjects;
                }

                axios.post(this.IsEdit ? '../../api/Account/UpdateUser' : '../../api/Account/CreateUser', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            this.GetUserList();
                            this.ClearData(true);
                        }
                    });
            },
            SaveProjects: function () {
                var param = this.UserProjectsData;
                param.ProjectCode = $('#userProjects').val();

                axios.post('../../api/Account/SaveUserProjects', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            this.ClearData(false);
                            Metro.dialog.close('#projectListDialog');
                        }
                    });
            },
            ManageUserRoles: function (item) {
                this.TableUserRoleFilterModel.Id = item.Id;
                this.GetUserRoleList();
                Metro.dialog.open('#userRoleListDialog');
            },
            AddUserRole: function () {
                this.ClearUserRoleData();
                this.GetRoles();
                Metro.dialog.open('#userRoleDialog');
            },
            EditUserRole: function (item) {
                var model = this.$data;
                this.ClearUserRoleData(false);
                this.IsEditUserRole = true;

                axios.all([axios.get('../../api/Account/GetRoles'),
                axios.get('../../api/Account/GetUserRoleById?id=' + item.Id)])
                    .then(axios.spread(function (roles, response) {
                        var selectVal = {};
                        selectVal[''] = 'Select';

                        $.each(roles.data, function (i, v) {
                            selectVal[v.Id] = v.Name;
                        })
                        var select = $('#roleList').data('select');
                        select.data(selectVal);

                        model.UserRoleData = response.data;
                        $('#roleList').data('select').val(response.data.RoleId);
                        Metro.dialog.open('#userRoleDialog');
                    }));
            },
            SaveUserRole: function () {
                var param = this.UserRoleData;
                param.RoleId = $('#roleList').val();
                param.UserId = this.TableUserRoleFilterModel.Id;

                axios.post(this.IsEditUserRole ? '../../api/Account/UpdateUserRole' : '../../api/Account/CreateUserRole', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            this.GetUserRoleList();
                            Metro.dialog.close('#userRoleDialog');
                        }
                    });
            },
            ClearUserRoleData: function () {
                this.IsEditUserRole = false;
                this.UserRoleData = {
                    Id: undefined,
                    RoleId: undefined,
                    IsMainRole: false
                }
            },
            GetRoles: function () {
                var model = this.$data;
                axios.get('../../api/Account/GetRoles')
                    .then(response => {
                        var selectVal = {};
                        selectVal[''] = 'Select';

                        if (response.data != undefined && response.data != null) {

                            $.each(response.data, function (i, v) {
                                selectVal[v.Id] = v.Name;
                            })
                        }

                        var select = $('#roleList').data('select');
                        select.data(selectVal);
                    });
            },
            SearchAgents: function () {
                if (app.notNullOrUndefined(this.UserData.AgentName) && app.stringNotNullorEmpty(this.UserData.AgentName)) {

                    axios.get('../../api/MapMapping/GetAgents?searchTerm=' + this.UserData.AgentName + '&projectCode=' + this.TableFilterModel.Project).then(response => {
                        if (response.data != undefined && response.data != null) {
                            this.ProfileLoading = false;
                            this.AgentList = response.data.Data;
                            this.ShowList = true;
                        }
                    });
                } else {
                    this.ShowList = false;
                    this.UserData = {
                        AgentId: '',
                        AgentName: '',
                        Username: '',
                        FirstName: '',
                        MiddleName: '',
                        LastName: '',
                        EmailAddress: ''
                    }

                    this.UserProject = {
                        AgentId: undefined,
                        AgentKey: '',
                        ProjectCode: ''
                    }
                }
            },
            SelectAgent: function (val) {
                this.UserData.FirstName = val.FirstName;
                this.UserData.LastName = val.Surname;
                this.UserData.MiddleName = val.MiddleName;
                this.UserData.EmailAddress = val.EmailAddress;

                this.UserProject.AgentId = val.Id;
                this.UserProject.AgentKey = val.CompositeKey;
                this.UserProject.ProjectCode = $('#projects').val();

                this.ProfileLoading = true;
                this.ShowList = false;
                this.ShowProfile = true;
                setTimeout(() => {
                    this.ProfileLoading = false;
                }, 0);
            },
            WatchAgentId: function () {
                if (!this.ProfileLoading) {
                    this.debouncedSearchAgent();
                }
            },
            GetProjects: function () {
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Code] = v.Code;
                        })

                        var select = $('#projects').data('select');
                        select.data(selectVal);

                        var userSelect = $('#userProjects').data('select');
                        userSelect.data(selectVal);

                        this.IsProjectsLoaded = true;
                    });
            },
            UpdateUserProject: function (item, isEdit) {
                this.UserProjectsData = item;
                var param = this.UserProjectsData;

                axios.post(isEdit ? '../../api/Account/UpdateUserProjects' : '../../api/Account/DeleteUserProjects', param)
                    .then(response => {
                        if (isEdit) {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);
                        } else {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Deletion successful' : 'Deletion failed', response.data.Messages);
                        }

                        if (response.data.IsSuccessful) {
                            this.ClearData(false);
                            Metro.dialog.close('#projectListDialog');

                            if (!isEdit) {
                                this.GetUserList();
                            }
                        }
                    });
            }
        },
        mounted: function () {
            Metro.init()
            this.GetProjects();
            this.GetUserList();
        }
    })

    $('#projects').change(function () {
        if (window.model.IsProjectsLoaded) {
            window.model.GetUserList();
        }
    });
    window.vm = model;
})