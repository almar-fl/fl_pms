$(function () {
    window.model = new Vue({
        el: '#agentKitManagement',
        data: {
            List: [],
            SelectedItem: {}
        },
        methods: {
            GetList: function () {
                var model = this.$data;
                var code = "AGENT_KIT";

                axios.get('../../api/AppConfig/GetActiveFileAttachments?code=' + code)
                    .then(response => {
                        model.List = response.data;
                    });
            },
            DownloadFile: function () {
                var item = this.SelectedItem;
                window.location = '/File/DownloadFileAttachment?id=' + item.Id;
                if (Metro.dialog.isOpen('#confirmDownloadDialog')) {
                    Metro.dialog.close('#confirmDownloadDialog')
                }
                //this.SelectedItem = {};
            },
            OpenFile: function (item) {
                this.SelectedItem = item;
                var filePath = '../../FileStash/Attachments/' + item.FileName;
                this.SelectedItem.ImagePath = filePath;

                if (item.IsVideoFile) {
                    var video = $('#videoPlayer').data('video');

                    video.play(filePath);

                    $('#videoPlayer').siblings('.controls').children().last().click();

                }

                Metro.dialog.open('#viewItemDialog');
            },
            ConfirmDownload: function (item) {
                this.SelectedItem = item;
                Metro.dialog.open('#confirmDownloadDialog');
            },
            CloseViewItem: function () {

                var item = this.SelectedItem;

                if (item.IsVideoFile) {
                    var video = $('#videoPlayer').data('video');
                    video.stop()
                }

                this.SelectedItem = {};
                Metro.dialog.close('#viewItemDialog');
            },
            CloseConfirmDialog: function () {
                this.SelectedItem = {};
                Metro.dialog.close('#confirmDownloadDialog');
            }
        },
        mounted: function () {
            Metro.init()
            this.GetList();
        }


    })
    window.vm = model;
})