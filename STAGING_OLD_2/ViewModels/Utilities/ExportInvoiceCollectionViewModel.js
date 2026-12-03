(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};
    ko.validation.rules['lesserThan'] = {
        validator: function (val, otherVal) {
            return val >= otherVal;
        },
        message: 'The field lesser than or equal {0}'
    };
    ko.validation.registerExtenders();
    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new ExportInvoiceCollectionViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.ExportInvoiceModel);
        ko.attach('ExportInvoiceModel', viewModel.ExportInvoiceModel);
  




        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var ExportInvoiceCollectionViewModel = function () {

        //#region Declarations
        var self = this;

        var collectorDetailList = [];
        var collectorDetailCollection;
        //#endregion

        //#region Properties

        //#region Models

        self.ExportInvoiceModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'errors',
                'isAnyMessageShown',
                'Export',
                'Collectors'
            ],
            MaxNumberOfCollections: ko.observable().extend({ required: true}),
            MaxNumberOfInvoicesPerContract: ko.observable().extend({ required: true }),
            NoticeToBuyers: ko.observable(),
            AllContracts: ko.observable(false),
            WithPenalties: ko.observable(false),
            //Collector: ko.observable().extend({ required: {
            //        message: "All contracts are checked",
            //        onlyIf: function () {
            //            if (app.utils.notNullOrUndefined(self.ExportInvoiceModel)) {
            //                return self.ExportInvoiceModel.AllContracts() === false;


            //            } else {
            //                return false;
            //            }
            //        }
            //}
            //}),
            Collector: ko.observable().extend({ required: true }),
            Collectors: ko.observableArray(),
            CutOffDate: ko.observable().extend({ required: true }),
            //PenaltyCutOffDate: ko.observable(),
            PenaltyCutOffDate: ko.observable().extend({
                required: {
                    message: "Postal Code is required",
                    onlyIf: function () {
                        if (app.utils.notNullOrUndefined(self.ExportInvoiceModel)) {
                            return self.ExportInvoiceModel.WithPenalties() === true;


                        } else {
                            return false;
                        }
                    }
                }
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
            self.ExportInvoiceModel.Collectors(GetCollectorDetails());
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
        function GetWithPenaltiesValue() {
           if (app.utils.notNullOrUndefined(self.ExportInvoiceModel)) {
               return self.ExportInvoiceModel;
           } else {
               return false;
           }
            
        }

        function ExportInvoice() {
            if (self.ExportInvoiceModel.isValid()) {
                var exportMessage = 'Exporting...';
                self.ExportInvoiceModel.ExportMessage(exportMessage);
                self.ExportInvoiceModel.IsExportEnabled(false);

                app.utils.turnOffBlocker();

                var maxCollection = self.ExportInvoiceModel.MaxNumberOfCollections();
                var maxInvoice = self.ExportInvoiceModel.MaxNumberOfInvoicesPerContract();

                maxCollection = maxCollection.replace(',', '');
                maxInvoice = maxInvoice.replace(',', '');

                self.ExportInvoiceModel.MaxNumberOfCollections(maxCollection);
                self.ExportInvoiceModel.MaxNumberOfInvoicesPerContract(maxInvoice);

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

      

        //#endregion



        //#endregion
    };
})(this.app, jQuery);