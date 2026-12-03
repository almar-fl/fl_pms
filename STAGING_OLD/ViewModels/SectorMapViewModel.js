$(function () {

    var selectedSector;
    window.model = new Vue({
        el: '#sectorMapManagement',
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
                IsEstateLot: false,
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

                return axios.post('../../api/MapMapping/GetSectorMapList', this.TableFilterModel)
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
                this.GetPMSPhases(true);
                Metro.dialog.open('#mapDialog');
            },
            EditItem: function (item) {
                var projectCode = $('#projects').val();
                var model = this;
                this.ClearData(false);
                this.IsEdit = true;
                this.IsImageNotChanged = true;

                axios.all([axios.get('../../api/MapMapping/GetPMSPhases?projectCode=' + projectCode),
                axios.get('../../api/MapMapping/GetSectorMap?id=' + item.Id)])
                    .then(axios.spread(function (phases, response) {
                        var selectVal = {};
                        selectVal[''] = 'Select';
                        $.each(phases.data, function (z, v) {
                            selectVal[v.Id + '_' + v.CompositeKey] = v.Code + ' - ' + v.Description;
                        })
                        var select = $('#phaseList').data('select');
                        select.data(selectVal);

                        model.MapData = response.data;
                                              
                        $('#phaseList').data('select').val(response.data.PhaseId + '_' + response.data.PhaseKey);


                        //$('#sectorList').data('select').val(response.data.SectorId + '_' + response.data.SectorKey);
                       
                        
                        selectedSector = response.data.SectorId + '_' + response.data.SectorKey;


                        //$('#sectorList').val(response.data.SectorId + '_' + response.data.SectorKey).change();


                        model.MapData.ImagePath = '../../FileStash/SectorMap/' + response.data.ImageName
                        Metro.dialog.open('#mapDialog');
                    }));


                //axios.get('../../api/MapMapping/GetSectorMap?id=' + item.Id)
                //    .then(response => {
                //        //app.mapModel(response.data, this.MapData);
                //        //$('#phaseList').data('select').val(response.data.PhaseId + '_' + response.data.PhaseKey);
                //        $('#sectorList').data('select').val(response.data.SectorId + '_' + response.data.SectorKey);

                //        //this.MapData.ImagePath = '../../FileStash/SectorMap/' + response.data.ImageName
                //        //Metro.dialog.open('#mapDialog');
                //    });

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
            GetPMSPhases: function (isAdd) {
                var projectCode = $('#projects').val();

                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    axios.get('../../api/MapMapping/GetPMSPhases?projectCode=' + projectCode)
                        .then(response => {
                            var selectVal = {};
                            selectVal[''] = 'Select';
                            $.each(response.data, function (i, v) {
                                selectVal[v.Id + '_' + v.CompositeKey] = v.Code + ' - ' + v.Description;
                            })
                            var select = $('#phaseList').data('select');
                            select.data(selectVal);

                            if (isAdd) {
                                Metro.dialog.open('#mappingDialog');
                            }                            
                        });
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSSectors: function (phaseId, phaseKey) {
                var projectCode = $('#projects').val();
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    var selectVal = {};
                    selectVal[''] = 'Select';
                    var select = $('#sectorList').data('select');
                    select.reset();
                    if (app.notNullOrUndefined(phaseId) && app.stringNotNullorEmpty(phaseId)) {
                        axios.get('../../api/MapMapping/GetPMSSectors?projectCode=' + projectCode + '&phaseId=' + phaseId + '&phaseKey=' + phaseKey)
                            .then(response => {

                                selectVal = {};
                                selectVal[''] = 'Select';
                                $.each(response.data, function (i, v) {
                                    selectVal[v.Id + '_' + v.CompositeKey] = v.Code == 'L' ? v.Code + ' ' : v.Code;
                                })

                                select = $('#sectorList').data('select');
                                select.data(selectVal);

                                //console.log(selectVal);

                                if (selectedSector != "") {
                                    select.val(selectedSector);

                                    //console.log("LOGGED BY ME" + selectedSector);
                                }

                            });
                    } else {
                        select.reset();
                        select.data(selectVal);

                        //console.log("LOGGED BY ME RESET CALLED");
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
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
                    IsEstateLot: false,
                    IsActive: false,
                    ImagePath: '../../Content/Images/DefaultNoImage.jpg'
                }

                selectedSector = "";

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
                    fd.append('mapIsEstateLot', this.MapData.IsEstateLot);
                    fd.append('mapIsActive', this.MapData.IsActive);
                    fd.append('projectCode', $('#projects').val());
                    fd.append('sector', $('#sectorList').val());
                    fd.append('phase', $('#phaseList').val());


                    axios.post(this.IsEdit ? '../../api/MapMapping/EditSectorMap' : '../../api/MapMapping/CreateSectorMap', fd)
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
                window.location.href = "../SectorMap/Mapping?id=" + item.Id;
            }
        },
        mounted: function () {
            Metro.init()
            this.GetPMSProjects();
            this.GetList();
        }


    })
    window.vm = model;

    //$('#phaseList').change(function () {
    //    var val = $(this).val();
    //    window.model.GetPMSSectors(app.getIdKey(val).Id, app.getIdKey(val).Key);

    //    selectedSector = "";
    //});

})