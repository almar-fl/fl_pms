

$(function () {
    window.model = new Vue({
        el: '#fileAttachmentManagement',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            FileData: {
                Id: undefined,
                File: undefined,
                Name: '',
                IsActive: true
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetFileAttachmentList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.List = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },
            AddItem: function () {
                this.ClearData(false);
                this.GetAttachmentTypes();

                Metro.dialog.open('#fileAttachmentDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.get('../../api/AppConfig/GetFileAttachmentById?id=' + item.Id)
                    .then(response => {
                        model.FileAttachmentData = response.data;
                        Metro.dialog.open('#fileAttachmentDialog');
                    });
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.FileData = {
                    Id: undefined,
                    File: undefined,
                    Name: '',
                    IsActive: true
                }

                var select = $('#attachmentTypes').data('select');
                select.reset();

                $('#attachedFile').val(undefined);

                if (isClose) {
                    Metro.dialog.close('#fileAttachmentDialog');
                }
            },
            SelectFile: function (event) {
                var file = event.target.files;
                if (file.length > 0) {
                    this.FileData.File = file[0];
                } else {
                    this.FileData.File = undefined;
                }

                console.log(file[0]);
            },
            GetAttachmentTypes: function () {
                var code = 'ATTACHMENT_TYPE';

                axios.get('../../api/AppConfig/GetReferenceByTypeCode?code=' + code)
                    .then(response => {
                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Id] = v.Name;
                        })

                        var select = $('#attachmentTypes').data('select');
                        select.data(selectVal);
                    });
            },
            Save: function () {
                if (app.ValidateForm('#mainForm')) {
                    var fd = new FormData();
                    if (app.notNullOrUndefined(this.FileData.File)) {
                        fd.append('fileAttachment', this.FileData.File, this.FileData.File.name);
                    }
                    fd.append('attachmentType', $('#attachmentTypes').val());
                    fd.append('id', this.FileData.Id);
                    fd.append('attachmentName', this.FileData.Name);
                    fd.append('attachmentIsActive', this.FileData.IsActive);

                    axios.post(this.IsEdit ? '../../api/AppConfig/EditFileAttachment' : '../../api/AppConfig/CreateFileAttachment', fd)
                        .then(response => {
                            appNotifier.Show(response.data.IsSuccessful ? 'success' : 'error', response.data.IsSuccessful ? 'Saving successful' : 'Saving failed', response.data.Messages);

                            if (response.data.IsSuccessful) {
                                this.GetList();
                                this.ClearData(true);
                            }
                        });
                }
            }
        },
        mounted: function () {
            Metro.init()
            this.GetList();
        }


    })
    window.vm = model;
})