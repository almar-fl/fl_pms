$(function () {

    var model = new Vue({
        el: '#houserModel',
        data: {
            Id: 0,
            FirstName: '',
            MiddleName: '',
            LastName: '',
            EmailAddress: '',
            Username: '',
            PasswordHash: '',
            IsActive: 0,
            true: 1,
            false: 0,
            List: []
        },
        methods: {
            GetList: function () {
                axios.get('../../api/Administration/GetListHOUser')
                    .then(response => {
                        (app.notNullOrUndefined(response.data))
                        this.List = response.data;
                    });
            },
            AddNew: function () {
                $('#houser-modal').modal()
                this.Id = 0;
                this.FirstName = '';
                this.MiddleName = '';
                this.LastName = '';
                this.EmailAddress = '';
                this.Username = '';
                this.PasswordHash = '';
                this.IsActive = 0;

            },
            Edit: function (id) {
                console.log(id);

                axios.get('../../api/Administration/GetByHOUserId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Id = response.data.Id;
                            this.FirstName = response.data.FirstName;
                            this.MiddleName = response.data.MiddleName;
                            this.LastName = response.data.LastName;
                            this.EmailAddress = response.data.EmailAddress;
                            this.Username = response.data.Username;
                            this.PasswordHash = response.data.PasswordHash;
                            this.IsActive = response.data.IsActive;
                            $('#houser-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByHouserId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    FirstName : this.FirstName,
                    MiddleName : this.MiddleName,
                    LastName : this.LastName,
                    EmailAddress : this.EmailAddress,
                    Username : this.Username,
                    PasswordHash: this.PasswordHash,
                    IsActive: this.IsActive
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateHOUser' : '../../api/Administration/EditHOUser', param)
                    .then(response => {
                        if (response.data.IsSuccessful) {
                            alert(response.data.Messages[0]);
                            this.GetList();
                            this.ClearValues();
                        } else {
                            alert(response.data.Messages[0]);
                        }
                    });
            },
            ClearValues: function () {
                this.Id = 0;
                this.FirstName = '';
                this.MiddleName = '';
                this.LastName = '';
                this.EmailAddress = '';
                this.Username = '';
                this.PasswordHash = '';
                this.IsActive = 0;
                $('#houser-modal').modal('hide')

            }
        },
        mounted: function () {
            this.GetList();
        }
    });

})