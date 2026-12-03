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
        viewModel = new ReleaseCommissionViewModel();

        //#region Main Model

        ko.attach('IndexModel', viewModel.IndexModel);
        ko.validatedObservable(viewModel.QueryModel);
        ko.attach('QueryModel', viewModel.QueryModel);

        //#endregion

        viewModel.Init();

    });

    //#endregion

    //#region Models

    var ReleaseCommissionViewModel = function () {

        //#region Declarations
        var selectedData = '';
        var self = this;
        var isEdit = false;
        var orComposedIds = null;

        //#endregion

        self.IndexModel = {
            ExceptionList: ['ExceptionList'
                , 'ReleaseCommission'
                , 'PrintVoucher'            
                , 'errors'
                , 'isAnyMessageShown'
                , 'isValid'
            ],
            CheckAll: ko.observable(),
            PostedItems: ko.observable(0),
            SelectedItems: ko.observable(0),
            PurchaseAgreementNumber: ko.observable(),
            Percent: ko.observable('0%'),
            IsReleased: ko.observable(),
            ReleaseCommission: function () {
                var selected = [];
                errorsInPost = [];
                var selectedItemsCount = 0;
                var count = 0;

                var forSelectedCommissions = function () {
                    $.each(selected, function (index, element) {
                        app.utils.ajax({
                            url: '../../api/Reference/CommissionSendForRelease',
                            type: 'POST',
                            async: true,
                            data: ko.toJSON(element),
                            dataType: 'json',
                        }, function (response) {
                            count++;
                            var message = {                                                                
                                Message: response.Message,
                                IsSuccess: response.IsSuccess
                            };

                            errorsInPost.push(message);

                            if (count === selectedItemsCount) {
                                self.IndexModel.CheckAll(false);
                                app.notification.set(response.IsSuccess ? 'success' : 'error', 'Commission Releasing', response.Message);
                                if (response.IsSuccess) {
                                    self.CommissionReleasingTable.fnReloadAjax();
                                }
                            }
                        });

                    });
                }

                if ($("input[type='checkbox'][name='post']:visible:checked").length > 0) {
                    self.IndexModel.SelectedItems($("input[type='checkbox'][name='post']:visible:checked").length);
                    $("input[type='checkbox'][name='post']:visible:checked").each(function () {
                        var data = $(this).val();
                        var value = {
                            CommissionIds: data
                        };
                        selected.push(value);

                        var agentName = $(this).parent('td').parent('tr').children('td').eq(4).text();
                        if ($("input[type='checkbox'][name='post']:visible:checked").length == 1) {
                            if (confirm('Are you sure you want to release ' + agentName.trim() + '\'s  commission? ')) {
                                forSelectedCommissions();
                            }
                        }
                    });
                    selectedItemsCount = selected.length;
                    if (selectedItemsCount > 1) {
                        if (confirm('Are you sure you want submit ' + selectedItemsCount + ' items for commission? ')) {
                            forSelectedCommissions();

                        }
                    }
                }
                else {
                    alert('No Item Selected');
                }
            },
            PrintVoucher: function () {
                var option = {
                    url: '/ReportGenerator/GenerateCommissionVoucherUrl',
                    type: 'GET',
                    data: { paNo: self.QueryModel.PurchaseAgreementNumber(), agentName: self.QueryModel.AgentName(), agentLevel: self.QueryModel.AgentLevel(), date: self.QueryModel.DateTo() },
                };
                $.ajax(option).done(function (data) {
                    window.open(data, "_blank");
                });
            }
        };

        self.QueryModel = {
            ExceptionList: [
                             'isValid'
                              , 'errors'
                              , 'Search'
                           ],

            DateTo: ko.observable(),
            PurchaseAgreementNumber: ko.observable(),
            AgentLevel: ko.observable(),
            AgentLevels: ko.observableArray(),
            AgentName: ko.observable(),
            Status: ko.observable(),
            Statuses: ko.observableArray([{ Text: "For Release", Value: false },
                           { Text: "Released", Value: true }]),
            Search: function () {
                if (self.QueryModel.isValid()) {
                    FilterTable();
                    if (self.QueryModel.Status() == false) {
                        $('#PrintVoucher').hide();
                        $('#ReleaseCommission').show();
                    } else {
                        $('#ReleaseCommission').hide();
                        $('#PrintVoucher').show();
                    }
                } else {
                    self.QueryModel.errors.showAllMessages();
                }
            }
        };

        self.Init = function () {
            var dateNow = moment().format('L');
            self.QueryModel.DateTo(dateNow);
            InitializeDataTable();
            GetAgentLevels();
            
            if (self.QueryModel.Status() == false) {
                $('#PrintVoucher').hide();
                $('#ReleaseCommission').show();
            } else {
                $('#ReleaseCommission').hide();
                $('#PrintVoucher').show();
            }

        };


        function FilterTable() {
            if (app.utils.notNullOrUndefined(self.CommissionReleasingTable)) {
                self.CommissionReleasingTable.fnReloadAjax();
            } else {
                InitializeDataTable();
            }
        }

        function GetAgentLevels() {
            app.utils.ajax({
                url: '../../api/Reference/GetAgentLevelsForMasterFile',
                type: 'GET',
                async: true,                
                dataType: 'json',
            }, function (data) {
                var collection = new Dinqyjs.Collection(data).descending(function(element) {
                    return element.Hierarchy;
                });
                var mapItem = $.map(collection.raw(), function (item) {
                    return result = {
                        Text: item.Code,
                        Value: item.Code
                    };
                });
                if (mapItem.length > 0) {
                    self.QueryModel.AgentLevels(mapItem);
                }
                else {
                    self.QueryModel.AgentLevels([]);
                }
            });
        }


        //#region Data Table

        function InitializeDataTable() {
           
            self.CommissionReleasingTable = $('#ReleaseCommissionTable').dataTable({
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
                sAjaxSource: '../../api/Reference/GetReleaseCommission',
                aoColumns: [
                    { mDataProp: 'PurchaseAgreementNumber' }

                ],

                fnServerData: function (sSource, aoData, fnCallback) {
                    var filtersForLot = [
                  { FilterName: "DateTo", Value: app.utils.notNullOrUndefined(self.QueryModel.DateTo()) ? self.QueryModel.DateTo() : null },
                  { FilterName: "PurchaseAgreementNumber", Value: app.utils.notNullOrUndefined(self.QueryModel.PurchaseAgreementNumber()) ? self.QueryModel.PurchaseAgreementNumber() : null },
                  { FilterName: "AgentLevel", Value: self.QueryModel.AgentLevel() },
                  { FilterName: "AgentName", Value: app.utils.notNullOrUndefined(self.QueryModel.AgentName()) ? self.QueryModel.AgentName() : null },
                  { FilterName: "Status", Value: self.QueryModel.Status() }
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
                        containerId: 'ReleaseCommissionTable'
                    };

                    app.utils.ajax(param, function (data) {
                        fnCallback(data);
                    });
                },
                fnRowCallback: function (row, data, displayIndex, displayIndexFull) {
                    var projectedCom = Math.floor(data.ProjectedCommission * 100) / 100;
                    var forRelease = Math.floor(data.ForReleaseThisCutOff * 100) / 100;
                    var released = Math.floor(data.Released * 100) / 100;
                    var shouldBeComm = Math.floor(data.ShouldBeComm * 100) / 100;
                    var balance = Math.floor(data.Balance * 100) / 100;

                    data.CollectionAmount = data.CollectionAmount.toCurrency(2, '.', ',');
                    data.ProjectedCommission = projectedCom.toCurrency(2, '.', ',');
                    data.ForReleaseThisCutOff = forRelease.toCurrency(2, '.', ',');
                    data.Released = released.toCurrency(2, '.', ',');
                    data.ShouldBeComm = shouldBeComm.toCurrency(2, '.', ',');
                    data.Balance = balance.toCurrency(2, '.', ',');

                    ko.renderTemplate('ReleaseCommissionTableTemplate', data, null, row, "replaceChildren");
                    return row;
                }
            });
        }
        //#endregion

        //#region

        $('#closeCommissionVoucher').on('click', function () {
            app.dialog.close('#commissionVoucherDialog');
        });

        $('#releaseCommissionVoucher').on('click', function () {
            //console.log(ko.toJSON(orComposedIds));
            if (app.utils.notNullOrUndefined(orComposedIds)) {
                app.utils.ajax({
                    url: '../../api/Reference/ReleaseCommission',
                    type: 'POST',
                    async: true,
                    data: ko.toJSON(orComposedIds),
                    dataType: 'json',
                }, function (response) {
                    app.dialog.close('#commissionVoucherDialog');
                    app.notification.set(response.IsSuccess ? 'success' : 'error', 'Commission Released', response.Message);
                    FilterTable();
                });
            } else {
                alert("Please Try Again Later");

            }

        });

        self.IndexModel.CheckAll.subscribe(function (data) {
            if (app.utils.notNullOrUndefined(data)) {

                if (data) {
                    $('input[title="SendForApproval"]:visible').prop('checked', true); // Checks it

                } else {
                    $('input[title="SendForApproval"]:visible').prop('checked', false); // Checks it
                }

            }
        });

        //#endregion

    };
})(this.app, jQuery);