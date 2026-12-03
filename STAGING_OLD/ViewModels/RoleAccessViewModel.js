$(function () {

    var model = new Vue({
        el: '#referenceTypeModel',
        data: {
            Id: 0,
            Code: '',
            Name: '',
            List: []
        },
        methods: {
            GetList: function () {
                axios.get('../../api/Administration/GetListReferenceType')
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.List = response.data;
                        }
                    });
            },
            GetById: function (id) {
                axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Id = response.data.Id;

                        }
                    });
            },
            AddNew: function () {
                $('#referencetype-modal').modal()
                this.Id = 0;
                this.Code = '';
                this.Name = '';

            },
            Edit: function (id) {
                axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Code = response.data.Code;
                            this.Name = response.data.Name;
                            this.Id = response.data.Id;
                            $('#referencetype-modal').modal()
                        }
                    });
            },
            Delete: function (id) {
                if (axios.get('../../api/Administration/GetByReferenceTypeId?id=' + id)) {
                    alert('Deleted successfully')
                }
                else {
                    alert('Not successful')
                }
            },
            Save: function () {
                var param = {
                    Id: this.Id,
                    Code: this.Code,
                    Name: this.Name
                };

                axios.post(param.Id == 0 ? '../../api/Administration/CreateReferenceType' : '../../api/Administration/EditReferenceType', param)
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
                this.Code = '';
                this.Name = '';
                $('#referencetype-modal').modal('hide')

            }
        },
        mounted: function () {
            this.GetList();
        }
    });

})