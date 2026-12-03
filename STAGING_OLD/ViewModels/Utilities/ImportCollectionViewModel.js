(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization

    app.shared = {
        ProspectSelected: ko.observable(true),
        ContractEntrySelected: ko.observable(true)
    }

    $(function () {
        var viewModel = {};
        viewModel = new MobileCollectionSystemViewModel();

        //#region Main Model
        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.attach('ProspectSelectionModel', viewModel.ProspectSelectionModel);
        ko.attach('ContractEntrySelectionModel', viewModel.ContractEntrySelectionModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var MobileCollectionSystemViewModel = function () {

        //#region Declarations
        var self = this;

        var collectorDetailList = [];
        var collectorDetailCollection;
        var errorsInPost;
        //#endregion

        //#region Properties

        //#region Models

        self.API = {
            Prospect: '../../api/Reference/GetProspectsByProspectName',
            PurchaseAgreementNumber: '../../api/Reference/GetContractEntryByPaNumber',
            ContractEntry: '../../api/Reference/GetContractEntryByProspect',
            LotDescription: '../../api/Reference/GetContractEntryByLotDescription',
        }

        self.ProspectSelectionModel = new ProspectSelectionModel('ProspectSelectionDialog');

        self.ContractEntrySelectionModel = new ContractEntrySelectionModel('ContractEntrySelectionDialog');

        self.QueryModel = {

            TransactionDateFrom: ko.observable(),
            TransactionDateTo: ko.observable(),
            Collector: ko.observable(),
            Collectors: ko.observableArray(),
            //CollectorDetail: ko.observable(),
            //CollectorDetails: ko.observableArray(),
            Prospects: ko.observableArray(),
            Prospect: ko.observable(),
            PurchaseAgreementNumbers: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            PaymentMode: ko.observable(),
            PaymentModes: ko.observable(),
            ProspectName: ko.observable(),
            IsPaSelectShown: ko.observable(false),
            Search: function () {
                FilterTable();
            }
        };


        self.IndexModel = {
            CheckAll: ko.observable(),
            SelectedItems: ko.observable(0),
            ImportCollections: function () {
                var selected = [];
                errorsInPost = [];
                var selectedItemsCount = 0;
                var count = 0;
                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {

                    //$('#PostingModal').modal('show');


                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);

                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {

                        var data = $(this).val();

                        var dataArr = data.split('|');
                        var value = {
                            LotDescription: dataArr[0],
                            OrNumber: dataArr[1]
                        };

                        selected.push(value);
                    });


                    selectedItemsCount = selected.length;


                    $.each(selected, function (index, element) {
                        console.log(element);
                        app.utils.ajax({
                            url: '../../api/Reference/ImportInvoice',
                            type: 'POST',
                            async: false,
                            data: ko.toJSON(element),
                            dataType: 'json'
                        }, function (response) {
                            if (app.utils.notNullOrUndefined(response)) {
                                count++;
                                var message = {
                                    Id: element.Id,
                                    Key: element.Key,
                                    Message: response.Message,
                                    IsSuccess: response.IsSuccess
                                };

                                errorsInPost.push(message);

                                if (count === selectedItemsCount) {
                                    self.IndexModel.CheckAll(false);
                                    self.MCSDataTable.fnReloadAjax();
                                }

                            }
                        });
                    });


                } else {
                    alert('No Selected Item');

                }





            },
            Close: function () {
                $('#PostingModal').modal('hide');
            }
        };
        //#endregion

        //#region Methods

        self.Init = function () {
            GetPaymentModes();
            InitializeDropDowns('GetCollectorDetails');
            FilterTable();
            self.QueryModel.Collectors(GetCollectorDetails());

            $('#prospectName').keyup(function () {
                var prospect = $(this).val();
                if (prospect == '' || prospect.length < 0) {
                    self.QueryModel.IsPaSelectShown(false);
                    self.QueryModel.PurchaseAgreementNumber('');
                    self.QueryModel.PurchaseAgreementNumbers([]);
                }
            });

            $('#paNo').keyup(function () {
                var contractEntry = $(this).val();

                if (contractEntry == '' || contractEntry.length < 0) {
                    self.QueryModel.IsPaSelectShown(false);
                    self.QueryModel.Prospect('');
                    self.QueryModel.ProspectName('');
                }

            });


            $('#prospectName').keydown(function (e) {
                var prospect = $(this).val();
                var code = e.keyCode || e.which;

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(prospect) && app.utils.stringNotNullOrEmpty(prospect) && app.shared.ProspectSelected()) {
                        LoadProspectSelection(prospect);
                    }
                }
            });

            $('#paNo').keydown(function (e) {
                var contractEntry = $(this).val();
                var code = e.keyCode || e.which;

                if (contractEntry == '' || contractEntry.length < 0) {
                    self.QueryModel.IsPaSelectShown(false);
                }

                if (code === 9 || code === 13) {
                    e.preventDefault();
                    if (app.utils.notNullOrUndefined(contractEntry) && app.utils.stringNotNullOrEmpty(contractEntry) && app.shared.ContractEntrySelected()) {
                        LoadContractEntrySelection(contractEntry);
                    }
                }
            });

            //InitializeDataTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions
        self.QueryModel.Prospect.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.GetContractEntryByProspect(data);
                self.QueryModel.IsPaSelectShown(true);
            }
        });

        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="Post"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="Post"]:visible').prop('checked', false); // Checks it
                }

            }

        });

        self.GetContractEntryByProspect = function (id) {
            app.utils.ajax({
                url: '../../api/Reference/GetContractEntryByProspect',
                type: 'GET',
                async: true,
                data: { prospect: id },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.PurchaseAgreementNumber,
                            Value: item.PurchaseAgreementNumber
                        };
                    });
                    if (mapItem.length == 1) {
                        self.QueryModel.PurchaseAgreementNumbers(mapItem);
                    }
                    else if (mapItem.length > 1) {
                        self.QueryModel.PurchaseAgreementNumbers(mapItem);

                    } else {
                        self.QueryModel.PurchaseAgreementNumbers([]);
                    }
                } else {
                    self.QueryModel.PurchaseAgreementNumbers([]);
                }
            });
        }
        //#endregion

        //#region Private Methods        

        //#region Model Related

        function ImportCollection() {

        }



        function FilterTable() {
            if (app.utils.notNullOrUndefined(self.MCSDataTable)) {
                self.MCSDataTable.fnReloadAjax();
                return;
            } else {
                InitializeDataTable();
            }


        }
        //#endregion

        //#region Data Table
        function GetCollectorDetails() {
            var newCollection = collectorDetailCollection.map(function (element) {
                return { Text: element.CollectorCode + ' - ' + element.CollectorName, Value: element.CollectorCode }
            });
            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });


            return newCollection.raw();
        }
        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module, module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return module != 'GetLotStatuses' ? element.Code : element.Name;
                }).distinct().map(function (element) { return { Text: element, Value: element } });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });
                    switch (module) {

                        case "GetCollectorDetails":

                            collectorDetailList = raw;
                            collectorDetailCollection = collection;
                            break;

                    }
                }
                else {
                    switch (module) {

                        case "GetCollectorDetails":
                            collectorDetailList = [];
                            break;
                    }
                }
            }
        }

        function GetPaymentModes() {

            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: false,
                data: { typeCode: 'PAYMENT_MODE' },
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {

                    var mapItem = $.map(data, function (item) {
                        return result = {
                            Text: item.Name,
                            Value: item.Name
                        };
                    });
                    if (mapItem.length > 1) {
                        mapItem.unshift({ Text: 'Choose', Value: undefined });
                        self.QueryModel.PaymentModes(mapItem);
                    } else {
                        self.QueryModel.PaymentModes([]);
                    }

                }
            });

        }


        function LoadProspectSelection(data) {
            self.ProspectSelectionModel.Properties = [{ UseBinder: true, Binder: self.QueryModel.ProspectName, Property: 'FullName' }, { UseBinder: true, Binder: self.QueryModel.Prospect, Property: 'ComposedId' }];
            self.ProspectSelectionModel.Init(data, null);
        }
        function LoadContractEntrySelection(paNumber) {

            self.ContractEntrySelectionModel.Properties = [{ UseBinder: true, Binder: self.QueryModel.Prospect, Property: 'Prospect' }, { UseBinder: true, Binder: self.QueryModel.ProspectName, Property: 'ProspectName' }, { UseBinder: true, Binder: self.QueryModel.PurchaseAgreementNumber, Property: 'PurchaseAgreementNumber' }];
            self.ContractEntrySelectionModel.Init(paNumber, null);
        }


        function GetList(url, module) {
            var items = [];

            app.utils.ajax({
                url: url,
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

        function InitializeDataTable() {
            //var isFirstLoad = obj;
            self.MCSDataTable = $('#MCSTable').dataTable({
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
                iDisplayStart: 0,
                sAjaxSource: '../../api/Reference/GetMCSTableByFilter',
                aoColumns: [{ mDataProp: 'OrNumber' },
                    //{ mDataProp: 'TransactionDateFrom' },
                    //{ mDataProp: 'TransactionDateTo' },
                    { mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'LotDescription' },
                    { mDataProp: 'CustomerName' },
                    { mDataProp: 'AmountPaid' },
                    { mDataProp: 'PaymentMode' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "TransactionDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateFrom()) ? self.QueryModel.TransactionDateFrom() : null },
                    { FilterName: "TransactionDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateTo()) ? self.QueryModel.TransactionDateTo() : null },
                    { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                    { FilterName: "Prospect", Value: app.utils.notNullOrUndefined(self.QueryModel.Prospect()) ? self.QueryModel.Prospect() : null },
                    { FilterName: "PaymentMode", Value: app.utils.notNullOrUndefined(self.QueryModel.PaymentMode()) ? self.QueryModel.PaymentMode() : null },
                    //{ FilterName: "CollectorDetail", Value: app.utils.notNullOrUndefined(self.QueryModel.CollectorDetail()) ? self.QueryModel.CollectorDetail() : null }
                    //{ FilterName: "FirstLoad", Value: isFirstLoad },
                    { FilterName: "Collector", Value: app.utils.notNullOrUndefined(self.QueryModel.Collector()) ? self.QueryModel.Collector() : null }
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
                        containerId: 'MCSTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {                                        
                    ko.renderTemplate('MCSTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });

            //isFirstLoad = false;
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);