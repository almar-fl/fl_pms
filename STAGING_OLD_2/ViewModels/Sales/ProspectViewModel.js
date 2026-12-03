(function (app, $) {

    $.fn.inputFilter = function (inputFilter) {
        return this.on("input keydown keyup mousedown mouseup select contextmenu drop", function () {
            if (inputFilter(this.value)) {
                this.oldValue = this.value;
                this.oldSelectionStart = this.selectionStart;
                this.oldSelectionEnd = this.selectionEnd;
            } else if (this.hasOwnProperty("oldValue")) {
                this.value = this.oldValue;
                this.setSelectionRange(this.oldSelectionStart, this.oldSelectionEnd);
            } else {
                this.value = "";
            }
        });
    };

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};
    app.shared = {

        AgentSelected: ko.observable(true)

    }
    ////#endregion

    //#region Initialization

    ko.validation.init({
        grouping: {
            deep: true,
            observable: false,
            live: true
        },
        insertMessages: true,
        messagesOnModified: true,
        debug: true
    });

    $(function () {
        var viewModel = {};
        viewModel = new ProspectViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('BusinessEmployerInformationModel', viewModel.BusinessEmployerInformationModel);
        ko.validatedObservable(viewModel.BusinessEmployerInformationModel);
        ko.attach('ProjectModel', viewModel.ProjectModel);
        ko.validatedObservable(viewModel.AgentMaintenanceModel);
        ko.attach('AgentMaintenanceModel', viewModel.AgentMaintenanceModel);
        ko.attach('ProspectMainModel', viewModel.ProspectMainModel);
        ko.attach('AgentMainModel', viewModel.AgentMainModel);
        ko.attach('AgentBusinessEmployerInformationModel', viewModel.AgentBusinessEmployerInformationModel);
        ko.validatedObservable(viewModel.AgentBusinessEmployerInformationModel);
        //#endregion

        ko.attach('AgentSelectionModel', viewModel.AgentSelectionModel);

        viewModel.Init();
        //$(".searchMethod").show();



    });

    //#endregion

    //#region Models

    var ProspectViewModel = function () {

        //#region Declarations
        var selectedData = '';

        var noDatas = false;
        var self = this;
        var isEdit = false;

        var isBeneficiariesValidated = true;

        var districtArray;
        var districtCollection;

        var provinceArray;
        var provinceCollection;

        var townOrCityArray;
        var townOrCityCollection;

        var barangayArray;
        var barangayCollection;

        var civilStatusArray;
        var civilStatusCollection;

        var postalAddressTypeArray;
        var postalAddressTypeCollection;

        var nationalityArray;
        var nationalityCollection;

        var personalNoUtil = '';
        var agentNoUtil = '';



        var agentLevelArray;
        var agentLevelCollection;


        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            },
            Errors: ko.observableArray()
        };
        self.AgentSelectionModel = new AgentSelectionModel('AgentSelectionDialog');

        self.QueryModel = {
            //Id: ko.observable(),
            QueryId: ko.observable(),
            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            Types: ko.observableArray([{ Text: "Prospect", Value: "Prospect" },
            { Text: "Agent", Value: "Agent" }
            ]),
            Type: ko.observable(),

            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };
        self.AgentMainModel = {
            Cancel: function () {
                CancelAddingAgent();
            },
            Save: function () {
                SaveAgent();
            }
        };
        self.ProspectMainModel = {
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'ReceiveSmsUpdates'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Agent: ko.observable(),
            ProspectId: ko.observable(),
            FirstName: ko.observable().extend({ required: { message: 'First Name is required' } }),
            MiddleName: ko.observable().extend({ required: { message: 'Middle Name is required' } }),
            Surname: ko.observable().extend({ required: { message: 'Last Name is required' } }),
            EmailAddress: ko.observable(),
            Nationality: ko.observable(),
            Nationalities: ko.observableArray(),
            TinNumber: ko.observable(),
            TelephoneNumber: ko.observable(),
            MobileNumber: ko.observable().extend({ required: { message: 'Mobile Number is required' } }),
            Districts: ko.observableArray(),
            District: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable().extend({ required: true }),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable().extend({ required: true }),
            Barangay: ko.observable().extend({ required: true }),
            Barangays: ko.observableArray(),
            Street: ko.observable(),
            Gender: ko.observable().extend({ required: true }),
            Genders: ko.observableArray([
                { Text: "Female", Value: "Female" },
                { Text: "Male", Value: "Male" }]),
            PostalAddressType: ko.observable(),
            PostalAddressTypes: ko.observableArray(),
            DateOfBirth: ko.observable().extend({ required: true }),
            PlaceOfBirth: ko.observable().extend({ required: true }),
            CivilStatus: ko.observable().extend({ required: true }),
            CivilStatuses: ko.observableArray(),
            PostalCode: ko.observable(),
            ProspectIsEdit: ko.observable(false),
            ReceiveSmsUpdate: ko.observable(),
            ReceiveSmsUpdates: ko.observableArray([
                { Text: "Yes", Value: true },
                { Text: "No", Value: false }]),
            Beneficiaries: ko.observableArray(),
            //#region -- Additional Info --
            FirstName1: ko.observable(),
            MiddleName1: ko.observable(),
            Surname1: ko.observable(),
            Relationship1: ko.observable(),
            DateOfBirth1: ko.observable(),
            Order1: ko.observable(1),
            FirstName2: ko.observable(),
            MiddleName2: ko.observable(),
            Surname2: ko.observable(),

            Relationship2: ko.observable(),
            DateOfBirth2: ko.observable(),
            Order2: ko.observable(2),
            FirstName3: ko.observable(),
            MiddleName3: ko.observable(),
            Surname3: ko.observable(),
            Relationship3: ko.observable(),
            DateOfBirth3: ko.observable(),
            Order3: ko.observable(3),
            //#endregion
            BusinessEmployerInformations: ko.observableArray([]),
            DistrictList: ko.observableArray(),
            TownOrCityList: ko.observableArray(),
            BarangayList: ko.observableArray(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        self.AgentMaintenanceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'AgentIsEdit', 'ReceiveSmsUpdates', 'Superiors'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            AgentId: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            Surname: ko.observable(),
            EmailAddress: ko.observable(),
            Nationality: ko.observable(),
            Nationalities: ko.observableArray(),
            TinNumber: ko.observable(),
            TelephoneNumber: ko.observable(),
            PRCLicenseNumber: ko.observable(),
            MobileNumber: ko.observable(),
            Superior: ko.observable(),
            SuperiorName: ko.observable(),
            SuperiorCode: ko.observable(),
            SuperiorLevelCode: ko.observable(),

            Districts: ko.observableArray(),
            District: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable(),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable(),
            Barangay: ko.observable(),
            Barangays: ko.observableArray(),
            Street: ko.observable(),
            Gender: ko.observable(),
            Genders: ko.observableArray([
                { Text: "Female", Value: "Female" },
                { Text: "Male", Value: "Male" }]),
            PostalAddressType: ko.observable(),
            PostalAddressTypes: ko.observableArray(),
            DateRecruited: ko.observable().extend({ required: true }),
            DateOfBirth: ko.observable(),
            PlaceOfBirth: ko.observable(),
            AgentLevel: ko.observable(),
            AgentLevels: ko.observableArray(),
            CivilStatus: ko.observable(),
            CivilStatuses: ko.observableArray(),
            PostalCode: ko.observable(),
            Prospect: ko.observable(),
            AgentIsEdit: ko.observable(false),
            ReceiveSmsUpdate: ko.observable(),
            ReceiveSmsUpdates: ko.observableArray([
                { Text: "Yes", Value: true },
                { Text: "No", Value: false }]),
            BusinessEmployerInformations: ko.observableArray(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveAgent();
            }
        };


        self.BusinessEmployerInformationModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Prospect: ko.observable(),
            Agent: ko.observable(),
            Name: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable(),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable(),
            Barangay: ko.observable(),
            Barangays: ko.observableArray(),
            Districts: ko.observableArray(),
            District: ko.observable(),
            PostalCode: ko.observable(),
            Street: ko.observable()

        };

        self.AgentBusinessEmployerInformationModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Prospect: ko.observable(),
            Agent: ko.observable(),
            Name: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable(),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable(),
            Barangay: ko.observable(),
            Barangays: ko.observableArray(),
            Districts: ko.observableArray(),
            District: ko.observable(),
            PostalCode: ko.observable(),
            Street: ko.observable()

        };
        self.ProjectModel = {
            NumberOfHoldDays: ko.observable(),
            NumberOfReservationDays: ko.observable(),
            Province: ko.observable(),
            ProvinceCode: ko.observable(),
            Country: ko.observable(),
            Code: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable()
        }
        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeProspectTable(true);

            InitializeDropdowns();

            GetSelectedProject();

            setIntelTelInput();

            if (agentLevelArray.length <= 0) {
                alert('No Agent Levels Loaded. Contact Administrator');

                noDatas = true;
            }

            if (provinceArray.length <= 0) {
                alert('No Provinces Loaded. Contact Administrator');

                noDatas = true;
            }

            if (nationalityArray.length <= 0) {
                alert('No Nationalities loaded. Contact Administrator');
                noDatas = true;
            }


            if (civilStatusArray.length <= 0) {
                alert('No Civil Statusses loaded. Contact Administrator');
                noDatas = true;
            }

            if (postalAddressTypeArray.length <= 0) {
                alert('No Postal Address Types loaded. Contact Administrator');
                noDatas = true;
            }

            $('#superiorName').keydown(function (e) {
                var agent = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(agent) && app.utils.stringNotNullOrEmpty(agent) && app.utils.notNullOrUndefined(self.AgentMaintenanceModel.AgentLevel()) && app.shared.AgentSelected()) {
                        LoadAgentSelection(agent);
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });


            self.MaintenanceModel.EmailAddress.extend({

                email: {
                    pattern: true,
                    message:
                        'Invalid Email Address',
                    onlyIf: function () {
                        return ((self.MaintenanceModel.EmailAddress() != '-') && app.utils.notNullOrUndefined(self.MaintenanceModel.EmailAddress()));
                    }
                }
            });
            self.AgentMaintenanceModel.EmailAddress.extend({

                email: {
                    pattern: true,
                    message:
                        'Invalid Email Address',
                    onlyIf: function () {
                        return ((self.AgentMaintenanceModel.EmailAddress() != '-') && app.utils.notNullOrUndefined(self.AgentMaintenanceModel.EmailAddress()));
                    }
                }
            });
            self.MaintenanceModel.FirstName1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Surname1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.FirstName2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Surname2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.FirstName3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Surname3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });


            self.MaintenanceModel.Surname1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.Surname2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.Surname3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.Relationship1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.Relationship2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.Relationship3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.DateOfBirth1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.DateOfBirth2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.MaintenanceModel.DateOfBirth3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.MaintenanceModel.Surname3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.MaintenanceModel.FirstName3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.BusinessEmployerInformationModel.Province.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.BusinessEmployerInformationModel.TownOrCity.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.BusinessEmployerInformationModel.Barangay.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name()) && app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.TownOrCity());
                    }
                }
            });

            self.AgentBusinessEmployerInformationModel.Province.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.AgentBusinessEmployerInformationModel.TownOrCity.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.AgentBusinessEmployerInformationModel.Barangay.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.Name()) && app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.TownOrCity());
                    }
                }
            });


        };

        //#endregion

        //#endregion

        //#region Subscriptions


        self.MaintenanceModel.TownOrCity.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (townOrCityCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentTownOrCity = townOrCityCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                //    if (typeof districts !== 'undefined' && districts.length > 0) {

                //        self.MaintenanceModel.Districts(districts);
                //    }

                //    if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                //        self.MaintenanceModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                //    }

                //    self.MaintenanceModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));
                //}

                GetBarangayListByTownCity(parameter, 'Prospect');

            }
        });

        self.MaintenanceModel.Province.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (provinceCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentProvince = provinceCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    self.MaintenanceModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                //    self.MaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
                //}

                GetTownOrCityListByProvince(parameter, 'Prospect');
            }
        });

        //self.MaintenanceModel.District.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var parameter;

        //        if (app.utils.notNullOrUndefined(data.Id)) {
        //            parameter = data.Id.toString() + '_' + data.Key;
        //        } else {
        //            parameter = data;
        //        }

        //        if (districtCollection.any(function (x) { return x.ComposedId == parameter })) {

        //            var currentDistrict = districtCollection.first(function (element) {
        //                return element.ComposedId === parameter;
        //            });

        //            var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

        //            if (typeof barangays !== 'undefined' && barangays.length > 0) {

        //                self.MaintenanceModel.Barangays(barangays);
        //            }
        //        }


        //    }
        //});

        self.MaintenanceModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (barangayCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentBarangay = barangayCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                //        self.MaintenanceModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);
                //    }
                //}

                if (app.utils.notNullOrUndefined(self.MaintenanceModel.BarangayList())) {
                    var barangay = self.MaintenanceModel.BarangayList().filter(function (x) {
                        return x.ComposedId == parameter;
                    })

                    if (barangay.length > 0) {
                        self.MaintenanceModel.PostalCode(barangay[0].PostalCode);
                    }
                }
               
            }
        });


        self.AgentMaintenanceModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (townOrCityCollection.any(function (x) { return x.ComposedId == parameter })) {

                //    var currentTownOrCity = townOrCityCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');


                //    if (typeof districts !== 'undefined' && districts.length > 0) {

                //        self.AgentMaintenanceModel.Districts(districts);
                //    }

                //    if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                //        self.AgentMaintenanceModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                //    }



                //    self.AgentMaintenanceModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));

                //}

                GetBarangayListByTownCity(parameter, 'Agent');


            }
        });

        self.AgentMaintenanceModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (provinceCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentProvince = provinceCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    self.AgentMaintenanceModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                //    self.AgentMaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
                //}
                GetTownOrCityListByProvince(parameter, 'Agent');

            }
        });

        //self.AgentMaintenanceModel.District.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var parameter;

        //        if (app.utils.notNullOrUndefined(data.Id)) {
        //            parameter = data.Id.toString() + '_' + data.Key;
        //        } else {
        //            parameter = data;
        //        }

        //        if (districtCollection.any(function (x) { return x.ComposedId == parameter })) {
        //            var currentDistrict = districtCollection.first(function (element) {
        //                return element.ComposedId === parameter;
        //            });
        //            var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

        //            if (typeof barangays !== 'undefined' && barangays.length > 0) {

        //                self.AgentMaintenanceModel.Barangays(barangays);
        //            }
        //        }


        //    }
        //});

        self.AgentMaintenanceModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (barangayCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentBarangay = barangayCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                //        self.AgentMaintenanceModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                //    }
                //    self.AgentMaintenanceModel.PostalCode(currentBarangay.PostalCode);
                //}


                if (app.utils.notNullOrUndefined(self.MaintenanceModel.BarangayList())) {
                    var barangay = self.MaintenanceModel.BarangayList().filter(function (x) {
                        return x.ComposedId == parameter;
                    })

                    if (barangay.length > 0) {
                        self.AgentMaintenanceModel.PostalCode(barangay[0].PostalCode);
                    }
                }
                
            }
        });


        self.BusinessEmployerInformationModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (townOrCityCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentTownOrCity = townOrCityCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                //    if (typeof districts !== 'undefined' && districts.length > 0) {

                //        self.BusinessEmployerInformationModel.Districts(districts);
                //    }

                //    if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                //        self.BusinessEmployerInformationModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                //    }

                //    self.BusinessEmployerInformationModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));
                //}

                GetBarangayListByTownCity(parameter, 'ProspectEmployer');

            }
        });

        self.BusinessEmployerInformationModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (provinceCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentProvince = provinceCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    self.BusinessEmployerInformationModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                //    self.BusinessEmployerInformationModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
                //}

                GetTownOrCityListByProvince(parameter, 'ProspectEmployer');

            }
        });

        //self.BusinessEmployerInformationModel.District.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var parameter;

        //        if (app.utils.notNullOrUndefined(data.Id)) {
        //            parameter = data.Id.toString() + '_' + data.Key;
        //        } else {
        //            parameter = data;
        //        }

        //        if (districtCollection.any(function (x) { return x.ComposedId == parameter })) {
        //            var currentDistrict = districtCollection.first(function (element) {
        //                return element.ComposedId === parameter;
        //            });
        //            var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

        //            if (typeof barangays !== 'undefined' && barangays.length > 0) {

        //                self.BusinessEmployerInformationModel.Barangays(barangays);
        //            }

        //        }

        //    }
        //});

        self.BusinessEmployerInformationModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (barangayCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentBarangay = barangayCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                //        self.BusinessEmployerInformationModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                //    }
                //    self.BusinessEmployerInformationModel.PostalCode(currentBarangay.PostalCode);
                //}

                if (app.utils.notNullOrUndefined(self.MaintenanceModel.BarangayList())) {
                    var barangay = self.MaintenanceModel.BarangayList().filter(function (x) {
                        return x.ComposedId == parameter;
                    })

                    if (barangay.length > 0) {
                        self.BusinessEmployerInformationModel.PostalCode(barangay[0].PostalCode);
                    }
                }


             
            }
        });

        self.AgentBusinessEmployerInformationModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                //if (townOrCityCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentTownOrCity = townOrCityCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                //    if (typeof districts !== 'undefined' && districts.length > 0) {

                //        self.AgentBusinessEmployerInformationModel.Districts(districts);
                //    }

                //    if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                //        self.AgentBusinessEmployerInformationModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                //    }

                //    self.AgentBusinessEmployerInformationModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));
                //}

                GetBarangayListByTownCity(parameter, 'AgentEmployer');

            }
        });

        self.AgentBusinessEmployerInformationModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (provinceCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentProvince = provinceCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    self.AgentBusinessEmployerInformationModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                //    self.AgentBusinessEmployerInformationModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
                //}

                GetTownOrCityListByProvince(parameter, 'AgentEmployer');

            }
        });

        //self.AgentBusinessEmployerInformationModel.District.subscribe(function (data) {
        //    if (app.utils.notNullOrUndefined(data)) {
        //        var parameter;

        //        if (app.utils.notNullOrUndefined(data.Id)) {
        //            parameter = data.Id.toString() + '_' + data.Key;
        //        } else {
        //            parameter = data;
        //        }
        //        if (districtCollection.any(function (x) { return x.ComposedId == parameter })) {
        //            var currentDistrict = districtCollection.first(function (element) {
        //                return element.ComposedId === parameter;
        //            });
        //            var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

        //            if (typeof barangays !== 'undefined' && barangays.length > 0) {

        //                self.AgentBusinessEmployerInformationModel.Barangays(barangays);
        //            }
        //        }
        //    }
        //});

        self.AgentBusinessEmployerInformationModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                //if (barangayCollection.any(function (x) { return x.ComposedId == parameter })) {
                //    var currentBarangay = barangayCollection.first(function (element) {
                //        return element.ComposedId === parameter;
                //    });

                //    if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                //        self.AgentBusinessEmployerInformationModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                //    }
                //    self.AgentBusinessEmployerInformationModel.PostalCode(currentBarangay.PostalCode);
                //}

                if (app.utils.notNullOrUndefined(self.MaintenanceModel.BarangayList())) {
                    var barangay = self.MaintenanceModel.BarangayList().filter(function (x) {
                        return x.ComposedId == parameter;
                    })

                    if (barangay.length > 0) {
                        self.AgentBusinessEmployerInformationModel.PostalCode(barangay[0].PostalCode);
                    }
                }


              
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            //app.dialog.close('#prospectMaintenance');
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
            HideForm(true);
        }

        function CancelAddingAgent() {
            app.utils.clearDataModel(self.AgentMaintenanceModel, self.AgentMaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.AgentBusinessEmployerInformationModel, self.AgentBusinessEmployerInformationModel.ExceptionList);
            HideForm(false);
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
            //app.dialog.load('Add Prospect', '#prospectMaintenance', 800);
            if (noDatas) return;

            self.MaintenanceModel.Provinces(GetProvinces());
            self.BusinessEmployerInformationModel.Provinces(GetProvinces());

            self.MaintenanceModel.Nationalities(GetNationalities());
            self.MaintenanceModel.CivilStatuses(GetCivilStatuses());
            self.MaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
            self.MaintenanceModel.Order1(1);
            self.MaintenanceModel.Order2(2);
            self.MaintenanceModel.Order3(3);

            var defaultPAT = postalAddressTypeCollection.first(function (element) {
                return element.Code === 'Home';
            });


            var defaultcs = civilStatusCollection.first();



            var defaultNationality = nationalityCollection.first(function (element) {
                var description = element.Description.toLowerCase();
                var code = element.Code.toLowerCase();

                return description.indexOf('fil') != -1 || code.indexOf('fil') != -1;
            });


            self.MaintenanceModel.PostalAddressType(defaultPAT.ComposedId);
            self.MaintenanceModel.CivilStatus(defaultcs.ComposedId);
            self.MaintenanceModel.Nationality(defaultNationality.ComposedId);


            //self.MaintenanceModel.Province(self.ProjectModel.Province());
            //self.BusinessEmployerInformationModel.Province(self.ProjectModel.Province());



            self.MaintenanceModel.errors.showAllMessages(false);
            self.BusinessEmployerInformationModel.errors.showAllMessages(false);
            isEdit = false;


            ShowForm(true);
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.ProspectId + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteProspect',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Prospect Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.ProspectTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(obj) {
            //app.module.shared.IsAdding(true);
            self.MaintenanceModel.ProspectIsEdit(true);

            app.utils.ajax({
                url: '../../api/Reference/GetProspect',
                type: 'GET',
                async: true,
                data: { id: obj.ComposedId },
                dataType: 'json',
            }, function (data) {

                self.MaintenanceModel.Provinces(GetProvinces());
                self.BusinessEmployerInformationModel.Provinces(GetProvinces());
                self.MaintenanceModel.Nationalities(GetNationalities());
                self.MaintenanceModel.CivilStatuses(GetCivilStatuses());
                self.MaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());

                if (app.utils.notNullOrUndefined(data)) {

                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    if (app.utils.notNullOrUndefined(data.Agent)) {

                        self.MaintenanceModel.Agent(data.Agent.Id + '_' + data.Agent.Key);

                    }

                    if (app.utils.notNullOrUndefined(data.Beneficiaries)) {

                        $.each(data.Beneficiaries, function (index, element) {

                            if (element.Order === 1) {
                                self.MaintenanceModel.FirstName1(element.FirstName);
                                self.MaintenanceModel.MiddleName1(element.MiddleName);
                                self.MaintenanceModel.Surname1(element.Surname);
                                self.MaintenanceModel.Relationship1(element.Relationship);
                                self.MaintenanceModel.DateOfBirth1(app.utils.formatDate(element.DateOfBirth));
                                self.MaintenanceModel.Order1(element.Order);
                            } else if (element.Order === 2) {
                                self.MaintenanceModel.FirstName2(element.FirstName);
                                self.MaintenanceModel.MiddleName2(element.MiddleName);
                                self.MaintenanceModel.Surname2(element.Surname);
                                self.MaintenanceModel.Relationship2(element.Relationship);
                                self.MaintenanceModel.DateOfBirth2(app.utils.formatDate(element.DateOfBirth));
                                self.MaintenanceModel.Order2(element.Order);
                            } else if (element.Order === 3) {
                                self.MaintenanceModel.FirstName3(element.FirstName);
                                self.MaintenanceModel.MiddleName3(element.MiddleName);
                                self.MaintenanceModel.Surname3(element.Surname);
                                self.MaintenanceModel.Relationship3(element.Relationship);
                                self.MaintenanceModel.DateOfBirth3(app.utils.formatDate(element.DateOfBirth));
                                self.MaintenanceModel.Order3(element.Order);
                            }

                        });


                    }

                    var bei = data.BusinessEmployerInformations;
                    if (app.utils.notNullOrUndefined(bei)) {
                        $.each(bei, function (index, element) {
                            self.BusinessEmployerInformationModel.Name(element.Name);
                            self.BusinessEmployerInformationModel.Street(element.Street);

                            self.BusinessEmployerInformationModel.Province((element.ProvinceId + '_' + element.ProvinceKey));
                            self.BusinessEmployerInformationModel.TownOrCity((element.TownOrCityId + '_' + element.TownOrCityKey));

                            if (app.utils.notNullOrUndefined(element.DistrictKey)) {
                                self.BusinessEmployerInformationModel.District((element.DistrictId + '_' + element.DistrictKey));
                            }


                            self.BusinessEmployerInformationModel.Barangay((element.BarangayId + '_' + element.BarangayKey));
                        });


                    }
                    if (app.utils.notNullOrUndefined(data.Province)
                        && app.utils.notNullOrUndefined(data.Province.Id)
                        && app.utils.notNullOrUndefined(data.Province.Key)) {

                        self.MaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));
                        self.MaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));

                        if (app.utils.notNullOrUndefined(data.District)) {
                            self.MaintenanceModel.District((data.District.Id + '_' + data.District.Key));
                        }
                        self.MaintenanceModel.Barangay((data.Barangay.Id + '_' + data.Barangay.Key));

                        self.MaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
                        self.MaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
                        self.MaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));


                    }
                    else {

                        self.MaintenanceModel.Province(undefined);
                        self.MaintenanceModel.TownOrCity(undefined);
                        self.MaintenanceModel.Barangay(undefined);
                        self.MaintenanceModel.District(undefined);
                        self.MaintenanceModel.CivilStatus(undefined);
                        self.MaintenanceModel.Nationality(undefined);
                        self.MaintenanceModel.PostalAddressType(undefined);

                    }

                    if (app.utils.notNullOrUndefined(data.Prospect)) {
                        self.MaintenanceModel.Prospect((data.Prospect.Id + '_' + data.Prospect.Key));

                    }

                    if (app.utils.notNullOrUndefined(data.Nationality)) {
                        self.MaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));

                    }
                    if (app.utils.notNullOrUndefined(data.CivilStatus)) {
                        self.MaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));

                    }
                    if (app.utils.notNullOrUndefined(data.PostalAddressType)) {
                        self.MaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));

                    }
                    self.MaintenanceModel.DateOfBirth(app.utils.formatDate(data.DateOfBirth));

                    if (app.utils.notNullOrUndefined(data.MobileNumber) && app.utils.stringNotNullOrEmpty(data.MobileNumber)) {
                        var selectedCountry = personalNoUtil.getSelectedCountryData();
                        var mobileNo = data.MobileNumber;

                        if (selectedCountry.dialCode == mobileNo.substring(0, selectedCountry.dialCode.length)) {
                            mobileNo = mobileNo.substring(selectedCountry.dialCode.length, mobileNo.length);
                        }

                        self.MaintenanceModel.MobileNumber(mobileNo);
                    }

                    ShowForm(true);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {


            if (app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name())) {
                var element = [
                    {
                        Id: null,
                        CompositeKey: null,
                        ProspectId: null,
                        ProspectKey: null,
                        Name: self.BusinessEmployerInformationModel.Name(),
                        Street: self.BusinessEmployerInformationModel.Street(),
                        BarangayId: self.BusinessEmployerInformationModel.Barangay().split('_')[0],
                        BarangayKey: self.BusinessEmployerInformationModel.Barangay().split('_')[1],
                        TownOrCityId: self.BusinessEmployerInformationModel.TownOrCity().split('_')[0],
                        TownOrCityKey: self.BusinessEmployerInformationModel.TownOrCity().split('_')[1],
                        ProvinceId: self.BusinessEmployerInformationModel.Province().split('_')[0],
                        ProvinceKey: self.BusinessEmployerInformationModel.Province().split('_')[1],
                        DistrictId: app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.District()) ? self.BusinessEmployerInformationModel.District().split('_')[0] : null,
                        DistrictKey: app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.District()) ? self.BusinessEmployerInformationModel.District().split('_')[1] : null


                    }
                ];

                self.MaintenanceModel.BusinessEmployerInformations(element);
            }


            if (self.MaintenanceModel.isValid()) {
                var beneficiaries = [];
                for (var i = 1; i <= 3; i++) {

                    if (i === 1) {
                        var beneficiary = {
                            Id: null,
                            CompositeKey: null,
                            ProspectId: null,
                            ProspectKey: null,
                            FirstName: self.MaintenanceModel.FirstName1,
                            MiddleName: self.MaintenanceModel.MiddleName1,
                            Surname: self.MaintenanceModel.Surname1,
                            DateOfBirth: self.MaintenanceModel.DateOfBirth1,
                            Relationship: self.MaintenanceModel.Relationship1,
                            Order: self.MaintenanceModel.Order1
                        }
                        beneficiaries.push(beneficiary);
                    } else if (i === 2) {
                        var beneficiary = {
                            Id: null,
                            CompositeKey: null,
                            ProspectId: null,
                            ProspectKey: null,
                            FirstName: self.MaintenanceModel.FirstName2,
                            MiddleName: self.MaintenanceModel.MiddleName2,
                            Surname: self.MaintenanceModel.Surname2,
                            DateOfBirth: self.MaintenanceModel.DateOfBirth2,
                            Relationship: self.MaintenanceModel.Relationship2,
                            Order: self.MaintenanceModel.Order2
                        }
                        beneficiaries.push(beneficiary);
                    } else if (i === 3) {
                        var beneficiary = {
                            Id: null,
                            CompositeKey: null,
                            ProspectId: null,
                            ProspectKey: null,
                            FirstName: self.MaintenanceModel.FirstName3,
                            MiddleName: self.MaintenanceModel.MiddleName3,
                            Surname: self.MaintenanceModel.Surname3,
                            DateOfBirth: self.MaintenanceModel.DateOfBirth3,
                            Relationship: self.MaintenanceModel.Relationship3,
                            Order: self.MaintenanceModel.Order3
                        }
                        beneficiaries.push(beneficiary);
                    }

                }

                self.MaintenanceModel.Beneficiaries(beneficiaries);

                if (app.utils.stringNotNullOrEmpty(self.MaintenanceModel.MobileNumber())) {
                    self.MaintenanceModel.MobileNumber(personalNoUtil.getNumber());
                }



                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateProspect' : '../../api/Reference/CreateProspect',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Prospect', response.Message);

                        if (response.IsSuccess) {
                            self.ProspectTable.fnReloadAjax();

                            if (app.utils.notNullOrUndefined(self.AgentTable)) {
                                self.AgentTable.fnReloadAjax();
                            }

                            HideForm(true);
                            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);

                        }

                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {

                self.MaintenanceModel.errors.showAllMessages();
            }
        }
        function SaveAgent() {
            if (app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.Name())) {
                var element = [
                    {
                        Id: null,
                        CompositeKey: null,
                        ProspectId: null,
                        ProspectKey: null,
                        Name: self.AgentBusinessEmployerInformationModel.Name(),
                        Street: self.AgentBusinessEmployerInformationModel.Street(),
                        BarangayId: self.AgentBusinessEmployerInformationModel.Barangay().split('_')[0],
                        BarangayKey: self.AgentBusinessEmployerInformationModel.Barangay().split('_')[1],
                        TownOrCityId: self.AgentBusinessEmployerInformationModel.TownOrCity().split('_')[0],
                        TownOrCityKey: self.AgentBusinessEmployerInformationModel.TownOrCity().split('_')[1],
                        ProvinceId: self.AgentBusinessEmployerInformationModel.Province().split('_')[0],
                        ProvinceKey: self.AgentBusinessEmployerInformationModel.Province().split('_')[1],
                        DistrictId: app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.District()) ? self.AgentBusinessEmployerInformationModel.District().split('_')[0] : null,
                        DistrictKey: app.utils.notNullOrUndefined(self.AgentBusinessEmployerInformationModel.District()) ? self.AgentBusinessEmployerInformationModel.District().split('_')[1] : null


                    }
                ];
                self.AgentMaintenanceModel.BusinessEmployerInformations(element);
            }



            if (self.AgentMaintenanceModel.isValid()) {
                if (app.utils.stringNotNullOrEmpty(self.AgentMaintenanceModel.MobileNumber())) {
                    self.AgentMaintenanceModel.MobileNumber(agentNoUtil.getNumber());
                }

                app.utils.ajax({
                    url: '../../api/Reference/CreateAgent',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.AgentMaintenanceModel, self.AgentMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);

                        if (response.IsSuccess) {
                            self.ProspectTable.fnReloadAjax();
                            HideForm(false);
                            app.utils.clearDataModel(self.AgentMaintenanceModel, self.AgentMaintenanceModel.ExceptionList);

                            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
                        }

                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {

                self.AgentMaintenanceModel.errors.showAllMessages();
            }
        }

        function AddAsAgent(data) {

            if (noDatas) return;
            app.utils.clearDataModel(self.AgentMaintenanceModel, self.AgentMaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.AgentBusinessEmployerInformationModel, self.AgentBusinessEmployerInformationModel.ExceptionList);



            app.utils.inheritDataModel(data, self.AgentMaintenanceModel, self.AgentMaintenanceModel.ExceptionList);



            self.AgentMaintenanceModel.Provinces(GetProvinces());
            self.AgentBusinessEmployerInformationModel.Provinces(GetProvinces());

            self.AgentMaintenanceModel.Nationalities(GetNationalities());
            self.AgentMaintenanceModel.CivilStatuses(GetCivilStatuses());
            self.AgentMaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
            self.AgentMaintenanceModel.AgentLevels(GetAgentLevels());


            self.AgentMaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));
            self.AgentMaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));
            if (app.utils.notNullOrUndefined(data.District)) {
                self.AgentMaintenanceModel.District((data.District.Id + '_' + data.District.Key));
            }
            self.AgentMaintenanceModel.Barangay((data.Barangay.Id + '_' + data.Barangay.Key));

            self.AgentMaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
            self.AgentMaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
            self.AgentMaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));



            if (app.utils.notNullOrUndefined(data.MobileNumber) && app.utils.stringNotNullOrEmpty(data.MobileNumber)) {
                var selectedCountry = agentNoUtil.getSelectedCountryData();
                var mobileNo = data.MobileNumber;

                if (selectedCountry.dialCode == mobileNo.substring(0, selectedCountry.dialCode.length)) {
                    mobileNo = mobileNo.substring(selectedCountry.dialCode.length, mobileNo.length);
                }

                self.AgentMaintenanceModel.MobileNumber(mobileNo);
            }

            var bei = GetBei(data.ComposedId);

            if (app.utils.notNullOrUndefined(bei)) {
                $.each(bei, function (index, element) {
                    self.AgentBusinessEmployerInformationModel.Name(element.Name);
                    self.AgentBusinessEmployerInformationModel.Street(element.Street);
                    self.AgentBusinessEmployerInformationModel.Prospect(data.ComposedId);
                    self.AgentBusinessEmployerInformationModel.Province((element.Province.Id + '_' + element.Province.Key));
                    self.AgentBusinessEmployerInformationModel.TownOrCity((element.TownOrCity.Id + '_' + element.TownOrCity.Key));

                    if (app.utils.notNullOrUndefined(element.District)) {
                        self.AgentBusinessEmployerInformationModel.District((element.District.Id + '_' + element.District.Key));
                    }


                    self.AgentBusinessEmployerInformationModel.Barangay((element.Barangay.Id + '_' + element.Barangay.Key));
                });


            }
            var dob = self.AgentMaintenanceModel.DateOfBirth();
            self.AgentMaintenanceModel.DateOfBirth(app.utils.formatDate(dob));
            var prospect = data.ComposedId;
            self.AgentMaintenanceModel.Prospect(prospect);



            self.AgentMaintenanceModel.errors.showAllMessages(false);
            self.AgentBusinessEmployerInformationModel.errors.showAllMessages(false);
            isEdit = false;

            ShowForm(false);
        }
        function GetBeneficiary(parentId) {

            var beneficiaryData = null;
            app.utils.ajax({
                url: '../../api/Reference/GetBeneficiariesByProspectId',
                type: 'GET',
                async: false,
                data: { id: parentId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    beneficiaryDate = data;
                }
            });

            return beneficiaryData;
        }
        function GetBei(parentId) {

            var elementData = null;
            app.utils.ajax({
                url: '../../api/Reference/GetBusinessEmployerInformationsByProspectId',
                type: 'GET',
                async: false,
                data: { id: parentId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {


                    elementData = data;
                }
            });

            return elementData;

        }

        function FilterTable() {

            if (self.QueryModel.Type() === 'Agent') {
                if (!app.utils.notNullOrUndefined(self.AgentTable)) {

                    InitializeAgentTable();
                } else {
                    self.AgentTable.fnReloadAjax();
                }
                $('#agentTableSearch').show();
                $('#prospectTableSearch').hide();

            } else {

                if (!app.utils.notNullOrUndefined(self.ProspectTable)) {

                    InitializeProspectTable();
                } else {
                    self.ProspectTable.fnReloadAjax();
                }
                $('#agentTableSearch').hide();
                $('#prospectTableSearch').show();
                self.ProspectTable.fnReloadAjax();
            }
        }


        function ShowForm(obj) {
            $('.SearchBody').hide();
            if (!obj) {
                $('#AgentMaintenance').show();
            } else {
                $('#prospectMaintenance').css('display', 'block');
            }

        }
        function HideForm(obj) {
            $('.SearchBody').show();
            if (!obj) {
                $('#AgentMaintenance').hide();
            } else {
                $('#prospectMaintenance').hide();
            }
        }

        function GetSelectedProject() {
            app.utils.ajax({
                url: '../../api/Reference/GetSelectedProject',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ProjectModel.NumberOfHoldDays(data.NumberOfHoldDays);
                    self.ProjectModel.NumberOfReservationDays(data.NumberOfReservationDays);
                    self.ProjectModel.Code(data.Code);
                    self.ProjectModel.Id(data.Id);
                    self.ProjectModel.Key(data.Key);
                    self.ProjectModel.Province(data.Province.Id + '_' + data.Province.Key);
                    self.ProjectModel.ProvinceCode(data.ProvinceCode);
                }
            });
        }

        //#region Association


        function GetBarangays(id, key, type) {
            var items;
            if (type == 'TownOrCity') {
                items = barangayCollection.where(function (element) {
                    return app.utils.notNullOrUndefined(element.TownOrCity) && element.TownOrCity.Id === id && element.TownOrCity.Key === key;
                }).ascending(function (e) {
                    return e.Description;
                });
            } else {
                items = barangayCollection.where(function (element) {

                    return app.utils.notNullOrUndefined(element.District) && element.District.Id === id && element.District.Key === key;
                }).ascending(function (e) {
                    return e.Description;
                });
            }


            var selectedBarangays = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: item.ComposedId
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedBarangays = mapItem;
            } else {

                selectedBarangays = [];
            }

            return selectedBarangays;
        }

        function GetTownOrCities(id, key) {


            var items = townOrCityCollection.where(function (element) {
                return element.Province.Id === id && element.Province.Key === key;
            }).ascending(function (e) {
                return e.Description;
            });

            var selectTownOrCities = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: item.ComposedId
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectTownOrCities = mapItem;
            } else {

                selectTownOrCities = [];
            }

            return selectTownOrCities;
        }

        function GetDistricts(id, key, type) {


            var items = districtCollection.where(function (element) {
                switch (type) {
                    case 'Province':
                        return element.Province.Id === id && element.Province.Key === key;
                        break;
                    case 'TownOrCity':
                        if (app.utils.notNullOrUndefined(element.TownOrCity)) {
                            return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
                        } else
                            return false;
                        break;

                };
                return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
            }).ascending(function (e) {
                return e.Description;
            });



            var selectedDistricts = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: item.ComposedId
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedDistricts = mapItem;
            } else {

                selectedDistricts = [];
            }

            return selectedDistricts;
        }

        function GetProvinces() {
            var items = provinceCollection.ascending(function (element) {
                return element.Description;
            });;

            var selectedProvinces = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Description,
                    Value: item.ComposedId
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedProvinces = mapItem;
            } else {

                selectedProvinces = [];
            }

            return selectedProvinces;

        }



        function GetPostalAddressTypes() {
            var items = [];


            var mapItem = $.map(postalAddressTypeArray, function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                items = mapItem;
            } else {

                items = [];
            }

            return items;
        }

        function GetCivilStatuses() {
            var items = [];


            var mapItem = $.map(civilStatusArray, function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                items = mapItem;
            } else {

                items = [];
            }

            return items;
        }

        function GetNationalities() {
            var items = [];


            var mapItem = $.map(nationalityArray, function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                items = mapItem;
            } else {

                items = [];
            }

            return items;
        }




        //#endregion

        //#region Collections 

        function setIntelTelInput() {
            var personalMobileNoInput = document.querySelector("#mobileNo");
            var agentMobileNoInput = document.querySelector("#agentMobileNo");

            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                //preferredCountries: ['ph'],
                //onlyCountries: ['ph','us'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                customPlaceholder: function (selectedCountryPlaceholder, selectedCountryData) {
                    return "9191234567";
                },
                autoPlaceholder: "polite"
            };

            personalNoUtil = window.intlTelInput(personalMobileNoInput, mobileOptions);
            agentNoUtil = window.intlTelInput(agentMobileNoInput, mobileOptions);


            $("#mobileNo").inputFilter(function (value) {
                var isValidInput = /^\d*$/.test(value);
                if (isValidInput && app.utils.stringNotNullOrEmpty(value)) {
                    var error = personalNoUtil.getValidationError();
                    if (error == intlTelInputUtils.validationError.TOO_LONG) {
                        return false;
                    }
                }
                return isValidInput;    // Allow digits only, using a RegExp
            });

            $("#agentMobileNo").inputFilter(function (value) {
                var isValidInput = /^\d*$/.test(value);
                if (isValidInput && app.utils.stringNotNullOrEmpty(value)) {
                    var error = agentNoUtil.getValidationError();
                    if (error == intlTelInputUtils.validationError.TOO_LONG) {
                        return false;
                    }
                }
                return isValidInput;    // Allow digits only, using a RegExp
            });
        }

        function GetDistrictList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetDistricts',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetProvinceList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetProvinces',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {

                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetTownOrCityList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetTownOrCities',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {

                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetTownOrCityListByProvince(provinceIdKey, modelName) {
            app.utils.ajax({
                url: '../../api/Reference/GetTownOrCitiesByProvinceId',
                data: { province: provinceIdKey },
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {
                        var selectTownOrCities = [];

                        var mapItem = $.map(data, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.ComposedId
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: undefined });
                            selectTownOrCities = mapItem;
                        } else {
                            self.MaintenanceModel.TownOrCityList([]);
                            selectTownOrCities = [];
                        }

                        switch (modelName) {
                            case "Prospect":
                                self.MaintenanceModel.TownOrCities(selectTownOrCities);
                                break;
                            case "Agent":
                                self.AgentMaintenanceModel.TownOrCities(selectTownOrCities);
                                break;
                            case "ProspectEmployer":
                                self.BusinessEmployerInformationModel.TownOrCities(selectTownOrCities)
                                break;
                            case "AgentEmployer":
                                self.AgentBusinessEmployerInformationModel.TownOrCities(selectTownOrCities)
                                break;
                            default:
                                self.MaintenanceModel.TownOrCityList([]);
                                self.MaintenanceModel.TownOrCities([]);
                                break;
                        }

                        self.MaintenanceModel.TownOrCityList(data);
                    } else {
                        self.MaintenanceModel.TownOrCities([]);
                    }
                }
            });
        }

        function GetBarangayListByTownCity(townCityIdKey, modelName) {
            app.utils.ajax({
                url: '../../api/Reference/GetBarangaysDistrictsBy',
                data: { townCity: townCityIdKey },
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var mappedDistricts = [];
                    var mappedBarangays = [];

                    if (app.utils.notNullOrUndefined(data.Districts)) {
                        var districts = $.map(data.Districts, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.ComposedId
                            };
                        });


                        if (districts.length > 0) {
                            districts.unshift({ Text: 'Choose', Value: undefined });
                            mappedDistricts = districts;
                        } else {
                            mappedDistricts = [];
                        }

                        self.MaintenanceModel.TownOrCityList(data.Districts);

                    } else {
                        self.MaintenanceModel.DistrictList([]);
                        mappedDistricts = [];
                    }


                    if (app.utils.notNullOrUndefined(data.Barangays)) {
                        var barangays = $.map(data.Barangays, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.ComposedId
                            };
                        });

                        if (barangays.length > 0) {
                            barangays.unshift({ Text: 'Choose', Value: undefined });
                            mappedBarangays = barangays;
                        } else {
                            self.MaintenanceModel.Barangays([]);
                        }
                        self.MaintenanceModel.BarangayList(data.Barangays);
                    } else {
                        mappedBarangays = [];
                        self.MaintenanceModel.BarangayList([]);

                    }


                    switch (modelName) {
                        case "Prospect":
                            self.MaintenanceModel.Districts(mappedDistricts);
                            self.MaintenanceModel.Barangays(mappedBarangays);
                            break;
                        case "Agent":
                            self.AgentMaintenanceModel.Districts(mappedDistricts);
                            self.AgentMaintenanceModel.Barangays(mappedBarangays);
                            break;
                        case "ProspectEmployer":
                            self.BusinessEmployerInformationModel.Districts(mappedDistricts)
                            self.BusinessEmployerInformationModel.Barangays(mappedBarangays)
                            break;
                        case "AgentEmployer":
                            self.AgentBusinessEmployerInformationModel.Districts(mappedDistricts)
                            self.AgentBusinessEmployerInformationModel.Barangays(mappedBarangays)
                            break;
                    }
                }
            });
        }

        function GetBarangayList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetBarangays',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }



        function GetNationalityList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetNationalities',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetPostalAddressTypeList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetPostalAddressTypes',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {

                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetCivilStatusList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetCivilStatuses',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {

                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function GetAgentLevels() {

            var agentLevels = [];

            var mapItem = $.map(agentLevelCollection.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Name,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                agentLevels = mapItem;
            } else {

                agentLevels = [];
            }

            return agentLevels;
        }

        function GetAgentLevelList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetAgentLevelsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {

                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {

                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }


        function InitializeDropdowns() {
            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);

            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            //townOrCityArray = GetTownOrCityList();
            //townOrCityCollection = new Dinqyjs.Collection(townOrCityArray);

            //barangayArray = GetBarangayList();
            //barangayCollection = new Dinqyjs.Collection(barangayArray);


            civilStatusArray = GetCivilStatusList();
            civilStatusCollection = new Dinqyjs.Collection(civilStatusArray);

            postalAddressTypeArray = GetPostalAddressTypeList();
            postalAddressTypeCollection = new Dinqyjs.Collection(postalAddressTypeArray);

            nationalityArray = GetNationalityList();
            nationalityCollection = new Dinqyjs.Collection(nationalityArray);
            agentLevelArray = GetAgentLevelList();
            agentLevelCollection = new Dinqyjs.Collection(agentLevelArray);
        }

        //#endregion
        //#endregion        

        //#region Prospect 

        function AddAsProspect(data) {
            ////app.module.shared.IsAdding(true);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);

            if (noDatas) return;

            self.MaintenanceModel.Provinces(GetProvinces());
            self.BusinessEmployerInformationModel.Provinces(GetProvinces());
            self.MaintenanceModel.Nationalities(GetNationalities());
            self.MaintenanceModel.CivilStatuses(GetCivilStatuses());
            self.MaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
            app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);


            var beneficiaries = [];

            for (var i = 1; i <= 3; i++) {
                var orderString = null;
                if (i === 1) {
                    orderString = '1st Information';
                } else if (i === 2) {
                    orderString = '2nd Information';
                } else if (i === 3) {
                    orderString = '3rd Information';
                }

                var beneficiary = {
                    Id: null,
                    CompositeKey: null,
                    ProspectId: null,
                    ProspectKey: null,
                    FirstName: ko.observable(),
                    MiddleName: ko.observable(),
                    Surname: ko.observable(),
                    DateOfBirth: ko.observable(),
                    Relationship: ko.observable(),
                    Order: i,
                    OrderString: orderString

                }

                beneficiaries.push(beneficiary);

            }
            self.MaintenanceModel.Beneficiaries(beneficiaries);


            var dob = self.MaintenanceModel.DateOfBirth();
            self.MaintenanceModel.DateOfBirth(app.utils.formatDate(dob));


            var bei = GetBei(data.ComposedId);
            if (app.utils.notNullOrUndefined(bei)) {
                $.each(bei, function (index, element) {
                    self.BusinessEmployerInformationModel.Name(element.Name);
                    self.BusinessEmployerInformationModel.Street(element.Street);

                    self.BusinessEmployerInformationModel.Province((element.Province.Id + '_' + element.Province.Key));
                    self.BusinessEmployerInformationModel.TownOrCity((element.TownOrCity.Id + '_' + element.TownOrCity.Key));

                    if (app.utils.notNullOrUndefined(element.District)) {
                        self.BusinessEmployerInformationModel.District((element.District.Id + '_' + element.District.Key));
                    }


                    self.BusinessEmployerInformationModel.Barangay((element.Barangay.Id + '_' + element.Barangay.Key));
                });


            }
            if (app.utils.notNullOrUndefined(data.Province)
                && app.utils.notNullOrUndefined(data.Province.Id)
                && app.utils.notNullOrUndefined(data.Province.Key)) {

                self.MaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));
                self.MaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));

                if (app.utils.notNullOrUndefined(data.District)) {
                    self.MaintenanceModel.District((data.District.Id + '_' + data.District.Key));
                }

                self.MaintenanceModel.Barangay((data.Barangay.Id + '_' + data.Barangay.Key));

                self.MaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
                self.MaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
                self.MaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));


            }
            else {

                self.MaintenanceModel.Province(undefined);
                self.MaintenanceModel.TownOrCity(undefined);
                self.MaintenanceModel.Barangay(undefined);
                self.MaintenanceModel.District(undefined);
                self.MaintenanceModel.CivilStatus(undefined);
                self.MaintenanceModel.Nationality(undefined);
                self.MaintenanceModel.PostalAddressType(undefined);

            }

            self.MaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
            self.MaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
            self.MaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));

            self.MaintenanceModel.Agent(data.ComposedId);

            if (app.utils.notNullOrUndefined(data.MobileNumber) && app.utils.stringNotNullOrEmpty(data.MobileNumber)) {
                var selectedCountry = personalNoUtil.getSelectedCountryData();
                var mobileNo = data.MobileNumber;

                if (selectedCountry.dialCode == mobileNo.substring(0, selectedCountry.dialCode.length)) {
                    mobileNo = mobileNo.substring(selectedCountry.dialCode.length, mobileNo.length);
                }

                self.MaintenanceModel.MobileNumber(mobileNo);
            }


            self.MaintenanceModel.errors.showAllMessages(false);
            self.BusinessEmployerInformationModel.errors.showAllMessages(false);
            isEdit = false;

            ShowForm(true);
        }

        //#endregion

        //#endregion

        //#region Data Table

        function InitializeProspectTable(obj) {
            var isFirstLoad = obj;

            self.ProspectTable = $('#ProspectTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                iDisplayStart: 0,
                sAjaxSource: '../../api/Reference/GetProspectTableByFilter',
                aoColumns: [
                    { mDataProp: 'ProspectId' },
                    { mDataProp: 'Surname' },
                    { mDataProp: 'FirstName' },
                    { mDataProp: 'MiddleName' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "QueryId", Value: app.utils.notNullOrUndefined(self.QueryModel.QueryId()) ? self.QueryModel.QueryId() : null },
                        { FilterName: "FirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "Surname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "MiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "FirstLoad", Value: isFirstLoad },
                        { FilterName: "Type", Value: "Prospect" }
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });

                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'ProspectTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    data.IsNotAgent = !app.utils.notNullOrUndefined(data.Agent);


                    data.AddAsAgent = function (data) {
                        AddAsAgent(data);
                    };
                    data.DateOfBirth = app.utils.formatDate(data.DateOfBirth);
                    ko.renderTemplate('ProspectTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
            isFirstLoad = false;
        }

        function InitializeAgentTable() {

            self.AgentTable = $('#AgentTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 100,
                sAjaxSource: '../../api/Reference/GetAgentNotInProspectTableByFilter',
                aoColumns: [
                    { mDataProp: 'AgentId' },
                    { mDataProp: 'Surname' },
                    { mDataProp: 'FirstName' },
                    { mDataProp: 'MiddleName' },
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        { FilterName: "QueryId", Value: app.utils.notNullOrUndefined(self.QueryModel.QueryId()) ? self.QueryModel.QueryId() : null },
                        { FilterName: "FirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "Surname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "MiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "FirstLoad", Value: false },
                        { FilterName: "Type", Value: "Agent" }
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });

                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'AgentTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    //data.Edit = function (data) {
                    //    EditItem(data);
                    //};

                    data.AddAsProspect = function (data) {
                        AddAsProspect(data);
                    }

                    ko.renderTemplate('AgentTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }


        function LoadAgentSelection(data) {

            self.AgentSelectionModel.Properties = [{ UseBinder: true, Binder: self.AgentMaintenanceModel.SuperiorName, Property: 'FullName' }, { UseBinder: true, Binder: self.AgentMaintenanceModel.Superior, Property: 'ComposedId' }, { UseBinder: true, Binder: self.AgentMaintenanceModel.SuperiorCode, Property: 'AgentId' }, { UseBinder: true, Binder: self.AgentMaintenanceModel.SuperiorLevelCode, Property: 'AgentLevelCode' }];
            self.AgentSelectionModel.Init(data, null, false, self.AgentMaintenanceModel.AgentLevel());
        }

        //#endregion



        //#endregion






    };
})(this.app, jQuery);