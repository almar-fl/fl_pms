(function ($) {
    var model = new Vue({
        el: '#blockOffModel',
        data: {
            List: [],
            ImagePath: '../../Content/Images/DefaultNoImage.jpg',
            IsFilterVisible: true,
            Name: '',
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: ''
            },
            IsEdit: false,
            Lots: []
        },
        methods: {
            GetList: function () {
                var model = this.$data;
                this.TableFilterModel.Project = $('#projects').val();

                return axios.post('../../api/MapMapping/BlockOffList', this.TableFilterModel)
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
            BlockOff: function () {
                Metro.dialog.open('#blockOffDialog');
            },
            DeleteBlockOff: function (item) {

                var projectCode = $('#projects').val();
                var model = {
                    Id: item.Id,
                };

                axios.post('../../api/MapMapping/DeleteBlockOff', model)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Deletion successful' : 'Deletion failed', response.data.Messages);

                        if (response.data.IsSuccessful) {

                            //if (projectCode == "STR") {
                            //    var Key = '20210713';

                            //    var lotmodel = {
                            //        Id: model.Id,
                            //        Key: Key,
                            //        StatusCode: 'LOT_STATUS_A',
                            //        ProjectCode: $('#projects').val()
                            //    };
                            //    axios.post('https://system.forestlakeparks.com:8090/api/Reference/UpdateLotStatusOnline', lotmodel)
                            //        .then(response => {
                            //        });
                            //}

                            this.GetList();
                            //this.Lot = [];                      
                        }
                    });
            },
            Save: function () {
                var lot = $('#lotList').val();

                var selectLot = this.Lots.filter(function (x) {
                    return (x.Id + '_' + x.CompositeKey) == lot;
                })

                var model = {
                    Lot: lot,
                    LotDescription: selectLot[0].LotDescription,
                    Project: $('#projects').val(),
                    Sector: $('#sectorList').val()
                };

                axios.post('../../api/MapMapping/CreateBlockOff', model)

                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {

                            var lotId = selectLot[0].Id;
                            var lotKey = selectLot[0].CompositeKey;
                            var lotIdKey = lotId + '_' + lotKey;

                            var lotmodel = {
                                Lot: lotIdKey,
                                ProjectCode: $('#projects').val()
                            };

                            //axios.post('http://localhost:58395/api/Transaction/LotBlockOff', lotmodel)
                            //    .then(response => {
                            //    });

                            this.GetList();
                            //this.Lot = [];
                            //Metro.dialog.close('#blockOffDialog');
                        }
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
            GetPMSPhases: function (projectCode) {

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
                        });
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSSectors: function (projectCode, phaseId, phaseKey) {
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
                                    selectVal[v.Id + '_' + v.CompositeKey] = v.Code + ' ';
                                })

                                select = $('#sectorList').data('select');
                                select.data(selectVal);
                            });
                    } else {
                        select.reset();
                        select.data(selectVal);
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSBlocks: function (projectCode, sectorId, sectorKey) {
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    var selectVal = {};
                    selectVal[''] = 'Select';
                    var select = $('#blockList').data('select');
                    select.reset();
                    if (app.notNullOrUndefined(sectorId) && app.stringNotNullorEmpty(sectorId)) {
                        axios.get('../../api/MapMapping/GetPMSBlocks?projectCode=' + projectCode + '&sectorId=' + sectorId + '&sectorKey=' + sectorKey)
                            .then(response => {

                                selectVal = {};
                                selectVal[''] = 'Select';
                                $.each(response.data, function (i, v) {
                                    selectVal[v.Id + '_' + v.CompositeKey] = v.Code + ' ';
                                })

                                select = $('#blockList').data('select');
                                select.data(selectVal);
                            });
                    } else {
                        select.reset();
                        select.data(selectVal);
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSLots: function (projectCode, sectorId, sectorKey, blockId, blockKey) {
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    var selectVal = {};
                    selectVal[''] = 'Select';
                    var select = $('#lotList').data('select');
                    select.reset();
                    if (app.notNullOrUndefined(sectorId) && app.stringNotNullorEmpty(sectorKey) && app.notNullOrUndefined(blockId) && app.stringNotNullorEmpty(blockId)) {
                        axios.get('../../api/MapMapping/GetPMSLots?projectCode=' + projectCode + '&sectorId=' + sectorId + '&sectorKey=' + sectorKey + '&blockId=' + blockId + '&blockKey=' + blockKey)
                            .then(response => {
                                this.Lots = response.data;
                                selectVal = {};
                                selectVal[''] = 'Select';
                                $.each(response.data, function (i, v) {

                                    //axios.get('../../api/MapMapping/GetPMSProjects')
                                    //    .then(response => {
                                    //        var selectVal = {};
                                    //        $.each(response.data, function (i, v) {
                                    //            selectVal[v.Code] = v.Code;
                                    //        })

                                    //        var select = $('#projects').data('select');
                                    //        select.data(selectVal);
                                    //    });
                                    if (v.LotStatusId != 'd3a3ec10-8b7f-46dd-a182-340663f3f125') {
                                        selectVal[v.Id + '_' + v.CompositeKey] = v.LotDescription + ' ';
                                    }
                                })

                                select = $('#lotList').data('select');
                                select.data(selectVal);
                            });
                    } else {
                        select.reset();
                        select.data(selectVal);
                        this.Lots = [];
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            }
        },
        mounted: function () {
            Metro.init()
            this.GetPMSProjects();

            //setInterval(function () {
            //    console.log(moment());
            //}, 5000);
        }
    })


    $('#projects').change(function () {
        var val = $(this).val();

        if (val != '-') {
            model.GetList();
            model.GetPMSPhases(val);
        }
    })

    $('#phaseList').change(function () {
        var val = $(this).val();
        var projectCode = $('#projects').val();

        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val)) {
            model.GetPMSSectors(projectCode, app.getIdKey(val).Id, app.getIdKey(val).Key);
        }
    });

    $('#sectorList').change(function () {
        var val = $(this).val();

        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val) && val != '-') {
            var projectCode = $('#projects').val();

            model.GetPMSBlocks(projectCode, app.getIdKey(val).Id, app.getIdKey(val).Key);
        }
    })

    $('#blockList').change(function () {
        var val = $(this).val();

        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val) && val != '-') {
            var projectCode = $('#projects').val();
            var sector = $('#sectorList').val();

            if (app.notNullOrUndefined(sector) && app.stringNotNullorEmpty(sector)) {
                model.GetPMSLots(projectCode, app.getIdKey(sector).Id, app.getIdKey(sector).Key, app.getIdKey(val).Id, app.getIdKey(val).Key);
            }
        }
    })

})(jQuery);
