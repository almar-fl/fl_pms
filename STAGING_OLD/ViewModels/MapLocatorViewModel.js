(function ($) {
    var action = '';
    var addedMarker;
    var addedLotMarker;
    var locatorSidebar;

    window.model = new Vue({
        el: '#mapLocatorModel',
        data: {
            Id: '00000000-0000-0000-0000-000000000000',
            ImagePath: '',
            ProjectCode: '',
            LotMapImagePath: '',
            SearchModel: {
                CustomerName: '',
                ProspectIdKey: '',
                PANo: '',
                ContractIdKey: '',
                LotDescription: '',
                LotIdKey: '',
                IntermentName: '',
                IsMultipleContract: false,
                IsSearched: false
            },
            Coordinates: {
                MainMapId: '00000000-0000-0000-0000-000000000000',
                PositionX: 0,
                PositionY: 0
            },
            Contracts: []
        },
        methods: {
            GetItem: function (projectCode) {
                var model = this;

                axios.get('../../api/MapMapping/GetPhaseMapByProject?projectCode=' + projectCode)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && app.notNullOrUndefined(response.data.ImageName)) {
                            model.Name = response.data.Name;
                            model.Coordinates.MainMapId = response.data.Id;
                            model.ImagePath = '../../FileStash/PhaseMap/' + response.data.ImageName;

                            var notes = [];
                            $.each(response.data.PhaseMapMappings, function (i, v) {
                                notes.push({
                                    x: v.PositionX,
                                    y: v.PositionY,
                                    IsPhase: app.notNullOrUndefined(v.PhaseId),
                                    Code: v.SectorCode,
                                    IsDefault: true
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

            },
            Search: function () {
                var lotIdKey = this.SearchModel.LotIdKey;
                if (app.notNullOrUndefined(lotIdKey) && app.stringNotNullorEmpty(lotIdKey)) {
                    var model = this;
                    var coordinates = this.Coordinates;

                    axios.get('../../api/MapMapping/GetPhaseMapByLot?lotIdKey=' + lotIdKey)
                        .then(response => {
                            if (app.notNullOrUndefined(response.data) && app.notNullOrUndefined(response.data.LotImageName)) {
                                var notes = [];
                                notes.push({
                                    x: response.data.PositionX,
                                    y: response.data.PositionY,
                                    IsDefault: false
                                })

                                model.LotMapImagePath = '../../FileStash/SectorMap/' + response.data.LotImageName;
                                coordinates.PositionX = response.data.PositionX;
                                coordinates.PositionY = response.data.PositionY;

                                if (notes.length > 0) {
                                    model.MapCoordinates(notes);
                                }

                                var searchCollapse = $('#searchCollapse').data('collapse');
                                searchCollapse.collapse();
                            } else {
                                appNotifier.Show('error', "Search Failed", ["Lot is not yet tagged on the map. Contact administrator."]);
                            }
                        });
                } else {
                    appNotifier.Show('error', "Search Failed", ["Specify Lot to locate."]);
                }
            },
            Reset: function () {
                this.SearchModel = {
                    CustomerName: '',
                    PANo: '',
                    ContractIdKey: '',
                    LotDescription: '',
                    LotIdKey: '',
                    IntermentName: '',
                    IsMultipleContract: false,
                    IsSearched: false
                }

                if (app.notNullOrUndefined(addedMarker)) {
                    var $imgf = $("#mapImage").imgNotes2();
                    $imgf.imgNotes2('deleteMarker', addedMarker)
                    addedMarker = undefined;
                    locatorSidebar = undefined;
                }

                this.Coordinates.PositionX = 0;
                this.Coordinates.PositionY = 0;
            },
            GetContracts: function (prospectId, lotId) {
                var projectCode = this.ProjectCode;

                var url = '../../api/MapMapping/GetPMSContractsBy?searchterm=' + '&projectCode=' + projectCode;
                if (app.notNullOrUndefined(prospectId)) {
                    url = url + '&prospectId=' + prospectId;
                }

                if (app.notNullOrUndefined(lotId)) {
                    url = url + '&lotId=' + lotId;
                }
                var model = this.SearchModel;

                axios.get(url)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                            //this.Contracts = response.data;
                            var selectVal = [];
                            $.each(response.data, function (i, v) {
                                selectVal.push(v);
                            })

                            this.Contracts = selectVal;

                            if (response.data.length > 1) {
                                model.IsMultipleContract = true;
                                model.PANo = response.data[0].PurchaseAgreementNumber;
                                model.ContractIdKey = response.data[0].ContractComposedId;
                                model.LotDescription = response.data[0].LotDescription;
                                model.LotIdKey = response.data[0].LotComposedId;
                            } else {
                                model.IsMultipleContract = false;
                                model.PANo = response.data[0].PurchaseAgreementNumber;
                                model.ContractIdKey = response.data[0].ContractComposedId;
                                model.LotDescription = response.data[0].LotDescription;
                                model.LotIdKey = response.data[0].LotComposedId;
                            }
                        } else {
                            this.Contracts = [];
                        }
                    });
            },
            OnPAChange: function () {
                if (this.Contracts.length > 0) {
                    var val = $('#paNos').val();
                    var selectedPA = this.Contracts.filter(function (x) {
                        return x.ContractComposedId == val;
                    })

                    if (app.notNullOrUndefined(selectedPA) && selectedPA.length > 0) {
                        this.SearchModel.LotDescription = selectedPA[0].LotDescription;
                        this.SearchModel.LotIdKey = selectedPA[0].LotComposedId;
                    }
                };
            },
            GetLotInfo: function (sidebar) {
                var lotIdKey = this.SearchModel.LotIdKey;
                if (app.notNullOrUndefined(lotIdKey) && app.stringNotNullorEmpty(lotIdKey)) {
                    var model = this;
                    var coordinates = this.Coordinates;

                    axios.get('../../api/MapMapping/GetCompleteLotInfo?projectCode=' + model.ProjectCode + '&lotIdKey=' + lotIdKey)
                        .then(response => {
                            var data = response.data;
                            var imagePath = '../../Content/Images/DefaultNoImage.jpg';
                            if (app.notNullOrUndefined(model.LotMapImagePath) && app.stringNotNullorEmpty(model.LotMapImagePath)) {
                                imagePath = model.LotMapImagePath;
                            }
                            var lotInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Lot:</label> </div> <div class="cell-6"> <label><b>' + data.LotDescription + '</b></label> </div> </div>  </div> </div> ';
                            var lotpriceInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Price:</label> </div> <div class="cell-6"> <label>' + data.LotPriceString + '</label> </div> </div>  </div> </div> '
                            var lotStatusInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Status:</label> </div> <div class="cell-6"> <label><font color="' + (data.LotStatusName == 'Available' ? 'green' : 'red') + '">' + data.LotStatusName + '</font></label> </div> </div> </div> </div> ';
                            var customerInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Customer Name:</label> </div> <div class="cell-6"> <label><b>' + data.FullName + '</b></label> </div> </div>  </div> </div> ';
                            var paNoInfo = '<div class="row"> <div class="cell-12"> <div class="row"> <div class="cell-4"> <label>Customer PA No.:</label> </div> <div class="cell-6"> <label>' + data.PurchaseAgreementNumber + '</label> </div> </div>  </div> </div> ';

                            var info = '<div class="img-container rounded"><img id="lotMapImage" src="' + imagePath + '" width="100%" /> </div> </br>';
                            //info = info + '<h5>Lot: ' + data.LotDescription + '</h5> </br> <h5>Price: ' + data.LotPriceString + '</h5> </br> <h5>Status: <font color="' + (data.LotStatusName == 'Available' ? 'green' : 'red') + '">' + data.LotStatusName + '</font></h5> </br> <h5>Customer Name: ' + data.FullName + '</h5> </br> <h5>PA No.: ' + data.PurchaseAgreementNumber + '</h5>';
                            
                            if (!app.notNullOrUndefined(data.PurchaseAgreementNumber)) {
                                info = info + lotInfo + lotpriceInfo + lotStatusInfo;
                            } else {
                                info = info + lotInfo + lotpriceInfo + lotStatusInfo + customerInfo + paNoInfo;
                            }

                            sidebar.setContent(info);

                            var notes = [];
                            notes.push({
                                note: '',
                                x: data.PositionX,
                                y: data.PositionY,
                                IsDefault: false
                            })

                            loadLotWidget();

                            if (notes.length > 0) {
                                var $imgf = $("#lotMapImage").imgNotes3();
                                $imgf.imgNotes3('import', notes)
                            }

                            sidebar.toggle();


                        });
                }
            },
            GetProjects: function () {
                var model = this.$data;
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            Metro.dialog.open('#projectSelectionDialog');

                            var selectVal = {};
                            $.each(response.data, function (i, v) {
                                selectVal[v.Code] = v.Code;
                            })

                            var select = $('#projects').data('select');
                            select.data(selectVal);
                        }
                    });
            },
            ProjectSelect: function () {
                var projectCode = $('#projects').val();
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    window.location.href = "../MapLocator/Index?projectCode=" + projectCode;
                }
            }
        },
        mounted: function () {
            Metro.init();

            var projectCode = getURLVariables().projectCode;
            if (app.notNullOrUndefined(projectCode)) {
                this.ProjectCode = projectCode;
                this.GetItem(projectCode);
                //this.GetMapMapping(id);

                $("#mapImage").imgViewer2();

                loadWidget();
                loadImageMethods();

            } else {
                this.GetProjects();
                //appNotifier.Show('error', 'Missing Parameter', 'Missing URL parameter.');
            }



        },
        watch: {
            'SearchModel.ProspectIdKey': function (val) {
                if (app.notNullOrUndefined(val) && app.stringNotNullorEmpty(val) && action == 'SEARCH_PROSPECT') {
                    this.GetContracts(val, null);
                }
            }
        }


    })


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

                    if (data.IsDefault) {
                        var sectorIcon = L.icon({
                            iconUrl: '/Content/Images/Mapping/' + data.Code + '.png',
                            iconSize: [40, 40]
                        })
                        var marker = L.marker(loc, { icon: sectorIcon }).addTo(map);
                    } else {
                        var sidebar = L.control.sidebar('sidebar', {
                            position: 'left'
                        });

                        map.addControl(sidebar);

                        locatorSidebar = sidebar;

                        addedMarker = L.marker(loc).addTo(map);
                        addedMarker.on("click", function () {
                            if (sidebar.isVisible()) {
                                sidebar.hide();
                            } else {
                                window.model.GetLotInfo(sidebar);
                            }                            
                        });

                        map.flyTo(loc, 0);

                        map.on('click', function (e) {
                            if (sidebar.isVisible()) {
                                sidebar.hide();
                            } 
                        });
                    }

                   
                },
                deleteMarker: function (data) {
                    var map = this.map;
                    map.zoomOut(0);
                    map.removeLayer(data);

                    if (locatorSidebar.isVisible()) {
                        locatorSidebar.hide();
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
            },
            deleteMarker: function (marker) {
                if (this.ready) {
                    var self = this;
                    self.options.deleteMarker.call(self, marker);
                }
            }
        });

        
    }

    function loadLotWidget() {
        $.widget("wgm.imgNotes3", $.wgm.imgViewer2, {
            options: {
                addNote: function (data) {
                    var map = this.map,
                        loc = this.relposToLatLng(data.x, data.y);

                    addedLotMarker = L.marker(loc).addTo(map);
                    //var p = new L.Popup({ autoClose: false, closeOnClick: false }).setContent(data.note).setLatLng(loc);

                    //addedLotMarker.bindPopup(p, {
                    //    maxWidth: 560
                    //}).openPopup();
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

            }
        });
    }

    $('#customerName').keydown(function (e) {
        var prospect = $(this).val();
        var code = e.keyCode || e.which;
        action = "SEARCH_PROSPECT";

        if (code === 9 || code === 13) {
            e.preventDefault();
            var data = window.model;

            if (app.notNullOrUndefined(prospect) && app.stringNotNullorEmpty(prospect)) {
                customerSelectionModel.Properties = [
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'FullName', ToProperty: 'CustomerName' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'ComposedId', ToProperty: 'ProspectIdKey' },
                    { UseBinder: false, Binder: data.SearchModel, ToProperty: 'IsSearched' }
                ];
                customerSelectionModel.Init(prospect, data.ProjectCode);
            }
        }
    });

    $('#pANo').keydown(function (e) {
        var paNo = $(this).val();
        var code = e.keyCode || e.which;
        action = "SEARCH_PA";

        if (code === 9 || code === 13) {
            e.preventDefault();
            var data = window.model;

            if (app.notNullOrUndefined(paNo) && app.stringNotNullorEmpty(paNo)) {
                contractSelectionModel.Properties = [
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'FullName', ToProperty: 'CustomerName' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'ProspectComposedId', ToProperty: 'ProspectIdKey' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'PurchaseAgreementNumber', ToProperty: 'PANo' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'ContractComposedId', ToProperty: 'ContractIdKey' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'LotDescription', ToProperty: 'LotDescription' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'LotComposedId', ToProperty: 'LotIdKey' },
                    { UseBinder: false, Binder: data.SearchModel, ToProperty: 'IsSearched' }
                ];
                contractSelectionModel.Init(paNo, data.ProjectCode);
            }
        }
    });

    $('#lotDescription').keydown(function (e) {
        var lot = $(this).val();
        var code = e.keyCode || e.which;
        action = "SEARCH_LOT";

        if (code === 9 || code === 13) {
            e.preventDefault();
            var data = window.model;

            if (app.notNullOrUndefined(lot) && app.stringNotNullorEmpty(lot)) {
                lotSelectionModel.Properties = [
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'FullName', ToProperty: 'CustomerName' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'ProspectComposedId', ToProperty: 'ProspectIdKey' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'PurchaseAgreementNumber', ToProperty: 'PANo' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'ContractComposedId', ToProperty: 'ContractIdKey' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'LotDescription', ToProperty: 'LotDescription' },
                    { UseBinder: true, Binder: data.SearchModel, FromProperty: 'LotComposedId', ToProperty: 'LotIdKey' },
                    { UseBinder: false, Binder: data.SearchModel, ToProperty: 'IsSearched' }
                ];
                lotSelectionModel.Init(lot, data.ProjectCode);
            }
        }
    });

})(jQuery);


