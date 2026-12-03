$(function () {
    var model = new Vue({
        el: '#lotSelectionModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            LocalURL: 'http://localhost:51470/',
            ImagePath: '',
            TotalAvailable: 0,
            TotalBooked: 0,
            PhaseSectorLegendPath: '',
            Breadcrumb: {
                SiteSelectionURL: '#',
                SelectedSiteURL: '#',
                SiteParkURL: '#',
                SelectedParkLocation: '',
                SelectedSitePark: '',
                SelectedSite: '',
                SelectedData: ''
            }
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            GetLotMap: function () {
                var mapModel = this;

                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.all([
                        this.GetImage(),
                        this.GetSectorInfo(),
                        axios.get(mapModel.APIURLMap + 'api/MapMapping/GetSectorMapForViewing?projectCode=' + pc + '&sector=' + sid)

                    ])
                        .then(axios.spread(function (image, sector, response) {
                            if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                                var notes = [];
                                if (response.data.length > 0) {
                                    mapModel.TotalAvailable = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'AVAILABLE';
                                        };                                       
                                    });
                                    mapModel.TotalBooked = Enumerable.From(response.data).Count(function (x) {
                                        if (app.notNullOrUndefined(x.StatusName)) {
                                            return x.StatusName.toUpperCase() == 'BOOKED';
                                        };
                                    });
                                } else {
                                    mapModel.TotalAvailable = 0;
                                    mapModel.TotalBooked = 0;
                                }

                                $.each(response.data, function (i, v) {
                                    var isBlock = app.notNullOrUndefined(v.BlockId);
                                    var note = '';

                                    if (v.StatusName != 'Available') {
                                        note = '<h5><u>' + v.LotDescription + '</u></h5>' + '</br>' + '<h5 class="text-center"><font color="red">' + v.StatusName + '</font></h5>'
                                    } else {
                                        note = '<div class="row"> <div class="col-lg-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <h5 class="font-weight-bold">₱ ' + app.formatNumber(v.LotPrice, 2) + ' </h5> </div> </div> <div class="row"> <div class="col-lg-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="col-lg-12"> <input type="button" class="btn btn-primary booking-button" style="width:100%" value="BOOK" /> <input type="hidden" class="lotId" value="' + v.LotId + '_' + v.LotKey + '" /> </div> </div>'
                                    }

                                    notes.push({
                                        x: v.PositionX,
                                        y: v.PositionY,
                                        LotKey: v.LotId + '_' + v.LotKey,
                                        note: note,
                                        IsBlock: isBlock,
                                        StatusName: v.StatusName
                                    })
                                })

                                if (notes.length > 0) {
                                    mapModel.MapCoordinates(notes);
                                }
                            }
                        }));
                }
            },
            GetImage: function () {
                var mapModel = this;
                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.get(mapModel.APIURLMap + 'api/MapMapping/GetSectorMapByProject?projectCode=' + pc + '&sector=' + sid)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                this.ImagePath = mapModel.APIURLMap + 'FileStash/SectorMap/' + response.data.ImageName;
                            } else {
                                this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                            }
                        });
                } else {
                    this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                }
            },
            GetSectorInfo: function () {
                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)) {

                    axios.get(this.APIURL + 'api/Reference/GetSector?id=' + sid + '&projectCode=' + pc)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {
                                this.Breadcrumb.SiteSelectionURL = '/PublicSiteDevMap/ProjectSelection?loc=' + response.data.ProjectLocation;
                                this.Breadcrumb.SiteParkURL = '/PublicSiteDevMap/SiteParks?pc=' + response.data.ProjectCode;
                                this.Breadcrumb.SelectedSiteURL = '/PublicSiteDevMap/SiteDev?pc=' + pc + '&lo=' + lo;

                                this.Breadcrumb.SelectedParkLocation = response.data.ProjectLocation;
                                this.Breadcrumb.SelectedSitePark = response.data.ProjectDescription.toUpperCase();
                                this.Breadcrumb.SelectedSite = response.data.ProjectDescription.toUpperCase();
                                this.Breadcrumb.SelectedData = 'PHASE: ' + response.data.PhaseDescription.toUpperCase() + ' / SECTOR: ' + response.data.Description.toUpperCase();

                                this.PhaseSectorLegendPath = '../../FileStash/Highlights/' + pc + '/' + response.data.PhaseDescription.toUpperCase() + '_' + response.data.Description.toUpperCase() + '.jpg';
                            };
                        });
                }
            },
            MapCoordinates: function (notes) {
                var $imgf = $("#mapImage").imgNotes2();
                $imgf.imgNotes2('import', notes)
                $("#mapImage").imgNotes2({
                    onReady: function () {
                        this.import(notes);
                    }
                });
            },
            CheckLotStatus: function (lotIdKey) {
                var param = {
                    Lot: lotIdKey,
                    ProjectCode: pc
                };

                axios.post('../../api/Transaction/CreateTempTransaction', param)
                    .then(response => {
                        if (!response.data.IsSuccessful) {
                            appNotifier.Show('error', 'Lot Booking Failed', response.data.Messages);
                            return false;
                        } else {
                            window.location.href = '/PublicSiteDevMap/BookLot?pc=' + pc + '&lotIdKey=' + lotIdKey;
                        }
                    });
            },
            OpenMapHighlight: function () {
                
                $('#mapLegendModal').modal('show');
            }

        },
        mounted: function () {
            //setTimeout(function () {
            //    var sectorMapHeight = $('#mapImage').height();
            //    var sectorExtension = 100;
            //    var sectorFinalHeight = sectorMapHeight + sectorExtension;
            //    $('#mapImage').height(sectorFinalHeight);
            //}, 1000);
            $('#sidebarToggle').hide();
            if (window.innerWidth > 770) {
                $("body").toggleClass("sidebar-toggled");
                $(".sidebar").toggleClass("toggled");
                if ($(".sidebar").hasClass("toggled")) {
                    $('.sidebar .collapse').collapse('hide');
                }
            }

            if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(sid)
                && app.stringNotNullorEmpty(pc) && app.stringNotNullorEmpty(sid)) {

                this.GetLotMap();
            } else {
                this.ImagePath = this.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
            }

            $('#mapImage').imgViewer2();
            loadWidget();

        }
    });


    function loadWidget() {

        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);
                    map.setMaxZoom(-1);

                    var iconPath = model.APIURLMap + 'Content/Images/Mapping/white_20.png';
                    if (data.StatusName == 'Available') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/green_20.png';
                    }
                    else if (data.StatusName == 'Reserved Online') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/brown_20.png';
                    }
                    else if (data.StatusName == 'Booked') {
                        iconPath = model.APIURLMap + 'Content/Images/Mapping/red_20.png';
                    }

                    var lotIcon = L.icon({
                        iconUrl: iconPath,
                        iconSize: [12, 12]
                    })
                    var popup = L.responsivePopup().setContent(data.note);

                    var marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup(popup);
                    marker.on("popupopen", function () {
                        $(".booking-button:visible").click(function () {
                            var id = $(this).next('input.lotId').val();
                            model.CheckLotStatus(id);
                        });
                    });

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
            }
        });
    }
})