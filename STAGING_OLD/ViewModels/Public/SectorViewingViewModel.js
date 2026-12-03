(function ($) {
    var notif = $.connection.signalHub;

    var model = new Vue({
        el: '#sectorViewingModel',
        data: {
            List: [],
            ImagePath: '../../Content/Images/DefaultNoImage.jpg',
            IsFilterVisible: true,
            TotalAvailable: 0,
            TotalLots: 0,
            Phases: [],
            Sectors: [],
            PhaseName: '',
            SectorName: ''
        },
        methods: {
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
                this.Phases = [];

                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    axios.get('../../api/MapMapping/GetPMSPhases?projectCode=' + projectCode)
                        .then(response => {
                            var selectVal = {};
                            selectVal[''] = 'Select';
                            $.each(response.data, function (i, v) {
                                selectVal[v.Id + '_' + v.CompositeKey] = v.Code + ' - ' + v.Description;
                            })

                            this.Phases = response.data;

                            var select = $('#phaseList').data('select');
                            select.data(selectVal);
                        });
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSSectors: function (projectCode, phaseId, phaseKey) {
                this.Sectors = [];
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

                                var selectedPhase = this.Phases.filter(function (x) {
                                    return x.Id == phaseId;
                                });

                                this.Sectors = response.data;

                                if (selectedPhase.length > 0) {
                                    this.PhaseName = selectedPhase[0].Description;
                                }

                            });
                    } else {
                        select.reset();
                        select.data(selectVal);
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetMap: function (projectCode, sectorIdKey) {
                var model = this;

                axios.get('../../api/MapMapping/GetSectorMapByProject?projectCode=' + projectCode + '&sector=' + sectorIdKey)
                    .then(response => {

                        var selectedSector = this.Sectors.filter(function (x) {
                            return x.Id == app.getIdKey(sectorIdKey).Id;
                        });

                        if (selectedSector.length > 0) {
                            this.SectorName =  selectedSector[0].Description;
                        }

                        model.ImagePath = '../../FileStash/SectorMap/' + response.data.ImageName;
                        
                    });
            },
            ShowLots: function (projectCode, sectorIdKey) {
                var model = this;

                axios.get('../../api/MapMapping/GetLotsForViewing?projectCode=' + projectCode + '&sector=' + sectorIdKey)
                    .then(response => {
                        var notes = [];
                        $.each(response.data, function (i, v) {                          
                            notes.push({
                                x: v.PositionX,
                                y: v.PositionY,
                                IsAvailable: v.IsAvailable,
                                LotDescription: v.LotDescription,
                                Price: v.LotPrice
                            })
                        })

                        var availableLots = notes.filter(function (x) {
                            return x.IsAvailable;
                        })

                        model.TotalAvailable = formatNumber(availableLots.length);
                        model.TotalLots = formatNumber(notes.length);

                        if (notes.length > 0) {
                            model.MapCoordinates(notes);
                        }
                    });
            },
            MapCoordinates: function (notes) {
                var $imgf = $("#mapImage").imgNotes2();
                $imgf.imgNotes2('import', notes)
                var $imgd = $("#mapImage").imgNotes2({
                    onReady: function () {
                        this.import(notes);
                    }
                });
            },
            RemoveMap: function () {
                //var $imgf = $("#mapImage").imgNotes2();
                //$imgf.imgNotes2('removeMap');
            }
        },
        mounted: function () {
            Metro.init()
            this.GetPMSProjects();

            loadWidget();           

            //setInterval(function () {
            //    console.log(moment());
            //}, 5000);
        }


    })

    notif.client.sendMessage = function (sector) {
        var selectedSector = $('#sectorList').val();

        if (sector == selectedSector) {
            var projectCode = $('#projects').val();
            model.ShowLots(projectCode, sector);
        }
    };

    $.connection.hub.start().done(function () {

    });

    function formatNumber(num) {
        return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
    }

    function loadWidget() {

        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);

                    var sectorIcon = L.icon({
                        iconUrl: data.IsAvailable ? '/Content/Images/Mapping/green_20.png' : '/Content/Images/Mapping/red_20.png',
                        iconSize: [12, 12]
                    })

                    map.removeLayer(data);

                    var popUpContent = '<h5>Lot: <b>' + data.LotDescription + '</b></h5> </br> <h5>Price: <b>' + formatNumber(data.Price) + '</b></h5>';

                    var marker = L.marker(loc, { icon: sectorIcon }).addTo(map).bindPopup(popUpContent);


                },
                deleteMap: function (data) {
                    var map = this.map;
                    map._onResize();
                }
            },
            /*
             *	Add notes from a javascript array
             */
            import: function (notes) {
                if (this.ready) {
                    var self = this;
                    $.each(notes, function () {
                        self.options.addNote.call(self, this);
                    });
                }
            },
            removeMap: function () {
                if (this.ready) {
                    var self = this;
                    self.options.deleteMap.call(self, this);
                }
            }
        });


    }


    $('#projects').change(function () {
        var val = $(this).val();

        if (val != '-') {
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

            model.GetMap(projectCode, val);
        }
    })

    $('#showLots').click(function () {
        var val = $('#sectorList').val();
        if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val) && val != '-') {
            var projectCode = $('#projects').val();

            model.ShowLots(projectCode, val);
        }
    });


})(jQuery);
