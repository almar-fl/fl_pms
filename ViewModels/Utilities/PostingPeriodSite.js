(function (app, $) {


    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new PostingPeriodViewModel();

        //#region Main Model
        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.attach('ProjectModel', viewModel.ProjectModel);

        //ko.validation.rules['minArrayLength'] = {
        //    validator: function (obj, params) {
        //        return obj.length >= params.minLength;
        //    },
        //    message: "Array does not meet minimum length requirements"
        //};

        //Must call registerExtenders() or there will be no validation.
        //It won't throw any errors either, it will just be ignored
        //ko.validation.registerExtenders(viewModel.MaintenanceModel);

        ko.validation.rules['simpleDate'] = {
            validator: function (val, validate) {
                return ko.validation.utils.isEmptyVal(val) || moment(val, 'MM/dd/yyyy').isValid();
            },
            message: 'Invalid date'
        };
       
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

    

        viewModel.Init({
            registerExtenders: true,
            grouping: {
                deep: true,
                live: true,
                observable: true
            }
        });

        //$('input[name="MobileNumber"]').mask("0999-999-9999");
    });

    //#endregion

    //#region Models

    var PostingPeriodViewModel = function () {

        var self = this;
        var dateFormatString = "MM/dd/yyyy"


        var isEdit = false;

        //#region Declarations
        var noDatas = false;
        var selectedData = '';


        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            }
        };

        self.QueryModel = {
            //IsApprover: ko.computed(function () {
            //    return $('#IsApprover').val();
            //}),
            IsApprover: ko.observable(),
            Code: ko.observable(),
            Requestor: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(), 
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
                'Genders',
                'AgentIsEdit',
                'CreateNew',
                'CloseConfirmation'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Message: ko.observable().extend({ required: true }),
            Modules: ko.observableArray(['AR Encoding', 'Contract Entry', 'Credit Memo', 'Debit Memo']),
            SelectedModules: ko.observableArray([]).extend({
                validation: {
                    validator: isArrayNotEmpty,
                    message: 'Please select atleast one module.'
                }
            }),
            //ARModule: ko.observable(),
            //ContractModule: ko.observable(),
            //CMModule: ko.observable(),
            //DMModule: ko.observable(),
            RequestStatus: ko.observable(),
            StringModules: ko.observable(),
            Bindings: ko.observable('wala'),
            StartingDate: ko.observable(),
            EffectiveDateTo: ko.observable(),
            Requestor: ko.observable(),
            ApprovedRejectBy: ko.observable(),
            Project: ko.observable(),
            AddModule: function (module) {
                self.MaintenanceModel.Modules.remove(module);
                self.MaintenanceModel.SelectedModules.push(module);
            },
            RemoveModule: function (module) {
                self.MaintenanceModel.Modules.push(module);
                self.MaintenanceModel.SelectedModules.remove(module);
            },
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            },
            CreateNew: function () {
                SaveNew();
            },
            CloseConfirmation: function () {
                app.dialog.close('#confirmationDialog');
            }
        };


        self.StringModules = ko.computed(function () {
            return String(self.MaintenanceModel.SelectedModules());
        }),


        self.ProjectModel = {
            NumberOfHoldDays: ko.observable(),
            NumberOfReservationDays: ko.observable(),
            Code: ko.observable(),
            Id: ko.observable(),
            Key: ko.observable(),
            Province: ko.observable()
        }


        //#endregion

        //#region Methods
        self.ValidPostingModel = {
            ExceptionList: [
                'ExceptionList',
                'errors',
            ],
            DateFrom: ko.observable(),
            DateTo: ko.observable()
        }

        function LoadValidPostingPeriod() {
            app.utils.ajax({
                url: '../../api/Reference/GetValidPostingPeriodByProj',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.ApproverList.includes($('#hiddenUsername').val())) {
                        self.QueryModel.IsApprover(true);

                    }
                    else {
                        self.QueryModel.IsApprover(false);
                    }
                    self.ValidPostingModel.DateFrom(app.utils.formatDate(data.DateFrom));
                    self.ValidPostingModel.DateTo(app.utils.formatDate(data.DateTo));

                    $('.datetime_picker2').datepicker({
                        autoclose: true,
                        maxDate: app.utils.formatDate(data.DateFrom),
                        changeMonth: true,
                        changeYear: true
                    }).on('changeDate', function (ev) {
                        $(this).datepicker('hide');
                    });


                    $('.datetime_pickerEffectiveTo').datepicker({
                        autoclose: true,
                        maxDate: app.utils.formatDate(data.DateTo),
                        minDate: app.utils.formatDate(data.DateFrom),
                        changeMonth: true,
                        changeYear: true
                    }).on('changeDate', function (ev) {
                        $(this).datepicker('hide');
                    });


                    InitializePostingTable();
                }
                else {
                    $('.datetime_picker2').datepicker({ changeMonth: true, changeYear: true, yearRange: 'c-65:c+66' });
                }
            });

        }

        self.Init = function () {

            LoadValidPostingPeriod();
            GetSelectedProject();
            //console.log($('#IsApprover').val());
            //self.QueryModel.IsApprover($('#IsApprover').val());

            
            //console.log(self.QueryModel.IsApprover());

            //var names = 'Harry,John,Clark,Peter,Rohn,Alice';
            //self.MaintenanceModel.SelectedModules = names.split(',');
            //console.log(GetNewId());
            //console.log(self.MaintenanceModel.Modules());
        }

      


        //#region Private Methods        

        //#region Model Related

        //#region Element

        function clearForm() {
            self.MaintenanceModel.EffectiveDateTo('');
            self.MaintenanceModel.StartingDate('');
            self.MaintenanceModel.Message('');
            self.MaintenanceModel.SelectedModules.removeAll();
            self.MaintenanceModel.Modules((['AR Encoding', 'Contract Entry', 'Credit Memo', 'Debit Memo']));
        }

        function isArrayNotEmpty(val) {
            return val != '';
        }

 

        function AddItem() {
            //app.module.shared.IsAdding(true);
            app.dialog.load('Request access', '#postingPeriodMaintenance', 600);
            //self.MaintenanceModel.Project(GetProjects());
            clearForm()
            isEdit = false;
            //console.log(isEdit);
        }



        function SaveItem() {

            self.MaintenanceModel.StringModules(self.StringModules());
            //self.MaintenanceModel.Bindings(self.StringModules());
            //console.log(ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)));
            //console.log(self.StringModules());
            //console.log(self.MaintenanceModel);
            if (self.MaintenanceModel.isValid()) {
                console.log("valid");
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdatePostingPeriod' : '../../api/Reference/CreatePostingPeriod',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving posting Period Request', response.Message);
                        if (response.IsSuccess) {
                            self.PostingPeriodTable.fnReloadAjax();
                            app.dialog.close('#postingPeriodMaintenance');
                        }
                    }
                    //app.module.shared.IsAdding(false);
                });
            }
            else {

                //if (isArrayNotEmpty(self.MaintenanceModel.SelectedModules[0])) {
                //    alert('Please enter atleast one module.')
                //}

                //self.MaintenanceModel.ModuleErrorMessage("Please select atleast one module");

                self.MaintenanceModel.errors.showAllMessages();
                 console.log("Ivalid");
            }
        }


        function CancelAddingItem() {

            app.dialog.close('#postingPeriodMaintenance');

        }
        function DeleteItem(data) {
            console.log(data);
            if (confirm('Are you sure you want to delete this request? \n \n Starting date: ' + data.StartingDate + '\n Modules: ' + data.StringModules +'')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeletePostingPeriod',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Request Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.PostingPeriodTable.fnReloadAjax();
                    }

                });
            }
        }
        function GetNewId() {
            var composedId = null;
            app.utils.ajax({
                url: '../../Private/GetId',
                type: 'GET',
                async: false,
                dataType: 'json'
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    composedId = data;

                }
            });
            return composedId;
        }

        function FilterTable() {
            self.PostingPeriodTable.fnReloadAjax();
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
                        self.PostingPeriodTable.fnReloadAjax();
                        //app.dialog.close('#postingPeriodMaintenance');
                    }
                }
                //app.module.shared.IsAdding(false);
            });

        }

        function EditItem(data) {
             app.utils.ajax({
                url: '../../api/Reference/GetPostingPeriod',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.ProjectModel.Code },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.StartingDate(app.utils.formatDate(data.StartingDate));
                    self.MaintenanceModel.EffectiveDateTo(app.utils.formatDate(data.EffectiveDateTo));
                    self.MaintenanceModel.SelectedModules(data.StringModules.split(','));
                    self.MaintenanceModel.Modules.removeAll();
                    self.MaintenanceModel.Modules((['AR Encoding', 'Contract Entry', 'Credit Memo', 'Debit Memo']));
                    self.MaintenanceModel.Modules(
                        self.MaintenanceModel.Modules().filter(function (rem) {
                            return self.MaintenanceModel.SelectedModules().indexOf(rem) < 0;
                    }));
                    self.MaintenanceModel.Project(data.Project.Id + '_' + data.Project.Key);
                    app.dialog.load('Edit Request', '#postingPeriodMaintenance', 600);
                    isEdit = true;
                }
            });


        }

        function GetSelectedProject() {
            app.utils.ajax({
                url: '../../api/Reference/GetSelectedProject',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    self.ProjectModel.NumberOfHoldDays(data.NumberOfHoldDays);
                    self.ProjectModel.NumberOfReservationDays(data.NumberOfReservationDays);
                    self.ProjectModel.Code(data.Code);
                    self.ProjectModel.Id(data.Id);
                    self.ProjectModel.Key(data.Key);
                    self.ProjectModel.Province(data.Province.Id + '_' + data.Province.Key);
                }
            });
        }

        function InitializePostingTable() {

            self.PostingPeriodTable = $('#PostingPeriodTable').dataTable({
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
                order: [[7, 'desc']],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                            { FilterName: "IsApprover", Value: app.utils.notNullOrUndefined(self.QueryModel.IsApprover()) ? self.QueryModel.IsApprover() : null },
                            { FilterName: "Requestor", Value:  null },
                            { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.ProjectModel.Code()) ? self.ProjectModel.Code() : null },
                    ];

                    console.log(filtersForLot);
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
                        containerId: 'PostingPeriodTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {

                    data.IsEditable = true;
                    data.VisibleDelete = true;
                    data.IsApprovable = true;

                    if (self.QueryModel.IsApprover()) {

                        data.IsApprover = true;
                    }
                    else {
                        data.IsApprover = false;
                    }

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
                    ko.renderTemplate('PostingPeriodTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }


      
    };

    

})(this.app, jQuery);