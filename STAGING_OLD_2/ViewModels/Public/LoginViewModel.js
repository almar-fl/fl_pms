(function (app, $) {
    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new LoginViewModel();
        ko.attach('LoginModel', viewModel.LoginModel);
        ko.validatedObservable(viewModel.RequestModel);
        ko.attach('RequestModel', viewModel.RequestModel);
        viewModel.Init();
    });

    //#endregion

    //#region Models

    var LoginViewModel = function () {

        //#region Declarations

        var self = this;

        //#endregion

        //#region Properties

        self.Init = function () {

        }

        self.LoginModel = {
            UserName: ko.observable(),
            Project: ko.observable(),
            RequestPassword: function () {
                RequestForPassword();
            }
        }

        self.RequestModel = {
            ExceptionList: ['ExceptionList'
                ,'ProceedRequestNewPassword'
                , 'CancelRequest'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            EmailAddress: ko.observable(),
            SecurityQuestion: ko.observable(),
            SecurityAnswer: ko.observable(),
            Project: ko.observable(),
            ProceedRequestNewPassword: function () {
                ProceedRequest();
            },
            CancelRequest: function () {
                CancelPasswordRequest();
            }
        }

        //#endregion

        //#region Private Methods

        function RequestForPassword() {
            if (app.utils.stringNotNullOrEmpty(self.LoginModel.UserName()) && app.utils.stringNotNullOrEmpty(self.LoginModel.Project())) {
                app.utils.ajax({
                    url: '../../api/Account/GetRequestCredentialRequirement',
                    type: 'GET',
                    async: true,
                    data: { userName: self.LoginModel.UserName(), projectCode: self.LoginModel.Project },
                    dataType: 'json',
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        app.utils.inheritDataModel(data, self.RequestModel, self.RequestModel.ExceptionList);
                        app.dialog.load('Request New Password', '#requestNewPasswordModal', 500, 342);
                    } else {
                        app.notification.set('info', 'Username Not Found!', 'User was not found in ' + self.LoginModel.Project() + ' Project.');
                    }
                });
            }
            else {
                app.notification.set('info', 'Required User Name / Project', 'User Name and Project is Required.');
            }
        }

        function ProceedRequest() {
            if (self.RequestModel.isValid()) {
                self.RequestModel.Project(self.LoginModel.Project());
                app.utils.ajax({
                    url: '../../api/Account/RequestCredential',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.RequestModel, self.RequestModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        console.log(response);
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Requesting New Password', response.Message);
                        if (response.IsSuccess) {
                            app.dialog.close('#requestNewPasswordModal');
                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            }
            else {
                self.RequestModel.errors.showAllMessages();
            }
        }

        function CancelPasswordRequest() {
            //app.utils.clearDataModel(self.RequestModel, self.RequestModel.ExceptionList);
            app.dialog.close('#requestNewPasswordModal');
            self.RequestModel.EmailAddress(undefined);
            self.RequestModel.SecurityQuestion(undefined);
            self.RequestModel.SecurityAnswer(undefined);            
        }

        //#endregion
    }

    //#endregion

})(this.app, jQuery);