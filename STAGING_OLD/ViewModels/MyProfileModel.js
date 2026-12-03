$(function () {

    var model = new Vue({
        el: '#MyProfileModels',
        data: {
            FirstName: '',
            ConfirmPassword: '',
            ResultMessage: {
                Messages: [],
                IsSuccessful: false
            }
        },
        methods: {

            MyProfileVal: function () {
                var Fname = this.FirstName

                var messages = [];
                var isValid = true;

                if (!app.stringNotNullorEmpty(Fname)) {
                    messages.push('First name is required.');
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

