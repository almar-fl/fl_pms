$(function () {
    window.model = new Vue({
        el: '#mainMapManagement',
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
                ImagePath: '../../Content/Images/DefaultNoImage.jpg'
            },
            IsEdit: false,
            IsImageNotChanged: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;
                this.TableFilterModel.Project = $('#projects').val();

                return axios.post('../../api/MapMapping/GetMainMapList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.MapList = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            GetProjects: function () {
                var model = this.$data;
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            var selectVal = {};
                            $.each(response.data, function (i, v) {
                                selectVal[v.Code] = v.Code;
                            })

                            var select = $('#projects').data('select');
                            select.data(selectVal);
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

                Metro.dialog.open('#mapDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                this.IsImageNotChanged = true;

                axios.get('../../api/MapMapping/GetMainMap?id=' + item.Id)
                    .then(response => {
                        app.mapModel(response.data, this.MapData);
                        this.MapData.ImagePath = '../../FileStash/MainMap/' + response.data.ImageName
                        Metro.dialog.open('#mapDialog');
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
                var isSuccessful = this.ValidateModel(this.MapData);

                if (isSuccessful) {
                    var fd = new FormData();
                    if (this.MapData.File != undefined) {
                        fd.append('image', this.MapData.File, this.MapData.File.name);
                    }
                    fd.append('projectCode', $('#projects').val());
                    fd.append('id', this.MapData.Id);
                    fd.append('mapName', this.MapData.Name);
                    fd.append('mapIsActive', this.MapData.IsActive);

                    axios.post(this.IsEdit ? '../../api/MapMapping/EditMainMap' : '../../api/MapMapping/CreateMainMap', fd)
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
                window.location.href = "../MainMap/Mapping?id=" + item.Id;
            }
        },
        mounted: function () {
            Metro.init()
            this.GetProjects();
            this.GetList();
        }


    })
    window.vm = model;


    $('#projects').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            if (val != "-") {
                window.model.GetList();
            } else {
                window.model.MapList = [];
            }
        } else {
            window.model.MapList = [];
        }
    })
})

