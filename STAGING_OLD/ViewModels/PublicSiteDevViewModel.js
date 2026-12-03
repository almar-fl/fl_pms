(function ($) {

    var model = new Vue({
        el: '#siteDevModel',
        data: {
            APIURLMap: mapAPI,
            APIURL: pscAPI,
            LOCALURL: 'http://localhost:49992/',
            ImagePath: '',
            Notes: [],
            Breadcrumb: {
                URL: '#',
                SiteParkURL: '#',
                SelectedParkLocation: '',
                SelectedSitePark: '',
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
            GetProjectInfo: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectBy?code=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Breadcrumb.URL = '/PublicSiteDevMap/ProjectSelection?loc=' + response.data.Location;
                            this.Breadcrumb.SiteParkURL = '/PublicSiteDevMap/SiteParks?pc=' + response.data.Code;
                            this.Breadcrumb.SelectedParkLocation = response.data.Location;
                            this.Breadcrumb.SelectedSitePark = response.data.Description.toUpperCase();
                            this.Breadcrumb.SelectedData = response.data.Description.toUpperCase();
                        };
                    });
            },
            GetSiteDevMap: function () {
                var mapModel = this;

                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(lo)) {

                    axios.all([
                        this.GetImage(),
                        axios.get(mapModel.APIURLMap + 'api/MapMapping/GetPhaseMapForViewing?pc=' + pc + '&lo=' + lo)
                    ])
                        .then(axios.spread(function (image, response) {
                            if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                               
                                var notes = [];

                                $.each(response.data, function (i, v) {

                                    var isPhase = app.notNullOrUndefined(v.PhaseId);
                                    var note = '';
                                    var sidebarNote = '';
                                    var url = '#';

                                    if (isPhase) {
                                        var phaseName = '<div class="row"> <div class="col-lg-12"> <div class="row"> <div class="col-lg-12 text-center"> <label><b><u>' + v.PhaseName + '</u></b></label> </div> </div> ';
                                        var availableInfo = '<div class="row"> <div class="col-lg-12 text-left"> <label>Available: <b>' + formatNumber(v.AvailablePhaseCount) + '</b></label> </div> </div> ';
                                        var bookedInfo = '<div class="row"> <div class="col-lg-12 text-left"> <label>Booked: <b>' + formatNumber(v.BookedPhaseCount) + '</b></label> </div> </div> </div> </div>';
                                        note = phaseName + availableInfo + bookedInfo;
                                        sidebarNote = note;
                                        //note = '<label><u>' + v.PhaseName + '</u></label>' + '</br>' + '<label>Available: ' + formatNumber(v.AvailablePhaseCount) + '</label>' + '<br/>' + '<label>Booked: ' + formatNumber(v.BookedPhaseCount) + '</label>'
                                    } else {
                                        var imagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                                        //var sibardImagePath = '../../Content/Images/lawnLot1.JPG';
                                        var sectorId = v.SectorId.toString() + '_' + v.SectorKey;
                                        url = '../PublicSiteDevMap/LotSelection?pc=' + pc + '&sid=' + sectorId + '&lo=' + lo;

                                        var imageInfo = '<div class="row"> <div class="img-container rounded col-lg-12"> <img src="' + imagePath + '" class="w-100" /> </div> </div> '
                                        var phaseInfo = '<div class="row"> <div class="col-lg-12"> <div class="row"> <div class="col-lg-4"> <label>Phase:</label> </div> <div class="col-lg-6"> <label><b>' + v.PhaseName + '</b></label> </div> </div>  </div> </div> ';
                                        var sectorInfo = '<div class="row"> <div class="col-lg-12"> <div class="row"> <div class="col-lg-4"> <label>Sector:</label> </div> <div class="col-lg-6"> <label><b>' + v.SectorCode + '</b></label> </div> </div>  </div> </div> ';
                                        var availableInfo = '<div class="row"> <div class="col-lg-12"> <div class="row"> <div class="col-lg-4"> <label>Available:</label> </div> <div class="col-lg-6"> <label><b>' + formatNumber(v.AvailableSectorCount) + '</b></label> </div> </div>  </div> </div> ';
                                        var bookedInfo = '<div class="row"> <div class="col-lg-12"> <div class="row"> <div class="col-lg-4"> <label>Booked:</label> </div> <div class="col-lg-6"> <label> <b>' + formatNumber(v.BookedSectorCount) + '</b> </label> </div> <div class="col-lg-2 text-right"> <a href="' + url + '" class="btn btn-primary">View</a> </div> </div> </div> </div> ';

                                        //var sidebarImageInfo = '<div class="row"> <div class="img-container rounded col-lg-12"> <img src="' + sibardImagePath + '" width="100%" /> </div> </div> '

                                        note = imageInfo + phaseInfo + sectorInfo + availableInfo + bookedInfo;
                                        sidebarNote = phaseInfo + availableInfo + bookedInfo;
                                    }

                                    notes.push({
                                        x: parseFloat(v.PositionX),
                                        y: parseFloat(v.PositionY),
                                        note: note,
                                        IsPhase: isPhase,
                                        Code: v.SectorCode,
                                        SectorComposedId: !isPhase ? v.SectorId.toString() + '_' + v.SectorKey : '',
                                        SidebarNote: sidebarNote,
                                        SectorURL: url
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
                if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(lo)) {
                    axios.get(mapModel.APIURLMap + 'api/MapMapping/GetPhaseMapByProject?projectCode=' + pc)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data)) {

                                this.ImagePath = mapModel.APIURLMap + 'FileStash/PhaseMap/' + response.data.ImageName;

                            } else {
                                this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
                            }
                        });
                } else {
                    this.ImagePath = mapModel.APIURLMap + 'Content/Images/DefaultNoImage.jpg';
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
            }
        },
        mounted: function () {
            $('#ui-id-1').css('display', 'none');
            $('#sidebarToggle').hide();
            if (window.innerWidth > 770) {
                $("body").toggleClass("sidebar-toggled");
                $(".sidebar").toggleClass("toggled");
                if ($(".sidebar").hasClass("toggled")) {
                    $('.sidebar .collapse').collapse('hide');
                }
            }

            if (app.notNullOrUndefined(pc) && app.notNullOrUndefined(lo)
                && app.stringNotNullorEmpty(pc) && app.stringNotNullorEmpty(lo)) {
                this.GetProjectInfo();
                //this.GetImage();
                this.GetSiteDevMap();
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
                    map.options.maxZoom = -1;

                    if (data.IsPhase) {
                        var marker = L.marker(loc).addTo(map);
                        var p = new L.Popup({ autoClose: false, closeOnClick: false }).setContent(data.note).setLatLng(loc);

                        marker.bindPopup(p).openPopup();
                    } else {
                        //var sideBarToClose = null;

                        var sectorIcon = L.icon({
                            iconUrl: model.APIURLMap + 'Content/Images/Mapping/' + data.Code + '.png',
                            iconSize: [40, 40]
                        })
                        var sectorMarker = L.marker(loc, { icon: sectorIcon }).addTo(map);

                        sectorMarker.on("click", function () {
                            //var sidebar = L.control.sidebar('sidebar', {
                            //    position: 'left',
                            //    closeButton: false,
                            //    autoPan: false
                            //});

                            //sidebar.setContent(data.SidebarNote);
                            //map.addControl(sidebar);

                            //sidebar.toggle();
                            //sideBarToClose = sidebar;
                            window.location.href = data.SectorURL;
                        });

                        //map.on('click', function (e) {
                        //    if (app.notNullOrUndefined(sideBarToClose) && sideBarToClose.isVisible()) {
                        //        sideBarToClose.hide();
                        //    }
                        //});
                    }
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

    function formatNumber(x) {
        return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

})(jQuery);