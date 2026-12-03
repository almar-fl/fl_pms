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
        viewModel = new SellersListViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var SellersListViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport'],
            AgentCode: ko.observable(),
            AgentCodeData: ko.observable(),
            AgentCodes: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetAgentsByAgentId',
                        data: {
                            query: searchTerm
                        }

                    }).done(callback);
                }
            },
            AgentId: ko.observable(),
            AgentKey: ko.observable(),
            AgentLevelCode: ko.observable(),
            AgentName: ko.observable(),
            AgentData: ko.observable(),
            Agents: function (searchTerm, callback) {
                if (app.utils.notNullOrUndefined(searchTerm) && searchTerm.length >= 3) {
                    $.ajax({
                        dataType: "json",
                        type: 'GET',
                        url: '../../api/Reference/GetAgentsByAgentName',
                        data: {
                            query: searchTerm,
                            scOnly: false
                        },

                    }).done(callback);
                }
            },
            DateFrom: ko.observable(),
            DateTo: ko.observable(),
            Parameter: ko.observable(),
            SelectedParameters: ko.observableArray(),
            Parameters: ko.observableArray([{ Text: "Agent Code", Value: "0", Selected: true },
                { Text: "Agent Name", Value: "1", Selected: true },
                { Text: "Reporting To", Value: "2", Selected: true },
                { Text: "Level", Value: "3", Selected: true },
                { Text: "Agent Address", Value: "4", Selected: true },
                { Text: "Contact Number", Value: "5", Selected: true },
                { Text: "Date Joined", Value: "6", Selected: true },
                { Text: "Created By", Value: "7", Selected: true },
                { Text: "Created Date", Value: "8", Selected: true }]),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {

        };

        self.IndexModel.AgentData.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {
                self.IndexModel.AgentId(data.Id);
                self.IndexModel.AgentKey(data.Key);
                self.IndexModel.AgentName(data.FullName);
            } else {
                self.IndexModel.AgentName(null);
            }
        });


        function GetSelectedParams() {
            var selectedItems = [];
            var parameters = [];
            $.each(self.IndexModel.Parameters(), function (index, element) {
                var item;
                var paramItem;
                if (element.Selected == true) {
                    item = {
                        Value: element.Value,
                        Text: element.Text,
                        Selected: element.Selected
                    }
                    selectedItems.push(item);
                    paramItem = {
                        Value: element.Value,
                        Text: element.Text,
                        Selected: element.Selected
                    }
                    parameters.push(paramItem);
                } else {
                    paramItem = {
                        Value: element.Value,
                        Text: element.Text,
                        Selected: false
                    }
                    parameters.push(paramItem);
                }
            });
            self.IndexModel.Parameters(parameters);
            self.IndexModel.SelectedParameters(selectedItems);

            if (selectedItems.length > 0) {
                GenerateColumnParam(selectedItems);
            } else {
                self.IndexModel.Parameter(null);
            }
        }

        function GenerateColumnParam(array) {
            var param = [];
            $.each(array, function (index, element) {
                param.push(element.Value);
            });

            var paramString = param.join(",");
            self.IndexModel.Parameter(paramString);
        }

        //#endregion

        //#endregion

        //#region Subscriptions

        //#endregion

        //#region Private Methods        

        //#region Model Related

        function GenerateReport() {
            $('#QueryForm').collapse('hide');
            app.utils.turnOnBlocker();
            window.isLoaded = false;

            GetSelectedParams();
            var dateFrom = app.utils.notNullOrUndefined(self.IndexModel.DateFrom()) ? self.IndexModel.DateFrom() : null;
            var dateTo = app.utils.notNullOrUndefined(self.IndexModel.DateTo()) ? self.IndexModel.DateTo() : null;
            var agentCode = app.utils.notNullOrUndefined(self.IndexModel.AgentCode()) ? self.IndexModel.AgentCode() : null;
            var agentLevelCode = app.utils.notNullOrUndefined(self.IndexModel.AgentLevelCode()) ? self.IndexModel.AgentLevelCode() : null;
            //var agentId = app.utils.notNullOrUndefined(self.IndexModel.AgentId()) ? self.IndexModel.AgentId() : null;
            //var agentKey = app.utils.notNullOrUndefined(self.IndexModel.AgentKey()) ? self.IndexModel.AgentKey() : null;
            var paramString = app.utils.notNullOrUndefined(self.IndexModel.Parameter()) ? self.IndexModel.Parameter() : null;
            var agentName = app.utils.notNullOrUndefined(self.IndexModel.AgentName()) ? self.IndexModel.AgentName() : null;

            var option = {
                url: '/ReportGenerator/GenerateSellersList',
                type: 'GET',
                data: { dateFrom: dateFrom, dateTo: dateTo, agentName: agentName, agentCode: agentCode, agentLevelCode: agentLevelCode, columnParam: paramString }
            };
            $.ajax(option).done(function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    $('.iframe').html(data);
                    checkIframeLoaded();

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
        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);