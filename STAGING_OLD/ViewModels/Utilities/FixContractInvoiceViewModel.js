(function (app, $) {

    $(function () {
        var viewModel = {};
        viewModel = new ImportORViewModel();

        //#region Main Model
        ko.attach('UploadModel', viewModel.UploadModel);
        //#endregion        

        viewModel.Init();
    });

    $('#progressBar').hide();
    $('#excelErrorBody').hide();
    $('#start-import').hide();

    $('#start-import').on('click', function () {
        startImport(filePath);
    });

    //#region -- Variable Declaration --
    var fileName = '';
    var isCompleted = false;
    var interval = null;
    var message = $('#Message');
    var percent;
    var filePath;
    var uploadOngoing = false;
    //#endregion

    var csrfToken = $("input[name='__RequestVerificationToken']").val();
    Dropzone.options.dropzoneForm = {
        clickable: "#start-upload",
        previewsContainer: "#previews",
        createImageThumbnails: false,
        headers: {
            __RequestVerificationToken: csrfToken
        },
        uploadMultiple: false,
        init: function () {
            this.on("sending", function (file, xhr, formData) {
                $('#progressBar').show();
                $(message).append('<div class="alert alert-info text-center" role="alert"><strong>Uploading Excel....</strong></div>');
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                formData.append('module', "FixContractInvoice");
                uploadOngoing = true;
            });
            this.on("complete", function (data) {
                var res = JSON.parse(data.xhr.responseText);
                fileName = res.fileName;
                filePath = res.filePath;
                $('#Message').empty();
                $('#start-import').show();
                uploadOngoing = true;
            });

            this.on("totaluploadprogress", function (progress) {
                document.querySelector(".progress-bar").style.width = progress.toFixed(2) + "%";
                $('#totalProgress').text(progress.toFixed(2) + "%");
            });
        }
    };

    function startImport(obj) {
        $('#start-import').hide();
        $('#closeButton').hide();
        app.utils.ajax({
            url: '../Private/ImportExcel',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { filePath: obj, module: "FixContractInvoice" },
        }, function (data) {

            if (data.IsSuccess) {
                $('.progress-bar').removeClass('progress-bar-warning').addClass('progress-bar-success');
                //checkImportStatus();
            }

        });
    }


    var ImportORViewModel = function () {
        var self = this;

        self.UploadModel = {
            ImportTypes: ko.observableArray([
                { Text: "Import OR", Value: "ImportOR" },
                { Text: "Import CM", Value: "ImportCM" },
                { Text: "Agent", Value: "ImportAgent" },
                { Text: "Prospect", Value: "ImportProspect" }
            ]),
            ImportType: ko.observable(),
            IsImportOR: ko.observable(false),
            Close: function () {
                CloseImportDialog();
            },
            DownloadExcelTemplate: function () {
                DownloadTemplate();
            }

        };

        self.UploadModel.ImportType.subscribe(function (val) {
            moduleName = val;
            if (val == 'ImportOR') {
                self.UploadModel.IsImportOR(true)
            } else {
                self.UploadModel.IsImportOR(false)
            }
        })

        self.Init = function () {
            moduleName = self.UploadModel.ImportType();
        }

        function CloseImportDialog(obj) {
            if (!obj) {
                $('.progress-bar').removeClass('progress-bar-success').addClass('progress-bar-info');
                $('#progressBar').hide();
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                $(message).empty();
            }
        }

        function DownloadTemplate() {
            window.location = '../Private/DownloadDailyTurnIn';
        }
    };

})(this.app, jQuery);