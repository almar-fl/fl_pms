

$(function () {
    window.model = new Vue({
        el: '#announcementManagement',
        components: {
            // Use the <ckeditor> component in this view.
            ckeditor: CKEditor.component
        },
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            },
            AnnouncementData: {
                Id: undefined,
                Description: '',
                Name: '',
                IsActive: false
            },
            CkeditorData: {
                editor: ClassicEditor,
               
                editorConfig: {
                    toolbar: [
                        'imageupload', '|', 'heading', '|', 'fontFamily', 'fontSize', '|', 'bold',
                        'italic',
                        'blockQuote', 'link',
                        'alignment', 'numberedList', 'bulletedList', 'insertTable',
                        'mergeTableCells', 'undo', 'redo', 
                    ]
                },
                
            },
            IsEdit: false
        },
        methods: {
            GetList: function () {
                var model = this.$data;

                return axios.post('../../api/AppConfig/GetAnnouncementList', this.TableFilterModel)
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
                var effectiveFrom = $('#effectiveFrom').data("calendarpicker");
                effectiveFrom.val(moment().format('L'));

                var effectiveTo = $('#effectiveTo').data("calendarpicker");
                effectiveTo.val(moment().format('L'));

                Metro.dialog.open('#announcementDialog');
            },
            EditItem: function (item) {
                this.ClearData(false);
                this.IsEdit = true;
                var model = this;
                axios.get('../../api/AppConfig/GetAnnouncementById?id=' + item.Id)
                    .then(response => {
                        model.AnnouncementData = response.data;
                        $('#effectiveFrom').data("calendarpicker").val(moment(response.data.EffectiveFrom).format('L'));
                        $('#effectiveTo').data("calendarpicker").val(moment(response.data.EffectiveTo).format('L'));
                        Metro.dialog.open('#announcementDialog');
                    });
            },
            ClearData: function (isClose) {
                this.IsEdit = false;

                this.AnnouncementData = {
                    Id: undefined,
                    Description: '',
                    Name: '',
                    IsActive: false
                }

                var effectiveFrom = $('#effectiveFrom').data("calendarpicker");
                effectiveFrom.val(moment().format('L'));

                var effectiveTo = $('#effectiveTo').data("calendarpicker");
                effectiveTo.val(moment().format('L'));

                if (isClose) {
                    Metro.dialog.close('#announcementDialog');
                }
            },
            Save: function () {
                var param = this.AnnouncementData;
                var effectiveFrom = $('#effectiveFrom').data('calendarpicker').val();
                var effectiveTo = $('#effectiveTo').data('calendarpicker').val();
                param.EffectiveFrom = moment(effectiveFrom).format('L');
                param.EffectiveTo = moment(effectiveTo).format('L');

                if (app.ValidateForm('#announcementForm')) {
                  
                    axios.post(this.IsEdit ? '../../api/AppConfig/EditAnnouncement' : '../../api/AppConfig/CreateAnnouncement', param)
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