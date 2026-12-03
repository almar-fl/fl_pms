(function (app, $) {

    ////#region Public Injection

    //app.module = {
    //    shared: {
    //        IsAdding: ko.observable()
    //    }
    //}; Generate


    ////#endregion 

    //#region Initialization

    var viewportWidth = 900;
    var viewportHeight = $(window).height();
    $(function () {
        var viewModel = {};
        viewModel = new GenerateViewModel();

        //#region Main Model

        ko.validatedObservable(viewModel.GenerateModel);
        ko.attach('Generate', viewModel.GenerateModel);

        //#endregion

        viewModel.Init();

    });

    //#endregion

    //#region Models

    var GenerateViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var orComposedIds = null;

        //#endregion


        self.GenerateModel = {
            ExceptionList: [
                'isValid'
                , 'errors'
                , 'Generate'
            ],
            CutOff: ko.observable(),
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            IsDailyCRJSelected: ko.observable(false),
            ViewType: ko.observable(),
            ViewTypes: ko.observableArray([
                //{ Text: "Commission", Value: "GenerateCommission" },
                { Text: "Daily CRJ", Value: "GenerateDailyCRJ" }
                //{ Text: "Statement of Account", Value: "GenerateStatementOfAccount" },
                //{ Text: "Statement of Account (NEW)", Value: "GenerateNewStatementOfAccount" },
                //{ Text: "Statement of Account (Daily)", Value: "GenerateStatementOfAccountDaily" }
            ]),
            Generate: function () {
                if (self.GenerateModel.isValid()) {
                    GenerateData(self.GenerateModel.ViewType());
                } else {
                    self.GenerateModel.errors.showAllMessages();
                }
            }
        };

        self.Init = function () {
            var dateNow = moment().format('L');
            self.GenerateModel.CutOff(dateNow);
        };

        self.GenerateModel.ViewType.subscribe(function (data) {
            self.GenerateModel.IsDailyCRJSelected(false);
            if (data == 'GenerateDailyCRJ') {
                self.GenerateModel.IsDailyCRJSelected(true);
            }
        });

        function GenerateData(api) {

            app.utils.turnOnBlocker();

            var isCRJ = self.GenerateModel.IsDailyCRJSelected();
            var dates = '';
            if (isCRJ) {
                dates = app.utils.formatDate(self.GenerateModel.DateFrom()) + '_' + app.utils.formatDate(self.GenerateModel.DateTo());
            }

            app.utils.ajax({
                url: '../../api/Reference/' + api,
                type: 'POST',
                async: true,
                data: ko.toJSON(isCRJ ? dates : self.GenerateModel.CutOff()),
                dataType: 'json',
            }, function (response) {
                if (app.utils.notNullOrUndefined(response)) {
                    app.utils.turnOffBlocker();
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Data Generation', response.Message);
                }
            });
        }

        //#region

    };
})(this.app, jQuery);