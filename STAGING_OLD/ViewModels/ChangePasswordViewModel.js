$(function () {

    var model = new Vue({
        el: '#changePasswordModel',
        data: {
            NewPassword: '',
            ConfirmPassword: '',
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            }
        },
        methods: {
            ChangePassword: function () {
                var param = {
                    NewPassword: this.NewPassword,
                    ConfirmPassword: this.ConfirmPassword,
                    EmailAddress: userUN
                }

                this.ValidateVal();

                if (this.ResultMessage.IsSuccessful) {
                    axios.post('../../api/Transaction/ChangePassword', param)
                        .then(response => {

                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                $('#loadingSpinner').fadeIn();

                                setTimeout(function () {
                                    window.location.href = "../Public/LogOff";
                                }, 8000);
                            }
                        });
                }


            },
            ValidateVal: function () {
                var newPass = this.NewPassword;
                var confirmPass = this.ConfirmPassword;

                var messages = [];
                var isValid = true;

                if (!app.stringNotNullorEmpty(newPass)) {
                    messages.push('New Password is required.');
                    isValid = false;
                }

                if (!app.stringNotNullorEmpty(confirmPass)) {
                    messages.push('Confirm Password is required.');
                    isValid = false;
                }

                if (app.stringNotNullorEmpty(newPass) && newPass.length < 6) {
                    messages.push('New Password must be atleast 6 characters.');
                    isValid = false;
                }

                if (app.stringNotNullorEmpty(newPass) && newPass != confirmPass) {
                    messages.push('New Password and Confirm Password did not match.');
                    isValid = false;
                }

                this.ResultMessage.Messages = messages;
                this.ResultMessage.IsSuccessful = isValid;
            }
        },
        mounted: function () {

        }
    });



})