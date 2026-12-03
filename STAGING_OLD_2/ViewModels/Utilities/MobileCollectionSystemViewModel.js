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
        viewModel = new MobileCollectionSystemViewModel();

        //#region Main Model

        ko.attach('QueryModel', viewModel.QueryModel);
        ko.attach('MCSMenuModel', viewModel.MCSMenuModel);
        ko.validatedObservable(viewModel.ExportInvoiceModel);

        ko.attach('ExportInvoiceModel', viewModel.ExportInvoiceModel);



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
        //#endregion

        //#region Properties

        //#region Models



        self.QueryModel = {

            TransactionDateFrom: ko.observable(),
            TransactionDateTo: ko.observable(),
            CollectorDetail: ko.observable(),
            CollectorDetails: ko.observableArray(),
            Search: function () {
                FilterTable();
            }
        };

        self.MCSMenuModel = {
            ExceptionList: [
               'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'Export', 'ExportInvoiceCollection',
               'ImportCollection',
               'TurninInquiry'

            ],
            ExportInvoiceCollection: function () {

                ViewExportInvoiceCollection();
            },
            ImportCollection: function () {
                ViewImportCollection();
            },
            TurninInquiry: function () {
                ViewTurninInquiry();
            }
        };
        self.ExportInvoiceModel = {
            ExceptionList: [
                'ExceptionList', 'RemarksList', 'Save', 'errors', 'isAnyMessageShown', 'Export', 'AllContracts', 'WithPenalties'
            ],
            MaxNumberOfCollections: ko.observable().extend({ required: true, number: true }),
            MaxNumberOfInvoicesPerContract: ko.observable().extend({ required: true, number: true }),
            NoticeToBuyers: ko.observable(),
            AllContracts: ko.observable(false),
            WithPenalties: ko.observable(false),
            Collector: ko.observable().extend({ required: true }),
            Collectors: ko.observableArray(),
            CutOffDate: ko.observable().extend({ required: true }),
            PenaltyCutOffDate: ko.observable().extend({
                validation: [{
                    validator: function (val, someOtherVal) {
                        if (!app.utils.notNullOrUndefined(val)) {
                            console.log('is null');
                            return true;
                        } else {
                            return val <= someOtherVal;
                        }
                       
                    },
                    message: 'Must be lesser than or Equal to {0}. ',
                    params: moment().format('L')
                }, {
                    validator: function (val) {
                        if (self.ExportInvoiceModel.WithPenalties() === true) {
                            return app.utils.notNullOrUndefined(val);
                        } else {
                            return true;
                        }
                      
                    },
                    message: 'This field is required.'
                }]
            }),
            ExportMessage: ko.observable(),
            IsExportEnabled: ko.observable(true),
            Export: function () {
                ExportInvoice();
            }
        };
        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeDropDowns('GetCollectorDetails');

            self.QueryModel.CollectorDetails(GetCollectorDetails());
            //InitializeDataTable();
        };

        //#endregion

        //#endregion

        //#region Subscriptions

        self.ExportInvoiceModel.WithPenalties.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                if (data) {

                } else {

                }

            }

        });


        //#endregion

        //#region Private Methods        

        //#region Model Related

        function ExportInvoice() {
            if (self.ExportInvoiceModel.isValid()) {
                var exportMessage = 'Exporting...';
                self.ExportInvoiceModel.ExportMessage(exportMessage);
                self.ExportInvoiceModel.IsExportEnabled(false);

                app.utils.turnOffBlocker();


                app.utils.ajax({
                    url: '../../api/Reference/ExportInvoice',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.ExportInvoiceModel, self.ExportInvoiceModel.ExceptionList)),
                    dataType: 'json'
                }, function (data) {
                    if (app.utils.notNullOrUndefined(data)) {

                        if (data.IsSuccess) {
                            var message = data.Message.split('|');
                            var numberOfCustomers = message[0];
                            var numberOfCollections = message[1];

                            self.ExportInvoiceModel.ExportMessage(exportMessage + '\r\n' + 'Export Successful: ' + numberOfCustomers + ' Customers, ' + numberOfCollections + ' Collections.');
                            self.ExportInvoiceModel.IsExportEnabled(true);

                        } else {
                            self.ExportInvoiceModel.IsExportEnabled(true);
                            self.ExportInvoiceModel.ExportMessage(exportMessage + '\r\n' + data.Message);
                        }


                    }
                });

            } else {
                self.ExportInvoiceModel.errors.showAllMessages();
            }
        }

        function ViewExportInvoiceCollection() {

            $('#ExportInvoiceCollectionForm').show();
            $('#ImportCollectionForm').hide();
            $('#TurnInInquiryForm').hide();

            self.ExportInvoiceModel.Collectors(GetCollectorDetails());
        }

        function ViewImportCollection() {
            $('#ExportInvoiceCollectionForm').hide();
            $('#ImportCollectionForm').show();
            $('#TurnInInquiryForm').hide();

            FilterTable();
        }

        function ViewTurninInquiry() {
            $('#ExportInvoiceCollectionForm').hide();
            $('#ImportCollectionForm').hide();
            $('#TurnInInquiryForm').show();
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
                return { Text: element.CollectorCode + ' - ' + element.CollectorName, Value: element.ComposedId }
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
                sAjaxSource: '../../api/Reference/GetMCSTableByFilter',
                aoColumns: [{ mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'LotDescription' },
                    { mDataProp: 'CustomerName' },
                    { mDataProp: 'AmountPaid' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                    { FilterName: "TransactionDateFrom", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateFrom()) ? self.QueryModel.TransactionDateFrom() : null },
                    { FilterName: "TransactionDateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.TransactionDateTo()) ? self.QueryModel.TransactionDateTo() : null },
                    { FilterName: "CollectorDetail", Value: app.utils.notNullOrUndefined(self.QueryModel.CollectorDetail()) ? self.QueryModel.CollectorDetail() : null }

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

                    data.ImportCollections = function () {

                    };

                    ko.renderTemplate('MCSTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }

        //#endregion



        //#endregion
    };
})(this.app, jQuery);