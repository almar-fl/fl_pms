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
        app.utils.turnOnBlocker('Importing Data from Excel File...');

        setTimeout(function () {
            startImport(filePath);
        }, 2000);
    });

    //#region -- Variable Declaration --
    var fileName = '';
    var isCompleted = false;
    var interval = null;
    var message = $('#Message');
    var percent;
    var filePath;
    var uploadOngoing = false;
    var moduleName = "ImportOR"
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
                app.utils.turnOnBlocker("Validating Excel File...");

                $('#progressBar').show();
                $(message).append('<div class="alert alert-info text-center" role="alert"><strong>Uploading Excel...</strong></div>');
                $('#excelErrorBody').hide();
                $('#errortbody').empty();
                formData.append('module', moduleName);
                uploadOngoing = true;
            });
            this.on("complete", function (data) {
                var res = JSON.parse(data.xhr.responseText);
                fileName = res.fileName;
                filePath = res.filePath;
                $(message).empty();
                $('.progress-bar').removeClass('progress-bar-info').addClass('progress-bar-warning');
                $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validating Excel...</strong></div>');

                startValidation(filePath);
                
                //checkValidation(fileName);
                uploadOngoing = true;
            });

            this.on("totaluploadprogress", function (progress) {
                document.querySelector(".progress-bar").style.width = progress.toFixed(2) + "%";
                $('#totalProgress').text(progress.toFixed(2) + "%");
            });
        }
    };



    function checkValidation(name) {

        var next = false;
        app.utils.ajax({
            url: '../Private/CheckORValidation',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: name },
        }, function (data) {


            percent = data.NumberOfItems == 0 ? 0 : ((data.RowsCompleted * 100) / data.NumberOfItems).toFixed(2);
            document.querySelector(".progress-bar").style.width = percent + "%";
            $('.progress-bar').prop('aria-valuenow', percent);
            $('#totalProgress').text(percent + "%");

            $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validating Excel.</strong> ' + data.Message + ' </div>');
            if ((data.IsCompleted && data.IsSuccess)) {
                $(message).empty();
                $('#Message').append('<span class="col-lg-12 col-sm-12 col-md-12 text-center">' + data.Message + '</span><br /><div class="alert alert-warning text-center" role="alert">Validation Complete. Do you want to continue importing?</div>');
                $('#start-import').show();
                $('#closeButton').show();
                next = false;

            } else if (data.IsCompleted && !data.IsSuccess) {

                GetValidationErrors(name);
                $('#start-upload').show();
                $('#closeButton').show();
                next = false;
            } else {
                next = true;
            }
        });
        if (next) {
            checkValidation(fileName);
        }
    }

    function startValidation(obj) {

        app.utils.ajax({
            url: '../Private/ValidateExcelFile',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { filePath: obj, module: moduleName },
        }, function (data) {
            $(message).empty();
            app.utils.turnOffBlocker();

            if (data.IsSuccessful) {
                $(message).append('<div class="alert alert-warning text-center" role="alert">Validation Completed and no errors were found. Do you want to continue importing?</div>');
                $('#start-import').show();
                $('#closeButton').show();
            } else {
                $('#progressBar').hide();
                $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validation Completed!</strong>. There are validation errors detected in your file.</div>');
                var mapItem = $.map(data.ImportResults, function (item) {
                    return result = {
                        RowNumber: item.RowNumber,
                        Message: item.Message
                    };
                });
                var dataArr = sortResults(mapItem, 'RowNumber', true);

                $.each(dataArr, function (index, value) {
                    $('#errortbody').append('<tr><td>' + value.RowNumber + '</td><td>' + value.Message + '</td></tr>');
                });
                $('#excelErrorBody').show();
                $('#start-upload').show();
                $('#closeButton').show();
            }
        });
    }

    function GetValidationErrors(obj) {
        app.utils.ajax({
            url: '../../api/Reference/GetExcelValidationErrors',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: obj },
        }, function (data) {
            $('#progressBar').hide();

            $(message).html('<div class="alert alert-warning text-center" role="alert"><strong>Validation Complete!</strong>. Errors detected.</div>');
            var mapItem = $.map(data, function (item) {
                return result = {
                    RowNumber: item.RowNumber,
                    Message: item.Message
                };
            });
            var dataArr = sortResults(mapItem, 'RowNumber', true);

            $.each(dataArr, function (index, value) {

                $('#errortbody').append('<tr><td>' + value.RowNumber + '</td><td>' + value.Message + '</td></tr>');

            });
            $('#excelErrorBody').show();

        });
    }

    function startImport(obj) {
        $('#start-import').hide();
        $('#closeButton').hide();

        app.utils.ajax({
            url: '../Private/ImportExcelFile',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { filePath: obj, module: moduleName },
        }, function (data) {
            app.utils.turnOffBlocker();
            $('.progress-bar').removeClass('progress-bar-warning').addClass('progress-bar-success');
        });
    }

    function checkImportStatus(name) {
        var next = false;
        app.utils.ajax({
            url: '../Private/CheckImport',
            type: 'GET',
            async: false,
            dataType: 'json',
            data: { fileName: name },
        }, function (data) {

            percent = data.NumberOfItems == 0 ? 0 : ((data.RowsCompleted * 100) / data.NumberOfItems).toFixed(2);

            document.querySelector(".progress-bar").style.width = percent + "%";

            $('.progress-bar').prop('aria-valuenow', percent);

            $('#totalProgress').text(percent + "%");

            $('#Message').html('<div class="alert alert-success text-center" role="alert"><strong>Importing Excel.</strong> ' + data.Message + ' </div>');

            if ((data.IsCompleted && data.IsSuccess)) {

                $('#Message').html('<span class="col-lg-12 col-sm-12 col-md-12 text-center">' + data.Message + '</span><br /><div class="alert alert-success text-center" role="alert"><strong>Import Successful!</strong></div>');
                $('#start-import').hide();
                $('#start-upload').show();
                $('#closeButton').show();

                next = false;
                uploadOngoing = false;
            } else {
                next = true;
            }


        });
        if (next) {

            checkImportStatus(fileName);

        }
    }

    function sortResults(arr, prop, asc) {
        arr = arr.sort(function (a, b) {
            if (asc) return (a[prop] > b[prop]) ? 1 : ((a[prop] < b[prop]) ? -1 : 0);
            else return (b[prop] > a[prop]) ? 1 : ((b[prop] < a[prop]) ? -1 : 0);
        });
        return arr;
    }

    var ImportORViewModel = function () {
        var self = this;

        self.UploadModel = {
            ImportTypes: ko.observableArray([
                { Text: "Import OR", Value: "ImportOR" },
                { Text: "Import CM", Value: "ImportCM" },
                { Text: "Agent", Value: "ImportAgent" },
                { Text: "Prospect", Value: "ImportProspect" },
                { Text: "Certificate of Ownership (CO)", Value: "CO" },
            ]),
            ImportType: ko.observable(),
            IsImportOR: ko.observable(false),
            Close: function () {
                CloseImportDialog();
            },
            DownloadExcelTemplate: function () {
                DownloadTemplate();
            },
            UploadValidation: ko.observableArray([]),
            ClearUpload: function () {
                DeleteDropzone();
               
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

            Dropzone.options.coUpload = {
                clickable: false,
                previewsContainer: null,
                createImageThumbnails: false,
                maxFiles: 50,
                acceptedFiles: 'application/pdf',
                headers: {
                    __RequestVerificationToken: csrfToken
                },
                uploadMultiple: true,
                init: function () {
                    this.on("error", function (file, errormessage, xhr) {
                        if (app.utils.notNullOrUndefined(file)) {
                            self.UploadModel.UploadValidation.push({
                                FileName: file.name,
                                Message: 'Incorrect File format. Allowed file format for upload is PDF only.',
                                IsSuccessful: false
                            })
                        }
                    });

                    this.on('successmultiple', function (fileResult, serverResponse) {
                        $.each(serverResponse, function (i, v) {

                            if (!v.IsSuccessful) {
                                var file = fileResult[i];

                                $.each(file.previewElement.classList, function (index, val) {
                                    if (val == 'dz-success') {
                                        file.previewElement.classList.add('dz-error');
                                    }
                                });
                            }

                            self.UploadModel.UploadValidation.push({
                                FileName: v.FileName,
                                Message: v.Message,
                                IsSuccessful: v.IsSuccessful
                            })
                        })
                    })
                }
            };

        }

        function DeleteDropzone() {
            Dropzone.forElement('#coUpload').removeAllFiles(true);
            self.UploadModel.UploadValidation([]);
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