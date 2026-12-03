$(function () {

    var model = new Vue({
        el: '#emailConfigModel',
        data: {
            APIURL: pscAPI,
            ProjectCodeOption: {
                Projects: [],
                Project: 'HO'
            },
            Id: 0,
            Email: '',
            EmailTypeId: 0,
            EmailType: '',
            ProjectCode: '',
            EmailConfigList: [],
            ReferenceList: [],
            ReferenceCode:'EMAIL_TYPES',
        },
        methods: {
            GetProjects: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.ProjectCodeOption.Projects = mapItem;
                    });
            },
            //GetReference: function () {
            //    var model = this;

            //    axios.post('../../api/Administration/GetReferenceListTable', model.TableFilterModel)
            //        .then(response => {
            //            console.log(response.data.Data);
            //            this.ReferenceList = response.data.Data;
            //            this.TableFilterModel.PageIndex = response.data.PageIndex;
            //            this.TableFilterModel.TotalRows = response.data.TotalRows;
            //        });
            //},
            //TablePageClick: function (val) {
            //    this.TableFilterModel.PageIndex = val;
            //    this.GetReference();
            //},
            //TableNextPage: function (val) {
            //    this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
            //    this.GetReference();
            //},
            GetEmailConfigList: function () {
                axios.get('../../api/Administration/GetListEmailConfig')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.EmailConfigList = response.data;
                    });
            },
            GetReferenceList: function (ReferenceCode) {
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=EMAIL_TYPES')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.ReferenceList = response.data;
                    });
            },
            AddNew: function () {
                $('#emailconfig-modal').modal()
                this.Id = 0;
                this.Email = '';
                this.EmailTypeId = 0;
                this.ProjectCode = '';

            },
            Edit: function (id) {
                console.log(id);

                axios.get('../../api/Administration/GetByEmailConfigId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Id = response.data.Id;
                            this.Email = response.data.Email;
                            this.EmailTypeId = response.data.EmailTypeId;
                            this.ProjectCode = response.data.ProjectCode;
                            $('#emailconfig-modal').modal()
                        }
                    });
            },
            //Delete: function (id) {
            //    if (axios.get('../../api/Administration/GetByReferenceId?id=' + id)) {
            //        alert('Deleted successfully')
            //    }
            //    else {
            //        alert('Not successful')
            //    }
            //},
            Save: function () {
                var param = {
                    Id: this.Id,
                    Email: this.Email,
                    EmailTypeId: this.EmailTypeId,
                    ProjectCode: this.ProjectCode
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateEmailConfig' : '../../api/Administration/EditEmailConfig', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            alert(response.data.Messages[0]);
                            this.GetEmailConfigList();
                            this.ClearValues();
                            $('#emailconfig-modal').modal('hide')
                        } else {
                            alert(response.data.Messages[0]);
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.Email = '';
                this.EmailTypeId = 0;
                this.ProjectCode = '';
                $('#emailconfig-modal').modal('hide')

            }
        },
        mounted: function () {
            this.GetEmailConfigList();
            this.GetReferenceList();
            this.GetProjects();
        }
        //watch: {
        //    'TableFilterModel.SearchTerm': function () {
        //        this.TableFilterModel.PageIndex = 0;
        //        this.debouncedGetList();
        //    },
        //    'TableFilterModel.NumberOfRows': function (val) {
        //        this.TableFilterModel.NumberOfRows = val;
        //        this.TableFilterModel.TotalRows = 0;

        //        this.GetReference();
        //    }
        //},
        //created: function () {

        //    this.debouncedGetList = _.debounce(this.GetReference, 500);

        //}
    });

})