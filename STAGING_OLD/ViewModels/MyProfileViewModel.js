var MyProfileForm = function () {
    var self = this;

    var model = new Vue({
        el: '#myProfileDialog',
        data: {
            UserData: {
                FirstName: '',
                MiddleName: '',
                LastName: '',
                Password: '',
                ConfirmPassword: '',
                SecurityAnswer: '',
                IsFirstLogIn: false
            }
        },
        methods: {
            GetSecurityQuestions: function () {
                var code = 'SECURITY_QUESTION';

                axios.get('../../api/AppConfig/GetReferenceByTypeCode?code=' + code)
                    .then(response => {

                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Id] = v.Name;
                        })

                        var select = $('#profileSecurityQuestions').data('select');
                        select.data(selectVal);
                    });
            },
            Save: function (isChangePassword) {

                //if (ValidateProfile(isChangePassword)) {
                    
                    var param = {
                        Password: this.UserData.Password,
                        SecurityAnswer: this.UserData.SecurityAnswer,
                        SecurityQuestionId: $('#profileSecurityQuestions').val(),
                        IsEditProfile: true
                    }

                    var url = '../../api/Account/ChangePassword';
                    if (!isChangePassword) {
                        url = '../../api/Account/ChangeSecurityInfo';
                    }
                    axios.post(url, param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Update Profile Successful' : 'Update Profile Failed', response.data.Messages);

                            if (response.data.IsSuccessful) {

                                if (this.UserData.IsFirstLogIn) {
                                    $('#logOutLink').click();
                                }

                                Metro.dialog.close('#myProfileDialog');
                            }
                        });
                //}
            },
            ShowMyProfile: function () {
                var model = this;
                axios.all([
                    model.GetSecurityQuestions(),
                    axios.get('../../api/Account/GetUserByProfile')
                ])
                    .then(axios.spread(function (securityData, user) {
                        if (app.notNullOrUndefined(user)) {
                            model.UserData = user.data;
                            Metro.dialog.open('#myProfileDialog');
                        }
                    }));

            }
        }
    })

    self.ShowProfile = function () {
        model.ShowMyProfile();
    };

    self.SaveData = function (isChangePassword) {
        model.Save(isChangePassword);
    }

    function ValidateProfile(isChangePassword) {
        var validator = Metro.validator;
        validator.reset('#profileForm');

        var inputs = ['profilePassword', 'profileConfirmPassword'];
        var count = 0;

        if (!isChangePassword) {
            inputs = ['profileSecurityAnswer'];           
        } 

        $.each(inputs, function (e, v) {
            var field = $('#' + v);
            
            if (!validator.validate(field, undefined)) {
                count++;
            }
        });

        return count == 0;
    }
}


var myProfileForm = new MyProfileForm();