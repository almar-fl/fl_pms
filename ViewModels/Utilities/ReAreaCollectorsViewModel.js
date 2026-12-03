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
        viewModel = new ReAreaCollectorsViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.ReAreaCollectorsModel);
        ko.attach('ReAreaCollectorsModel', viewModel.ReAreaCollectorsModel)
        ko.attach('QueryModel', viewModel.QueryModel);

        //#endregion

        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ReAreaCollectorsViewModel = function () {

        //#region Declarations
        var self = this;
        var collectorDetailCollection;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            CheckAll: ko.observable(),
            ReAreaCollectors: function () {
                if (CheckSelectedItems()) {
                    ReArea();
                }
            }
        };

        self.ReAreaCollectorsModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'ReAreaCollectors'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            CollectorsTo: ko.observable(),
            CollectorTo: ko.observable(),
            ComposedId: ko.observable(),
            ContractEntry: ko.observable(),
            ReAreaCollectors: function () {
                ReAreaCollectors();
            },
            Cancel: function () {
                CancelReArea();
            }
        }

        self.QueryModel = {
            CollectorsFrom: ko.observable(),
            CollectorFrom: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Search: function () {
                $('#QueryForm').collapse('hide');
                self.IndexModel.CheckAll(false);
                FilterTable();
            }
        };


        //#endregion

        //#region Methods

        self.Init = function () {
            collectorDetailCollection = new Dinqyjs.Collection(GetCollectorDetails());
            SetCollectorDetailsFrom(collectorDetailCollection.raw());

            InitializeReAreaCollectorsTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="ReArea"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="ReArea"]:visible').prop('checked', false); // Checks it
                }

            }

        });


        self.QueryModel.CollectorFrom.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                var parameter;
                if (app.utils.notNullOrUndefined(data.Id)) {
                    parameter = data.Id.toString() + '_' + data.Key;
                } else {
                    parameter = data;
                }
              
                SetCollectorDetailsTo(data);
            }
        });

        //#endregion

        //#region Private Methods        

        //#region Model Related

        //#region Element


        function ReAreaCollectors() {
            var selected = [];
            var selectedItemsCount = 0;
            var count = 0;
            var percent = 0;
            if (CheckSelectedItems()) {
                if (self.ReAreaCollectorsModel.isValid()) {

                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {
                        var data = $(this).val();
                        var value = {
                            ContractEntry: data,
                        };
                        selected.push(value);
                    });
                    selectedItemsCount = selected.length;
                    $.each(selected, function (index, element) {
                        self.ReAreaCollectorsModel.ContractEntry(element.ContractEntry);
                        app.utils.ajax({
                            url: '../../api/Reference/ReAreaCollectors',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(app.utils.cloneDataModel(self.ReAreaCollectorsModel, self.ReAreaCollectorsModel.ExceptionList)),
                            dataType: 'json',
                        }, function (response) {
                            if (app.utils.notNullOrUndefined(response)) {
                                count++;
                                if (count == selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    FilterTable();

                                    app.dialog.close('#reAreaCollectorsMaintenance');

                                    var messages;
                                    if (selectedItemsCount > 1) {
                                        messages = '<ul><li> ' + selectedItemsCount + ' items were updated. </li>';
                                    } else {
                                        messages = '<ul><li> ' + selectedItemsCount + ' item was updated. </li>';
                                    }
                                    messageModel.Notify('success', 'Re-Area of Collectors', messages + '</ul>');
                                }
                            }
                        });
                    });


                }
                else {
                    self.ReAreaCollectorsModel.errors.showAllMessages();

                }

            }


        };

        function ReArea() {
            app.dialog.load('Re-Area Collectors', '#reAreaCollectorsMaintenance', 600);
            app.utils.clearDataModel(self.ReAreaCollectorsModel, self.ReAreaCollectorsModel.ExceptionList);
            self.ReAreaCollectorsModel.errors.showAllMessages(false);

            SetCollectorDetailsTo(self.QueryModel.CollectorFrom());
        }

        function CancelReArea() {
            app.dialog.close('#reAreaCollectorsMaintenance');
        }


        function CheckSelectedItems() {
            if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {
                return true;
            } else {
                var messages;
                messages = '<ul><li>No item/s selected. Please choose atleast one.</li>';             
                return messageModel.Notify('error', 'Error', messages + '</ul>');
            }
        }
        //#region Association

        function GetCollectorDetails() {
            var items = [];
            app.utils.ajax({
                url: '../../api/Reference/GetCollectorDetails',
                type: 'GET',
                async: false,
                dataType: 'json'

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

        function SetCollectorDetailsFrom(raw) {
            if (app.utils.notNullOrUndefined(raw)) {
                var mapItem = $.map(raw, function (item) {
                    return result = {
                        Text: item.CollectorCode + ' - ' + item.CollectorName,
                        Value: (item.Id + '_' + item.Key)
                    };
                });

                if (mapItem.length > 0) {
                    mapItem.unshift({ Text: 'Choose', Value: undefined });
                    self.QueryModel.CollectorsFrom(mapItem);
                } else {
                    self.QueryModel.CollectorsFrom([]);
                }
            }
        }

        function SetCollectorDetailsTo(collector) {
            if (app.utils.notNullOrUndefined(collector)) {
                var collectorId = ParseId(collector);
                var collectorKey = ParseKey(collector);

                //old code
                //var items = collectorDetailCollection.where(function (element) {
                //    return element.Collector.Id != collectorId && element.Collector.Key != collectorKey
                //});

                var items = collectorDetailCollection.where(function (element) {
                    return element.ComposedId != collector
                });

                var mapItem = $.map(items.raw(), function (item) {
                    return result = {
                        Text: item.CollectorCode + ' - ' + item.CollectorName,
                        Value: (item.Id + '_' + item.Key)
                    };
                });

                if (mapItem.length > 0) {
                    mapItem.unshift({ Text: 'Choose', Value: undefined });
                    self.ReAreaCollectorsModel.CollectorsTo(mapItem);
                } else {
                    self.ReAreaCollectorsModel.CollectorsTo([]);
                }
            }
        }

        function ParseId(value) {
            var array = value.split("_");
            return array[0];
        }

        function ParseKey(value) {
            var array = value.split("_");
            return array[1];
        }

        //#endregion

        //#endregion        

        //#region Filter
        function FilterTable() {
            self.ReAreaCollectorsTable.fnReloadAjax();
        }

        function GetProjectsForFilter() {
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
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
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.QueryModel.Projects(mapItem);
                    }
                    else {
                        self.QueryModel.Projects([]);
                    }
                }
            });
        }

        //#endregion

        //#endregion

        //#region Data Table

        function InitializeReAreaCollectorsTable() {
            self.ReAreaCollectorsTable = $('#ReAreaCollectorsTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetReAreaCollectorsTableByFilter',
                aoColumns: [
                    {
                        mDataProp: 'CollectorDetail'
                    }],
                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                        {
                            FilterName: "CollectorDetail", Value: app.utils.notNullOrUndefined(self.QueryModel.CollectorFrom()) ? self.QueryModel.CollectorFrom() : null,
                        },
                        { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },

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
                        containerId: 'ReAreaCollectorsTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    ko.renderTemplate('ReAreaCollectorsTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);