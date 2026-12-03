(function (app, $) {
    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new PrivateViewModel();
        ko.attach('PrivateModel', viewModel.PrivateModel);
        ko.validatedObservable(viewModel.AuthenticationModel);
        ko.attach('AuthenticationModel', viewModel.AuthenticationModel);
        ko.validatedObservable(viewModel.ProfileModel);
        ko.attach('ProfileModel', viewModel.ProfileModel);

        //$('input[name="MobileNumber"], input.MobileNumber').mask("0999-999-9999");

    });

    //#endregion

    //#region Models

    var PrivateViewModel = function () {

        //#region Declarations

        var self = this;
        var originalEmailAddress;
        var originalSecurityQuestion;
        var originalSecurityAnswer;

        var originalFirstName;
        var originalMiddleName;
        var originalLastName;
        var originalBirthDate;

        //#endregion

        //#region Properties

        //#region Models
        self.PrivateModel = {
            SeeProfile: function () {
                //self.AuthenticationModel.AccessCode('');
                //app.dialog.load('Authentication Checkpoint', '#authenticationModal', 500);
                GetProfile();
            }
        }

        self.AuthenticationModel = {
            AccessCode: ko.observable(),
            Proceed: function () {
                AccountCheckpoint();
            },
            Cancel: function () {
                CloseWindow(false);
            }
        }

        self.ProfileModel = {
            ExceptionList: ['ExceptionList'
                , 'ConfirmAccessCode'
                , 'IsBasicVisible'
                , 'IsEditBasicVisible'
                , 'IsSaveBasicVisible'
                , 'IsCancelBasicVisible'
                , 'IsEmailAddressVisible'
                , 'IsEditEmailVisible'
                , 'IsSaveEmailVisible'
                , 'IsCancelEmailVisible'
                , 'IsCredentialVisible'
                , 'IsEditCredentialVisible'
                , 'IsSaveCredentialVisible'
                , 'IsCancelCredentialVisible'
                , 'EditBasic'
                , 'SaveBasic'
                , 'CancelBasic'
                , 'EditEmail'
                , 'SaveEmail'
                , 'CancelEmail'
                , 'EditCredential'
                , 'SaveCredential'
                , 'CancelCredential'
                , 'Close'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            SaltKey: ko.observable(),
            ExpirationDate: ko.observable(),
            RoleName: ko.observable(),
            FullName: ko.observable(),
            UserName: ko.observable(),
            FirstName: ko.observable(),
            MiddleName: ko.observable(),
            LastName: ko.observable(),
            BirthDate: ko.observable(),
            EmailAddress: ko.observable(),
            IsEmailChanged: ko.observable(false),
            SecurityQuestion: ko.observable(),
            SecurityAnswer: ko.observable(),
            AccessCode: ko.observable('Nothing'),
            ConfirmAccessCode: ko.observable(),
            IsBasicVisible: ko.observable(false),
            IsEditBasicVisible: ko.observable(true),
            IsSaveBasicVisible: ko.observable(false),
            IsCancelBasicVisible: ko.observable(false),
            IsEmailAddressVisible: ko.observable(false),
            IsEditEmailVisible: ko.observable(true),
            IsSaveEmailVisible: ko.observable(false),
            IsCancelEmailVisible: ko.observable(false),
            IsCredentialVisible: ko.observable(false),
            IsEditCredentialVisible: ko.observable(true),
            IsSaveCredentialVisible: ko.observable(false),
            IsCancelCredentialVisible: ko.observable(false),
            Close: function () {
                CloseWindow(true);
            },
            EditBasic: function () {
                Edit(1);
            },
            SaveBasic: function () {
                Save(1);
            },
            CancelBasic: function () {
                Cancel(1);
            },
            EditEmail: function () {
                Edit(2);
            },
            SaveEmail: function () {
                Save(2);
            },
            CancelEmail: function () {
                Cancel(2);
            },
            EditCredential: function () {
                Edit(3);
            },
            SaveCredential: function () {
                Save(3);
            },
            CancelCredential: function () {
                Cancel(3);
            }
        }

        //#endregion

        //#endregion

        //#region Private Methods

        //#region Model Related

        //#region Authentication

        function AccountCheckpoint() {
            if (app.utils.notNullOrUndefined(self.AuthenticationModel.AccessCode()) && app.utils.stringNotNullOrEmpty(self.AuthenticationModel.AccessCode())) {
                app.utils.ajax({
                    url: '../../api/Account/Authenticate',
                    type: 'POST',
                    data: ko.toJSON({ UserName: 'dummy', Password: self.AuthenticationModel.AccessCode(), RememberMe: false }),
                    async: true,
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response) && response.IsSuccess) {
                        GetProfile();
                        CloseWindow(false);
                    }
                    else {
                        app.notification.set(false, 'error', 'You have provided an incorrect password.');
                    }
                });
            }
            else {
                app.notification.set(false, 'info', 'You must supply the password.');
            }
        }
        //#endregion

        //#region Profile

        function GetProfile() {
            app.utils.ajax({
                url: '../../api/Account/GetProfile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ProfileModel.MiddleName('');
                    app.utils.inheritDataModel(data, self.ProfileModel, self.ProfileModel.ExceptionList);
                    self.ProfileModel.BirthDate(moment(data.BirthDate).format('L'));
                    originalFirstName = data.FirstName;
                    originalMiddleName = app.utils.notNullOrUndefined(data.MiddleName) ? data.MiddleName : undefined;
                    originalLastName = data.LastName;
                    originalBirthDate = moment(data.BirthDate).format('L');
                    originalEmailAddress = data.EmailAddress;
                    originalSecurityQuestion = data.SecurityQuestion;
                    originalSecurityAnswer = data.SecurityAnswer;
                    app.dialog.load('Profile', '#profileModal', 500, 520);
                }
            });
        }

        function Edit(mode) {
            switch (mode) {
                case 1:
                    self.ProfileModel.IsBasicVisible(true);
                    self.ProfileModel.IsEditBasicVisible(false);
                    self.ProfileModel.IsSaveBasicVisible(true);
                    self.ProfileModel.IsCancelBasicVisible(true);
                    self.ProfileModel.IsEmailChanged(false);
                    break;
                case 2:
                    self.ProfileModel.IsEmailAddressVisible(true);
                    self.ProfileModel.IsEditEmailVisible(false);
                    self.ProfileModel.IsSaveEmailVisible(true);
                    self.ProfileModel.IsCancelEmailVisible(true);
                    self.ProfileModel.IsEmailChanged(true);
                    break;
                case 3:
                    self.ProfileModel.IsCredentialVisible(true);
                    self.ProfileModel.IsEditCredentialVisible(false);
                    self.ProfileModel.IsSaveCredentialVisible(true);
                    self.ProfileModel.IsCancelCredentialVisible(true);
                    self.ProfileModel.AccessCode('');
                    self.ProfileModel.IsEmailChanged(false);
                    self.ProfileModel.IsSaveCredentialVisible(false);
                    break;
            }
        }

        function Save(mode) {
            switch (mode) {
                case 1:
                    UpdateProfile(mode);
                    break;
                case 2:
                    UpdateProfile(mode);

                    //var confirmationAnswer = confirm('This action will change your e-mail address; however, it will also set your account for verification. You will not be able to use your account once the e-mail is not verified yet. The system shall profile you with the verification link. Do you wish to proceed?');
                    //if (confirmationAnswer) {
                    //    UpdateProfile(mode);
                    //}
                    break;
                case 3:
                    UpdateProfile(mode);
                    break;
            }

            ResetButton(mode);
        }

        function Cancel(mode) {
            switch (mode) {
                case 1:
                    self.ProfileModel.FirstName(originalFirstName);
                    self.ProfileModel.MiddleName(originalMiddleName);
                    self.ProfileModel.LastName(originalLastName);
                    self.ProfileModel.BirthDate(originalBirthDate);
                    break;
                case 2:
                    self.ProfileModel.EmailAddress(originalEmailAddress);
                    break;
                case 3:
                    self.ProfileModel.SecurityQuestion(originalSecurityQuestion);
                    self.ProfileModel.SecurityAnswer(originalSecurityAnswer);
                    self.ProfileModel.AccessCode('Nothing');
                    self.ProfileModel.ConfirmAccessCode(undefined);
                    break;
            }

            ResetButton(mode);
        }

        function UpdateProfile(mode) {
            var apiMethod;
            var message;
            switch (mode) {
                case 1:
                    apiMethod = 'UpdateBasicInformation';
                    message = 'Saving Basic Information';
                    break;
                case 2:
                    apiMethod = 'UpdateBasicInformation';
                    message = 'Saving E-mail Address';
                    break;
                case 3:
                    apiMethod = 'UpdateCredential';
                    message = 'Saving Account Credentials';
                    break;
            }
            app.utils.ajax({
                url: '../../api/Account/' + apiMethod,
                type: 'POST',
                async: true,
                data: ko.toJSON(app.utils.cloneDataModel(self.ProfileModel, self.ProfileModel.ExceptionList)),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', message, response.Message);
                    if (response.IsSuccess) {
                        GetProfile();
                    }
                    else {
                        Cancel(mode);
                    }
                }
                else {
                    Cancel(mode);
                }
            });
        }

        function ResetButton(mode) {
            switch (mode) {
                case 1:
                    self.ProfileModel.IsBasicVisible(false);
                    self.ProfileModel.IsEditBasicVisible(true);
                    self.ProfileModel.IsSaveBasicVisible(false);
                    self.ProfileModel.IsCancelBasicVisible(false);
                    break;
                case 2:
                    self.ProfileModel.IsEmailAddressVisible(false);
                    self.ProfileModel.IsEditEmailVisible(true);
                    self.ProfileModel.IsSaveEmailVisible(false);
                    self.ProfileModel.IsCancelEmailVisible(false);

                    break;
                case 3:
                    self.ProfileModel.IsCredentialVisible(false);
                    self.ProfileModel.IsEditCredentialVisible(true);
                    self.ProfileModel.IsSaveCredentialVisible(false);
                    self.ProfileModel.IsCancelCredentialVisible(false);

                    break;
            }
        }

        //#endregion


        //#region Common

        function CloseWindow(isProfile) {
            app.dialog.close(isProfile ? '#profileModal' : '#authenticationModal');
        }

        //#endregion        

        //#region Subscriptions

        self.ProfileModel.FirstName.subscribe(function (data) {
            if (app.utils.stringNotNullOrEmpty(data)) {
                self.ProfileModel.FullName(data + ' ' + (app.utils.stringNotNullOrEmpty(self.ProfileModel.MiddleName()) ? self.ProfileModel.MiddleName() : '') + ' ' + self.ProfileModel.LastName())
            }
        });

        self.ProfileModel.MiddleName.subscribe(function (data) {
            if (app.utils.stringNotNullOrEmpty(data)) {
                self.ProfileModel.FullName(self.ProfileModel.FirstName() + ' ' + data + ' ' + self.ProfileModel.LastName());
            }
        });

        self.ProfileModel.LastName.subscribe(function (data) {
            if (app.utils.stringNotNullOrEmpty(data)) {
                self.ProfileModel.FullName(self.ProfileModel.FirstName() + ' ' + (app.utils.stringNotNullOrEmpty(self.ProfileModel.MiddleName()) ? self.ProfileModel.MiddleName() : '') + ' ' + data)
            }
        });

        self.ProfileModel.AccessCode.subscribe(function (data) {
            if (data != null) {
                $('#passwordStrengthResult').html(app.utils.checkPasswordStrength(self.ProfileModel.AccessCode(), '#passwordStrengthResult', true));
                $('#comparisonResult').html(app.utils.valueComparison(self.ProfileModel.ConfirmAccessCode(), data, '#comparisonResult'));
                if ($('#comparisonResult span.glyphicon-remove').length == 1) {
                    self.ProfileModel.IsSaveCredentialVisible(false);
                } else {
                    self.ProfileModel.IsSaveCredentialVisible(true);
                }
            }
        });

        self.ProfileModel.ConfirmAccessCode.subscribe(function (data) {
            if (data != null) {
                $('#comparisonResult').html(app.utils.valueComparison(self.ProfileModel.AccessCode(), data, '#comparisonResult'));                
                if ($('#comparisonResult span.glyphicon-remove').length == 1) {
                    self.ProfileModel.IsSaveCredentialVisible(false);
                } else {
                    self.ProfileModel.IsSaveCredentialVisible(true);
                }
            }
        });

        //#endregion

        //#endregion

        //#endregion
    }

    //#endregion
})(this.app, jQuery);