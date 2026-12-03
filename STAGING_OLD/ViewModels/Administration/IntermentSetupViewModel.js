(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization
    var viewportHeight = $(window).height();

    $(function () {
        var viewModel = {};
        viewModel = new IntermentSetupViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('MainModel', viewModel.MainModel);
        ko.validatedObservable(viewModel.MaintenanceModel);
        ko.attach('MaintenanceModel', viewModel.MaintenanceModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var IntermentSetupViewModel = function () {

        //#region Declarations
        var isElementMapTableLoaded = false;
        var selectedData = '';
        var self = this;
        var isEdit = false;

        //#endregion

        self.IndexModel = {
            Projects: ko.observableArray(),
            AddItem: function () {
                AddItem();
            },
        };

        self.MainModel = {

            Project: ko.observable(),
            ProjectCode: ko.observable(),
            ProjectDescription: ko.observable(),
            IntermentSetups: ko.observableArray(),
            Cancel: function () {
                app.dialog.close('#IntermentSetup');

            },
            Add: function () {
                AddItem();
            }
        };
        self.MaintenanceModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Save'
                , 'Add'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            Id: ko.observable(),
            Key: ko.observable(),
            Project: ko.observable(),
            NameOfFee: ko.observable(),
            Amount: ko.observable(),
            IsActive: ko.observable(false),
            IsMandatory: ko.observable(false),
            DisplayOrder: ko.observable(),
            Cancel: function () {
                CancelAddingItem();
            },
            Save: function () {
                SaveItem();
            }
        };



        self.Init = function () {
            GetProjects();
        };

        function EditIntermentSetup(e) {
            self.MainModel.Project(e.ComposedId);
            self.MainModel.ProjectCode(e.Code);
            self.MainModel.ProjectDescription(e.Description);
            app.dialog.load('Interment Setup for ' + e.Code, '#IntermentSetup', 700, viewportHeight);
            self.MainModel.IntermentSetups([]);
            GetIntermentSetups(e.ComposedId);

        }

        function CancelAddingItem() {

            app.dialog.close('#IntermentSetupMaintenance');
        }

        function AddItem() {


            app.dialog.load('Add Interment Setup', '#IntermentSetupMaintenance', 600);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            self.MaintenanceModel.errors.showAllMessages(false);
            isEdit = false;

            self.MaintenanceModel.Project(self.MainModel.Project());
        }

        function DeleteItem(data) {
            if (confirm('Are you sure you want to remove ' + data.Code + '?')) {
                app.utils.ajax({
                    url: '../../api/Reference/DeleteIntermentSetup',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(data.ComposedId),
                    dataType: 'json',
                }, function (response) {
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Interment Setup Deletion', response.Message);
                    if (response.IsSuccess) {
                        self.IntermentSetupTable.fnReloadAjax();
                    }

                });
            }
        }

        function EditItem(data) {
            //app.module.shared.IsAdding(true);
            app.utils.clearDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
            GetProjects();
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentSetup',
                type: 'GET',
                async: true,
                data: { id: data.ComposedId },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    app.utils.inheritDataModel(data, self.MaintenanceModel, self.MaintenanceModel.ExceptionList);
                    self.MaintenanceModel.Amount(data.Amount.toCurrency(2, '.', ','));
                    self.MaintenanceModel.Project((data.Project.Id + '_' + data.Project.Key));
                    app.dialog.load('Edit Interment Setup', '#IntermentSetupMaintenance', 600);
                    isEdit = true;
                }
            });
        }

        function SaveItem() {
            if (self.MaintenanceModel.isValid()) {

                app.utils.ajax({
                    url: isEdit ? '../../api/Reference/UpdateIntermentSetup' : '../../api/Reference/CreateIntermentSetup',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.MaintenanceModel, self.MaintenanceModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving IntermentSetup', response.Message);
                        if (response.IsSuccess) {
                            //self.IntermentSetupTable.fnReloadAjax();
                            GetIntermentSetups( self.MainModel.Project());
                            app.dialog.close('#IntermentSetupMaintenance');
                        }
                        //app.module.shared.IsAdding(false);
                    }
                });
            } else
                self.MaintenanceModel.errors.showAllMessages();
        }

        function GetIntermentSetups(composedId) {
            app.utils.ajax({
                url: '../../api/Reference/GetIntermentSetups',
                type: 'GET',
                data: { id: composedId},
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var intermentSetups = [];

                    $.each(data, function (i, e) {
                        var intermentSetup = {
                            Id: e.Id,
                            Key: e.Key,
                            ComposedId: e.ComposedId,
                            NameOfFee: e.NameOfFee,
                            Amount: e.Amount.toCurrency(2, '.', ','),
                            IsActive: e.IsActive,
                            IsMandatory: e.IsMandatory,
                            DisplayOrder: e.DisplayOrder,
                            Edit: function (e) {
                                EditItem(e);
                            }
                        }

                        intermentSetups.push(intermentSetup);
                    });


                    self.MainModel.IntermentSetups(intermentSetups);
                }
            });
        }

        function GetProjects() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    var projects = [];

                    $.each(data, function (i, e) {
                        var project = {
                            Id: e.Id,
                            Key: e.Key,
                            ComposedId: e.ComposedId,
                            Code: e.Code,
                            Description: e.Description,
                            CodeDescription: e.Code + ' - ' + e.Description,
                            Edit: e.Edit = function (e) {
                                EditIntermentSetup(e);
                            },
                            AddItem: function (e) {
                                AddItem(e);
                            }
                        }

                        projects.push(project);
                    });


                    self.IndexModel.Projects(projects);
                }
            });
        }

        function InitializeDataTable() {


            self.DataTable = $('#IntermentSetupTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetContractEntriesByFilter',
                aoColumns: [
                    { mDataProp: 'NameOfFee' },
                    { mDataProp: 'Amount' },
                    { mDataProp: 'IsActive' },
                    { mDataProp: 'IsMandatory' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "Project", Value: app.utils.notNullOrUndefined(self.MainModel.Project()) ? self.MainModel.Project() : null },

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
                        containerId: 'IntermentSetupTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {



                    data.Edit = function (data) {
                        EditItem(data);
                    };

                    ko.renderTemplate('IntermentSetupTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }


    };
})(this.app, jQuery);