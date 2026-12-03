$(function () {
    var model = new Vue({
        el: '#forgotPasswordForm',
        data: {
            Username: '',
            SecurityAnswer: '',
            ProjectCode: ''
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

                        var select = $('#securityQuestions').data('select');
                        select.data(selectVal);
                    });
            },
            ForgotPassword: function () {

                if (app.ValidateForm('#fpForm')) {
                    var param = {
                        Username: this.Username,
                        SecurityAnswer: this.SecurityAnswer,
                        ProjectCode: this.ProjectCode
                    }

                    param.SecurityQuestion = $('#securityQuestions').val(),
                        console.log(param);

                    axios.post('../../api/Account/ChangePassword', param)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Forgot Password Successful' : 'Forgot Password Failed', response.data.Messages);

                            if (response.data.IsSuccessful) {

                                Metro.dialog.close('#forgotPasswordDialog');
                            }
                        });
                }
            }
        }
    })
    window.model = model;
})