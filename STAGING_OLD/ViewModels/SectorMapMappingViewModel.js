(function ($) {
    window.model = new Vue({
        el: '#mappingManagement',
        data: {
            Id: '00000000-0000-0000-0000-000000000000',
            ImagePath: '',
            Name: '',
            ProjectCode: '',
            SectorId: '',
            SectorKey: '',
            Coordinates: {
                SectorMapId: '00000000-0000-0000-0000-000000000000',
                PositionX: 0,
                PositionY: 0,
                SectorId: null,
                SectorKey: '',
                BlockId: null,
                BlockKey: ''
            }
        },
        methods: {
            GetItem: function (id) {
                var model = this;

                axios.get('../../api/MapMapping/GetSectorMap?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && app.notNullOrUndefined(response.data.ImageName)) {
                            model.Name = response.data.Name;
                            model.Coordinates.SectorMapId = id;
                            this.ImagePath = '../../FileStash/SectorMap/' + response.data.ImageName;
                            model.ProjectCode = response.data.ProjectCode;
                            model.SectorId = response.data.SectorId;
                            model.SectorKey = response.data.SectorKey;
                            var notes = [];
                            $.each(response.data.SectorMapMappings, function (i, v) {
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
                this.GetPMSBlocks(this.SectorId, this.SectorKey);
            },
            Save: function () {
                var model = this.Coordinates;

                var blockVal = $('#blockList').val();
                var lotVal = $('#lotList').val();

                var blockId = app.getIdKey(blockVal).Id;
                var blockKey = app.getIdKey(blockVal).Key;

                var lotId = app.getIdKey(lotVal).Id;
                var lotKey = app.getIdKey(lotVal).Key;

                if (app.notNullOrUndefined(blockVal)) {
                    model.BlockId = blockId;
                    model.BlockKey = blockKey;
                }

                if (app.notNullOrUndefined(lotVal)) {
                    model.LotId = lotId;
                    model.LotKey = lotKey;
                }

                model.ProjectCode = this.ProjectCode;

                if (app.stringNotNullorEmpty(lotVal) || app.stringNotNullorEmpty(blockVal)) {

                    axios.post('../../api/MapMapping/CreateSectorMapMapping', this.Coordinates)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                Metro.dialog.close('#mappingDialog');

                                var default_notes = [{ Id: response.data.Id, x: model.PositionX, y: model.PositionY, note: "" }];
                                this.MapCoordinates(default_notes);
                            }
                        });
                } else {
                    appNotifier.Show('error', 'Incorrect Input', 'Select either a sector or block to map.');
                }

            },
            DeleteCoordinates: function (obj, id) {
                var ids = [];
                ids.push(id);

                var params = {
                    Ids: ids
                };

                axios.post('../../api/MapMapping/SectorMapMappingDeletion?id=', params)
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

            },
            GetPMSBlocks: function (sectorId, sectorKey) {
                var projectCode = this.ProjectCode;
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    if (app.notNullOrUndefined(sectorId) && app.stringNotNullorEmpty(sectorId)) {
                        axios.get('../../api/MapMapping/GetPMSBlocks?projectCode=' + projectCode + '&sectorId=' + sectorId + '&sectorKey=' + sectorKey)
                            .then(response => {
                                var selectVal = {};
                                selectVal[''] = 'Select';
                                var select = $('#blockList').data('select');

                                $.each(response.data, function (i, v) {
                                    selectVal[v.Id + '_' + v.CompositeKey] = v.Code;
                                })

                                select.data(selectVal);

                                Metro.dialog.open('#mappingDialog');
                            });
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSLots: function (blockId, blockKey) {
                var projectCode = this.ProjectCode;
                var sectorId = this.SectorId;
                var sectorKey = this.SectorKey;

                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {                  
                    if (app.notNullOrUndefined(sectorId) && app.stringNotNullorEmpty(sectorId) && app.notNullOrUndefined(blockId) && app.stringNotNullorEmpty(blockId)) {
                        axios.get('../../api/MapMapping/GetPMSLots?projectCode=' + projectCode + '&sectorId=' + sectorId + '&sectorKey=' + sectorKey + '&blockId=' + blockId + '&blockKey=' + blockKey)
                            .then(response => {
                                var selectVal = {};
                                selectVal[''] = 'Select';
                                var select = $('#lotList').data('select');

                                $.each(response.data, function (i, v) {
                                    selectVal[v.Id + '_' + v.CompositeKey] = v.LotDescription;
                                })

                                select.data(selectVal);
                            });
                    } else {
                        var selectVal = {};
                        selectVal[''] = 'Select';
                        var select = $('#lotList').data('select');
                        select.reset();
                        select.data(selectVal);
                    }
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            }
        },
        mounted: function () {
            Metro.init();

            var id = getURLVariables()["id"];

            if (app.notNullOrUndefined(id)) {
                this.GetItem(id);
            } else {
                appNotifier.Show('error', 'Missing Parameter', 'Missing URL parameter.');
            }

            $("#mapImage").imgViewer2();

            loadWidget();
            loadImageMethods();
        }


    })
    window.vm = model;

    $('#blockList').change(function () {
        var val = $(this).val();
        window.model.GetPMSLots(app.getIdKey(val).Id, app.getIdKey(val).Key);
    });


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

                    var lotIcon = L.icon({
                        iconUrl: '/Content/Images/Mapping/white_20.png',
                        iconSize: [12, 12]
                    })
                 
                    //var marker = L.marker(loc).addTo(map).bindPopup("</br><div><input type='button' value='Delete' class='button marker-delete-button'/> <input type='hidden' class='markerId' value='" + data.Id + "' /></div>");
                    
                    var marker = L.marker(loc, { icon: lotIcon }).addTo(map).bindPopup("</br><div><input type='button' value='Delete' class='button marker-delete-button'/> <input type='hidden' class='markerId' value='" + data.Id + "' /><input type='button' value='SET AS AVAILABLE' /></div>");
                    setDeleteEvent(marker);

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
                /*console.log("deterererere");*/
            }
        });


    }

    function setDeleteEvent(obj) {
        obj.on("popupopen", function () {
            var temp = this;

            $(".marker-delete-button:visible").click(function () {
                //temp.remove();                
                var id = $(this).next('input.markerId').val();

                //DELETE
                console.log("HEREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE");


                if (app.notNullOrUndefined(id)) {
                    window.model.DeleteCoordinates(temp, id);
                } else {
                    appNotifier.Show('error', 'Missing Coordinates', 'Coordinates not found. Please refresh the page and try again.');
                }
            });
        });
    }


})(jQuery);


