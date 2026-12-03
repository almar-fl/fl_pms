(function ($) {
    window.model = new Vue({
        el: '#mapViewer',
        data: {
            ImagePath: '',
            LotId: '',
            BookedCount: 0,
            AvailableCount: 0,
            BookedOnlineCount: 0,
        },
        methods: {
            GetItem: function (sectorIdKey, projectCode) {
                var model = this;

                axios.get('../../api/MapMapping/GetSectorMapForViewing?projectCode=' + projectCode + '&sector=' + sectorIdKey)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                            var map = Enumerable.From(response.data)
                                .FirstOrDefault(function (x) {
                                    return x;
                                })

                            var totalBooked = Enumerable.From(response.data).Count(function (x) {
                                return x.StatusName == 'Booked';
                            });

                            var totalAvailable = Enumerable.From(response.data).Count(function (x) {
                                return x.StatusName == 'Available';
                            });

                            var totalBookedOnline = Enumerable.From(response.data).Count(function (x) {
                                return x.StatusName == 'Reserved Online';
                            });

                            this.BookedCount = totalBooked;
                            this.AvailableCount = totalAvailable;
                            this.BookedOnlineCount = totalBookedOnline;

                            model.ImagePath = '../../FileStash/SectorMap/' + map.ImageName;

                            var notes = [];
                            $.each(response.data, function (i, v) {
                                var isBlock = app.notNullOrUndefined(v.BlockId);
                                var note = '';
                                //var url = "../Home/OnlineBAF?lotKey=" + v.LotId + '_' + v.LotKey;

                                if (v.StatusName != 'Available') {
                                    note = '<h5><u>' + v.LotDescription + '</u></h5>' + '</br>' + '<h5 class="text-center"><font color="red">' + v.StatusName + '</font></h5>'
                                } else {
                                    //note = '<h5><u>' + v.LotDescription + '</u></h5>' + '</br>' + '<h5><font color="green">' + v.StatusName + '</font></h5>'
                                    //note = '<div class="row"> <div class="cell-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row"> <div class="cell-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="cell-12"> <a href="' + url + '" class="button primary" style="width:100%">BOOK</a> </div> </div>'
                                    note = '<div class="row"> <div class="cell-12"> <h5><u>' + v.LotDescription + '</u></h5> </div> </div> <div class="row"> <div class="cell-12"> <h5 class="text-center"><font color="green">' + v.StatusName + '</font></h5> </div> </div> <div class="row text-center"> <div class="cell-12"> <input type="button" class="button primary booking-button" style="width:100%" value="BOOK" /> <input type="hidden" class="lotId" value="' + v.LotId + '_' + v.LotKey + '" /> </div> </div>'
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
                                model.MapCoordinates(notes);
                            }
                        } else {
                            this.ImagePath = '../../Content/Images/DefaultNoImage.jpg';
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
            ShowNewExistingDialog: function (id) {
                Metro.dialog.open('#buyerDialog');
                this.LotId = id;
            },
            BookNow: function (isExisting) {
                var url = "../Home/OnlineBAF?lotKey=" + this.LotId + "&isExisting=" + isExisting;
                window.location.href = url;
            },
            Cancel: function () {
                this.LotId = '';
                Metro.dialog.close('#buyerDialog');
            }
        },

        mounted: function () {
            Metro.init();

            var projectCode = getURLVariables().projectCode;
            var sector = getURLVariables().sector;

            if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)
                && app.notNullOrUndefined(sector) && app.stringNotNullorEmpty(sector)) {
                this.GetItem(sector, projectCode);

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

    function BookLot(obj) {
        console.log(obj)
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

                    var iconPath = '/Content/Images/Mapping/white_20.png';
                    if (data.StatusName == 'Available') {
                        iconPath = '/Content/Images/Mapping/green_20.png';
                    }
                    else if (data.StatusName == 'Reserved Online') {
                        iconPath = '/Content/Images/Mapping/brown_20.png';
                    }
                    else if (data.StatusName == 'Booked') {
                        iconPath = '/Content/Images/Mapping/red_20.png';
                    }

                    var lotIcon = L.icon({
                        iconUrl: iconPath,
                        iconSize: [12, 12]
                    })

                    var marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup(data.note);
                    marker.on("popupopen", function () {
                        $(".booking-button:visible").click(function () {
                            var id = $(this).next('input.lotId').val();
                            window.model.ShowNewExistingDialog(id);
                        });
                    });
                    //if (data.IsBlock) {
                    //    var marker = L.marker(loc).addTo(map).bindPopup(data.note);
                    //    //var p = new L.Popup().setContent(data.note).setLatLng(loc);
                    //    //marker.bindPopup(p);
                    //} else {    
                    //    var lotIcon = L.icon({
                    //        iconUrl: '/Content/Images/Mapping/green_20.png',
                    //        iconSize: [12, 12]
                    //    })

                    //    var marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup(data.note);
                    //}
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


