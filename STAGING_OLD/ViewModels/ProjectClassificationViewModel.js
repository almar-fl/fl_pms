$(function () {

    var model = new Vue({
        el: '#projectClassificationModel',
        data: {
            APIURL: pscAPI,
            Id: 0,
            ProjectCode: 'HO',
            LandOwnerIdKey: '',
            IsSingle: false,
            GoogleMapURL: '',
            List: [],
            Projects: [],
            LandOwners: []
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

                        this.Projects = mapItem;
                    });
            },
            GetLandOwners: function () {
                var projectCode = this.ProjectCode;
                if (!this.IsSingle) {
                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var projects = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Code;
                                })
                                .ToArray();

                            var mapItem = [];

                            if (app.notNullOrUndefined(projects) && projects.length > 0) {
                                mapItem = $.map(projects, function (item) {
                                    return result = {
                                        Text: item.Description,
                                        Value: item.Id + '_' + item.Key
                                    };
                                });
                            };

                            mapItem.unshift({ Text: 'Choose', Value: '' });

                            this.LandOwners = mapItem;
                        });
                } else {
                    this.LandOwners = [{ Text: 'Choose', Value: '' }];
                    this.LandOwnerIdKey = '';
                }

            },
            GetLandOwnersEdit: function (val, model) {
                var projectCode = model.ProjectCode;

                if (!this.IsSingle) {
                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var projects = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Code;
                                })
                                .ToArray();

                            var mapItem = [];

                            if (app.notNullOrUndefined(projects) && projects.length > 0) {
                                mapItem = $.map(projects, function (item) {
                                    return result = {
                                        Text: item.Description,
                                        Value: item.Id + '_' + item.Key
                                    };
                                });
                            };

                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            model.LandOwnerIdKey = val;

                            model.LandOwners = mapItem;


                        });
                } else {
                    this.LandOwners = [{ Text: 'Choose', Value: '' }];
                    this.LandOwnerIdKey = '';
                }
            },
            GetList: function () {
                axios.get('../../api/Administration/GetListProjectClassification')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            AddNew: function () {
                this.ClearValues(false);
                this.LandOwners = [{ Text: 'Choose', Value: '' }];
                this.GetProjects();
                $('#ProjectClassification-modal').modal();
            },
            Edit: function (id) {
                this.ClearValues();
                var model = this;

                axios.all([
                    model.GetProjects(),
                    axios.get('../../api/Administration/GetProjectClassificationById?id=' + id),
                ])
                    .then(axios.spread(function (projects, projectClassification, lo) {
                        var record = projectClassification.data;
                        if (app.notNullOrUndefined(record)) {
                            model.Id = record.Id;
                            model.ProjectCode = record.ProjectCode;

                            model.GetLandOwnersEdit(record.LandOwnerIdKey, model)

                            model.IsSingle = record.IsSingle;
                            model.GoogleMapURL = record.GoogleMapURL;
                            $('#ProjectClassification-modal').modal()
                        }
                    }));

            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByHouserId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    ProjectCode: this.ProjectCode,
                    LandOwnerIdKey: this.LandOwnerIdKey,
                    IsSingle: this.IsSingle,
                    GoogleMapURL: this.GoogleMapURL
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateProjectClassification' : '../../api/Administration/EditProjectClassification', param)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Project Classification User Saving Successful' : 'Project Classification Saving Failed', response.data.Messages);
                        if (response.data.IsSuccessful) {
                            this.GetList();
                            this.ClearValues(true);
                        }
                    });
            },
            ClearValues: function (isCloseModal) {
                this.Id = 0;
                this.ProjectCode = 'HO';
                this.LandOwnerIdKey = '';
                this.IsSingle = false;
                this.GoogleMapURL = '';
                this.Projects = [];
                this.LandOwners = [];

                if (isCloseModal) {
                    $('#ProjectClassification-modal').modal('hide')
                }
            }
        },
        mounted: function () {
            this.GetList();
        },
        watch: {
            IsSingle: function (val) {
                if (val) {
                    this.LandOwnerIdKey = '';
                } else {
                    this.GetLandOwners();
                }
            },
            LandOwnerIdKey: function (val) {
                if (app.stringNotNullorEmpty(val)) {
                    this.IsSingle = false;
                } else {
                    this.IsSingle = true;
                }
            }
        }
    });

})