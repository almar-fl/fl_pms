$(function () {

    var model = new Vue({
        el: '#cusomterLocationModel',
        data: {
            Username: '',
            FirstName: '',
            LastName: '',
            MobileNo: '',
            DateOfBirth: '',
            ErrorModel: {
                Username: '',
            },
            ResultMessage: {
                IsSuccessful: false,
                Message: ''
            },
            Projects: [],
            IsSearch: true,
        },
        methods: {
            ClearValues: function () {
                this.Username = '';
                this.IsSearch = true;

                this.ErrorModel = {
                    Username: '',
                    Message: ''
                };

                this.ResultMessage = {
                    IsSuccessful: false,
                    Message: ''
                }

                this.Projects = [];
            },
            ClearInfo: function () {
                this.FirstName = '';
                this.LastName = '';
                this.MobileNo = '';
                this.DateOfBirth = '';
                this.Projects = [];
            },
            Save: function () {
                var selectedProjects = [];
                $.each(this.Projects, function (i, v) {
                    if (v.IsChecked) {
                        selectedProjects.push(v.Code);
                    }
                });

                var param = {
                    Username: this.Username,
                    ProjectCodes: selectedProjects.length > 0 ? selectedProjects.join(",") : ''
                };

                axios.post('../../api/Administration/SaveCustomerLocation', param)
                    .then(response => {
                        $('#notify').slideDown();
                        this.ResultMessage.IsSuccessful = response.data.IsSuccessful;
                        this.ResultMessage.Message = response.data.Messages[0];
                        if (response.data.IsSuccessful) {
                            this.IsSearch = true;
                        }
                    });

            },
            Search: function () {
                var result = true;
                var errorModel = this.ErrorModel;
                this.ClearInfo();

                if (!app.stringNotNullorEmpty(this.Username)) {
                    errorModel.Username = 'Username is required.';
                    result = false;
                } else {
                    errorModel.Username = '';
                }

                if (result) {
                    axios.get('../../api/Administration/GetCustomerByUsername?username=' + this.Username)
                        .then(response => {

                            if (app.notNullOrUndefined(response.data)) {
                                this.IsSearch = false;
                                var customer = response.data.Customer;
                                console.log(customer);
                                this.FirstName = customer.FirstName;
                                this.LastName = customer.LastName;
                                this.MobileNo = customer.MobileNumber;
                                this.DateOfBirth = moment(customer.Birthdate).format('L');
                                this.Projects = response.data.PMSProjects;
                            } else {
                                this.IsSearch = true;
                                this.ResultMessage.IsSuccessful = false;
                                this.ResultMessage.Message = "Customer was not found in our records.";
                                $('#notify').slideDown();

                            }
                        });
                }

            },

        }
    });


})