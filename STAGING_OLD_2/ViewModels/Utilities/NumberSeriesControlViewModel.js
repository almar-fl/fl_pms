(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization
     
    $(function () {
        var viewModel = {};
        viewModel = new NumberSeriesControlViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('FilterModel', viewModel.FilterModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);
        ko.attach('QueryModel', viewModel.QueryModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var NumberSeriesControlViewModel = function () {

        //#region Declarations

        var self = this;
        var isEdit = false;

        var projectArray = [];
        var projectCollection;

        var landOwnerArray = [];
        var landOwnerCollection;

        

        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            Add: function () {
                AddItem();
            }
        };

        self.QueryModel = {
            Code: ko.observable(),
            Description: ko.observable(),
            Project: ko.observable(),
            Projects: ko.observable(),
            LandOwnerCode: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                FilterTable();
            }
        };


        self.MaintenanceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'IsCodeActive', 'Save', 'Cancel', 'errors', 'isAnyMessageShown', 'isValid'
            ],
            Id: ko.observable(),
            Key: ko.observable(),
            Code: ko.observable().extend({required:true}),
            IsCodeActive: ko.observable(),
            Description: ko.observable(),
            Prefix: ko.observable(),
            Series: ko.observable().extend({ required: true }),
            Format: ko.observable().extend({ required: true }),
            Project: ko.observable().extend({ required: true }),
            Projects: ko.observableArray(),
            LandOwner: ko.observable(),
            LandOwners: ko.observableArray(),
            LandOWnerCode: ko.observable(),
            ProjectCode: ko.observable(),
            NumberOfDigits: ko.observable().extend({ required: true,digit:true }),
            IsVisible: ko.observable(false),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            GetProjectsForFilter();
            InitializeNumberSeriesControlTable();

            InitializeDropdowns();
        };

        //#endregion        

        //#endregion

        //#region Subscriptions

      
        self.MaintenanceModel.Project.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;

                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }

                var current = projectCollection.first(function (element) {
                    return element.ComposedId === parameter;
                });

                self.MaintenanceModel.Prefix(current.Code);                
            }
        });
        //#endregion

        //#region Private Methods

        //#region Filter



        function FilterTable() {
            self.NumberSeriesControlTable.fnReloadAjax();
        }



        //#endregion

        //#region Model Related

        function CancelAddingItem() {
            //app.module.shared.IsAdding(false);         
            app.dialog.close('#numberSeriesControlMaintenance');
        }

        function AddItem() {
            //app.module.shared.IsAdding(true);
           
            app.dialog.load('Add Number Series Control', '#numberSeriesControlMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
     
            self.MaintenanceModel.errors.showAllMessages(false);
            
            self.MaintenanceModel.Projects(GetProjects());
            isEdit = false;
        }

  

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteNumberSeriesControl',
                    type: 'DELETE',
                    async: true,
                    data: ko.toJSON(data.Code),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Number Series Control Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.StatusTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);        
  
            app.utils.ajax({
                url: '../../api/Reference/GetPostingPeriod',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId, projectCode: self.QueryModel.Project() },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.Projects(GetProjects());

                    self.MaintenanceModel.Project(data.Project.Id + '_' + data.Project.Key);

                    app.dialog.load('Edit Number Series Control', '#numberSeriesControlMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {
                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateNumberSeriesControl' : '../../api/Reference/CreateNumberSeriesControl',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Number Series Control', response.Message);
                        if (response.IsSuccess) {
                            self.NumberSeriesControlTable.fnReloadAjax();
                            app.dialog.close('#numberSeriesControlMaintenance');

                        }
                    }

                    //app.module.shared.IsAdding(false);
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        //#endregion

        //#region Association
        function GetProjectsForFilter() {
            app.utils.ajax({
                url: '../../api/Reference/GetListProjectsPerUser',
                type: 'GET',
                async: false,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var projects = new Dinqyjs.Collection(data).where(function (element) {
                        return element.Code != 'HO';
                    });
                    var mapItem = $.map(projects.raw(), function (item) {
                        return result = {
                            Text: item.Code + ' - ' + item.Description,
                            Value: item.Code
                        };
                    });
                    if (mapItem.length > 0) {
                        self.QueryModel.Projects(mapItem);
                    }
                    else {
                        self.QueryModel.Projects([]);
                    }
                }
            });
        }

        function GetProjects() {
            var items = projectCollection;

            var selectedProjects = [];

            var mapItem = $.map(items.raw(), function (item) {
                return result = {
                    Text: item.Code + ' - ' + item.Description,
                    Value: (item.Id + '_' + item.Key)
                };
            });
            if (mapItem.length > 0) {
                mapItem.unshift({ Text: 'Choose', Value: undefined });
                selectedProjects = mapItem;
            } else {

                selectedProjects = [];
            }

            return selectedProjects;
        }

        function GetProjectList() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetListProjectsPerUser',
                type: 'GET',
                async: false,
                dataType: 'json',

            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    if (data.length > 0) {
                        items = data;
                    } else {
                        items = [];
                    }
                }
            });
            return items;
        }

        function InitializeDropdowns() {
            projectArray = GetProjectList();
            projectCollection = new Dinqyjs.Collection(projectArray);

            //landOwnerArray = GetLandOwnerList();
            //landOwnerCollection = new Dinqyjs.Collection(landOwnerArray);
        }

        //#endregion

        //#region Data Table

        function InitializeNumberSeriesControlTable() {
            self.NumberSeriesControlTable = $('#NumberSeriesControlTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetNumberSeriesControlTableByFilter',
                aoColumns: [
                    { mDataProp: 'Code' },
                    { mDataProp: 'Description' },
                    { mDataProp: 'Prefix' },
                    { mDataProp: 'Series' },
                    { mDataProp: 'Format' },
                    { mDataProp: 'ProjectCode' }],
                fnServerData: function (sSource, aoData, fnCallback) {

                    var filtersForLot = [
                       { FilterName: "Code", Value: app.utils.notNullOrUndefined(self.QueryModel.Code()) ? self.QueryModel.Code() : null },
                       { FilterName: "Description", Value: app.utils.notNullOrUndefined(self.QueryModel.Description()) ? self.QueryModel.Description() : null },
                       { FilterName: "ProjectCode", Value: app.utils.notNullOrUndefined(self.QueryModel.Project()) ? self.QueryModel.Project() : null },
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
                        containerId: 'NumberSeriesControlTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.Delete = function (data) {
                        DeleteItem(data);
                    };

                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    ko.renderTemplate('NumberSeriesControlTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion        
    };

    //#endregion

})(this.app, jQuery);