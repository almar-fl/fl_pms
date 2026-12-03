$(function () {
    window.model = new Vue({
        el: '#phaseMapManagement',
        data: {
            MapList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: ''
            },
            MapData: {
                Id: '00000000-0000-0000-0000-000000000000',
                Name: '',
                File: undefined,
                Project: '',
                IsActive: false,
                ImagePath: '../../Content/Images/DefaultNoImage.jpg',
                LandOwnerIdKey: ''
            },
            IsEdit: false,
            IsImageNotChanged: false,
            LandOwners: []
        },
        methods: {
            GetLandOwners: function () {
                var projectCode = $('#projects').val();
                axios.get('../../api/MapMapping/GetPMSLandowners?projectCode=' + projectCode)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                            var selectVal = {};
                            selectVal[''] = 'Choose';
                            $.each(response.data, function (i, v) {
                                var idKey = v.Id + '_' + v.Key;
                                selectVal[idKey] = v.Code;
                            })

                            var select = $('#landOwners').data('select');
                            select.data(selectVal);
                        }
                    });
            },
            GetList: function () {
                var model = this.$data;
                this.TableFilterModel.Project = $('#projects').val();

                return axios.post('../../api/MapMapping/GetPhaseMapList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.MapList = response.data.Data;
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
                this.GetLandOwners();
                Metro.dialog.open('#mapDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                this.IsImageNotChanged = true;

                axios.get('../../api/MapMapping/GetPhaseMap?id=' + item.Id)
                    .then(response => {
                        app.mapModel(response.data, this.MapData);
                        this.MapData.ImagePath = '../../FileStash/PhaseMap/' + response.data.ImageName
                        Metro.dialog.open('#mapDialog');
                    });

            },
            GetPMSProjects: function () {
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Code] = v.Code;
                        })

                        var select = $('#projects').data('select');
                        select.data(selectVal);
                    });
            },
            SelectPhoto: function (event) {
                var file = event.target.files;
                this.IsImageNotChanged = false;

                if (file.length > 0) {
                    this.MapData.File = file[0];
                } else {
                    this.MapData.File = undefined;
                }
            },
            ClearData: function (isClose) {
                this.IsEdit = false;
                this.IsImageNotChanged = false;

                this.MapData = {
                    Id: '00000000-0000-0000-0000-000000000000',
                    Name: '',
                    Project: '',
                    File: undefined,
                    IsActive: false,
                    ImagePath: '../../Content/Images/DefaultNoImage.jpg'
                }

                $('#mapFile').val(undefined);

                if (isClose) {
                    Metro.dialog.close('#mapDialog');
                }
            },
            Save: function () {
                //var file = $('#mapFile').data('file');
                //this.MapData.File = file.elem.files[0];

                var isSuccessful = this.ValidateModel(this.MapData);

                if (isSuccessful) {
                    var fd = new FormData();
                    if (this.MapData.File != undefined) {
                        fd.append('image', this.MapData.File, this.MapData.File.name);
                    }
                    fd.append('id', this.MapData.Id);
                    fd.append('mapName', this.MapData.Name);
                    fd.append('mapIsActive', this.MapData.IsActive);
                    fd.append('projectCode', $('#projects').val());
                    fd.append('landOwnerIdKey', $('#landOwners').val());

                    axios.post(this.IsEdit ? '../../api/MapMapping/EditPhaseMap' : '../../api/MapMapping/CreatePhaseMap', fd)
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
                if (data.File == undefined && !this.IsEdit) {
                    messages.push('Image is required.');
                    isSuccessful = false;
                }

                if (!isSuccessful) {
                    appNotifier.Show('error', 'Saving failed', messages);
                }

                return isSuccessful;
            },            
            Mapping: function (item) {
               
                window.location.href = "../PhaseMap/Mapping?id=" + item.Id;
            }
        },
        mounted: function () {
            Metro.init()
            this.GetPMSProjects();
            this.GetList();
        }


    })
    window.vm = model;
})