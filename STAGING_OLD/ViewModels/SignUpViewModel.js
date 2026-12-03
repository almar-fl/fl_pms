$(function () {
    var model = new Vue({
        el: '#signupModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: 'http://192.168.8.22:8080/',
            ExistingUser: {
                Email: '',
                PANo: '',
                Projects: [],
                Project: 'HO'
            },
            PersonalInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                ProvinceIdKey: undefined,
                TownCityIdKey: undefined,
                DistrictIdKey: undefined,
                BarangayIdKey: undefined,
                Street: '',
                NationalityIdKey: undefined,
                BirthDate: '',
                Occupation: '',
                CivilStatusIdKey: undefined,
                Gender: undefined,
                EmailAddress: '',
                MobileNumber: '',
                PostalAddressTypeIdKey: undefined,
            },
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            HasAgreedToTermsAndAgreement: false
        },
        methods: {
            GetProjects: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectsForMasterFile')
                    .then(response => {
                        var projects = Enumerable.From(response.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        var mapItem = $.map(projects, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.ExistingUser.Projects = mapItem;
                    });
            },
            SignUp: function (customer) {
                this.ResultMessage.Messages = [];
                this.ResultMessage.IsSuccessful = false;

                if (!this.HasAgreedToTermsAndAgreement) {
                    this.ResultMessage.Messages = ['You must agree to the Terms and Conditions to process registration.'];
                    return false;
                } 

                var existingUserModel = this.ExistingUser;

                var param = {
                    FirstName: customer.FirstName,
                    MiddleName: customer.MiddleName,
                    LastName: customer.Surname,
                    MobileNumber: customer.MobileNumber,
                    EmailAddress: customer.EmailAddress,
                    Birthdate: customer.DateOfBirth,
                    Occupation: '',
                    CivilStatusIdKey: app.combineIdKey(customer.CivilStatusId, customer.CivilStatusKey),
                    NationalityIdKey: app.combineIdKey(customer.NationalityId, customer.NationalityKey),
                    Gender: customer.Gender,
                    BarangayIdKey: app.combineIdKey(customer.BarangayId, customer.BarangayKey),
                    ProvinceIdKey: app.combineIdKey(customer.ProvinceId, customer.ProvinceKey),
                    TownCityIdKey: app.combineIdKey(customer.TownOrCityId, customer.TownOrCityKey),
                    PostalAddressTypeIdKey: app.combineIdKey(customer.PostalAddressTypeId, customer.PostalAddressTypeKey),
                    Street: customer.Street,
                    EmployerName: '',
                    EmployerBarangayIdKey: '',
                    EmployerProvinceIdKey: '',
                    EmployerTownCityIdKey: '',
                    EmployerDistrictIdKey: '',
                    EmployerStreet: '',
                    ContactFirstName: '',
                    ContactMiddleName: '',
                    ContactLastName: '',
                    ContactRelation: '',
                    ContactDateOfBirth: '',
                    ContactContactNumber: '',
                    User: {
                        ProjectCodes: existingUserModel.Project
                    }
                }


                if (app.notNullOrUndefined(customer.DistrictId)) {
                    param.DistrictIdKey = app.combineIdKey(customer.DistrictId, customer.DistrictKey);
                }

                axios.post('../../api/Transaction/CreateCustomer', param)
                    .then(response => {
                        this.ResultMessage.Messages = response.data.Messages;
                        this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                        if (response.data.IsSuccessful) {
                            existingUserModel.Email = '';
                            existingUserModel.PANo = '';
                            existingUserModel.Project = 'HO';
                        } 
                    });

            },
            ValidateCustomerPMS: function () {
                this.ResultMessage = {
                    Messages: [],
                    IsSuccessful: false
                }

                var email = this.ExistingUser.Email;
                var project = this.ExistingUser.Project;
                var paNo = this.ExistingUser.PANo;

                axios.get(this.APIURL + 'api/Reference/GetProspectByEmail?email=' + email + '&paNo=' + paNo + '&projectCode=' + project)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (app.notNullOrUndefined(response.data)) {
                                this.SignUp(response.data);
                            }
                        } else {
                            this.ResultMessage.Messages = ['User was not found in the database.'];
                        }
                    });
            }
        },
        mounted: function () {
            this.GetProjects();
        },
        watch: {
            HasAgreedToTermsAndAgreement: function (val) {
                if (val) {
                    $('#terms').modal();
                }
            }
        }
    });



})