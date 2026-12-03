$(function () {
    var model = new Vue({
        el: '#contactModel',
        data: {
            ContactUs: {
                Name: '',
                Email: '',
                ContactNo: '',
                Message: ''
            },
            ErrorModel: {
                Name: '',
                Email: '',
                ContactNo: '',
                Message: ''
            }

        },
        methods: {
            SendInquiry: function () {
                var isValid = true;

                if (!app.stringNotNullorEmpty(this.ContactUs.Name)) {
                    this.ErrorModel.Name = 'Name field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.Name = '';
                }

                if (app.stringNotNullorEmpty(this.ContactUs.Email) && !this.validEmail(this.ContactUs.Email)) {
                    this.ErrorModel.Email = 'Email format is not valid.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.Email = '';
                }

                if (!app.stringNotNullorEmpty(this.ContactUs.ContactNo)) {
                    this.ErrorModel.ContactNo = 'Contact no field is required.';
                    isValid = false;
                }
                else {
                    this.ErrorModel.ContactNo = '';
                }
                if (!app.stringNotNullorEmpty(this.ContactUs.Message)) {
                    this.ErrorModel.Message = 'Message field is required.';
                    this.IsValid = false;
                }
                else {
                    this.ErrorModel.Message = '';
                }

                if (isValid) {
                    var param = {
                        Name: $('#name').val(),
                        Email: $('#email').val(),
                        ContactNo: $('#contactNo').val(),
                        Message: $('#message').val(),
                    }

                    axios.post('../../api/Transaction/SendInquiry', param)
                        .then(response => {
                            if (response.data.IsSuccessful) {
                                $('#notify-success').slideDown();
                                this.ClearValues();
                            }
                            else {
                                $('#notify-error').slideDown();
                                this.ClearValues();
                            }
                        });
                }
            },
            validEmail: function (email) {
                var re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                return re.test(email);
            },
            ClearValues: function () {
                this.ContactUs = {
                    Name: '',
                    Email: '',
                    ContactNo: '',
                    Message: ''
                };
            },
        },
        mounted: function () {
        }
    });




})