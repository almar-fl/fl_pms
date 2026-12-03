$(function () {

    var model = new Vue({
        el: '#changePasswordModel',
        data: {
            NewPassword: '',
            ConfirmPassword: '',
            CurrentPassword: '',
            IsFirstLogin: true,
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            }
        },
        methods: {
            ChangePassword: function () {
                var param = {
                    Password: this.NewPassword,
                    ConfirmPassword: this.ConfirmPassword,
                    CurrentPassword: this.CurrentPassword,
                }

                this.ValidateVal();

                if (this.ResultMessage.IsSuccessful) {
                    axios.post('../../api/Administration/ChangePasswordHO', param)
                        .then(response => {

                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                $('#loading-wrapper').fadeIn();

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
                var currentPass = this.CurrentPassword;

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

                if (!this.IsFirstLogin) {
                    if (!app.stringNotNullorEmpty(currentPass)) {
                        messages.push('Current Password is required.');
                        isValid = false;
                    }
                }

                if (app.stringNotNullorEmpty(newPass) && newPass.length < 8) {
                    messages.push('New Password must be atleast 8 characters long and with (1) uppercase letter and (1) number.');
                    isValid = false;
                } else if (!CheckPassword(newPass)) {
                    messages.push('New Password must contain at least (1) uppercase letter and (1) number.');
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
            var isFL;
            if (userFL.toLowerCase() == 'true') {
                isFL = true;
            } else {
                isFL = false;
            }

            this.IsFirstLogin = isFL;
        }
    });

    function CheckPassword(val) {
        var pattern = /[A-Z].*\d|\d.*[A-Z]/;

        return pattern.test(val);
    }


})