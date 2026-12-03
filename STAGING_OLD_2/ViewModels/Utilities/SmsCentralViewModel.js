(function (app, $) {

    ////#region Public Injection

     
    ko.bindingHandlers.limitCharacters = {
        update: function (element, valueAccessor, allBindingsAccessor, viewModel) {
           
            element.value = element.value.substr(0, valueAccessor());
            allBindingsAccessor().value(element.value.substr(0, valueAccessor()));
            viewModel.CountText(element.value.length + ' out of ' + valueAccessor());
        }
    };
    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //};

    ////#endregion

    //#region Initialization

    $(function () {
        var viewModel = {};
        viewModel = new SMSCentralViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.attach('SMSMenuModel', viewModel.SMSMenuModel);
        ko.validatedObservable(viewModel.SMSAgentClientBroadcastModel);
        ko.attach('SMSAgentClientBroadcastModel', viewModel.SMSAgentClientBroadcastModel);
        ko.validatedObservable(viewModel.SMSPaymentAcknowledgementBroadcastModel);
        ko.attach('SMSPaymentAcknowledgementBroadcastModel', viewModel.SMSPaymentAcknowledgementBroadcastModel);
        ko.validatedObservable(viewModel.SMSPaymentReminderBroadcastModel);
        ko.attach('SMSPaymentReminderBroadcastModel', viewModel.SMSPaymentReminderBroadcastModel);



        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var SMSCentralViewModel = function () {

        //#region Declarations
        var self = this;
        var recipientTypes = [];
        var recipientTypeCollection;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExportInvoiceCollection: function () {
                ViewExportInvoiceCollection();
            },
            ImportCollection: function () {
                ViewImportCollection();
            },
            TurninInquiry: function () {
                ViewTurninInquiry();
            },
            Search: function () {
            }
        };

        self.SMSMenuModel = {
            AgentClientBroadcast: function () {
                ViewAgentClientBroadcast();
            },
            PaymentReminderBroadcast: function () {
                ViewPaymentReminderBroadcast();
            },
            PaymentAcknowledgementBroadcast: function () {
                ViewPaymentAcknowledgementBroadcast();
            }
        };

        self.SMSAgentClientBroadcastModel = {
            ExceptionList: [
                'ExceptionList',
                'RemarksList',
                'Save',
                'Cancel',
                'errors',
                'isAnyMessageShown',
                'isValid',
                'RecipientTypes',
                'CountText',
                'SmsType'

            ],
            RecipientType: ko.observable().extend({ required: true }),
            RecipientTypes: ko.observableArray(),
            Message: ko.observable().extend({ required: true }),
            SmsType: ko.observable('Promotional'),
            CountText: ko.observable('0 out of 160'),
            Save: function() {
                SaveSMS("ACB");
            }
        };
        self.SMSPaymentReminderBroadcastModel = {
            ExceptionList: [
              'ExceptionList',
              'RemarksList',
              'Save',
              'Cancel',
              'errors',
              'isAnyMessageShown',
              'isValid',
                'RecipientTypes',
                'CountText',
                'SmsType'
            ],
            RecipientType: ko.observable().extend({ required: true }),
            RecipientTypes: ko.observableArray(),
            Message: ko.observable().extend({ required: true }),
            TemplateType: ko.observable(),
            SmsType: ko.observable('Reminder'),
            CountText: ko.observable('0 out of 160'),
            Save: function () {
                SaveSMS("PRB");
            }
        };
        self.SMSPaymentAcknowledgementBroadcastModel = {
            ExceptionList: [
              'ExceptionList',
              'RemarksList',
              'Save',
              'Cancel',
              'errors',
              'isAnyMessageShown',
              'isValid',
                'RecipientTypes',
                'CountText',
                'SmsType'
            ],
            RecipientType: ko.observable().extend({ required: true }),
            RecipientTypes: ko.observableArray(),
            Message: ko.observable().extend({ required: true }),
            TemplateType: ko.observable(),
            SmsType: ko.observable('Acknowledgement'),
            CountText: ko.observable('0 out of 160'),
            Save: function () {
                SaveSMS("PAB");
            }
        };
        //#endregion

        //#region Methods

        self.Init = function () {
            InitializeDropDowns("GetRecipientTypes");
        };

        //#endregion

        //#endregion

        //#region Subscriptions



        //#endregion

        //#region Private Methods        

        //#region Model Related
        function SaveSMS(type) {
            var model = null;
            switch(type) {
                case "ACB":
                    model = self.SMSAgentClientBroadcastModel;
                    break;
                case "PRB":
                    model = self.SMSPaymentReminderBroadcastModel;
                    break;
                case "PAB":
                    model = self.SMSPaymentAcknowledgementBroadcastModel;
                    break;
            }

            if (model.isValid()) {

                
                app.utils.ajax({
                    url: '../../api/Reference/CreateBatchSMS',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(model, model.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {

                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving SMS', response.Message);
                        if (response.IsSuccess) {

                            app.utils.clearDataModel(model, model.ExceptionList);
                            model.errors.showAllMessages(false);
                        }

                    }
                });
            } else {
                model.errors.showAllMessages();
            }
        }

        function ViewAgentClientBroadcast() {

            self.SMSAgentClientBroadcastModel.errors.showAllMessages(false);
            $('#AgentClientBroadcastForm').show();
            $('#PaymentAcknowledgementBroadcastForm').hide();
            $('#PaymentReminderBroadcastForm').hide();
        }

        function ViewPaymentAcknowledgementBroadcast() {
            self.SMSPaymentAcknowledgementBroadcastModel.errors.showAllMessages(false);
            $('#AgentClientBroadcastForm').hide();
            $('#PaymentAcknowledgementBroadcastForm').show();
            $('#PaymentReminderBroadcastForm').hide();
        }

        function ViewPaymentReminderBroadcast() {
            self.SMSPaymentReminderBroadcastModel.errors.showAllMessages(false);

            $('#AgentClientBroadcastForm').hide();
            $('#PaymentAcknowledgementBroadcastForm').hide();
            $('#PaymentReminderBroadcastForm').show();
        }

        function GetRecipientTypes() {

            var newCollection = recipientTypeCollection.map(function (element) {
                return { Text: element.Text, Value: element.Value };
            });

            newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

            return newCollection.raw();

        }


        function InitializeDropDowns(module) {
            var raw = GetList('../../api/Reference/' + module, module);
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.distinct().map(function (element) { return { Text: element.Text, Value: element.Value }; });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

                    self.SMSAgentClientBroadcastModel.RecipientTypes(newCollection.raw());
                    self.SMSPaymentReminderBroadcastModel.RecipientTypes(newCollection.raw());
                    self.SMSPaymentAcknowledgementBroadcastModel.RecipientTypes(newCollection.raw());

                }
                else {

                    self.SMSAgentClientBroadcastModel.RecipientTypes([]);
                    self.SMSPaymentReminderBroadcastModel.RecipientTypes([]);
                    self.SMSPaymentAcknowledgementBroadcastModel.RecipientTypes([]);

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

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);