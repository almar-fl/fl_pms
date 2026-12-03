
(function (app, $) {

    ////#region Public Injection

    $('#QueryForm2').collapse('hide');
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

    $(function () {
        var viewModel = {};
        viewModel = new AgentViewModel();

        //#region Main Model


        ko.bindingHandlers.readOnly = {
            update: function (element, valueAccessor) {
                var value = ko.utils.unwrapObservable(valueAccessor());
                if (value) {
                    element.setAttribute("readOnly", true);
                } else {
                    element.removeAttribute("readOnly");
                }
            }
        }


        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);

        ko.validatedObservable(viewModel.QueryModelImport);
        ko.attach('QueryModelImport', viewModel.QueryModelImport);
        //#region Agent Model
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('AgentMainModel', viewModel.AgentMainModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        ko.attach('ImportMaintenanceModel', viewModel.ImportMaintenanceModel);

        ko.attach('BusinessEmployerInformationModel', viewModel.BusinessEmployerInformationModel);

        ko.validatedObservable(viewModel.BusinessEmployerInformationModel);

        ko.attach('AgentSelectionModel', viewModel.AgentSelectionModel);
        ko.attach('AgentSelectionModelImport', viewModel.AgentSelectionModelImport);
        ko.attach('CreateHierarchyModel', viewModel.CreateHierarchyModel);
        ko.attach('AgentFoundModel', viewModel.AgentFoundModel);
        

        //ko.attach('AgentFoundModel', viewModel.AgentFoundModel);
        //viewModel.ImportFromFound = function (info) {
        //    console.log(info);
        //}
        //#endregion 

        //#region Prospect Model
        ko.attach('ProspectMainModel', viewModel.ProspectMainModel);
        ko.attach('ProspectMaintenanceModel', viewModel.ProspectMaintenanceModel);
        ko.attach('BeneficiaryModel', viewModel.BeneficiaryModel);
        ko.attach('ProspectBusinessEmployerInformationModel', viewModel.ProspectBusinessEmployerInformationModel);
        ko.validatedObservable(viewModel.ProspectMaintenanceModel);
        ko.validatedObservable(viewModel.BeneficiaryModel);
        ko.validatedObservable(viewModel.ProspectBusinessEmployerInformationModel);



        //#endregion 

        ko.attach('ProjectModel', viewModel.ProjectModel);

 
        //#endregion

        viewModel.Init();

        //$('input[name="MobileNumber"]').mask("0999-999-9999");
    });

    //#endregion

    //#region Models

    var AgentViewModel = function () {

        //#region Declarations

        var noDatas = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var isAddingProspect = false;
        var districtArray;
        var districtCollection;

        var prospectNoUtil = '';
        var agentNoUtil = '';


        var provinceArray;
        var provinceCollection;

        var townOrCityArray;
        var townOrCityCollection;
        var barangayArray;
        var barangayCollection;

        var postalCodeArray;
        var postalCodeCollection;

        var civilStatusArray;
        var civilStatusCollection;

        var postalAddressTypeArray;
        var postalAddressTypeCollection;

        var nationalityArray;
        var nationalityCollection;

        var agentLevelArray;
        var agentLevelCollection;

        //#endregion

        //#region Properties

        //#region Models
        self.AgentSelectionModel = new AgentSelectionModel('AgentSelectionDialog');
        self.AgentSelectionModel.Cancel = function () {

      

            if (app.utils.notNullOrUndefined(self.ImportMaintenanceModel.AgentLevel())) {

                self.ImportMaintenanceModel.AgentLevel('');
                $('#AgentSelectionModelImportModal').modal('show');
           
            }

            app.shared.AgentSelected(true);
            $('#AgentSelectionDialog').dialog("close");
        }

        self.AgentSelectionModel.NotFound.subscribe(function () {
            self.AgentSelectionModel.FilterSub();
            console.log(self.AgentSelectionModel.NotFound());
        });

        self.AgentSelectionModel.FilterSub = function () {
            if (app.utils.notNullOrUndefined(self.ImportMaintenanceModel.AgentId()) && self.ImportMaintenanceModel.AgentId().length > 1) {
                     if (self.AgentSelectionModel.NotFound() == true) {
                     $('#AgentSelectionModelImportModal').modal('show');
                     self.AgentSelectionModel.NotFound(false);
                }
            }
        }
    /*    self.AgentSelectionModelImport = new AgentSelectionModel('AgentSelectionDialogImport');*/


    //save import found
        self.ImportMaintenanceModel = {
            AgentLevl: ko.observable(),
            AgentId: ko.observable(),
            OriginSite: ko.observable(),
            Surname: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            AgentId: ko.observable(),
            Superior: ko.observable(),
            SuperiorName: ko.observable(),
            SuperiorCode: ko.observable(),
            SuperiorLevelCode: ko.observable(),
            AgentLevel: ko.observable(),
            Cancel: function () {
                closeSuperiorModal();
            },
            Save: function () {
                saveImportFromFound();
            }
        };

        self.ImportMaintenanceModel.Superior.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                $('#AgentSelectionModelImportModal').modal('show');
                console.log(data);
            }
        });


        function saveImportFromFound() {
    
            var ImportAgentModel = {
                AgentId: self.ImportMaintenanceModel.AgentId(),
                OriginSite: self.ImportMaintenanceModel.OriginSite(),
                SuperiorAgentId: self.ImportMaintenanceModel.SuperiorCode()
            };

            //console.log(ImportAgentModel);

            app.utils.ajax({
                url: '../../api/Reference/CreateAgentImportFromFound',
                type: 'POST',
                async: true,
                data: JSON.stringify(ImportAgentModel),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);
                    if (response.IsSuccess) {

                        //const dataToRemove = self.AgentFoundModel.AgentArray.filter((e) => e.AgentId === self.ImportMaintenanceModel.AgentId());

                        var dataToRemove = self.AgentFoundModel.AgentArray().filter(function (item) {
                            return item.AgentId == self.ImportMaintenanceModel.AgentId();
                        })[0];

                        self.AgentFoundModel.Remove(dataToRemove);
                        dataToRemove.Exist = true;
                        self.AgentTable.fnReloadAjax();
                        self.AgentFoundModel.AgentArray.push(dataToRemove);
                        $('#AgentSelectionModelImportModal').modal('hide');
                        $('#AgentFoundModal').modal('show');

                        self.ImportMaintenanceModel.AgentLevl(null);
                        self.ImportMaintenanceModel.AgentId(null);
                        self.ImportMaintenanceModel.OriginSite(null);
                        self.ImportMaintenanceModel.FirstName(null);
                        self.ImportMaintenanceModel.MiddleName(null);
                        self.ImportMaintenanceModel.Surname(null);
                        self.ImportMaintenanceModel.AgentLevel(null)
                        self.ImportMaintenanceModel.Superior(null);
                        self.ImportMaintenanceModel.SuperiorCode(null);
                        self.ImportMaintenanceModel.SuperiorLevelCode(null);
                        self.ImportMaintenanceModel.SuperiorName(null);

                    }
                }
            });
        }

        function closeSuperiorModal() {

            $('#AgentSelectionModelImportModal').modal('hide');
            $('#AgentFoundModal').modal('show');


        }

        self.IndexModel = {
            Add: function () {
                AddItem();
            }
        };

        self.QueryModel = {
            QueryId: ko.observable(),
            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            ProspectId: ko.observable(),
            Types: ko.observableArray([{ Text: "Prospect", Value: "Prospect" },
                { Text: "Agent", Value: "Agent" }
            ]),
            Type: ko.observable(),

            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };
        self.QueryModelImport = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'AgentIsEdit',
                'CreateNew',
                'CloseConfirmation'
            ],
            DateOfBirth: ko.observable().extend({ required: { message: 'Date of Birth is required' } }),
            FirstName: ko.observable().extend({ required: { message: 'First Name is required' } }),
            MiddleName: ko.observable().extend({ required: { message: 'Middle Name is required' } }),
            Surname: ko.observable().extend({ required: { message: 'Last Name is required' }}),
            Search: function () {
                SearchAgentForImport();
            }
        };

        function SearchAgentForImport() {

            if (self.QueryModelImport.isValid()) {
            var agentValidator = {
                Firstname: self.QueryModelImport.FirstName(),
                Middlename: self.QueryModelImport.MiddleName(),
                Surname: self.QueryModelImport.Surname(),
                DateOfBirth: app.utils.formatDate(self.QueryModelImport.DateOfBirth())
            };

            app.utils.ajax({
                url: '../../api/Reference/GetExistingAgent',
                type: 'POST',
                async: true,
                data: JSON.stringify(agentValidator),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {

                    if (response.IsExist) {
                        $('#QueryForm2').collapse('hide');
                        //alert('Agent Exist')
                        self.AgentFoundModel.AgentArray.removeAll();
                        $('#AgentFoundModal').modal('show');

                        //self.AgentFoundModel.AgentArray(response.AgentExistViewdeModels);
                        //self.AgentFoundModel.AgentArray(ko.mapping.fromJS(response.AgentExistViewdeModels));
                        //ko.utils.arrayForEach(response.AgentExistViewdeModels, function (dt) {

                        //    if (dt.Project === self.ProjectModel.Code()) {
                        //        dt.SameProj = true;
                        //    }
                        //    else {
                        //        dt.SameProj = false;
                        //    }
                        //    self.AgentFoundModel.AgentArray.push(dt);
                        //    //console.log(self.AgentFoundModel.AgentArray());
                        //});


                        var filteredArray = [];
                        var i;
                        $.each(response.AgentExistViewdeModels, function (index, item) {

                            //if (item.Project === self.ProjectModel.Code()) {
                            //    item.SameProj = true;
                            //}
                            //else {
                            //    item.SameProj = false;
                            //}

                            //if (item.IsExist) {
                            //    item.SameProj = true;
                            //}
                            //else {
                            //    item.SameProj = false;
                            //}


                            var alreadyAdded = false;
                            for (i in filteredArray) {
                                if (filteredArray[i].AgentId === item.AgentId) {
                                    alreadyAdded = true;
                                }
                            }
                            if (!alreadyAdded) {
                                filteredArray.push(item);
                            }
                        });

                        self.AgentFoundModel.AgentArray(filteredArray);


                        //console.log(filteredArray);



                        //console.log(self.AgentFoundModel.AgentArray());
                    }
                    else {
                        alert("No record found");
                    }
                }
            });
            }
            {
               self.QueryModelImport.errors.showAllMessages();
            }
        }
             



        self.AgentMainModel = {
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        self.ProspectMainModel = {
            Cancel: function () {
                CancelAddingProspect();
            },
            Save: function () {
                SaveProspect();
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
                'AgentIsEdit',
                'ReceiveSmsUpdates', 'Superiors',
                'CreateNew',
                'CloseConfirmation'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            AgentId: ko.observable(),
            FirstName: ko.observable().extend({ required: { message: 'First Name is required' } }),
            MiddleName: ko.observable().extend({ required: { message: 'Middle Name is required' } }),
            Surname: ko.observable().extend({ required: { message: 'Last Name is required' } }),
            EmailAddress: ko.observable(),
            //EmailAddress: ko.observable().extend({ required: { message: 'Email Address is required' } }),
            Nationality: ko.observable(),
            Nationalities: ko.observableArray(),
            TinNumber: ko.observable(),
            TelephoneNumber: ko.observable(),
            MobileNumber: ko.observable().extend({ required: { message: 'Mobile Number is required' } }),
            Superior: ko.observable(),
            SuperiorName: ko.observable(),
            SuperiorCode: ko.observable(),
            SuperiorLevelCode: ko.observable(),
            District: ko.observable(),
            Districts: ko.observableArray(),
            PostalCode: ko.observable(),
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
            PRCLicenseNumber: ko.observable(),
            PostalAddressType: ko.observable(),
            PostalAddressTypes: ko.observableArray(),
            DateRecruited: ko.observable().extend({ required: true }),
            DateOfBirth: ko.observable(),
            PlaceOfBirth: ko.observable(),
            AgentLevel: ko.observable(),
            AgentLevels: ko.observableArray(),
            CivilStatus: ko.observable(),
            CivilStatuses: ko.observableArray(),
            ReceiveSmsUpdate: ko.observable(),
            ReceiveSmsUpdates: ko.observableArray([
               { Text: "Yes", Value: true },
               { Text: "No", Value: false }]),
            AgentIsEdit: ko.observable(false),
            BusinessEmployerInformations: ko.observableArray(),
            OriginalAgentLevel: ko.observable(),
            OriginalSuperior: ko.observable(),
            IsActive: ko.observable(),
            IsAdding: ko.observable(true),
            //AddingStatus: ko.computed(function () {
            //    return 1 == 1 ? "form-control" : "form-control my-read-only-class";
            //}),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            },
            CreateNew: function () {
                SaveNew();
            },
            CloseConfirmation: function () {
                app.dialog.close('#confirmationDialog');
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
            Agent: ko.observable(),
            Name: ko.observable(),
            Districts: ko.observableArray(),
            District: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable(),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable(),
            Barangay: ko.observable(),
            Barangays: ko.observableArray(),
            Street: ko.observable(),
            PostalCode: ko.observable()

        };

        self.ProspectMaintenanceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'ProspectIsEdit', 'ReceiveSmsUpdates'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Agent: ko.observable(),
            ProspectId: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            Surname: ko.observable(),
            EmailAddress: ko.observable(),
            Nationality: ko.observable(),
            Nationalities: ko.observableArray(),
            TinNumber: ko.observable(),
            TelephoneNumber: ko.observable(),
            MobileNumber: ko.observable(),
            District: ko.observable(),
            Districts: ko.observableArray(),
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
                { Text: "Male", Value: "Male" }
            ]),
            PostalAddressType: ko.observable(),
            PostalAddressTypes: ko.observableArray(),
            DateOfBirth: ko.observable(),
            PlaceOfBirth: ko.observable(),
            CivilStatus: ko.observable(),
            CivilStatuses: ko.observableArray(),
            PostalCode: ko.observable(),
            ProspectIsEdit: ko.observable(false),
            ReceiveSmsUpdate: ko.observable(),
            ReceiveSmsUpdates: ko.observableArray([
               { Text: "Yes", Value: true },
               { Text: "No", Value: false }]),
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
            Beneficiaries: ko.observableArray(),
            BusinessEmployerInformations: ko.observableArray([])
        };


        self.ProspectBusinessEmployerInformationModel = {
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
            District: ko.observable(),
            Districts: ko.observable(),
            Provinces: ko.observableArray(),
            Province: ko.observable(),
            TownOrCities: ko.observableArray(),
            TownOrCity: ko.observable(),
            PostalCode: ko.observable(),
            Barangay: ko.observable(),
            Barangays: ko.observableArray(),
            Street: ko.observable(),

        };

        self.ProjectModel = {
            NumberOfHoldDays: ko.observable(),
            NumberOfReservationDays: ko.observable(),
            Code: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable(),
            Province: ko.observable()
        }
        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeAgentTable();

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

            //self.MaintenanceModel.MobileNumber.extend({

            //    pattern: {
            //        //message:
            //        //    'Invalid Phone Number. (09XX-XXX-XXXX)',
            //        //params: /^0[9|8]{1}[0-9]{2}-[0-9]{3}-[0-9]{4}$/,
            //        message:
            //            'Invalid Phone Number. (639XXXXXXXXX)',
            //        onlyIf: function () {
            //            return ((self.MaintenanceModel.MobileNumber() != '-') && app.utils.notNullOrUndefined(self.MaintenanceModel.MobileNumber()));
            //        }
            //    }
            //});
            //self.ProspectMaintenanceModel.MobileNumber.extend({

            //    pattern: {
            //        //message:
            //        //    'Invalid Phone Number. (09XX-XXX-XXXX)',
            //        //params: /^0[9|8]{1}[0-9]{2}-[0-9]{3}-[0-9]{4}$/,
            //        message:
            //            'Invalid Phone Number. (639XXXXXXXXX)',
            //        onlyIf: function () {
            //            return ((self.ProspectMaintenanceModel.MobileNumber() != '-') && app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.MobileNumber()));
            //        }
            //    }
            //});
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
            self.ProspectMaintenanceModel.EmailAddress.extend({

                email: {
                    pattern: true,
                    message:
                        'Invalid Email Address',
                    onlyIf: function () {
                        return ((self.ProspectMaintenanceModel.EmailAddress() != '-') && app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.EmailAddress()));
                    }
                }
            });
            self.ProspectMaintenanceModel.FirstName1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.FirstName2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.FirstName3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });


            self.ProspectMaintenanceModel.Surname1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.Surname2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.Surname3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.Relationship1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.Relationship2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.Relationship3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.DateOfBirth3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName3())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.DateOfBirth1.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship1()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName1())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.DateOfBirth2.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship2()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName2())) {
                            hasValues = true;
                        }
                        return hasValues;
                    }
                }
            });

            self.ProspectMaintenanceModel.DateOfBirth3.extend({
                required: {
                    onlyIf: function () {
                        var hasValues = false;
                        if (app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Surname3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.Relationship3()) || app.utils.notNullOrUndefined(self.ProspectMaintenanceModel.FirstName3())) {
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

            self.ProspectBusinessEmployerInformationModel.Province.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.ProspectBusinessEmployerInformationModel.TownOrCity.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.Name());
                    }
                }
            });
            self.ProspectBusinessEmployerInformationModel.Barangay.extend({
                required: {
                    onlyIf: function () {

                        return app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.Name()) && app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.TownOrCity());
                    }
                }
            });


            $('#superiorName').keydown(function (e) {
                var agent = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(agent) && app.utils.stringNotNullOrEmpty(agent) && app.utils.notNullOrUndefined(self.MaintenanceModel.AgentLevel()) && app.shared.AgentSelected()) {

                        LoadAgentSelection(agent);

                        //FocusNextTabIndex(this, 2);
                    }
                }                
            });

            $('#superiorNameImport').keydown(function (e) {
                var agent = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(agent) && app.utils.stringNotNullOrEmpty(agent) && app.utils.notNullOrUndefined(self.ImportMaintenanceModel.AgentLevel()) && app.shared.AgentSelected()) {
                        LoadAgentSelection2(agent);
                        $('#AgentSelectionModelImportModal').modal('hide');
                        //FocusNextTabIndex(this, 2);
                    }
                }
            });

            $('#superiorNameImport').keyup(function () {
                var val = $(this).val();
                if (val == '') {
                    self.ImportMaintenanceModel.Superior('');
                    self.ImportMaintenanceModel.SuperiorCode('');
                    self.ImportMaintenanceModel.SuperiorLevelCode('');
                    self.ImportMaintenanceModel.SuperiorName('');
                }
            });

            $('#superiorName').keyup(function () {
                var val = $(this).val();
                if (val == '') {
                    self.MaintenanceModel.Superior('');
                    self.MaintenanceModel.SuperiorCode('');
                    self.MaintenanceModel.SuperiorLevelCode('');
                    self.MaintenanceModel.SuperiorName('');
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
                //console.log(parameter);
                var currentTownOrCity = townOrCityCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });


                var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                if (typeof districts !== 'undefined' && districts.length > 0) {

                    self.MaintenanceModel.Districts(districts);
                }

                if (app.utils.notNullOrUndefined(currentTownOrCity.DistrictKey)) {
                    self.MaintenanceModel.District(currentTownOrCity.DistrictId + '_' + currentTownOrCity.DistrictKey);

                }

                self.MaintenanceModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));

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
                var currentProvince = provinceCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                self.MaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
            }
        });

        self.MaintenanceModel.District.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var listDistrict = districtCollection.where(function (element) {
                    return element.ComposedId === parameter;
                });

                var currentDistrict = listDistrict.length > 0 ? licurrentDistrict[0] : null;
                
                if (app.utils.notNullOrUndefined(currentDistrict)) {
                    var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

                    if (typeof barangays !== 'undefined' && barangays.length > 0) {

                        self.MaintenanceModel.Barangays(barangays);
                    }

                }
                


            }
        });

        self.MaintenanceModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentBarangay = barangayCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                    self.MaintenanceModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                }
                self.MaintenanceModel.PostalCode(currentBarangay.PostalCode);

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
                var currentTownOrCity = townOrCityCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                if (typeof districts !== 'undefined' && districts.length > 0) {

                    self.BusinessEmployerInformationModel.Districts(districts);
                }

                if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                    self.BusinessEmployerInformationModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                }

                self.BusinessEmployerInformationModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));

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
                var currentProvince = provinceCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.BusinessEmployerInformationModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                self.BusinessEmployerInformationModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
            }
        });

        self.BusinessEmployerInformationModel.District.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentDistrict = districtCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

                if (typeof barangays !== 'undefined' && barangays.length > 0) {

                    self.BusinessEmployerInformationModel.Barangays(barangays);
                }



            }
        });

        self.BusinessEmployerInformationModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentBarangay = barangayCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                    self.BusinessEmployerInformationModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                }
                self.BusinessEmployerInformationModel.PostalCode(currentBarangay.PostalCode);

            }
        });

        self.ProspectMaintenanceModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentTownOrCity = townOrCityCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                if (typeof districts !== 'undefined' && districts.length > 0) {

                    self.ProspectMaintenanceModel.Districts(districts);
                }

                if (app.utils.notNullOrUndefined(currentTownOrCity.DistrictKey)) {
                    self.ProspectMaintenanceModel.District(currentTownOrCity.DistrictId + '_' + currentTownOrCity.DistrictKey);

                }

                self.ProspectMaintenanceModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));

            }
        });

        self.ProspectMaintenanceModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentProvince = provinceCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.ProspectMaintenanceModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                self.ProspectMaintenanceModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
            }
        });

        self.ProspectMaintenanceModel.District.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentDistrict = districtCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

                if (typeof barangays !== 'undefined' && barangays.length > 0) {

                    self.ProspectMaintenanceModel.Barangays(barangays);
                }



            }
        });

        self.ProspectMaintenanceModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentBarangay = barangayCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                    self.ProspectMaintenanceModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                }

                self.ProspectMaintenanceModel.PostalCode(currentBarangay.PostalCode);

            }
        });

        self.ProspectBusinessEmployerInformationModel.TownOrCity.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentTownOrCity = townOrCityCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                var districts = GetDistricts(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity');

                if (typeof districts !== 'undefined' && districts.length > 0) {

                    self.ProspectBusinessEmployerInformationModel.Districts(districts);
                }

                if (app.utils.notNullOrUndefined(currentTownOrCity.District)) {
                    self.ProspectBusinessEmployerInformationModel.District(currentTownOrCity.District.Id + '_' + currentTownOrCity.District.Key);
                }

                self.ProspectBusinessEmployerInformationModel.Barangays(GetBarangays(currentTownOrCity.Id, currentTownOrCity.Key, 'TownOrCity'));

            }
        });

        self.ProspectBusinessEmployerInformationModel.Province.subscribe(function (data) {

            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentProvince = provinceCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.ProspectBusinessEmployerInformationModel.Districts(GetDistricts(currentProvince.Id, currentProvince.Key, 'Province'));
                self.ProspectBusinessEmployerInformationModel.TownOrCities(GetTownOrCities(currentProvince.Id, currentProvince.Key));
            }
        });

        self.ProspectBusinessEmployerInformationModel.District.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentDistrict = districtCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });
                var barangays = GetBarangays(currentDistrict.Id, currentDistrict.Key, 'District');

                if (typeof barangays !== 'undefined' && barangays.length > 0) {

                    self.ProspectBusinessEmployerInformationModel.Barangays(barangays);
                }



            }
        });

        self.ProspectBusinessEmployerInformationModel.Barangay.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
                var currentBarangay = barangayCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                if (app.utils.notNullOrUndefined(currentBarangay.DistrictKey)) {
                    self.ProspectBusinessEmployerInformationModel.District(currentBarangay.DistrictId + '_' + currentBarangay.DistrictKey);

                }
                self.ProspectBusinessEmployerInformationModel.PostalCode(currentBarangay.PostalCode);

            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            //app.dialog.close('#AgentMaintenance');
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
            HideForm(false);

        }
        function CancelAddingProspect() {
            //app.module.shared.IsAdding(false);         
            //app.dialog.close('#AgentMaintenance');
            app.utils.clearDataModel(self.ProspectMaintenanceModel, self.ProspectMaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.ProspectBusinessEmployerInformationModel, self.ProspectBusinessEmployerInformationModel.ExceptionList);
            HideForm(true);
        }
        function AddItem() {
            //app.module.shared.IsAdding(true);
            self.MaintenanceModel.IsAdding(false);
            console.log(self.MaintenanceModel.IsAdding());

            if (noDatas) return;
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);

            self.MaintenanceModel.Provinces(GetProvinces());
            self.BusinessEmployerInformationModel.Provinces(GetProvinces());

            self.MaintenanceModel.Nationalities(GetNationalities());
            self.MaintenanceModel.CivilStatuses(GetCivilStatuses());
            self.MaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
            self.MaintenanceModel.AgentLevels(GetAgentLevels());

            var defaultPAT = postalAddressTypeCollection.first(function (element) {
                return element.Code === 'Home';
            });
            var defaultCS = civilStatusCollection.first(function (element) {
                return element.Description.indexOf('Single') != -1;
            });
            var defaultNationality = nationalityCollection.first(function (element) {
                return element.Description.indexOf('Fil') != -1;
            });

            self.MaintenanceModel.PostalAddressType(defaultPAT.ComposedId);
            self.MaintenanceModel.CivilStatus(defaultCS.ComposedId);
            self.MaintenanceModel.Nationality(defaultNationality.ComposedId);

            //self.MaintenanceModel.Province(self.ProjectModel.Province());
            //self.BusinessEmployerInformationModel.Province(self.ProjectModel.Province());



            self.MaintenanceModel.errors.showAllMessages(false);
            self.BusinessEmployerInformationModel.errors.showAllMessages(false);
            isEdit = false;
            ShowForm(false);

         
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.AgentId + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteAgent',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Agent Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.AgentTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
          
            app.utils.ajax({
                url: '../../api/Reference/GetAgent',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {                
                self.MaintenanceModel.AgentIsEdit(true);
                self.MaintenanceModel.Nationalities(GetNationalities());
                self.MaintenanceModel.CivilStatuses(GetCivilStatuses());
                self.MaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
                self.MaintenanceModel.AgentLevels(GetAgentLevels());
                self.MaintenanceModel.Provinces(GetProvinces());
                self.BusinessEmployerInformationModel.Provinces(GetProvinces());

                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    self.MaintenanceModel.AgentLevel(data.AgentLevel.Id + "_" + data.AgentLevel.Key);
                    if (app.utils.notNullOrUndefined(data.Superior)) {
                        self.MaintenanceModel.Superior(data.Superior.Id + "_" + data.Superior.Key);
                        self.MaintenanceModel.OriginalSuperior(data.Superior.Id + "_" + data.Superior.Key);
                    }
                    
                    self.MaintenanceModel.OriginalAgentLevel(data.AgentLevel.Id + "_" + data.AgentLevel.Key);
                    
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
                    if (app.utils.notNullOrUndefined(data.Agent)) {
                        self.MaintenanceModel.Agent((data.Agent.Id + '_' + data.Agent.Key));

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
                    self.MaintenanceModel.DateRecruited(app.utils.formatDate(data.DateRecruited));

                    if (app.utils.notNullOrUndefined(data.MobileNumber) && app.utils.stringNotNullOrEmpty(data.MobileNumber)) {
                        var selectedCountry = agentNoUtil.getSelectedCountryData();
                        var mobileNo = data.MobileNumber;

                        if (selectedCountry.dialCode == mobileNo.substring(0, selectedCountry.dialCode.length)) {
                            mobileNo = mobileNo.substring(selectedCountry.dialCode.length, mobileNo.length);
                        }

                        self.MaintenanceModel.MobileNumber(mobileNo);
                    }


                    ShowForm();
                    isEdit = true;
                    self.MaintenanceModel.IsAdding(true);
                    console.log(self.MaintenanceModel.IsAdding());
                }

            });
          
      
        }


        function SaveItem() {

           
            if (app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name())) {
                var element = [
          {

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
            //var dto = ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList));
            //console.log(dto);
            //console.log(JSON.stringify(self.MaintenanceModel, 1, 1));

            if (self.MaintenanceModel.isValid()) {

                //if (isEdit && ((self.MaintenanceModel.AgentLevel() != self.MaintenanceModel.OriginalAgentLevel()) || (self.MaintenanceModel.Superior() != self.MaintenanceModel.OriginalSuperior())))
                if (isEdit && self.MaintenanceModel.AgentLevel() != self.MaintenanceModel.OriginalAgentLevel()) {
                    app.dialog.load('Level/Superior Changed', '#confirmationDialog', 400);
                }
                else {

                    var agentValidator = {
                        Firstname: self.MaintenanceModel.FirstName(),
                        Middlename: self.MaintenanceModel.MiddleName(),
                        Surname: self.MaintenanceModel.Surname(),
                        DateOfBirth: app.utils.formatDate(self.MaintenanceModel.DateOfBirth())
                    };

                    if (isEdit) {
                        app.utils.ajax({
                            url: '../../api/Reference/UpdateAgent',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                            dataType: 'json',
                        }, function (response) {
                            if (app.utils.notNullOrUndefined(response)) {
                                var AgentMessage = response.Message;
                                var bei = false;
                                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);

                                if (response.IsSuccess) {
                                    self.AgentTable.fnReloadAjax();

                                    if (app.utils.notNullOrUndefined(self.ProspectTable)) {
                                        self.ProspectTable.fnReloadAjax();
                                    }

                                    HideForm();
                                    app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                                    app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
                                    self.MaintenanceModel.AgentIsEdit(false);
                                }

                                //app.module.shared.IsAdding(false);
                            }
                        });
                    }
                    else {
                    app.utils.ajax({
                        url: '../../api/Reference/GetExistingAgent',
                        type: 'POST',
                        async: true,
                        data: JSON.stringify(agentValidator),
                        dataType: 'json',
                    }, function (response) {
                        if (app.utils.notNullOrUndefined(response)) {

                            if (response.IsExist) {
                                //alert('Agent Exist')
                                self.AgentFoundModel.AgentArray.removeAll();
                                $('#AgentFoundModal').modal('show');

                                //self.AgentFoundModel.AgentArray(response.AgentExistViewdeModels);
                                //self.AgentFoundModel.AgentArray(ko.mapping.fromJS(response.AgentExistViewdeModels));
                                //ko.utils.arrayForEach(response.AgentExistViewdeModels, function (dt) {

                                //    if (dt.Project === self.ProjectModel.Code()) {
                                //        dt.SameProj = true;
                                //    }
                                //    else {
                                //        dt.SameProj = false;
                                //    }
                                //    self.AgentFoundModel.AgentArray.push(dt);
                                //    //console.log(self.AgentFoundModel.AgentArray());
                                //});


                                var filteredArray = [];
                                var i;
                                $.each(response.AgentExistViewdeModels, function (index, item) {

                                    //if (item.Project === self.ProjectModel.Code()) {
                                    //    item.SameProj = true;
                                    //}
                                    //else {
                                    //    item.SameProj = false;
                                    //}

                                    //if (item.IsExist) {
                                    //    item.SameProj = true;
                                    //}
                                    //else {
                                    //    item.SameProj = false;
                                    //}


                                    var alreadyAdded = false;
                                    for (i in filteredArray) {
                                        if (filteredArray[i].AgentId === item.AgentId) {
                                            alreadyAdded = true;
                                        }
                                    }
                                    if (!alreadyAdded) {
                                        filteredArray.push(item);
                                    }
                                });

                                self.AgentFoundModel.AgentArray(filteredArray);


                                //console.log(filteredArray);



                                //console.log(self.AgentFoundModel.AgentArray());
                            }
                            else {

                                console.log('agent available for creation');

                                app.utils.ajax({
                                    url: isEdit ? '../../api/Reference/UpdateAgent' : '../../api/Reference/CreateAgentOne',
                                    type: 'POST',
                                    async: true,
                                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                                    dataType: 'json',
                                }, function (response) {
                                    if (app.utils.notNullOrUndefined(response)) {
                                        var AgentMessage = response.Message;
                                        var bei = false;
                                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);

                                        if (response.IsSuccess) {
                                            self.AgentTable.fnReloadAjax();

                                            if (app.utils.notNullOrUndefined(self.ProspectTable)) {
                                                self.ProspectTable.fnReloadAjax();
                                            }

                                            HideForm();
                                            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                                            app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
                                            self.MaintenanceModel.AgentIsEdit(false);
                                        }

                                        //app.module.shared.IsAdding(false);
                                    }
                                });
                            }

                        }
                    });
                    }

                }

            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        function SaveNew() {
            if (app.utils.notNullOrUndefined(self.BusinessEmployerInformationModel.Name())) {
                var element = [
                  {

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

            app.utils.ajax({
                url: '../../api/Reference/CreateAgent',
                type: 'POST',
                async: true,
                data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    var AgentMessage = response.Message;
                    var bei = false;
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);

                    if (response.IsSuccess) {
                        self.AgentTable.fnReloadAjax();

                        if (app.utils.notNullOrUndefined(self.ProspectTable)) {
                            self.ProspectTable.fnReloadAjax();
                        }

                        HideForm();
                        app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                        app.utils.clearDataModel(self.BusinessEmployerInformationModel, self.BusinessEmployerInformationModel.ExceptionList);
                        self.MaintenanceModel.AgentIsEdit(false);

                        app.dialog.close('#confirmationDialog');
                    }

                    //app.module.shared.IsAdding(false);
                }
            });
        }


        function SaveProspect() {            

            if (app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.Name())) {
                var element = [
          {

              Name: self.ProspectBusinessEmployerInformationModel.Name(),
              StreetId: self.ProspectBusinessEmployerInformationModel.Street(),
              BarangayId: self.ProspectBusinessEmployerInformationModel.Barangay().split('_')[0],
              BarangayKey: self.ProspectBusinessEmployerInformationModel.Barangay().split('_')[1],
              TownOrCityId: self.ProspectBusinessEmployerInformationModel.TownOrCity().split('_')[0],
              TownOrCityKey: self.ProspectBusinessEmployerInformationModel.TownOrCity().split('_')[1],
              ProvinceId: self.ProspectBusinessEmployerInformationModel.Province().split('_')[0],
              ProvinceKey: self.ProspectBusinessEmployerInformationModel.Province().split('_')[1],
              DistrictId: app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.District()) ? self.ProspectBusinessEmployerInformationModel.District().split('_')[0] : null,
              DistrictKey: app.utils.notNullOrUndefined(self.ProspectBusinessEmployerInformationModel.District()) ? self.ProspectBusinessEmployerInformationModel.District().split('_')[1] : null


          }
                ];

                self.ProspectMaintenanceModel.BusinessEmployerInformations(element);
            }

            if (self.ProspectMaintenanceModel.isValid()) {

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

                self.ProspectMaintenanceModel.Beneficiaries(beneficiaries);
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateProspect' : '../../api/Reference/CreateProspect',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ProspectMaintenanceModel, self.ProspectMaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Prospect', response.Message);

                        if (response.IsSuccess) {
                            self.AgentTable.fnReloadAjax();
                            HideForm(true);
                            app.utils.clearDataModel(self.ProspectMaintenanceModel, self.ProspectMaintenanceModel.ExceptionList);
                            app.utils.clearDataModel(self.ProspectBusinessEmployerInformationModel, self.ProspectBusinessEmployerInformationModel.ExceptionList);
                        }

                        //app.module.shared.IsAdding(false);
                    }
                });
            } else {

                self.ProspectMaintenanceModel.errors.showAllMessages();
            }

        }



        function GetSuperior(superiorId) {
            var item;
            app.utils.ajax({
                url: '../../api/Reference/GetSuperior',
                type: 'GET',
                async: false,
                data: { id: superiorId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {


                    item = data;

                }
            });

            return item;
        }

        function GetBei(parentId) {

            var elementData = null;
            app.utils.ajax({
                url: '../../api/Reference/GetBusinessEmployerInformationsByAgentId',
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

        function GetNewId() {
            var composedId = null;
            app.utils.ajax({
                url: '../../Private/GetId',
                type: 'GET',
                async: false,
                dataType: 'json'
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    composedId = data;

                }
            });
            return composedId;
        }


        //#region Prospect 

        function AddAsProspect(data) {
            ////app.module.shared.IsAdding(true);


            if (noDatas) return;
            app.utils.clearDataModel(self.ProspectMaintenanceModel, self.ProspectMaintenanceModel.ExceptionList);
            app.utils.clearDataModel(self.ProspectBusinessEmployerInformationModel, self.ProspectBusinessEmployerInformationModel.ExceptionList);

            self.ProspectMaintenanceModel.Provinces(GetProvinces());
            self.ProspectBusinessEmployerInformationModel.Provinces(GetProvinces());
            self.ProspectMaintenanceModel.Nationalities(GetNationalities());
            self.ProspectMaintenanceModel.CivilStatuses(GetCivilStatuses());
            self.ProspectMaintenanceModel.PostalAddressTypes(GetPostalAddressTypes());
            app.utils.inheritDataModel(data, self.ProspectMaintenanceModel, self.ProspectMaintenanceModel.ExceptionList);


            self.ProspectMaintenanceModel.Order1(1);
            self.ProspectMaintenanceModel.Order2(2);
            self.ProspectMaintenanceModel.Order3(3);


            var dob = self.ProspectMaintenanceModel.DateOfBirth();
            self.ProspectMaintenanceModel.DateOfBirth(app.utils.formatDate(dob));


            var bei = GetBei(data.ComposedId);
            if (app.utils.notNullOrUndefined(bei)) {
                $.each(bei, function (index, element) {
                    self.ProspectBusinessEmployerInformationModel.Name(element.Name);
                    self.ProspectBusinessEmployerInformationModel.Street(element.Street);

                    self.ProspectBusinessEmployerInformationModel.Province((element.Province.Id + '_' + element.Province.Key));
                    self.ProspectBusinessEmployerInformationModel.TownOrCity((element.TownOrCity.Id + '_' + element.TownOrCity.Key));

                    if (app.utils.notNullOrUndefined(element.District)) {
                        self.ProspectBusinessEmployerInformationModel.District((element.District.Id + '_' + element.District.Key));
                    }


                    self.ProspectBusinessEmployerInformationModel.Barangay((element.Barangay.Id + '_' + element.Barangay.Key));
                });


            }
            if (app.utils.notNullOrUndefined(data.Province)
                && app.utils.notNullOrUndefined(data.Province.Id)
                && app.utils.notNullOrUndefined(data.Province.Key)) {

                self.ProspectMaintenanceModel.Province((data.Province.Id + '_' + data.Province.Key));
                self.ProspectMaintenanceModel.TownOrCity((data.TownOrCity.Id + '_' + data.TownOrCity.Key));

                if (app.utils.notNullOrUndefined(data.District)) {
                    self.ProspectMaintenanceModel.District((data.District.Id + '_' + data.District.Key));
                }

                self.ProspectMaintenanceModel.Barangay((data.Barangay.Id + '_' + data.Barangay.Key));

                self.ProspectMaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
                self.ProspectMaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
                self.ProspectMaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));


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

            self.ProspectMaintenanceModel.CivilStatus((data.CivilStatus.Id + '_' + data.CivilStatus.Key));
            self.ProspectMaintenanceModel.Nationality((data.Nationality.Id + '_' + data.Nationality.Key));
            self.ProspectMaintenanceModel.PostalAddressType((data.PostalAddressType.Id + '_' + data.PostalAddressType.Key));

            self.ProspectMaintenanceModel.Agent(data.ComposedId);

            if (app.utils.notNullOrUndefined(data.MobileNumber) && app.utils.stringNotNullOrEmpty(data.MobileNumber)) {
                var selectedCountry = prospectNoUtil.getSelectedCountryData();
                var mobileNo = data.MobileNumber;

                if (selectedCountry.dialCode == mobileNo.substring(0, selectedCountry.dialCode.length)) {
                    mobileNo = mobileNo.substring(selectedCountry.dialCode.length, mobileNo.length);
                }

                self.ProspectMaintenanceModel.MobileNumber(mobileNo);
            }

            self.ProspectMaintenanceModel.errors.showAllMessages(false);
            self.ProspectBusinessEmployerInformationModel.errors.showAllMessages(false);
            isEdit = false;

            ShowForm(true);
        }

        //#endregion

        function ShowForm(obj) {
            $('.SearchBody').hide();
            if (!obj) {
                $('#AgentMaintenance').show();
            } else {
                $('#ProspectMaintenance').show();
            }

        }
        function HideForm(obj) {
            $('.SearchBody').show();
            if (!obj) {
                $('#AgentMaintenance').hide();
            } else {
                $('#ProspectMaintenance').hide();
            }
        }

        //#region Association


        function GetBarangays(id, key, type) {

            //var items = barangayCollection.where(function (element) {
            //    //switch(type) {
            //    //    case 'TownOrCity':
            //    //        return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
            //    //        break;
            //    //    case 'District':
            //    //        if (app.utils.notNullOrUndefined(element.District.Key)) {

            //    //            console.log(element.District);
            //    //            return element.District.Id === id && element.District.Key === key;
            //    //        } else
            //    //            return false;


            //    //        break;
            //    //}
            //    return element.TownOrCity.Id === id && element.TownOrCity.Key === key;
            //});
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
                    Value: (item.Id + '_' + item.Key)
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
                    Value: (item.Id + '_' + item.Key)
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
            });



            var selectedDistricts = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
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
                    Value: (item.Id + '_' + item.Key)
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
            var prospectMobileNoInput = document.querySelector("#prospectMobileNo");
            var agentMobileNoInput = document.querySelector("#agentMobileNo");

            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                //preferredCountries: ['ph'],
                onlyCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                customPlaceholder: function (selectedCountryPlaceholder, selectedCountryData) {
                    return "9191234567";
                },
                autoPlaceholder: "polite"
            };

            prospectNoUtil = window.intlTelInput(prospectMobileNoInput, mobileOptions);
            agentNoUtil = window.intlTelInput(agentMobileNoInput, mobileOptions);


            $("#prospectMobileNo").inputFilter(function (value) {
                var isValidInput = /^\d*$/.test(value);
                if (isValidInput && app.utils.stringNotNullOrEmpty(value)) {
                    var error = prospectNoUtil.getValidationError();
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
                }
            });
        }

        function InitializeDropdowns() {
            districtArray = GetDistrictList();
            districtCollection = new Dinqyjs.Collection(districtArray);

            provinceArray = GetProvinceList();
            provinceCollection = new Dinqyjs.Collection(provinceArray);

            townOrCityArray = GetTownOrCityList();
            townOrCityCollection = new Dinqyjs.Collection(townOrCityArray);

            barangayArray = GetBarangayList();
            barangayCollection = new Dinqyjs.Collection(barangayArray);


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

        //#region Filter

        function FilterTable() {
            if (app.utils.notNullOrUndefined(self.AgentTable)) {
                self.AgentTable.fnReloadAjax();
            } else {
                InitializeAgentTable();
            }

        }
        //#endregion

        //#endregion

        //#region Data Table
        var FilterDT = [];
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
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetAgentTableByFilter',
                aoColumns: [

                    { mDataProp: 'Surname' },
                    { mDataProp: 'FirstName' },
                    { mDataProp: 'MiddleName' },
                    { mDataProp: 'DateOfBirth' },
                    { mDataProp: 'DateRecruitedString' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {

                 
                    var filtersForLot = [

                        { FilterName: "FirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                        { FilterName: "Surname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                        { FilterName: "MiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                        { FilterName: "QueryId", Value: app.utils.notNullOrUndefined(self.QueryModel.QueryId()) ? self.QueryModel.QueryId() : null },
                        { FilterName: "FirstLoad", Value: false }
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
                    data.CreateSC = function (data) {
                        CreateAgentHierarchy(data, "SC");
                        console.log(data);
                    }
                    data.CreateUM = function (data) {
                        CreateAgentHierarchy(data, "UM");
                        console.log(data);
                    }
                    data.Edit = function (data) {
                        EditItem(data);
                    };
                    data.AddAsProspect = function (data) {
                        AddAsProspect(data);
                    };


                    if (app.utils.notNullOrUndefined(data.Prospect)) {
                        data.IsAgentProspect = false;
                    } else {
                        data.IsAgentProspect = true;
                    }
 
                    if (startsWithNumber(data.AgentId)) {
                        data.IsVisibleCreateSC = true;
                        data.IsVisibleCreateUM = true;
                        data.IsVisibleCreateAM = true;
             
                    switch (data.AgentLevelCode) {
                        case "UM":
                            data.IsVisibleCreateSC = true;
                            data.IsVisibleCreateUM = false;
                            data.IsVisibleCreateAM = false;

                            if (data.IsHasHierarchy) {
                              data.IsVisibleCreateSC = false;
                            }

                            break;
                        case "AM":
                            data.IsVisibleCreateSC = false;
                            data.IsVisibleCreateUM = true;
                            data.IsVisibleCreateAM = false;

                            if (data.IsHasHierarchy) {
                                data.IsVisibleCreateUM = false;
                            }

                            break;
                        default:
                            data.IsVisibleCreateSC = false;
                            data.IsVisibleCreateUM = false;
                            data.IsVisibleCreateAM = false;
                    }


                    }
                    else {
                        data.IsVisibleCreateSC = false;
                        data.IsVisibleCreateUM = false;
                        data.IsVisibleCreateAM = false;
                    }
              

                    //data.DateOfBirth = app.utils.formatDate(data.DateOfBirth);
                    ko.renderTemplate('AgentTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function startsWithNumber(str) {
            return /^\d/.test(str);
        }

        function getCountryByCode(code) {
            return data.filter(
                function (data) {
                    return data.AgentId == code
                }
            );
        }
        self.CreateHierarchyModel = {

            DialogTitle: ko.observable(),
            ReferenceAgentId: ko.observable(),
            NewAgentId: ko.observable(),
            FName: ko.observable(),
            SName: ko.observable(),
            MName: ko.observable(),
            NewLevel: ko.observable(),
            BirthDate: ko.observable(),
            Save: function () {
                SaveHierarchy();
            },
            Cancel: function () {
                CancelCreateHierarchy();
            }
        }

        self.AgentFoundModel = {
            AgentArray: ko.observableArray(),
            AgentLevel: ko.observable(),
            IsFromImportButton: ko.observable(false),
            Remove: function (data) {
                self.AgentFoundModel.AgentArray.remove(data);
            },
            Import: function (data) {
                /*console.log("found working on parent");*/
                ImportAgentFound(data);
            },
            Cancel: function () {
                CancelAgentFound();
            }
        }



        function CancelAgentFound() {
            $('#AgentFoundModal').modal('hide');
            self.AgentFoundModel.AgentArray.removeAll();

            self.ImportMaintenanceModel.AgentLevl(null);
            self.ImportMaintenanceModel.AgentId(null);
            self.ImportMaintenanceModel.OriginSite(null);
            self.ImportMaintenanceModel.FirstName(null);
            self.ImportMaintenanceModel.MiddleName(null);
            self.ImportMaintenanceModel.Surname(null);
            self.ImportMaintenanceModel.AgentLevel(null)
            self.ImportMaintenanceModel.Superior(null);
            self.ImportMaintenanceModel.SuperiorCode(null);
            self.ImportMaintenanceModel.SuperiorLevelCode(null);
            self.ImportMaintenanceModel.SuperiorName(null);
        }

        function ImportAgentFound(data) {
            console.log(data);
            self.ImportMaintenanceModel.AgentLevl(data.Code);
            self.ImportMaintenanceModel.AgentId(data.AgentId);
            self.ImportMaintenanceModel.OriginSite(data.Project);
            self.ImportMaintenanceModel.FirstName(data.Firstname);
            self.ImportMaintenanceModel.MiddleName(data.Middlename);
            self.ImportMaintenanceModel.Surname(data.Surname);
            self.ImportMaintenanceModel.AgentLevel(data.AgentLevelId + "_" + data.AgentLevelKey)
            self.ImportMaintenanceModel.Superior(null);
            self.ImportMaintenanceModel.SuperiorCode(null);
            self.ImportMaintenanceModel.SuperiorLevelCode(null);
            self.ImportMaintenanceModel.SuperiorName(null);
            self.AgentSelectionModel.NotFound(false);
            $('#AgentSelectionModelImportModal').modal('show');
            $('#AgentFoundModal').modal('hide');


        }

        function SaveHierarchy() {
            var requestData = {
                AgentLevelCode: self.CreateHierarchyModel.NewLevel(),
                AgentId: self.CreateHierarchyModel.NewAgentId(),
                ReferenceAgentId: self.CreateHierarchyModel.ReferenceAgentId()
            };

            console.log(requestData)
            app.utils.ajax({
                url: '../../api/Reference/CreateHierarchy',
                type: 'POST',
                async: true,
                data: JSON.stringify(requestData),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Agent', response.Message);

                    if (response.IsSuccess) {
                        $('#CreateHierarchyModal').modal('hide');
                        self.AgentTable.fnReloadAjax();
                    }
                }
            });

        }
        function CreateAgentHierarchy(data,newCode) {
            let text = data.AgentId;
            let newAgentId = text.replace(data.AgentLevelCode, newCode);
            $('#CreateHierarchyModal').modal('show');
            console.log(data.AgentId);
            self.CreateHierarchyModel.DialogTitle("Create " + newCode);
            self.CreateHierarchyModel.FName(data.FirstName);
            self.CreateHierarchyModel.SName(data.Surname);
            self.CreateHierarchyModel.MName(data.MiddleName);
            self.CreateHierarchyModel.NewLevel(newCode);
            self.CreateHierarchyModel.NewAgentId(newAgentId);
            self.CreateHierarchyModel.ReferenceAgentId(data.AgentId);
            self.CreateHierarchyModel.BirthDate(app.utils.formatDate(data.DateOfBirth));

            //console.log(self.CreateHierarchyModel.NewLevel());
        }

        function CancelCreateHierarchy() {
            $('#CreateHierarchyModal').modal('hide');
        }

        function LoadAgentSelection(data) {

            self.AgentSelectionModel.Properties = [{ UseBinder: true, Binder: self.MaintenanceModel.SuperiorName, Property: 'FullName' }, { UseBinder: true, Binder: self.MaintenanceModel.Superior, Property: 'ComposedId' }, { UseBinder: true, Binder: self.MaintenanceModel.SuperiorCode, Property: 'AgentId' }, { UseBinder: true, Binder: self.MaintenanceModel.SuperiorLevelCode, Property: 'AgentLevelCode' }];
            self.AgentSelectionModel.Init(data, null, false, self.MaintenanceModel.AgentLevel());
        }


        function LoadAgentSelection2(data) {

            self.AgentSelectionModel.Properties = [{ UseBinder: true, Binder: self.ImportMaintenanceModel.SuperiorName, Property: 'FullName' }, { UseBinder: true, Binder: self.ImportMaintenanceModel.Superior, Property: 'ComposedId' }, { UseBinder: true, Binder: self.ImportMaintenanceModel.SuperiorCode, Property: 'AgentId' }, { UseBinder: true, Binder: self.ImportMaintenanceModel.SuperiorLevelCode, Property: 'AgentLevelCode' }];
            self.AgentSelectionModel.Init(data, null, false, self.ImportMaintenanceModel.AgentLevel());
        }
        //#endregion



        //#endregion
    };
})(this.app, jQuery);