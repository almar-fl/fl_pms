
$(function () {

    window.model = new Vue({
        el: '#updateLotManagement',
        data: {
            MapList: [],
            UploadList: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                Project: '',
                PhaseId: ''
            },
            ResultCounter: {
                availCount: 0,
                reservedCount: 0,
                bookedCount: 0,
                holdCount: 0,
                onlineCount: 0,
                totalUploadCount:0
            },
            IsJobVissible: false,
            ErrorCount: 0,
            TotalCount: 0,
            foundFile: false,
            successUpload: false,
            IsValidated: false,
            errorClass: 'bg-red',
            proj:''
        },
        computed: {
            isDisabled: function () {
                return !this.IsValidated;
            }
        },
        methods: {
            GetPMSProjects: function () {
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        var selectVal = {};
                        $.each(response.data, function (i, v) {
                            selectVal[v.Code] = v.Code;
                        })
                        var select = $('#projects').data('select');
                        select.data(selectVal);

                        var select2 = $('#projectsForUploading').data('select')

                        select2.data(selectVal);
                    });
            },       
            GetList: function () {
                var model = this.$data;
                this.TableFilterModel.Project = $('#projects').val();
                //this.TableFilterModel.PhaseId = $('#phaseList').val();
                //console.log($('#phaseList').val());
                return axios.post('../../api/MapMapping/GetSectorMapList', this.TableFilterModel)
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            model.MapList = response.data.Data;
                            model.TableFilterModel.PageIndex = response.data.PageIndex;
                            model.TableFilterModel.TotalRows = response.data.TotalRows;
                            model.MapList.forEach(function (mapData) {
                                response.data.statusCounter.forEach(function (e) {
                                    if (mapData.SecId == e.SectorId) {
                                        mapData.availCount = e.CountAvail;
                                        mapData.bookedCount = e.CountBooked;
                                        mapData.holdCount = e.CountHold;
                                        mapData.reservedCount = e.CountReserved;
                                        mapData.reservedOCount = e.CountReservedOnline;
                                        mapData.totalSec = e.CountSector;
                                    }
                                });
                            });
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
            Cancel: function () {
                window.model.foundFile = false;
                $('#files').val('');
                window.model.UploadList = [];
                Metro.dialog.close('#LotUpdaterdialog');
            },
            Save: function () {

                var project = window.model.proj;

                return axios.post('/LotStatus/RunJob', { proj: project })
                    .then(function (response) {
                        console.log(response.data.jobRunning);
                        window.model.Clear(true);
                    });
            },
            Clear: function (IsClearing) {
                if (IsClearing) {
                    this.IsJobVissible = !IsClearing;
                    Metro.dialog.close('#LotUpdaterdialog');
                }
            },
            AddItem: function () {
                window.model.successUpload = false;
                Metro.dialog.open('#LotUpdaterdialog');
            },
        },
        mounted: function () {
            Metro.init();
            this.GetPMSProjects();
            //GetList();
            //Metro.dialog.close('#myProfileDialog');

            //$('#myProfileDialog').hide();
        }
    });
    window.vm = model;

    $('#projects').change(function () {
        var val = $(this).val();
        if (val != "-") {
            //window.model.GetPMSPhases(val);
            window.model.GetList();
        }
        //selectedSector = "";
    });

    $('#projectsForUploading').change(function () {
        var val = $(this).val();
        if (val != "-") {
            window.model.proj = val;
        }
    });

    var X = XLSX;
    function uploadFile(fileSelected) {
        //var files = e.target.files;
        var f = fileSelected;
        {
            var reader = new FileReader();
            var name = f.name;
            reader.onload = function (e) {
                var data = e.target.result;
                var workbook = XLSX.read(data, { type: 'binary' });
                var result = {};
                workbook.SheetNames.forEach(function (sheetName) {
                    var roa = X.utils.sheet_to_row_object_array(workbook.Sheets[sheetName], {
                        raw: false
                    });
                    if (roa.length > 0) {
                        result[sheetName] = roa;
                    }
                });               
                var output = JSON.stringify(result);
                var projCode = $('#projectsForUploading').val();


                //console.log(output);
                jQuery.ajax({
                    type: "POST",
                    url: '../../api/MapMapping/DataUpload',
                    dataType: "json",
                    data: {
                        dataToUpload: output,
                        projectCode: projCode
                    },
                    success: function (result) {

                        //var out = JSON.stringify(result.records);
                        if (result.errMessage == "") {
                            alert("Upload file successfully");
                            window.model.IsJobVissible = true;
                            window.model.successUpload = true;
                            //window.model.foundFile = false;
                            //$("#tblPreview tr").remove();

                            window.model.UploadList = [];
                            $('#files').val('');
                            window.model.IsValidated = false;
                            window.model.foundFile = false;

                            var val = $('#projects').val();
                            if (val == projCode) {
                                //window.model.GetPMSPhases(val);
                                window.model.GetList();
                            }
                        }
                        else {

                            alert(result.errMessage);
                        }

                        model.ResultCounter.availCount = result.availCounts;
                        model.ResultCounter.bookedCount = result.bookedCount;
                        model.ResultCounter.reservedCount = result.reservedCount;
                        model.ResultCounter.holdCount = result.holdCount;
                        model.ResultCounter.onlineCount = result.onlineCount;
                        model.ResultCounter.totalUploadCount = result.uploadCount; 
                    }
                });
            }
            reader.readAsBinaryString(f);
        }
    }

    var fileUploader = document.getElementById('files');
    var XX = XLSX;
    function FileChange(e) {
        var files = e.target.files;
        var f = files[0];
        {
            var reader = new FileReader();
            var name = f.name;
            reader.onload = function (e) {
                var data = e.target.result;
                var workbook = XLSX.read(data, { type: 'binary' });
                var result = {};
                workbook.SheetNames.forEach(function (sheetName) {
                    var roa = XX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName], {
                        raw: false
                    });
                    if (roa.length > 0) {
                        result[sheetName] = roa;
                    }
                });
                var output = JSON.stringify(result);
                var projCode = $('#projectsForUploading').val();

                //console.log(output);
                jQuery.ajax({
                    type: "POST",
                    url: '/LotStatus/DataUpload',
                    dataType: "json",
                    data: {
                        dataToUpload: output,
                        projectCode: projCode
                    },
                    success: function (result) {
                        if (result.records != undefined && result.records != null) {
                            window.model.UploadList = result.records;

                            window.model.ErrorCount = result.totalErr;
                            window.model.TotalCount = result.totalUploaded;

                            if (result.totalErr > 0) {
                                window.model.IsValidated = false;
                            }
                            else {
                                window.model.IsValidated = true;
                            }
                            window.model.foundFile = true;
                            console.log(result.totalErr);

                            //if (result.errDescripRecord != null) {
                            //    console.log(JSON.stringify(result.errDescripRecord, 1, 1));
                            //}
                        }
                    }
                });
            }
            reader.readAsBinaryString(f);
        }
    }

    if (fileUploader.addEventListener)
        fileUploader.addEventListener('change', FileChange, false);

    $('#btnUploader').click(function () {
        var fileUpload = document.getElementById('files');

        if ($('#projectsForUploading').val() != "-") {
            if (!fileUpload.files[0]) {
                alert("Please select a file before clicking 'Load'");
            }
            else {
                var file = fileUpload.files[0];
                uploadFile(file);
                console.log("Upload running.");
            }
        }
        else {
            alert("Please select project first.");
        }

     
    });
});