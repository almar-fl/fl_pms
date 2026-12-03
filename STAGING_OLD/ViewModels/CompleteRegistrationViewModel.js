
$(function () {
    var model = new Vue({
        el: '#myProfileModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ExistingCustomerInfo: {
                PANo: '',
                Project: '',
                IsCustomerExisting: false,
                FirstName: '',
                LastName: '',
                EmailAddress: ''
            },
            PersonalInfo: {
                Id: 0,
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Province: undefined,
                TownCity: undefined,
                District: undefined,
                Barangay: undefined,
                Nationality: undefined,
                CivilStatus: undefined,
                Gender: undefined,
                PostalAddressType: undefined,
                Street: '',
                ForeignAddress: '',
                BirthDate: '',
                Occupation: '',
                EmailAddress: '',
                OldEmailAddress: '',
                MobileNo: '',
                Country: 'PHL',
                Genders: [],
                Nationalities: [],
                CivilStatuses: [],
                PostalAddressTypes: [],
                IsCountryPH: true,
                Username: '',
                Password: '',
                ConfirmPassword: ''
            },
            BillingInfo: {
                Province: undefined,
                TownCity: undefined,
                District: undefined,
                Barangay: undefined,
                Street: '',
                TownCities: [],
                Districts: [],
                Barangays: [],
                Country: 'PHL',
                IsCountryPH: true,
                IsSameAddress: false,
                ForeignAddress: ''
            },
            OtherInfo: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Relation: '',
                BirthDate: '',
                ContactNo: ''
            },
            ExistingErrorModel: {
                FirstName: '',
                LastName: '',
                Birthdate: '',
                PANo: '',
                Project: ''
            },
            ErrorModel: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Country: '',
                Province: '',
                TownCity: '',
                Barangay: '',
                Street: '',
                Nationality: '',
                BirthDate: '',
                Occupation: '',
                CivilStatus: '',
                Gender: '',
                EmailAddress: '',
                MobileNo: '',
                PostalAddressType: '',
                Username: '',
                ForeignAddress: '',
                Password: '',
                ConfirmPassword: '',

            },
            PersonalInfoTownCities: [],
            PersonalInfoDistricts: [],
            PersonalInfoBarangays: [],
            BillingInfoTownCities: [],
            BillingInfoDistricts: [],
            BillingInfoBarangays: [],
            Projects: [],
            Provinces: [],
            TownCities: [],
            Districts: [],
            Barangays: [],
            Countries: [],
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            }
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

                        this.Projects = mapItem;
                    });
            },
            GetMasterData: function (email) {
                var model = this;
                var urlAPI = model.APIURL;
                axios.all([
                    axios.get(urlAPI + '/api/Reference/GetProvincesByProject?projectCode=' + "BAC"),
                    axios.get(urlAPI + '/api/Reference/GetTownOrCitiesByProject?projectCode=' + "BAC"),
                    //axios.get(urlAPI + '/api/Reference/GetDistrictsByProject?projectCode=' + "BAC"),
                    //axios.get(urlAPI + '/api/Reference/GetBarangaysByProject?projectCode=' + "BAC"),
                    axios.get(urlAPI + '/api/Reference/GetNationalities'),
                    axios.get(urlAPI + '/api/Reference/GetCivilStatuses'),
                    axios.get(urlAPI + '/api/Reference/GetGenders'),
                    axios.get(urlAPI + '/api/Reference/GetPostalAddressTypes'),
                    axios.get('../../api/Transaction/GetCustomer?userId=' + uid),
                    axios.get('../api/Administration/GetCountryList')
                ])
                    .then(axios.spread(function (provinces, towns, nationalities, civilStatuses, genders, postalAddress, userInfo, countries) {
                        var provinceList = Enumerable.From(provinces.data)
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray()
                        model.Provinces = SetDropdown(true, provinceList);

                        model.TownCities = towns.data;
                        //model.Districts = districts.data;
                        //model.Barangays = barangays.data;
                        model.Countries = countries.data;

                        if (app.notNullOrUndefined(userInfo.data)) {
                            var record = userInfo.data;
                            //Personal Info
                            model.PersonalInfo = record;
                            model.PersonalInfo.MobileNo = record.MobileNumber;
                            $('#personalBirthdate').val(moment(record.Birthdate).format('L'));
                            model.PersonalInfo.Province = record.ProvinceIdKey;
                            model.PersonalInfo.OldEmailAddress = record.EmailAddress;
                            model.PersonalInfo.IsCountryPH = record.Country == 'PHL';
                            model.PersonalInfo.Username = record.User.Username;

                            if (app.stringNotNullorEmpty(record.CivilStatusIdKey)) {
                                model.PersonalInfo.CivilStatus = record.CivilStatusIdKey;
                            }

                            if (app.stringNotNullorEmpty(record.NationalityIdKey)) {
                                model.PersonalInfo.Nationality = record.NationalityIdKey;
                            }

                            if (app.stringNotNullorEmpty(record.PostalAddressTypeIdKey)) {
                                model.PersonalInfo.PostalAddressType = record.PostalAddressTypeIdKey;
                            }

                            //Billing Info
                            if (app.stringNotNullorEmpty(record.BillingInformationProvinceIdKey)) {
                                model.BillingInfo.Province = record.BillingInformationProvinceIdKey;
                            }
                            model.BillingInfo.IsCountryPH = record.BillingInformationCountry == 'PHL';

                            if (app.notNullOrUndefined(record.BillingInformationIdKey)) {
                                model.BillingInfo.District = record.BillingInformationIdKey;
                            }
                            model.BillingInfo.Country = record.BillingInformationCountry
                            model.BillingInfo.Barangay = record.BillingInformationIdKey;
                            model.BillingInfo.Street = record.BillingInformationStreet;

                            //Contact Info
                            model.OtherInfo.FirstName = record.ContactFirstName;
                            model.OtherInfo.MiddleName = record.ContactMiddleName;
                            model.OtherInfo.LastName = record.ContactLastName;
                            model.OtherInfo.Relation = record.ContactRelation;
                            $('#otherInfoBirthDate').val(moment(record.ContactDateOfBirth).format('L'));
                            model.OtherInfo.ContactNo = record.ContactContactNumber;
                        }

                        model.SetTownCity(true);
                        model.PersonalInfo.TownCity = record.TownCityIdKey;

                        model.CopyDistrictBarangay(true, record.DistrictIdKey, record.BarangayIdKey);

                        if (app.notNullOrUndefined(record.DistrictIdKey)) {
                            model.PersonalInfo.District = record.DistrictIdKey;
                        }

                        if (app.notNullOrUndefined(model.BillingInfo.Province) && app.stringNotNullorEmpty(model.BillingInfo.Province)) {
                            model.SetTownCity(false);
                        }

                        model.BillingInfo.TownCity = record.BillingInformationTownCityIdKey;

                        if (app.notNullOrUndefined(model.BillingInfo.TownCity) && app.stringNotNullorEmpty(model.BillingInfo.TownCity)) {
                            model.CopyDistrictBarangay(false, record.BillingInformationDistrictIdKey, record.BillingInformationBarangayIdKey);
                        }


                        model.PersonalInfo.Nationalities = SetDropdown(true, nationalities.data);
                        model.PersonalInfo.CivilStatuses = SetDropdown(true, civilStatuses.data);
                        model.PersonalInfo.PostalAddressTypes = SetDropdown(true, postalAddress.data);
                        model.PersonalInfo.Genders = SetDropdown(false, genders.data);
                    }));
            },
            GetProfile: function () {
                var model = this;
                axios.get('../../api/Transaction/GetCustomerProfile?userId=' + uid)
                    .then(response => {
                        var rawData = response.data;
                        if (app.notNullOrUndefined(rawData)) {

                            var provinceList = Enumerable.From(rawData.Provinces)
                                .OrderBy(function (x) {
                                    return x.Code;
                                })
                                .ToArray()

                            model.Provinces = SetDropdown(true, provinceList);
                            model.TownCities = rawData.TownCities;
                            model.Countries = rawData.CountryLists;

                            //Personal Info
                            model.PersonalInfo = rawData;
                            model.PersonalInfo.ForeignAddress = '';

                            if (app.stringNotNullorEmpty(rawData.ProvinceIdKey)) {
                                model.PersonalInfo.Province = rawData.ProvinceIdKey;
                            } else {
                                model.PersonalInfo.Province = undefined;
                            }

                            if (app.stringNotNullorEmpty(rawData.TownCityIdKey)) {
                                model.PersonalInfo.TownCity = rawData.TownCityIdKey;
                            } else {
                                model.PersonalInfo.TownCity = undefined;

                            }

                            if (app.stringNotNullorEmpty(rawData.BarangayIdKey)) {
                                model.PersonalInfo.Barangay = rawData.BarangayIdKey;
                            } else {
                                model.PersonalInfo.Barangay = undefined;

                            }

                            model.PersonalInfo.MobileNo = rawData.MobileNumber;
                            $('#personalBirthdate').val(moment(rawData.Birthdate).format('L'));
                            model.PersonalInfo.OldEmailAddress = rawData.EmailAddress;
                            model.PersonalInfo.IsCountryPH = rawData.Country == 'PHL';
                            model.PersonalInfo.Username = rawData.Username;
                            model.PersonalInfo.Password = '';
                            model.PersonalInfo.ConfirmPassword = '';

                            if (app.stringNotNullorEmpty(rawData.CivilStatusIdKey)) {
                                model.PersonalInfo.CivilStatus = rawData.CivilStatusIdKey;
                            } else {
                                model.PersonalInfo.CivilStatus = undefined;
                            }

                            if (app.stringNotNullorEmpty(rawData.NationalityIdKey)) {
                                model.PersonalInfo.Nationality = rawData.NationalityIdKey;
                            } else {
                                model.PersonalInfo.Nationality = undefined;
                            }

                            if (app.stringNotNullorEmpty(rawData.PostalAddressTypeIdKey)) {
                                model.PersonalInfo.PostalAddressType = rawData.PostalAddressTypeIdKey;
                            } else {
                                model.PersonalInfo.PostalAddressType = undefined;
                            }

                            //Billing Info
                            if (app.stringNotNullorEmpty(rawData.BillingInformationProvinceIdKey)) {
                                model.BillingInfo.Province = rawData.BillingInformationProvinceIdKey;
                            }
                            model.BillingInfo.IsCountryPH = rawData.BillingInformationCountry == 'PHL';

                            if (app.notNullOrUndefined(rawData.BillingInformationIdKey)) {
                                model.BillingInfo.District = rawData.BillingInformationIdKey;
                            }
                            model.BillingInfo.Country = rawData.BillingInformationCountry
                            model.BillingInfo.Barangay = rawData.BillingInformationIdKey;
                            model.BillingInfo.Street = rawData.BillingInformationStreet;

                            //Contact Info
                            model.OtherInfo.FirstName = rawData.ContactFirstName;
                            model.OtherInfo.MiddleName = rawData.ContactMiddleName;
                            model.OtherInfo.LastName = rawData.ContactLastName;
                            model.OtherInfo.Relation = rawData.ContactRelation;
                            $('#otherInfoBirthDate').val(moment(rawData.ContactDateOfBirth).format('L'));
                            model.OtherInfo.ContactNo = rawData.ContactContactNumber;

                            model.SetTownCity(true);
                            model.PersonalInfo.TownCity = rawData.TownCityIdKey;

                            model.CopyDistrictBarangay(true, rawData.DistrictIdKey, rawData.BarangayIdKey);

                            if (app.notNullOrUndefined(rawData.DistrictIdKey)) {
                                model.PersonalInfo.District = rawData.DistrictIdKey;
                            }

                            if (app.notNullOrUndefined(model.BillingInfo.Province) && app.stringNotNullorEmpty(model.BillingInfo.Province)) {
                                model.SetTownCity(false);
                            }

                            model.BillingInfo.TownCity = rawData.BillingInformationTownCityIdKey;

                            if (app.notNullOrUndefined(model.BillingInfo.TownCity) && app.stringNotNullorEmpty(model.BillingInfo.TownCity)) {
                                model.CopyDistrictBarangay(false, rawData.BillingInformationDistrictIdKey, rawData.BillingInformationBarangayIdKey);
                            }


                            model.PersonalInfo.Nationalities = SetDropdown(true, rawData.Nationalities);
                            model.PersonalInfo.CivilStatuses = SetDropdown(true, rawData.CivilStatuses);
                            model.PersonalInfo.PostalAddressTypes = SetDropdown(true, rawData.PostalAddresses);
                            model.PersonalInfo.Genders = SetDropdown(false, rawData.Genders);
                        }

                    });
            },
            SetTownCity: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.Province) && app.stringNotNullorEmpty(personalInfo.Province)) {
                        var list = Enumerable.From(this.TownCities)
                            .Where(function (x) {
                                return ((x.Province.Id + '_' + x.Province.Key) == personalInfo.Province);
                            })
                            .OrderBy(function (x) { return x.Code })

                        personalInfo.TownCity = undefined;
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoTownCities = [];
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];

                        this.PersonalInfoTownCities = SetDropdown(true, list.ToArray());

                    } else {
                        personalInfo.TownCity = undefined;
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoTownCities = [];
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];
                    }
                } else {
                    var billingInfo = this.BillingInfo;
                    if (app.notNullOrUndefined(billingInfo.Province) && app.stringNotNullorEmpty(billingInfo.Province)) {
                        var list = Enumerable.From(this.TownCities)
                            .Where(function (x) {
                                return ((x.Province.Id + '_' + x.Province.Key) == billingInfo.Province);
                            })
                            .OrderBy(function (x) { return x.Code })

                        billingInfo.TownCity = undefined;
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        this.BillingInfoTownCities = [];
                        this.BillingInfoDistricts = [];
                        this.BillingInfoBarangays = [];

                        this.BillingInfoTownCities = SetDropdown(true, list.ToArray());

                    } else {
                        billingInfo.TownCity = undefined;
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        this.BillingInfoTownCities = [];
                        this.BillingInfoDistricts = [];
                        this.BillingInfoBarangays = [];
                    }
                }
            },
            SetDistrictBarangay: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.TownCity) && app.stringNotNullorEmpty(personalInfo.TownCity)) {

                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?projectCode=BAC&townCity=' + personalInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })
                                personalInfo.District = undefined;
                                personalInfo.Barangay = undefined;
                                this.PersonalInfoDistricts = [];
                                this.PersonalInfoBarangays = [];

                                this.PersonalInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                                this.PersonalInfoBarangays = SetDropdown(true, listBarangays.ToArray());


                            });
                    } else {
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];
                    }
                } else {
                    var billingInfo = this.BillingInfo;
                    if (app.notNullOrUndefined(billingInfo.TownCity) && app.stringNotNullorEmpty(billingInfo.TownCity)) {
                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?projectCode=BAC&townCity=' + billingInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                billingInfo.District = undefined;
                                billingInfo.Barangay = undefined;
                                this.BillingInfoDistricts = [];
                                this.BillingInfoBarangays = [];

                                this.BillingInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                                this.BillingInfoBarangays = SetDropdown(true, listBarangays.ToArray());
                            });
                    } else {
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        this.BillingInfoDistricts = [];
                        this.BillingInfoBarangays = [];
                    }
                }
            },
            ValidateModel: function () {
                var result = true;
                var model = this.ErrorModel;
                var infoModel = this.PersonalInfo;
                var existingInfoModel = this.ExistingCustomerInfo;
                var infoBdate = $('#personalBirthdate').val();
                var notIncludedFields = ['Birthdate', 'Password', 'ConfirmPassword'];

                $.each(infoModel, function (i, v) {

                    if (app.notNullOrUndefined(model[i]) && jQuery.inArray(i, notIncludedFields) == -1) {
                        var prop = i;
                        if (app.notNullOrUndefined(v) && app.stringNotNullorEmpty(v)) {
                            model[i] = '';
                            if (prop == 'EmailAddress') {
                                if (ValidateEmail(v)) {
                                    model[i] = '';
                                } else {
                                    model[i] = 'Email Address is invalid.';
                                }
                            }

                            if (prop == 'Country' && v != 'PHL') {
                                model.Province = '';
                                model.TownCity = '';
                                model.Barangay = '';
                                model.Street = '';
                            } else {
                                model.ForeignAddress = '';
                            }

                        } else {

                            if (prop == 'TownCity') {
                                prop = "Town/City";
                            } else if (prop == 'PostalAddressType') {
                                prop = "Mailing Option";
                            } else if (prop == 'ForeignAddress') {
                                prop = "Address";
                            }

                            model[i] = AddSpace(prop) + ' is required.';

                            if (!infoModel.IsCountryPH) {

                                if (prop == "Province") {
                                    model.Province = '';
                                }

                                if (prop == "Town/City") {
                                    model.TownCity = '';
                                }

                                if (prop == "Barangay") {
                                    model.Barangay = '';
                                }

                                if (prop == "Street") {
                                    model.Street = '';
                                }

                            } else {
                                if (prop == "Address") {
                                    model.ForeignAddress = '';
                                }
                            }
                        }
                    }
                });

                if (app.notNullOrUndefined(infoBdate) && app.stringNotNullorEmpty(infoBdate)) {
                    //if (isValidDate(infoBdate) && isDateValidFormat(infoBdate)) {
                    if (isDateValidFormat(infoBdate)) {
                        model.BirthDate = '';
                    } else {
                        model.BirthDate = "Date of Birth is invalid format must be in MM/DD/YYYY.";
                    }
                } else {
                    model.BirthDate = "Date of Birth is required.";
                }



                if (!app.stringNotNullorEmpty(infoModel.ConfirmPassword)) {
                    model.ConfirmPassword = 'Confirm Password is required.';
                } else {
                    model.ConfirmPassword = '';
                }

                if (!app.stringNotNullorEmpty(infoModel.Password)) {
                    model.Password = "Password is required";
                } else if (app.stringNotNullorEmpty(infoModel.Password) && infoModel.Password.length < 8) {
                    model.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                } else if (!CheckPassword(infoModel.Password)) {
                    model.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                } else if (app.stringNotNullorEmpty(infoModel.Password) && infoModel.Password != infoModel.ConfirmPassword) {
                    model.Password = 'New Password and Confirm Password did not match.';
                } else {
                    model.Password = '';
                }


                $.each(model, function (i, v) {
                    if (app.stringNotNullorEmpty(v)) {

                        result = false;
                    }
                })

                return result;
            },
            ValidateExistingCustomer: function (existingCustomer, birthDate) {
                var isValid = true;
                var errorModel = this.ExistingErrorModel;
                var infoModel = this.PersonalInfo;
                var model = this.ErrorModel;

                if (!app.stringNotNullorEmpty(existingCustomer.PANo)) {
                    errorModel.PANo = 'Purchase Agreement No. is required.';
                    isValid = false;
                } else {
                    errorModel.PANo = '';
                }

                if (!app.stringNotNullorEmpty(existingCustomer.Project)) {
                    errorModel.Project = 'Project is required.';
                    isValid = false;
                } else {
                    errorModel.Project = '';
                }

                if (!app.stringNotNullorEmpty(infoModel.ConfirmPassword)) {
                    model.ConfirmPassword = 'Confirm Password is required.';
                    isValid = false;
                } else {
                    model.ConfirmPassword = '';
                }

                if (!app.stringNotNullorEmpty(infoModel.Password)) {
                    model.Password = "Password is required";
                    isValid = false;
                } else if (app.stringNotNullorEmpty(infoModel.Password) && infoModel.Password.length < 8) {
                    model.Password = 'Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.';
                    isValid = false;
                } else if (!CheckPassword(infoModel.Password)) {
                    model.Password = 'Password must contain at least (1) uppercase letter and (1) number.';
                    isValid = false;
                } else if (app.stringNotNullorEmpty(infoModel.Password) && infoModel.Password != infoModel.ConfirmPassword) {
                    model.Password = 'New Password and Confirm Password did not match.';
                    isValid = false;
                } else {
                    model.Password = '';
                }

                if (app.notNullOrUndefined(birthDate) && app.stringNotNullorEmpty(birthDate)) {
                    if (isDateValidFormat(birthDate)) {
                        errorModel.Birthdate = '';
                    } else {
                        isValid = false;
                        errorModel.Birthdate = "Date of Birth is invalid format must be in MM/DD/YYYY.";
                    }
                } else {
                    isValid = false;
                    errorModel.Birthdate = "Date of Birth is required.";
                }

                if (!app.stringNotNullorEmpty(existingCustomer.FirstName)) {
                    errorModel.FirstName = 'First Name is required.';
                    isValid = false;
                } else {
                    errorModel.FirstName = '';
                }

                if (!app.stringNotNullorEmpty(existingCustomer.LastName)) {
                    errorModel.LastName = 'Last Name is required.';
                    isValid = false;
                } else {
                    errorModel.LastName = '';
                }

                return isValid;
            },
            UpdateProfile: function () {
                if (this.ExistingCustomerInfo.IsCustomerExisting) {
                    var existingCustomer = this.ExistingCustomerInfo;
                    var birthDate = $('#existingCustomerBirthdate').val();
                    var isValid = this.ValidateExistingCustomer(existingCustomer, birthDate);;

                    if (isValid) {
                        var param = {
                            Id: this.PersonalInfo.Id,
                            PANo: existingCustomer.PANo,
                            Project: existingCustomer.Project,
                            FirstName: existingCustomer.FirstName,
                            LastName: existingCustomer.LastName,
                            Birthdate: birthDate,
                            EmailAddress: existingCustomer.EmailAddress,
                            Username: this.PersonalInfo.Username,
                            Password: this.PersonalInfo.Password,
                            IsCustomerExisting: true
                        }

                        axios.post('../Home/CompleteRegistration', param)
                            .then(response => {

                                this.ResultMessage.Messages = response.data.Messages;
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                                if (response.data.IsSuccessful) {
                                    $('#loading-wrapper').fadeIn();
                                    setTimeout(function () {
                                        window.location.href = "../Home";
                                    }, 5000);
                                }
                            });
                    }
                } else {
                    if (this.ValidateModel()) {
                        var personalInfo = this.PersonalInfo;
                        var billingInfo = this.BillingInfo;
                        var otherInfo = this.OtherInfo;
                        var existingCustomer = this.ExistingCustomerInfo;

                        var param = {
                            Id: personalInfo.Id,
                            FirstName: personalInfo.FirstName,
                            MiddleName: personalInfo.MiddleName,
                            LastName: personalInfo.LastName,
                            MobileNumber: personalInfo.MobileNo,
                            EmailAddress: personalInfo.EmailAddress,
                            Birthdate: $('#personalBirthdate').val(),
                            Occupation: personalInfo.Occupation,
                            CivilStatusIdKey: personalInfo.CivilStatus,
                            NationalityIdKey: personalInfo.Nationality,
                            Gender: personalInfo.Gender,
                            BarangayIdKey: personalInfo.Barangay,
                            ProvinceIdKey: personalInfo.Province,
                            TownCityIdKey: personalInfo.TownCity,
                            PostalAddressTypeIdKey: personalInfo.PostalAddressType,
                            DistrictIdKey: personalInfo.District,
                            Street: personalInfo.IsCountryPH ? personalInfo.Street : personalInfo.ForeignAddress,
                            Country: personalInfo.Country,
                            BillingInformationCountry: billingInfo.Country,
                            BillingInformationBarangayIdKey: billingInfo.Barangay,
                            BillingInformationProvinceIdKey: billingInfo.Province,
                            BillingInformationTownCityIdKey: billingInfo.TownCity,
                            BillingInformationDistrictIdKey: billingInfo.District,
                            BillingInformationStreet: billingInfo.IsCountryPH ? billingInfo.Street : billingInfo.ForeignAddress,
                            ContactFirstName: otherInfo.FirstName,
                            ContactMiddleName: otherInfo.MiddleName,
                            ContactLastName: otherInfo.LastName,
                            ContactRelation: otherInfo.Relation,
                            ContactDateOfBirth: $('#otherInfoBirthDate').val(),
                            ContactContactNumber: otherInfo.ContactNo,
                            Username: personalInfo.Username,
                            Password: personalInfo.Password,
                            PANo: existingCustomer.PANo,
                            Project: existingCustomer.Project,
                            IsCustomerExisting: false
                        }

                        axios.post('../Home/CompleteRegistration', param)
                            .then(response => {

                                this.ResultMessage.Messages = response.data.Messages;
                                this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                                if (response.data.IsSuccessful) {
                                    $('#loading-wrapper').fadeIn();
                                    setTimeout(function () {
                                        window.location.href = "../Home";
                                    }, 5000);
                                }
                            });
                    }

                }

            },
            ClearValues: function () {
                this.PersonalInfo = {
                    FirstName: '',
                    MiddleName: '',
                    LastName: '',
                    Province: undefined,
                    TownCity: undefined,
                    District: undefined,
                    Barangay: undefined,
                    Street: '',
                    Nationality: undefined,
                    BirthDate: '',
                    Occupation: '',
                    CivilStatus: undefined,
                    Gender: undefined,
                    EmailAddress: '',
                    MobileNo: '',
                    PostalAddressType: undefined,
                    Genders: [],
                    Nationalities: [],
                    CivilStatuses: [],
                    PostalAddressTypes: [],
                    TownCities: [],
                    Districts: [],
                    Barangays: [],
                };

                this.BillingInfo = {
                    Name: '',
                    Province: undefined,
                    TownCity: undefined,
                    District: undefined,
                    Barangay: undefined,
                    Street: '',
                    TownCities: [],
                    Districts: [],
                    Barangays: []
                };

                this.OtherInfo = {
                    FirstName: '',
                    MiddleName: '',
                    LastName: '',
                    Relation: '',
                    BirthDate: '',
                    ContactNo: ''
                };

                $('#personalBirthdate').val('');
                $('#otherInfoBirthDate').val('');
            },
            ChangeCountry: function (isPersonalInfo) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    personalInfo.IsCountryPH = personalInfo.Country == "PHL";

                    personalInfo.Province = undefined;
                    personalInfo.TownCity = undefined;
                    personalInfo.District = undefined;
                    personalInfo.Barangay = undefined;
                    personalInfo.TownCities = [];
                    personalInfo.Districts = [];
                    personalInfo.Barangays = [];
                    personalInfo.Street = '';
                } else {
                    var billingInfo = this.BillingInfo;
                    billingInfo.IsCountryPH = billingInfo.Country == "PHL";

                    billingInfo.Province = undefined;
                    billingInfo.TownCity = undefined;
                    billingInfo.District = undefined;
                    billingInfo.Barangay = undefined;
                    billingInfo.TownCities = [];
                    billingInfo.Districts = [];
                    billingInfo.Barangays = [];
                    billingInfo.Street = '';
                }
            },
            CopyDistrictBarangay: function (isPersonalInfo, district, barangay) {
                if (isPersonalInfo) {
                    var personalInfo = this.PersonalInfo;
                    if (app.notNullOrUndefined(personalInfo.TownCity) && app.stringNotNullorEmpty(personalInfo.TownCity)) {

                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?projectCode=BAC&townCity=' + personalInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                personalInfo.District = district;
                                personalInfo.Barangay = barangay;
                                this.PersonalInfoDistricts = [];
                                this.PersonalInfoBarangays = [];

                                this.PersonalInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                                this.PersonalInfoBarangays = SetDropdown(true, listBarangays.ToArray());
                            });
                    } else {
                        personalInfo.District = undefined;
                        personalInfo.Barangay = undefined;
                        this.PersonalInfoDistricts = [];
                        this.PersonalInfoBarangays = [];
                    }
                } else {
                    var billingInfo = this.BillingInfo;
                    if (app.notNullOrUndefined(billingInfo.TownCity) && app.stringNotNullorEmpty(billingInfo.TownCity)) {
                        axios.get(this.APIURL + '/api/Reference/GetDistrictBarangay?projectCode=BAC&townCity=' + billingInfo.TownCity)
                            .then(response => {
                                var listDistrict = Enumerable.From(response.data.Districts)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                var listBarangays = Enumerable.From(response.data.Barangays)
                                    //.Where(function (x) {
                                    //    return ((x.TownOrCity.Id + '_' + x.TownOrCity.Key) == personalInfo.TownCity);
                                    //})
                                    .OrderBy(function (x) { return x.Code })

                                billingInfo.District = district;
                                billingInfo.Barangay = barangay;
                                this.BillingInfoDistricts = [];
                                this.BillingInfoBarangays = [];

                                this.BillingInfoDistricts = SetDropdown(true, listDistrict.ToArray());
                                this.BillingInfoBarangays = SetDropdown(true, listBarangays.ToArray());
                            });
                    } else {
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        this.BillingInfoDistricts = [];
                        this.BillingInfoBarangays = [];
                    }
                }
            }

        },
        mounted: function () {
            var maxYear = moment().subtract(18, 'year').year();
            var minYear = maxYear - 80;

            $('#personalBirthdate, #otherInfoBirthDate, #existingCustomerBirthdate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                defaultDate: "01/01/" + maxYear.toString()
            });

            //this.GetMasterData(userUN, true);
            this.GetProfile();
        },
        watch: {
            'BillingInfo.IsSameAddress': function (val) {
                var billingInfo = this.BillingInfo;
                var personalInfo = this.PersonalInfo;

                if (val) {
                    billingInfo.Country = personalInfo.Country;
                    billingInfo.IsCountryPH = personalInfo.IsCountryPH;
                    if (billingInfo.IsCountryPH) {
                        billingInfo.Province = personalInfo.Province;
                        this.SetTownCity(false);
                        billingInfo.TownCity = personalInfo.TownCity;
                        this.CopyDistrictBarangay(false, personalInfo.District, personalInfo.Barangay);
                        billingInfo.Street = personalInfo.Street
                        billingInfo.ForeignAddress = '';
                    } else {
                        billingInfo.Street = '';
                        billingInfo.Province = undefined;
                        billingInfo.TownCity = undefined;
                        billingInfo.District = undefined;
                        billingInfo.Barangay = undefined;
                        billingInfo.ForeignAddress = personalInfo.ForeignAddress;
                    }
                }
            },
            'ExistingCustomerInfo.IsCustomerExisting': function (val) {
                if (val) {
                    this.GetProjects();
                    this.ExistingCustomerInfo.Project = 'BAC';
                    this.ExistingCustomerInfo.FirstName = this.PersonalInfo.FirstName;
                    this.ExistingCustomerInfo.LastName = this.PersonalInfo.LastName;
                    this.ExistingCustomerInfo.EmailAddress = this.PersonalInfo.EmailAddress;

                    $('#existingCustomerBirthdate').val($('#personalBirthdate').val());
                } else {
                    this.Projects = [];
                    this.ExistingCustomerInfo = {
                        PANo: '',
                        Project: '',
                        FirstName: '',
                        LastName: '',
                        EmailAddress: ''
                    };
                    this.ExistingErrorModel = {
                        FirstName: '',
                        LastName: '',
                        Birthdate: '',
                        PANo: '',
                        Project: ''
                    };
                    $('#existingCustomerBirthdate').val('');

                }
            }
        }
    });

    function SetDropdown(isIdKey, list) {

        var listItems = [];

        var mapItem = $.map(list, function (item) {
            if (isIdKey) {
                return result = {
                    Text: item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            }

            return result = {
                Text: item.Description,
                Value: item.Code
            };
        });

        if (mapItem.length > 0) {
            mapItem.unshift({ Text: 'Choose', Value: undefined });
            listItems = mapItem;
        } else {
            listItems = [];
        }

        return listItems;

    }

    function AddSpace(str) {
        var result = str.replace(/([A-Z])/g, ' $1').trim();
        return result;
    }

    function ValidateEmail(mail) {
        if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(mail)) {
            return true;
        }
        return false;
    }

    function isDateValidFormat(str) {
        var dateMMDDYYYRegex = "^[0-9]{2}/[0-9]{2}/[0-9]{4}$";
        return str.match(dateMMDDYYYRegex);
    }

    function CheckPassword(val) {
        var pattern = /[A-Z].*\d|\d.*[A-Z]/;

        return pattern.test(val);
    }
})