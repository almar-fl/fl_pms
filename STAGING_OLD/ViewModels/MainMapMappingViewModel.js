(function ($) {
    window.model = new Vue({
        el: '#mappingManagement',
        data: {
            Id: '00000000-0000-0000-0000-000000000000',
            ImagePath: '',
            Name: '',
            Coordinates: {
                MainMapId: '00000000-0000-0000-0000-000000000000',
                PositionX: 0,
                PositionY: 0
            }
        },
        methods: {
            GetItem: function (id) {
                var model = this;

                axios.get('../../api/MapMapping/GetMainMap?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && app.notNullOrUndefined(response.data.ImageName)) {
                            model.Name = response.data.Name;
                            model.Coordinates.MainMapId = id;
                            model.ImagePath = '../../FileStash/MainMap/' + response.data.ImageName;

                            var notes = [];
                            $.each(response.data.MainMapMappings, function (i, v) {
                                notes.push({
                                    x: v.PositionX,
                                    y: v.PositionY,
                                    note: '',
                                    Id: v.Id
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
            ShowAddDialog: function (x, y) {
                this.Coordinates.PositionX = x;
                this.Coordinates.PositionY = y;

                Metro.dialog.open('#mappingDialog');    
              
            },
            Save: function () {
                var model = this.Coordinates;

                axios.post('../../api/MapMapping/CreateMapMapping', this.Coordinates)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            Metro.dialog.close('#mappingDialog');

                            var default_notes = [{ Id: response.data.Id, x: model.PositionX, y: model.PositionY, note: "" }];
                            this.MapCoordinates(default_notes);
                        }
                    });
            },
            DeleteCoordinates: function (obj, id) {
                var ids = [];
                ids.push(id);

                var params = {
                    Ids: ids
                };


                axios.post('../../api/MapMapping/MapMappingDeletion?id=', params)
                    .then(response => {
                        appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                        if (response.data.IsSuccessful) {
                            obj.remove();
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

            var id = getURLVariables()["id"];
            if (app.notNullOrUndefined(id)) {
                this.GetItem(id);
                //this.GetMapMapping(id);
            } else {
                appNotifier.Show('error', 'Missing Parameter', 'Missing URL parameter.');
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

    function loadWidget() {

        $.widget("wgm.imgNotes2", $.wgm.imgViewer2, {
            options: {
                /*
                 *	Default action for addNote callback
                */
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);
                    var marker = L.marker(loc).addTo(map).bindPopup(data.note + "</br><div><input type='button' value='Delete' class='button marker-delete-button'/> <input type='hidden' class='markerId' value='" + data.Id + "' /></div>");
                    marker.on("popupopen", function () {
                        var temp = this;
                        $(".marker-delete-button:visible").click(function () {
                            //temp.remove();
                            var id = $(this).next('input.markerId').val();
                            if (app.notNullOrUndefined(id)) {
                                window.model.DeleteCoordinates(temp, id);
                            } else {
                                appNotifier.Show('error', 'Missing Coordinates', 'Coordinates not found. Please refresh the page and try again.');
                            }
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

    function loadImageMethods() {


        var $img = $("#mapImage").imgNotes2({
            onReady: function () {

            },
            onClick: function (e, pos) {
                var data = window.model;
                data.ShowAddDialog(pos.x, pos.y);
            }
        });


    }

})(jQuery);


