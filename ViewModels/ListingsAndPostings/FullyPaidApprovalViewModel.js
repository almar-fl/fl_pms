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
        viewModel = new FullyPaidApprovalViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);
        ko.validatedObservable(viewModel.PrintingFullyPaidModel);
        ko.attach('PrintingFullyPaidModel', viewModel.PrintingFullyPaidModel);
        //#endregion

        viewModel.Init();

    });

    //#endregion

    //#region Models

    var FullyPaidApprovalViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;

        //#endregion

        self.IndexModel = {
            CheckAll: ko.observable(),
            PostedItems: ko.observable(0),
            SelectedItems: ko.observable(0),
            IsFullyPaid: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Percent: ko.observable('0%'),
            FullyPaid: function () {
                var selected = [];
                errorsInPost = [];
                var selectedItemsCount = 0;
                var count = 0;

                var forSelectedPANumber = function () {
                    $.each(selected, function (index, element) {
                        app.utils.ajax({
                            url: '../../api/Reference/ApproveFullyPaid',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(element),
                            dataType: 'json',
                        }, function (response) {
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
                                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Posting Fully Paid', response.Message);
                                if (response.IsSuccess) {
                                    self.FullyPaidTable.fnReloadAjax();
                                }
                            }
                        });

                    });
                }

                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {

                    //$('#PostingModal').modal('show');


                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);
                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {
                        var data = $(this).val();
                        var value = {
                            Id: data.split('_')[0],
                            Key: data.split('_')[1]
                        };
                        selected.push(value);

                        var panumber = $(this).parent('td').parent('tr').children('td').eq(4).text();
                       
                        if ($("input[type='checkbox'][name='post']:visible:checked").length == 1) {
                         
                            if (confirm('Are you sure you want to tag '+panumber.trim()+' item as Fully Paid? ')) {
                                forSelectedPANumber();
                            }
                        }
                             
                    });
                    
                    selectedItemsCount = selected.length;
                    if (selectedItemsCount > 1) {
                        if (confirm('Are you sure you want to tag ' + selectedItemsCount + ' items as Fully Paid? ')) {
                            forSelectedPANumber();

                        }
                    }

                    //else {

                    //    if (confirm('Are you sure you want to tag ' + selectedItemsCount + ' item as Fully Paid? ')) {
                    //        $.each(selected, function (index, element) {
                    //            app.utils.ajax({
                    //                url: '../../api/Reference/ApproveFullyPaid',
                    //                type: 'POST',
                    //                async: true,
                    //                data: ko.toJSON(element),
                    //                dataType: 'json',
                    //            }, function (response) {
                    //                count++;
                    //                var message = {
                    //                    Id: element.Id,
                    //                    Key: element.Key,
                    //                    Message: response.Message,
                    //                    IsSuccess: response.IsSuccess
                    //                };

                    //                errorsInPost.push(message);

                    //                if (count === selectedItemsCount) {
                    //                    self.IndexModel.CheckAll(false);
                    //                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Posting Fully Paid', response.Message);
                    //                    if (response.IsSuccess) {
                    //                        self.FullyPaidTable.fnReloadAjax();
                    //                    }
                    //                }
                    //            });

                    //        });

                    //    }
                    //}
                    
                }
                    
                else {
                    alert('No Selected Item');

                }
            },
            Close: function () {
                $('#PostingModal').modal('hide');
            }
        };


        self.QueryModel = {
            FirstName: ko.observable(),
            Surname: ko.observable(),
            MiddleName: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            Status: ko.observable(),
            Statuses: ko.observableArray([{ Text: "Not Fully Paid", Value: "Not Fully Paid" },
                { Text: "Fully Paid", Value: "Fully Paid" }
            ]),
            Search: function () {
                FilterTable();
            }
        };

        self.PrintingFullyPaidModel = {
            ExceptionList: ['ExceptionList'
                , 'RemarksList'
                , 'Proceed'
                , 'Cancel'
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'],
            CoNumber: ko.observable().extend({ required: true }),
            CoDate: ko.observable().extend({ required: true }),
            PurchaseAgreementNumber: ko.observable(),
            Proceed: function () {
                UpdateItem();
            },
            Cancel: function () {
                app.dialog.close('#printFullyPaidMaintenance');
            }
        }


        self.Init = function () {
            InitializeDataTable();
        };


        function FilterTable() {
            if (app.utils.notNullOrUndefined(self.FullyPaidTable)) {
                self.FullyPaidTable.fnReloadAjax();
            } else {
                InitializeDataTable();
            }


        }

   


        function UpdateItem() {
            if (self.PrintingFullyPaidModel.isValid()) {
                app.utils.ajax({
                    url: '../../api/Reference/UpdateFullyPaid',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(app.utils.cloneDataModel(self.PrintingFullyPaidModel, self.PrintingFullyPaidModel.ExceptionList)),
                    dataType: 'json',
                }, function (response) {
                    if (app.utils.notNullOrUndefined(response)) {
                        app.notification.set(response.IsSuccess ? 'success' : 'error', 'Saving Credit Memo Entry', response.Message);
                        if (response.IsSuccess) {
                            app.dialog.close('#printFullyPaidMaintenance');
                            self.FullyPaidTable.fnReloadAjax();

                            if (confirm('Do you want to print the Certificate of Ownership?')) {
                                PrintFullyPaid();
                            }
                        }

                    }
                });
            }
        }

        function PrintFullyPaid() {
            app.dialog.close('#printFullyPaidMaintenance');
            var option = {
                url: '../ReportGenerator/PrintFullyPaidTest',
                type: 'GET',
                data: { paNumber: self.PrintingFullyPaidModel.PurchaseAgreementNumber() },

            };
            $.ajax(option).done(function (data) {
                
            });
        }

        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="Post"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="Post"]:visible').prop('checked', false); // Checks it
                }

            }

        });

        $('#closeFullyPaidPrinting').on('click', function () {
            app.dialog.close('#fullyPaidPrinting');
            app.dialog.load('Edit Fully Paid Printing', '#printFullyPaidMaintenance');
        });


        //#region Data Table

        function InitializeDataTable() {

            self.FullyPaidTable = $('#FullyPaidApprovalTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetFullyPaidApprovals',
                aoColumns: [
                    { mDataProp: 'FirstName' },
                    { mDataProp: 'Surname' },
                    { mDataProp: 'MiddleName' },
                    { mDataProp: 'PurchaseAgreementNumber' },
                    { mDataProp: 'IsFullyPaid' }
                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                  { FilterName: "FirstName", Value: app.utils.notNullOrUndefined(self.QueryModel.FirstName()) ? self.QueryModel.FirstName() : null },
                  { FilterName: "Surname", Value: app.utils.notNullOrUndefined(self.QueryModel.Surname()) ? self.QueryModel.Surname() : null },
                  { FilterName: "MiddleName", Value: app.utils.notNullOrUndefined(self.QueryModel.MiddleName()) ? self.QueryModel.MiddleName() : null },
                  { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                  { FilterName: "Status", Value: app.utils.notNullOrUndefined(self.QueryModel.Status()) ? self.QueryModel.Status() : null }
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
                        containerId: 'FullyPaidApprovalTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    data.PrintRecord = function (data) {
                        app.utils.clearDataModel(self.PrintingFullyPaidModel, self.PrintingFullyPaidModel.ExceptionList);
                        if (data.CoNumber != '-' && data.CoDateToString != '-') {
                            app.utils.inheritDataModel(data, self.PrintingFullyPaidModel, self.PrintingFullyPaidModel.ExceptionList);
                            self.PrintingFullyPaidModel.CoDate(data.CoDateToString);
                        }
                        app.dialog.load('Fully Paid', '#printFullyPaidMaintenance', 400);
                        self.PrintingFullyPaidModel.errors.showAllMessages(false);
                        self.PrintingFullyPaidModel.PurchaseAgreementNumber(data.PurchaseAgreementNumber);
                        self.PrintingFullyPaidModel.CoDate(data.CoDateToString);

                    };

                    data.Balance = data.Balance.toCurrency(2, '.', ',');

                    ko.renderTemplate('FullyPaidApprovalTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }
        //#endregion



    };
})(this.app, jQuery);