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
        viewModel = new InventoryListViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.IndexModel);  
        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var InventoryListViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport', 'errors'
                , 'isValid'],
            Phase: ko.observable(),
            Sector: ko.observable(),
            Block: ko.observable(),
            LotClass: ko.observable(),
            LotStatus: ko.observable(),
            LotStatuses: ko.observableArray(),
            CutOffDate: ko.observable().extend({ required: true }),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            self.IndexModel.CutOffDate(moment().format('L'));

            InitializeDropDowns('GetLotStatuses');
        };

        //#endregion

        //#endregion

        //#region Subscriptions  



        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {

            if (self.IndexModel.isValid()) {
                $('#QueryForm').collapse('hide');
                app.utils.turnOnBlocker();
                window.isLoaded = false;
                var option = {
                    url: '/ReportGenerator/GenerateInventoryList',
                    type: 'GET',
                    data: {
                        phaseCode: self.IndexModel.Phase(),
                        sectorCode: self.IndexModel.Sector(),
                        blockCode: self.IndexModel.Block(),
                        lotClassCode: self.IndexModel.LotClass(),
                        lotStatus: self.IndexModel.LotStatus(),
                        cutOffDate: self.IndexModel.CutOffDate()
                    }
                };
                $.ajax(option).done(function (data) {
                    if (app.utils.notNullOrUndefined(data)) {                        
                        $('.iframe').html(data);
                        checkIframeLoaded();
                    }
                });
            }
        }
        function checkIframeLoaded() {
            setTimeout(function () { //  call a 3s setTimeout when the loop is called
                //  your code here
                //  increment the counter
                if (!isLoaded) { //  if isLoaded is false, call the loop function
                    checkIframeLoaded(); //  ..  again which will trigger another 
                } else {
                    app.utils.turnOffBlocker();
                }
            }, 3000);
        }

        function InitializeDropDowns() {
            var raw = GetLotStatus();
            var collection = new Dinqyjs.Collection(raw);
            if (app.utils.notNullOrUndefined(collection)) {
                var newCollection = collection.map(function (element) {
                    return element.Name;
                }).distinct().map(function (element) { return { Text: element, Value: element } });
                if (newCollection.raw().length > 0) {
                    newCollection.raw().unshift({ Text: 'Choose', Value: undefined });

                    self.IndexModel.LotStatuses(newCollection.raw());
                    self.IndexModel.LotStatus('Available');

                }
                else {
                    self.IndexModel.LotStatuses([]);
                }
            }
        }

        function GetLotStatus() {
            var items = [];

            app.utils.ajax({
                url: '../../api/Reference/GetReferences',
                type: 'GET',
                async: false,
                dataType: 'json',
                data: { typeCode: 'LOT_STATUS' }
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