$(function () {
    var totalSteps = 5;
    var formData = new FormData();

    var model = new Vue({
        el: '#requestAppointmentModel',
        data: {
            APIURL: pscAPI,
            LocalURL: 'http://localhost:51470/',
            ContractDetails: {
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                NameOfDeceased: '',
                Balance: 0,
                BalanceFormatted: '',
                Note: '',
                Age: 0,
                MarbleCharacter: 'cross',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: 'In loving Memory',
                MarbleDate: '',
                EpitaphImageURL: '../Content/Images/cross.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: 'IN_LOVING_MEMORY',
            },
            ErrorModel: {
                DateMessage: '',
                TimeMessage: '',
                DeceasedNameMessage: '',
                DateOfBirthMessage: '',
                DateOfDeathMessage: '',
                IAcceptAndAgreeMessage: '',
                DateOfIntermentMessage: '',
                MarbleMessage: '',
                ContractMessage: '',
                DiscountIdMessage: '',
                IsStep1Valid: false,
                IsStep3Valid: false,
                IsStep4Valid: false,
            },
            HasAgreedToIntermentPolicy: false,
            IsSuccessful: false,
            ReferenceCode: '',
            AvailableTimes: [],
            Contracts: [],
            ContractList: [],
            IntermentFees: [],
            Epitaphs: [{ Text: 'In loving Memory', Value: 'IN_LOVING_MEMORY' }, { Text: 'Forever in our Hearts', Value: 'FOREVER_IN_OUR_HEARTS' }],
            MarbleCharacters: [{ Text: 'Cross', Value: 'cross' }, { Text: 'Bible', Value: 'bible' }, { Text: 'Flower', Value: 'flower' }],
            TotalAmountServices: 0,
            FileAttachmentLabel: 'e.g PWD or Senior Citizen ID',
            ImagePreview: '../Content/Images/DefaultPersonImage.png',
            HasImage: false
        },
        methods: {
            ViewAppointment: function () {
                window.location.href = "/IntermentAppointment/";
            },
            GetCustomerAccounts: function () {
                var param = {
                    EmailAddress: userUN,
                    ProjectCodes: userPC
                };
                axios.post(this.APIURL + 'api/Reference/GetCustomerAccounts', param)
                    .then(response => {
                        this.Contracts = response.data;

                        var mapItem = $.map(response.data, function (item) {
                            return result = {
                                Text: item.PurchaseAgreementNumber,
                                Value: item.PurchaseAgreementNumber
                            };
                        });

                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: '' });
                            this.ContractList = mapItem;
                        } else {
                            this.ContractList = [];
                        }
                    });
            },
            GetAccountDetail: function () {
                var pa = $('#contracts').val();
                var details = this.ContractDetails;

                if (app.notNullOrUndefined(pa) && app.stringNotNullorEmpty(pa)) {
                    var contract = Enumerable.From(this.Contracts)
                        .First(function (x) {
                            return x.PurchaseAgreementNumber == pa;
                        });

                    var currentProject = details.Project;

                    details.PANo = contract.PurchaseAgreementNumber;
                    details.Lot = contract.LotDescription;
                    details.Project = contract.ProjectCode;
                    details.ProjectDescription = contract.SiteLocation;
                    details.BalanceFormatted = contract.BalanceFormatted;
                    details.Balance = contract.Balance;

                    if (currentProject != details.Project) {
                        this.GetIntermentFees(contract.ProjectCode);
                    }

                } else {
                    details.PANo = '';
                    details.Lot = '';
                    details.Project = '';
                    details.ProjectDescription = '';
                    details.BalanceFormatted = '';
                    details.Balance = 0;

                    this.IntermentFees = [];
                }
            },
            NextStep: function (step) {
                var errorModel = this.ErrorModel;
                var currentStep = step;
                step = step + 1;

                ValidateStep(step);

                if (step == 2 && !errorModel.IsStep1Valid) {
                    step = step - 1;
                }

                if (step == 3) {
                    this.GetCustomerAccounts();
                }

                if (step == 4 && !errorModel.IsStep3Valid) {
                    step = step - 1;
                }

                for (var i = 1; i <= totalSteps; i++) {

                    if (i <= currentStep || i == step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link hover-none');
                        $('#label' + 1).removeClass().addClass('btn btn-outline-light btn-circle font-weight-bold hover-none');
                    }

                    $('#step' + i).removeClass().addClass('tab-pane fade');

                    //$('#header' + i).removeClass().addClass('nav-item nav-link font-weight-bolder');
                    //$('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');
            },
            PreviousStep: function (step) {
                step = step - 1;
                for (var i = 1; i <= totalSteps; i++) {
                    if (i <= step) {
                        $('#header' + i).removeClass().addClass('nav-item nav-link hover-none');
                        $('#label' + 1).removeClass().addClass('btn btn-outline-light btn-circle font-weight-bold hover-none');
                    }
                    else {
                        $('#header' + i).removeClass().addClass('nav-item nav-inactive pl-0 pr-0');
                    }
                    $('#step' + i).removeClass().addClass('tab-pane fade');
                }

                $('#header' + step).addClass('active');
                $('#step' + step).addClass('show active');


            },
            GetIntermentTime: function (date) {
                axios.get('../../api/Transaction/GetAvailableAppointmentTime?date=' + date)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.AvailableTimes = response.data;
                            if (response.data.length > 0) {
                                this.ContractDetails.TimeOfInterment = response.data[0];
                            }
                        }
                    });
            },
            GetIntermentFees: function (pc) {
                axios.get(this.APIURL + 'api/Reference/GetIntermentSetupsBy?projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var fees = [];
                            $.each(response.data, function (i, v) {
                                fees.push({
                                    NameOfFee: v.NameOfFee,
                                    Amount: v.Amount,
                                    IsAvailed: v.NameOfFee.toUpperCase() == 'INTERMENT FEE' ? true : false,
                                    IsDisabled: v.NameOfFee.toUpperCase() == 'INTERMENT FEE' ? true : false
                                });
                            });

                            this.IntermentFees = fees;

                            this.ComputeTotalServices(0);

                        } else {
                            this.IntermentFees = [];
                        }
                    });
            },
            ChangeEpitaphImage: function () {
                var selected = this.ContractDetails.MarbleCharacter;
                this.ContractDetails.EpitaphImageURL = '../Content/Images/' + selected + '.png';
            },
            ChangeEpitaphText: function () {
                var selected = this.ContractDetails.EpitaphText;
                var data = Enumerable.From(this.Epitaphs).First(function (x) {
                    return x.Value == selected;
                });
                this.ContractDetails.MarbleEpitaph = data.Text;
            },
            Save: function () {
                var contractDetails = this.ContractDetails;
                var fees = [];

                var param = {
                    PANo: contractDetails.PANo,
                    LotDescription: contractDetails.Lot,
                    NameOfDeceased: contractDetails.NameOfDeceased,
                    DateOfBirth: $('#dateOfBirth').val(),
                    DateOfDeath: $('#dateOfDeath').val(),
                    DateOfInterment: $('#dateOfInterment').val(),
                    Note: contractDetails.Note,
                    Gender: contractDetails.Gender,
                    DateOfAppointment: $('#appointmentDate').val(),
                    TimeOfAppointment: contractDetails.TimeOfInterment,
                    IsSeniorCitizen: contractDetails.Age >= 60 ? true : false,
                    //IntermentFees: model.IntermentFees,
                    ProjectDescription: contractDetails.ProjectDescription,
                    Balance: contractDetails.Balance,
                    MarbleCharacter: contractDetails.MarbleCharacter,
                    MarbleMessage: contractDetails.MarbleMessage,
                    AuthorizedPerson: contractDetails.AuthorizedPerson,
                    FuneralHomeName: contractDetails.FuneralHomeName,
                    FuneralHomeAddress: contractDetails.FuneralHomeAddress,
                    FuneralContactNo: contractDetails.FuneralContactNo,
                    EpitaphText: contractDetails.EpitaphText,
                    AuthorizedPerson: contractDetails.AuthorizedPerson,
                    ProjectCode: contractDetails.Project
                };

                $.each(model.IntermentFees, function (i, v) {
                    if (v.IsAvailed) {
                        fees.push({
                            NameOfFee: v.NameOfFee,
                            Amount: v.Amount
                        });
                    }
                });

                formData.append('intermentData', JSON.stringify(param));
                formData.append('intermentFees', JSON.stringify(fees));
               
                axios.post('../../api/Transaction/CreateIntermentAppointment', formData)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            if (response.data.IsSuccessful) {
                                this.IsSuccessful = true;
                                this.ReferenceCode = response.data.Code;
                                this.NextStep(4);
                            } else {
                                appNotifier.Show('error', 'Appointment Creation Failed', response.data.Messages);
                            }
                        }
                    });
            },
            ComputeTotalServices: function (index) {
                var result = 0;

                $.each(this.IntermentFees, function (i, v) {
                    if (index == i && v.NameOfFee.toUpperCase() != 'INTERMENT FEE') {
                        v.IsAvailed = !v.IsAvailed;
                    };

                    if (v.IsAvailed) {
                        result += v.Amount;
                    }
                });

                this.TotalAmountServices = result;
            },
            UploadImage: function () {
                var fileAttachment = this.$refs.discountIdFile.files[0];
                var fileSize = fileAttachment.size / 1024 / 1024;

                if (app.notNullOrUndefined(fileAttachment)) {
                    this.ErrorModel.DiscountIdMessage = '';
                    this.ImagePreview = '../Content/Images/DefaultPersonImage.png';
                    this.FileAttachmentLabel = 'e.g PWD or Senior Citizen ID';
                    formData.delete('intermentDiscountImage');

                    if (fileAttachment.type.split('/')[0] != 'image') {
                        this.ErrorModel.DiscountIdMessage = 'Attached file is not in valid format. Please make sure you are attaching an image.';
                    }
                    else if (fileSize > 3) {
                        this.ErrorModel.DiscountIdMessage = 'Attached file is greater than 3 MB.';
                    }
                    else {
                        this.FileAttachmentLabel = fileAttachment.name;

                        var fileReader = new FileReader();
                        fileReader.addEventListener("load", function () {
                            this.HasImage = true;
                            this.ImagePreview = fileReader.result;
                        }.bind(this), false);

                        fileReader.readAsDataURL(fileAttachment);

                        formData.append('intermentDiscountImage', fileAttachment);

                    }
                }
            },
            RemoveImage: function () {
                this.ErrorModel.DiscountIdMessage = '';
                this.ImagePreview = '../Content/Images/DefaultPersonImage.png';
                this.FileAttachmentLabel = 'e.g PWD or Senior Citizen ID';
                this.HasImage = false;
                formData.delete('intermentDiscountImage');
            }
        },
        mounted: function () {
            var minYear = moment().add(-120, 'years').year();
            var maxYear = moment().year();
            var defaultDate = moment().add(1, 'days').format('L');

            $('#appointmentDate').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: maxYear.toString() + ":" + maxYear.toString(),
                minDate: defaultDate,
                defaultDate: defaultDate
            });

            $('#dateOfBirth').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                defaultDate: defaultDate
            });

            $('#dateOfDeath').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: minYear.toString() + ":" + maxYear.toString(),
                maxDate: moment().format('L'),
                defaultDate: defaultDate
            });

            $('#dateOfInterment').datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: moment().year().toString() + ":" + moment().add(5, 'years').year().toString(),
                minDate: moment().add(7, 'days').format('L'),
                defaultDate: moment().add(7, 'days').format('L')
            });
        }
    });

    $('#appointmentDate').change(function () {
        var val = $(this).val();
        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
            model.GetIntermentTime(val);
        }
    })

    $('#dateOfBirth').change(function () {
        var val = $(this).val();
        var dateOfDeath = $('#dateOfDeath').val();


        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfDeath) && app.notNullOrUndefined(dateOfDeath)) {
            var age = moment(dateOfDeath).diff(moment(val), 'years');

            model.ContractDetails.MarbleDate = moment(val).format('LL') + ' - ' + moment(dateOfDeath).format('LL');
            model.ContractDetails.Age = age;
        } else {
            model.ContractDetails.Age = 0;
            model.ContractDetails.MarbleDate = '';
        }
    })

    $('#dateOfDeath').change(function () {
        var val = $(this).val();
        var dateOfBirth = $('#dateOfBirth').val();

        if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val) && app.stringNotNullorEmpty(dateOfBirth) && app.notNullOrUndefined(dateOfBirth)) {
            var age = moment(val).diff(moment(dateOfBirth), 'years');

            model.ContractDetails.MarbleDate = moment(dateOfBirth).format('LL') + ' - ' + moment(val).format('LL');
            model.ContractDetails.Age = age;
        } else {
            model.ContractDetails.Age = 0;
            model.ContractDetails.MarbleDate = '';
        }
    })

    function ValidateStep(step) {
        var errorModel = model.ErrorModel;
        var contractDetails = model.ContractDetails;

        if (step == 2) {
            var isValid = true;
            if (!model.HasAgreedToIntermentPolicy) {
                errorModel.IAcceptAndAgreeMessage = 'You must accept and agree to our interment policy to continue.';
                isValid = false;
            } else {
                errorModel.IAcceptAndAgreeMessage = '';
            }

            errorModel.IsStep1Valid = isValid;
        }

        if (step == 4) {
            var validDate = moment().add(1, 'days').format('L');
            var appointmentDate = $('#appointmentDate').val();
            var dateOfBirth = $('#dateOfBirth').val();
            var dateOfDeath = $('#dateOfDeath').val();
            var dateOfInterment = $('#dateOfInterment').val();

            var isValid = true;

            if (app.stringNotNullorEmpty(appointmentDate)) {
                if (moment(appointmentDate) < moment(validDate)) {
                    errorModel.DateMessage = 'Date of Appointment must greater than the date today.';
                    isValid = false;
                } else {
                    errorModel.DateMessage = '';
                }
            } else if (!app.stringNotNullorEmpty(appointmentDate)) {
                errorModel.DateMessage = 'Date of Appointment is required.';
                isValid = false;
            }

            if (model.AvailableTimes.length == 0 && app.stringNotNullorEmpty(appointmentDate)) {
                errorModel.TimeMessage = 'No more available time for the selected date.';
                isValid = false;
            } else {
                errorModel.TimeMessage = '';
            }

            if (model.Contracts.length == 0 || !app.stringNotNullorEmpty(contractDetails.PANo)) {
                errorModel.ContractMessage = 'Contract is required.';
                isValid = false;
            } else {
                errorModel.ContractMessage = '';
            }



            if (!app.stringNotNullorEmpty(contractDetails.NameOfDeceased)) {
                errorModel.DeceasedNameMessage = 'Name of deceased is required.';
                isValid = false;
            } else {
                errorModel.DeceasedNameMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfBirth)) {
                errorModel.DateOfBirthMessage = 'Date of birth is required.';
                isValid = false;
            } else {
                errorModel.DateOfBirthMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfDeath)) {
                errorModel.DateOfDeathMessage = 'Date of death is required.';
                isValid = false;
            } else {
                errorModel.DateOfDeathMessage = '';
            }

            if (!app.stringNotNullorEmpty(dateOfInterment)) {
                errorModel.DateOfIntermentMessage = 'Date of Interment is required.';
                isValid = false;
            } else {
                errorModel.DateOfIntermentMessage = '';
            }

            if (!app.stringNotNullorEmpty(contractDetails.MarbleMessage)) {
                errorModel.MarbleMessage = 'Marble message is required.';
                isValid = false;
            } else {
                errorModel.MarbleMessage = '';
            }

            errorModel.IsStep3Valid = isValid;
        }

        //if (step == 5) {
        //    var dateOfBirth = $('#dateOfBirth').val();
        //    var dateOfDeath = $('#dateOfDeath').val();
        //    var dateOfInterment = $('#dateOfInterment').val();

        //    var isValid = true;
        //    if (!app.stringNotNullorEmpty(contractDetails.NameOfDeceased)) {
        //        errorModel.DeceasedNameMessage = 'Name of deceased is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DeceasedNameMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfBirth)) {
        //        errorModel.DateOfBirthMessage = 'Date of birth is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfBirthMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfDeath)) {
        //        errorModel.DateOfDeathMessage = 'Date of death is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfDeathMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(dateOfInterment)) {
        //        errorModel.DateOfIntermentMessage = 'Date of Interment is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.DateOfIntermentMessage = '';
        //    }

        //    if (!app.stringNotNullorEmpty(contractDetails.MarbleMessage)) {
        //        errorModel.MarbleMessage = 'Marble message is required.';
        //        isValid = false;
        //    } else {
        //        errorModel.MarbleMessage = '';
        //    }

        //    errorModel.IsStep4Valid = isValid;
        //}
    }
})

$(document).on('click', 'a.scroll-top', function (e) {
    var $anchor = $(this);
    $('html, body').stop().animate({
        scrollTop: ($($anchor.attr('href')).offset().top)
    }, 0, 'easeInOutExpo');
    e.preventDefault();
});