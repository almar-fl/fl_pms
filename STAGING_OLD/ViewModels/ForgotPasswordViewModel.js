$(function () {

    var model = new Vue({
        el: '#forgotPasswordModel',
        data: {
            EmailAddress: '',
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            }
        },
        methods: {
            ResetPassword: function () {
                var isValid = true;
                var messages = [];
                if (!app.stringNotNullorEmpty(this.EmailAddress)) {
                    isValid = false;
                    messages.push('Email Address is required.');
                } else if (!ValidateEmail(this.EmailAddress)) {
                    isValid = false;
                    messages.push('Email Address is not in correct format.');
                }

                this.ResultMessage.Messages = messages;

                if (isValid) {
                    this.ResultMessage.Messages = [];
                    var param = {
                        EmailAddress: this.EmailAddress
                    };

                    axios.post('../../api/Transaction/ForgotPassword', param)
                        .then(response => {
                            this.ResultMessage.Messages = response.data.Messages;
                            this.ResultMessage.IsSuccessful = response.data.IsSuccessful;

                            if (response.data.IsSuccessful) {
                                this.EmailAddress = '';
                            }
                        });
                    
                }
                
            },
            SampleGet: function () {
                axios.get(url)
                    .then(response => {

                    });
            }
        },
        mounted: function () {

        }
    });

    function ValidateEmail(mail) {
        if (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(mail)) {
            return true;
        }
        return false;
    }
})