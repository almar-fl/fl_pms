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
        viewModel = new InventorySummaryViewModel();

        //#region Main Model
        ko.validatedObservable(viewModel.IndexModel);
        ko.attach('IndexModel', viewModel.IndexModel);


        //#endregion 


        viewModel.Init();
    });

    //#endregion

    //#region Models

    var InventorySummaryViewModel = function () {

        //#region Declarations
        var self = this;
        //#endregion

        //#region Properties

        //#region Models

        self.IndexModel = {
            ExceptionList: ['GenerateReport', 'Projects', 'errors'
                , 'isValid'],
            Projects: ko.observableArray(),
            Project: ko.observable(),
            CutOffDate: ko.observable(),
            GenerateReport: function () {
                GenerateReport();
            }
        };

        //#endregion

        //#region Methods

        self.Init = function () {
            $(function () {
                $('body').css('overflow', 'hidden');
            })

            GetProjects();
        };

        //#endregion

        //#endregion

        //#region Private Methods        

        //#region Model Related
        function GenerateReport() {

            if (self.IndexModel.isValid()) {
                app.utils.turnOnBlocker();
                var option = {
                    url: '/ReportGenerator/GenerateInventorySummary',
                    type: 'GET',
                    data: { project: self.IndexModel.Project(), cutOffDate: self.IndexModel.CutOffDate() }
                };
                $.ajax(option).done(function (data) {
                    if (app.utils.notNullOrUndefined(data)) {
                        $('.iframe').html(data);
                        checkIframeLoaded();
                    }
                });
            } else {
                $('#QueryForm').addClass('in');
                self.IndexModel.errors.showAllMessages();
            }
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

        function GetProjects() {         
            app.utils.ajax({
                url: '../../api/Reference/GetProjectsForMasterFile',
                type: 'GET',
                async: true,
                dataType: 'json',
            }, function (data) {
                if (app.utils.notNullOrUndefined(data)) {
                    if (data.length > 0) {
                        var projects = new Dinqyjs.Collection(data).where(function (element) {
                            return element.Code != 'HO';
                        });
                        var mapItem = $.map(projects.raw(), function (item) {
                            return result = {
                                Text: item.Description,
                                Value: item.Code
                            };
                        });
                        if (mapItem.length > 0) {
                            mapItem.unshift({ Text: 'Choose', Value: undefined });
                            self.IndexModel.Projects(mapItem);
                        } else {

                            self.IndexModel.Projects([]);
                        }

                    } else {
                        self.IndexModel.Projects([]);
                    }
                }
            });

        }

        //#endregion

        //#region Data Table



        //#endregion



        //#endregion
    };
})(this.app, jQuery);