(function (app, $) {



    $(function () {
        var viewModel = {};
        viewModel = new ValidPostingPeriodViewModel();

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.attach('reportDialogModel', viewModel.reportDialogModel);

        ko.attach('DownLoadModel', viewModel.DownLoadModel);
        ko.validatedObservable(viewModel.DownLoadModel);

        ko.attach('PostingPeriodModel', viewModel.PostingPeriodModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        viewModel.Init();

    });



    var ValidPostingPeriodViewModel = function () {
        var self = this;

        var isEdit = false;
        var isPostingPeriodRequestTableIsLoaded = false;
        var selectedProject = '';

        self.reportDialogModel = {
            Close: function () {
                app.dialog.close('#ReportDialog');
            }
        }
        self.IndexModel = {
            Add: function () {
                AddItem();
            },
            DownLoad: function () {
                OpenDownloadDialog();
            }
        };


        //self.requestDialogModel = {
        //    Cancel: function () {
        //        CloseRequests();
        //    }
        //}

        self.QueryModel = {
            Search: function () {
                //$('#QueryForm').collapse('hide');
                FilterTable();

            }
        };


        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'CreateNew',
                'CloseConfirmation'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            IsActive: ko.observable(true),
            Project: ko.observable(),
            Projects: ko.observableArray(),
            ApproverList: ko.observable(),
            SelectedProjects: ko.observableArray(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            },
            CreateNew: function () {
                
                SaveNew();
            },
            //CloseConfirmation: function () {
            //    app.dialog.close('#confirmationDialog');
            //}
        };

        self.DownLoadModel = {
            Projects: ko.observableArray(),
            Project: ko.observable(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            DownLoad: function () {
                DownLoad();
            },
            Cancel: function () {
                app.dialog.close('#downloadDialog');
            }
        }

        self.PostingPeriodModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'Genders',
                'AgentIsEdit',
                'CreateNew',
                'CloseConfirmation'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Message: ko.observable(),
            StringModules: ko.observable(),
            StartingDate: ko.observable(),
            EffectiveDateTo: ko.observable(),
            Requestor: ko.observable(),
            ApprovedRejectBy: ko.observable(),
            Project: ko.observable(),
            RequestStatus: ko.observable()

        }

        self.FilteredProjects = ko.computed(function () {

        });


        //#endregion

        //#region Methods

        self.Init = function () {
            InitializePostingTable();
            GetProjectsForFilter();

        }
        var selectedProj = [];

        function GetProjectsForFilter() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var projects = new Dinqyjs.Collection(data).where(function (element) {
                        return element.Code != 'HO' && element.Code != '-';
                    });

                    var projects2 = new Dinqyjs.Collection(data).where(function (element) {
                        return element.Code != '-';
                    });

                    var mapItem = $.map(projects.raw(), function (item) {

                     
                        if (!selectedProj.includes(item.Code)) {
                            return result = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: item.Code
                            };
                        }

                    });


                    var mapItem2 = $.map(projects2.raw(), function (item) {
                            return result = {
                                Text: item.Code + ' - ' + item.Description,
                                Value: item.Code
                            };
                    });

                    
                    self.DownLoadModel.Projects(mapItem2);


                    //console.log(mapItem);
                    if (mapItem.length > 0) {
                        self.MaintenanceModel.Projects(mapItem);
                    }
                    else {
                        self.MaintenanceModel.Projects([]);
                    }
                }
            });
        }

        function clearForm() {

        }

        function OpenDownloadDialog() {
            app.dialog.load('Download user(s) request', '#downloadDialog', 600);
        }

        function checkSiteCode(obj, fil) {
            return obj.Code === fil;
        }


        function DownLoad() {


            var Site = self.DownLoadModel.Project();
            var dFrom = self.DownLoadModel.DateFrom();
            var dTo = self.DownLoadModel.DateTo();

//            console.log(self.DownLoadModel.Projects());


            var SiteName = self.DownLoadModel.Projects().filter(function (x) { return x.Value === Site; })[0].Text;


            //console.log(self.DownLoadModel.Projects());
      

            app.dialog.load('Valid posting user requests.', '#ReportDialog', 1200);
            window.isLoaded = false;

            var option = {
                url: '/ReportGenerator/GeneratePostingPeriodReport',
                type: 'GET',
                data: {
                    site: Site,
                    dFrom: dFrom,
                    dTo: dTo,
                    siteName: SiteName
                }
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('.iframe').html(data);
                    checkIframeLoaded();

                }
            });

               //window.open("/Administration/DownLoadRequests", '_blank');
        }

        function AddItem() {

            app.dialog.load('Request access', '#ValidPostingMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            GetProjectsForFilter();
            isEdit = false;
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                console.log("valid");
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateValidPostingPeriod' : '../../api/Reference/CreateValidPostingPeriod',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Valid Posting Period', response.Message);
                        if (response.IsSuccess) {
                            self.PostingPeriodTable.fnReloadAjax();
                            app.dialog.close('#ValidPostingMaintenance');
                        }
                    }
                });
            }
            else {
                self.MaintenanceModel.errors.showAllMessages();
            }
        }


        function CancelAddingItem() {

            app.dialog.close('#ValidPostingMaintenance');

        }

        function CloseRequests() {

            app.dialog.close('#requestDialog');

            console.log("Close button clicked!");

        }
        //function DeleteItem(data) {
        //    if (confirm('Are you sure you want to remove ' + data.AgentId + '?')) {
        //        app.utils.ajax({
        //            url: '../../api/Reference/DeleteValidPosting',
        //            type: 'POST',
        //            async: true,
        //            data: ko.toJSON(data.ComposedId),
        //            dataType: 'json',
        //        }, function (response) {
        //            app.notification.set(response.IsSuccess ? 'success' : 'error', 'Agent Deletion', response.Message);
        //            if (response.IsSuccess) {
        //                self.AgentTable.fnReloadAjax();
        //            }

        //        });
        //    }
        //}

        function DialogApprover(data) {
            app.dialog.load('Manage approver', '#manageMap', 600);

        }

        function FilterTable() {
            self.PostingPeriodTable.fnReloadAjax();
        }

        function EditItem(data) {
            console.log(self.MaintenanceModel.SelectedProjects());
            var projCode = data.ProjectCode;
            console.log(projCode);
            app.utils.ajax({
                url: '../../api/Reference/GetValidPostingPeriod',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);

                    self.MaintenanceModel.DateFrom(app.utils.formatDate(data.DateFrom));
                    self.MaintenanceModel.DateTo(app.utils.formatDate(data.DateTo));

              
                        self.MaintenanceModel.Projects.removeAll();
              

                        var result = {
                            Text: projCode,
                            Value: projCode
                        };
                        self.MaintenanceModel.Projects.push(result);

                    self.MaintenanceModel.Project(data.Project.Id + '_' + data.Project.Key);

                   app.dialog.load('Edit', '#ValidPostingMaintenance', 600);
                    isEdit = true;
                }
            });


        }


        function ApproveRequest(data) {
            
            var model = { "Id": data.Id, "Key": data.Key, "RequestStatus": data.ActionMessage, "Project": data.ProjectCode };

            console.log(model);
            app.utils.ajax({
                url: '../../api/Reference/ApprovePostingPeriod',
                type: 'POST',
                async: true,
                data: JSON.stringify(model),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving posting Period Request', response.Message);
                    if (response.IsSuccess) {
                        self.PostingPeriodTableRequest.fnReloadAjax();
                        //app.dialog.close('#postingPeriodMaintenance');
                    }
                }
                //app.module.shared.IsAdding(false);
            });
       
        }

        function ShowRequest(data) {

            //console.log(data);

            app.dialog.load('User(s) Request', '#accountMap', 1400);

            if (!isPostingPeriodRequestTableIsLoaded) {
                InitializeRequestPostingTable();
                isPostingPeriodRequestTableIsLoaded = true;
            }
            else {
                self.PostingPeriodTableRequest.fnReloadAjax();
            }

        }

        function InitializeRequestPostingTable() {

            self.PostingPeriodTableRequest = $('#PostingPeriodRequestTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetPostingPeriodTableByFilter',
                aoColumns: [
                    { mDataProp: 'Requestor' },
                    { mDataProp: 'ApprovedRejectBy' },
                    { mDataProp: 'StartingDate' },
                    { mDataProp: 'Message' },
                    { mDataProp: 'ProjectCode' },
                    { mDataProp: 'CreatedDate' }
                ],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                        { FilterName: "IsApprover", Value: null },
                        { FilterName: "Requestor", Value: null },
                        { FilterName: "ProjectCode", Value: selectedProject },
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });

                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'PostingPeriodRequestTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.IsEditable = true;
                    data.VisibleDelete = true;
                    data.IsApprovable = true;

                    if (data.RequestStatus == "Pending") {
                        data.IsEditable = true;
                    }
                    else if (data.RequestStatus == "Approved") {
                        data.IsEditable = false;
                        data.IsApprovable = false;
                        data.VisibleDelete = false;
                    }
                    else if (data.RequestStatus == "Rejected") {
                        data.IsEditable = false;
                        data.VisibleDelete = false;
                        data.IsApprovable = false;
                    }

                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    data.Edit = function (data) {
                        EditItem(data);
                    };


                    data.Reject = function (data) {
                        data.ActionMessage = "Rejected";
                        ApproveRequest(data);
                    };

                    data.Approved = function (data) {
                        data.ActionMessage = "Approved";
                        ApproveRequest(data);
                    };


                    data.StartingDate = app.utils.formatDate(data.StartingDate);
                    data.EffectiveDateTo = app.utils.formatDate(data.EffectiveDateTo);
                    data.CreatedDate = moment(data.CreatedDate).format('MMM Do YYYY - h:mm a');

                    //data.DateOfBirth = app.utils.formatDate(data.DateOfBirth);
                    ko.renderTemplate('PostingPeriodRequestTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function InitializePostingTable() {

            self.PostingPeriodTable = $('#ValidPostingPeriodTable').dataTable({
                sPaginationType: 'full_numbers',
                bPaginate: true,
                bLengthChange: true,
                bFilter: false,
                bSort: false,
                bInfo: true,
                bAutoWidth: false,
                bProcessing: false,
                bServerSide: true,
                iDisplayLength: 10,
                sAjaxSource: '../../api/Reference/GetValidPostingPeriodTableByFilter',
                aoColumns: [
                    { mDataProp: 'DateFrom' },
                    { mDataProp: 'DateTo' },
                    { mDataProp: 'IsActive' },
                    { mDataProp: 'ProjectCode' },
                ],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                        { FilterName: "ProjectCode", Value: null },
                    ];

                    var mapItem = $.map(filtersForLot, function (item) {
                        return result = {
                            name: item.FilterName,
                            value: item.Value
                        };
                    });

                    $.merge(aoData, mapItem);
                    param = {
                        url: sSource,
                        type: 'GET',
                        async: true,
                        data: aoData,
                        dataType: 'json',
                        containerId: 'ValidPostingPeriodTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    selectedProj.push(data.ProjectCode);

                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    data.ShowRequests = function (data) {
                        if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(data.ProjectCode)) {
                            selectedProject = data.ProjectCode;
                        }
                        ShowRequest(data);
                    };

                    //data.ManageApprover = function () {
                    //    if (app.utils.notNullOrUndefined(data) && app.utils.notNullOrUndefined(data.ProjectCode)) {
                    //        selectedProject = data.ProjectCode;
                    //    }
                    //    DialogApprover(data);
                    //}
                    data.DateFrom = app.utils.formatDate(data.DateFrom);
                    data.DateTo = app.utils.formatDate(data.DateTo);



                    ko.renderTemplate('ValidPostingPeriodTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        function checkIframeLoaded() {
            setTimeout(function () { //  call a 3s setTimeout when the loop is called
                //  your code here
                //  increment the counter
                if (!isLoaded) { //  if the counter < 10, call the loop function
                    checkIframeLoaded(); //  ..  again which will trigger another 
                } else {
                    app.utils.turnOffBlocker();
                }
            }, 3000);


        }



    };



})(this.app, jQuery);