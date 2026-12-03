(function ($) {
    window.model = new Vue({
        el: '#mapViewer',
        data: {
            ImagePath: ''
        },
        methods: {
            GetItem: function (projectCode) {
                var model = this;

                axios.get('../../api/MapMapping/GetPhaseMapForViewing?projectCode=' + projectCode)
                    .then(response => {

                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                            var phaseMap = Enumerable.From(response.data)
                                .FirstOrDefault(function (x) {
                                    return x;
                                })

                            model.ImagePath = '../../FileStash/PhaseMap/' + phaseMap.ImageName;
                            var notes = [];
                            $.each(response.data, function (i, v) {

                                var isPhase = app.notNullOrUndefined(v.PhaseId);
                                var note = '';
                                var sidebarNote = '';
                                if (isPhase) {
                                    var phaseName = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-12 text-center"> <label><b><u>' + v.PhaseName + '</u></b></label> </div> </div> ';
                                    var availableInfo = '<div class="row"> <div class="cell-12 text-left"> <label>Available: <b>' + formatNumber(v.AvailablePhaseCount) + '</b></label> </div> </div> ';
                                    var bookedInfo = '<div class="row"> <div class="cell-12 text-left"> <label>Booked: <b>' + formatNumber(v.BookedPhaseCount) + '</b></label> </div> </div> </div> </div>';
                                    note = phaseName + availableInfo + bookedInfo;
                                    sidebarNote = note;
                                    //note = '<label><u>' + v.PhaseName + '</u></label>' + '</br>' + '<label>Available: ' + formatNumber(v.AvailablePhaseCount) + '</label>' + '<br/>' + '<label>Booked: ' + formatNumber(v.BookedPhaseCount) + '</label>'
                                } else {
                                    var imagePath = '../../Content/Images/DefaultNoImage.jpg';
                                    var sibardImagePath = '../../Content/Images/lawnLot1.JPG';
                                    var sectorId = v.SectorId.toString() + '_' + v.SectorKey;
                                    var url = "../Home/Sector?projectCode=" + projectCode + "&sector=" + sectorId;

                                    var imageInfo = '<div class="row"> <div class="img-container rounded cell-12"> <img src="' + imagePath + '" width="100%" /> </div> </div> '
                                    var phaseInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Phase:</label> </div> <div class="cell-6"> <label><b>' + v.PhaseName + '</b></label> </div> </div>  </div> </div> ';
                                    var sectorInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Sector:</label> </div> <div class="cell-6"> <label><b>' + v.SectorCode + '</b></label> </div> </div>  </div> </div> ';
                                    var availableInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Available:</label> </div> <div class="cell-6"> <label><b>' + formatNumber(v.AvailableSectorCount) + '</b></label> </div> </div>  </div> </div> ';
                                    var bookedInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Booked:</label> </div> <div class="cell-6"> <label> <b>' + formatNumber(v.BookedSectorCount) + '</b> </label> </div> <div class="cell-2 text-right"> <a href="' + url + '" class="button primary">View</a> </div> </div> </div> </div> ';

                                    var sidebarImageInfo = '<div class="row"> <div class="img-container rounded cell-12"> <img src="' + sibardImagePath + '" width="100%" /> </div> </div> '

                                    note = imageInfo + phaseInfo + sectorInfo + availableInfo + bookedInfo;
                                    sidebarNote = sidebarImageInfo + phaseInfo + availableInfo + bookedInfo;
                                }

                                notes.push({
                                    x: v.PositionX,
                                    y: v.PositionY,
                                    note: note,
                                    IsPhase: isPhase,
                                    Code: v.SectorCode,
                                    SectorComposedId: !isPhase ? v.SectorId.toString() + '_' + v.SectorKey : '',
                                    SidebarNote: sidebarNote
                                })
                            })

                            if (notes.length > 0) {
                                model.MapCoordinates(notes);
                            }
                        } else {
                            model.ImagePath = '../../Content/Images/DefaultNoImage.jpg';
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

            }
        },

        mounted: function () {
            Metro.init();

            var projectCode = getURLVariables().projectCode;
            if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                this.GetItem(projectCode);
            } else {
                this.ImagePath = '../../Content/Images/DefaultNoImage.jpg'
            }

            $("#mapImage").imgViewer2();

            loadWidget();
            loadImageMethods();
        }


    })
    window.vm = model;

    function getURLVariables() {
        var vars = [], hash;
        var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
        for (var i = 0; i < hashes.length; i++) {
            hash = hashes[i].split('=');
            vars.push(hash[0]);
            vars[hash[0]] = hash[1];
        }
        return vars;
    }

    function formatNumber(x) {
        return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function loadWidget() {
        var projectCode = getURLVariables().projectCode;

        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);

                    if (data.IsPhase) {
                        var marker = L.marker(loc).addTo(map);
                        var p = new L.Popup({ autoClose: false, closeOnClick: false }).setContent(data.note).setLatLng(loc);

                        marker.bindPopup(p).openPopup();
                    } else {
                        var sideBarToClose = null;
 
                        var sectorIcon = L.icon({
                            iconUrl: '/Content/Images/Mapping/' + data.Code + '.png',
                            iconSize: [40, 40]
                        })
                        var sectorMarker = L.marker(loc, { icon: sectorIcon }).addTo(map);

                        sectorMarker.on("click", function () {
                            var sidebar = L.control.sidebar('sidebar', {
                                position: 'left',
                                closeButton: false,
                                autoPan: false
                            });

                            sidebar.setContent(data.SidebarNote);
                            map.addControl(sidebar);

                            sidebar.toggle();                          
                            sideBarToClose = sidebar;
                        });

                        map.on('click', function (e) {
                            if (app.notNullOrUndefined(sideBarToClose) && sideBarToClose.isVisible()) {
                                sideBarToClose.hide();
                            }
                        });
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

    function loadImageMethods() {
        var $img = $("#mapImage").imgNotes2({
            onReady: function () {

            },
            onClick: function (e, pos) {
                //var data = window.model;

            }
        })
    }

})(jQuery);


