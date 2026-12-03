$(function () {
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

    var mobileNoUtil = '';

    var model = new Vue({
        el: '#findUserModel',
        data: {
            FirstName: '',
            LastName: '',
            MobileNo: '',
            DateOfBirth: '',
            ErrorModel: {
                FirstName: '',
                LastName: '',
                MobileNo: '',
                DateOfBirth: '',
                PANo: ''
            },
            Projects: [],
            Project: 'BAC',
            PANo: '',
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            },
            ListProspects: []
        },
        methods: {
            GetProjects: function () {
                axios.get('../../api/Administration/GetPMSProjects')
                    .then(response => {
                        var mapItem = $.map(response.data, function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });

                        this.Projects = mapItem;
                    });
            },
            GetAppConfig: function () {
                var model = this;

                axios.post('../../api/Administration/GetAppConfigListTable', model.TableFilterModel)
                    .then(response => {
                        this.AppConfigList = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            ClearValues: function () {
                this.FirstName = '';
                this.LastName = '';
                this.MobileNo = '';
                this.DateOfBirth = '';
                this.Project = 'BAC';
                this.PANo = '';

                this.ErrorModel = {
                    FirstName: '',
                    LastName: '',
                    MobileNo: '',
                    DateOfBirth: '',
                    PANo: '',

                };

                this.ResultMessage = {
                    Messages: [],
                    IsSuccessful: false
                }

                this.ListProspects = [];

                $('#birthDate').val('')
                $('#mobileNo').val('')

            },
            TestUserInput: function () {
                var param = {
                    FirstName: this.FirstName,
                    LastName: this.LastName,
                    MobileNo: mobileNoUtil.getNumber(),
                    Birthdate: $('#birthDate').val(),
                    PANo: this.PANo,
                    Project: this.Project
                }

                var result = this.ValidateInput(param);

                if (result) {
                    axios.post('../../api/Administration/CheckPSCloudUser', param)
                        .then(response => {
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                            this.ResultMessage.Messages = response.data.Messages;
                        });
                }

            },
            ValidateInput: function (param) {
                var result = true;
                var errorModel = this.ErrorModel;

                $.each(errorModel, function (i, v) {
                    if (!app.stringNotNullorEmpty(param[i])) {
                        errorModel[i] = AddSpace(i) + ' is required.';
                        result = false;
                    } else {
                        errorModel[i] = '';
                    }
                })

                return result;
            },
            Search: function () {
                var result = true;
                var errorModel = this.ErrorModel;

                var param = {
                    FirstName: this.FirstName,
                    LastName: this.LastName,
                    Project: this.Project
                }

                if (!app.stringNotNullorEmpty(param.FirstName)) {
                    errorModel.FirstName = 'First Name is required.';
                    result = false;
                } else {
                    errorModel.FirstName = '';
                }

                if (!app.stringNotNullorEmpty(param.LastName)) {
                    errorModel.LastName = 'Last Name is required.';
                    result = false;
                } else {
                    errorModel.LastName = '';
                }
                if (result) {
                    axios.post('../../api/Administration/FindPMSProspect', param)
                        .then(response => {
                            console.log(response.data);
                            this.ListProspects = response.data;
                        });
                }

            },

        },
        mounted: function () {
            this.GetProjects();

            var mobileNoInput = document.querySelector("#mobileNo");

            var mobileOptions = {
                utilsScript: "~/Libraries/intl-mobile-no/utils.js",
                preferredCountries: ['ph'],
                placeholderNumberType: 'MOBILE',
                separateDialCode: true,
                //autoPlaceholder: "aggressive"
                customPlaceholder: function (selectedCountryPlaceholder, selectedCountryData) {
                    return "9191234567";
                },
                autoPlaceholder: "polite"
            };

            mobileNoUtil = window.intlTelInput(mobileNoInput, mobileOptions);

            var maxYear = moment().year();
            var minYear = maxYear - 100;

            $('#birthDate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                defaultDate: "01/01/" + maxYear.toString()
            });


        },
        watch: {

        }
    });

    function AddSpace(str) {
        var result = str.replace(/([A-Z])/g, ' $1').trim();
        return result;
    }

    $("#mobileNo").inputFilter(function (value) {
        var isValidInput = /^\d*$/.test(value);
        if (isValidInput && app.stringNotNullorEmpty(value)) {
            var error = mobileNoUtil.getValidationError();
            if (error == intlTelInputUtils.validationError.TOO_LONG) {
                return false;
            }
        }
        return isValidInput;    // Allow digits only, using a RegExp
    });

})