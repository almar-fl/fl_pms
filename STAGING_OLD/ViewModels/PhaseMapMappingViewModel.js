(function ($) {
    window.model = new Vue({
        el: '#mappingManagement',
        data: {
            Id: '00000000-0000-0000-0000-000000000000',
            ImagePath: '',
            Name: '',
            ProjectCode: '',
            Coordinates: {
                PhaseMapId: '00000000-0000-0000-0000-000000000000',
                PositionX: 0,
                PositionY: 0,
                PhaseId: null,
                PhaseKey: '',
                SectorId: null,
                SectorKey: '',
                IsEstateLot: false
            }
        },
        methods: {
            GetItem: function (id) {
                var model = this;

                axios.get('../../api/MapMapping/GetPhaseMap?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && app.notNullOrUndefined(response.data.ImageName)) {
                            model.Name = response.data.Name;
                            model.Coordinates.PhaseMapId = id;
                            this.ImagePath = '../../FileStash/PhaseMap/' + response.data.ImageName;
                            model.ProjectCode = response.data.ProjectCode;

                            var notes = [];
                            $.each(response.data.PhaseMapMappings, function (i, v) {
                                notes.push({
                                    x: v.PositionX,
                                    y: v.PositionY,
                                    note: '',
                                    Id: v.Id,
                                    IsPhase: app.notNullOrUndefined(v.PhaseId),
                                    Code: v.SectorCode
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

                this.GetPMSPhases();


            },
            Save: function () {
                var model = this.Coordinates;
                var phaseVal = $('#phaseList').val();
                var sectorVal = $('#sectorList').val();

                var phaseId = app.getIdKey(phaseVal).Id;
                var phaseKey = app.getIdKey(phaseVal).Key

                var sectorId = app.getIdKey(sectorVal).Id;
                var sectorKey = app.getIdKey(sectorVal).Key;

                if (app.notNullOrUndefined(phaseVal)) {
                    model.PhaseId = phaseId;
                    model.PhaseKey = phaseKey;
                }

                if (app.notNullOrUndefined(sectorVal)) {
                    model.SectorId = sectorId;
                    model.SectorKey = sectorKey;
                }

                model.ProjectCode = this.ProjectCode;

                if (app.stringNotNullorEmpty(phaseVal) || app.stringNotNullorEmpty(sectorVal)) {

                    axios.post('../../api/MapMapping/CreatePhaseMapMapping', this.Coordinates)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                Metro.dialog.close('#mappingDialog');

                                var default_notes = [{ Id: response.data.Id, x: model.PositionX, y: model.PositionY, note: "", IsPhase: !app.stringNotNullorEmpty(sectorVal), Code: response.data.Code }];
                                this.MapCoordinates(default_notes);
                            }
                        });
                } else {
                    appNotifier.Show('error', 'Incorrect Input', 'Select either a phase or sector to map.');
                }

            },
            DeleteCoordinates: function (obj, id) {
                var ids = [];
                ids.push(id);

                var params = {
                    Ids: ids
                };

                axios.post('../../api/MapMapping/PhaseMapMappingDeletion?id=', params)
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
            GetPMSPhases: function () {
                var projectCode = this.ProjectCode;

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

                            Metro.dialog.open('#mappingDialog');
                        });
                } else {
                    appNotifier.Show('error', 'Project Not Found', 'Project not found.');
                }
            },
            GetPMSSectors: function (phaseId, phaseKey) {
                var projectCode = this.ProjectCode;
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    var selectVal = {};
                    selectVal[''] = 'Select';
                    var select = $('#sectorList').data('select');                    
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
                            });
                    } else {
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

    $('#phaseList').change(function () {
        var val = $(this).val();
        window.model.GetPMSSectors(app.getIdKey(val).Id, app.getIdKey(val).Key);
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
                
                    if (data.IsPhase) {
                        var marker = L.marker(loc).addTo(map).bindPopup("</br><div><input type='button' value='Delete' class='button marker-delete-button'/> <input type='hidden' class='markerId' value='" + data.Id + "' /></div>");

                        setDeleteEvent(marker);
                    } else {                        
                        var sectorIcon = L.icon({
                            iconUrl: '/Content/Images/Mapping/' + data.Code + '.png',
                            iconSize: [40, 40]
                        })
                        var marker = L.marker(loc, { icon: sectorIcon }).addTo(map).bindPopup("</br><div><input type='button' value='Delete' class='button marker-delete-button'/> <input type='hidden' class='markerId' value='" + data.Id + "' /></div>");
                        setDeleteEvent(marker);
                    }

                    
                },
                addDrawing: function () {
                    var map = this.map;
                    
                    var editableLayers = new L.FeatureGroup();
                    map.addLayer(editableLayers);

                    var options = {
                        position: 'topleft',
                        draw: {
                            polygon: {
                                allowIntersection: false, // Restricts shapes to simple polygons
                                drawError: {
                                    color: '#e1e100', // Color the shape will turn when intersects
                                    message: '<strong>Oh snap!<strong> you can\'t draw that!' // Message that will show when intersect
                                },
                                shapeOptions: {
                                    color: '#97009c'
                                }
                            },
                            polyline: {
                                shapeOptions: {
                                    color: '#f357a1',
                                    weight: 10
                                }
                            },
                            // disable toolbar item by setting it to false
                            polyline: true,
                            circle: true, // Turns off this drawing tool
                            polygon: true,
                            marker: true,
                            rectangle: true,
                        },
                        edit: {
                            featureGroup: editableLayers, //REQUIRED!!
                            remove: true
                        }
                    };

                    // Initialise the draw control and pass it the FeatureGroup of editable layers
                    var drawControl = new L.Control.Draw(options);
                    map.addControl(drawControl);

                    var editableLayers = new L.FeatureGroup();
                    map.addLayer(editableLayers);

                    map.on('draw:created', function (e) {
                        var type = e.layerType,
                            layer = e.layer;

                        if (type === 'polyline') {
                            layer.bindPopup('A polyline!');
                        } else if (type === 'polygon') {
                            layer.bindPopup('A polygon!');
                        } else if (type === 'marker') { layer.bindPopup('marker!'); }
                        else if (type === 'circle') { layer.bindPopup('A circle!'); }
                        else if (type === 'rectangle') { layer.bindPopup('A rectangle!'); }


                        editableLayers.addLayer(layer);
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

                    //self.options.addDrawing.call(this);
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

    function setDeleteEvent(obj) {
        obj.on("popupopen", function () {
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

    function showSetupDemo(message) {
        var notify = Metro.notify;
        notify.setup({
            width: 300,
            duration: 1000,
            animation: 'easeOutBounce'
        });
        notify.create(message);
        notify.reset();
    }
})(jQuery);


