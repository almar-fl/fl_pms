$(function () {
    var model = new Vue({
        el: '#paymentCollectionModel',
        data: {
            ProjectCode: '',
            Projects: [],
            ErrorModel: {
                DateFrom: '',
                DateTo: ''
            },
            Statuses: [
                { Text: 'ALL', Value: '' },
                { Text: 'SUCCESFULL', Value: '0' },
                { Text: 'FAILED/CANCELLED', Value: '1' },
                { Text: 'PENDING', Value: '2' },
                { Text: 'VOID', Value: '3' },
                { Text: 'UNDEFINED', Value: '4' }
            ],
            PaymentTypes: [],
            PaymentType: '',
            PaymentOptions: [],
            PaymentOption: '',
            Status: '',
            ReportURL: ''
        },
        methods: {
            GetFilters: function () {
                axios.get('../../api/Administration/GetOnlinePaymentCollectionFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });

                        var mapItemPaymentTypes = $.map(response.data.PaymentTypes, function (item) {
                            return result = {
                                Text: item.Name,
                                Value: item.Name
                            };
                        });

                        var mapItemPaymentOptions = $.map(response.data.PaymentOptions, function (item) {
                            return result = {
                                Text: item.Name,
                                Value: item.Name
                            };
                        });

                        this.ProjectCode = response.data.Projects[0];
                        this.Projects = mapItemProjects;

                        mapItemPaymentTypes.unshift({ Text: 'ALL', Value: '' });
                        this.PaymentTypes = mapItemPaymentTypes;

                        mapItemPaymentOptions.unshift({ Text: 'ALL', Value: '' });
                        this.PaymentOptions = mapItemPaymentOptions;
                    });
            },
            Generate: function () {
                var isValid = this.ValidateFilter();

                if (isValid) {
                    window.isLoaded = false;
                    this.ReportURL = '';

                    $('#loading-wrapper').fadeIn();

                    var dateFrom = $('#dateFrom').val();
                    var dateTo = $('#dateTo').val();
                    var url = window.location.origin + '/Reports/PaymentCollectionReport.aspx?pc=' + this.ProjectCode + '&dF=' + dateFrom + '&dT=' + dateTo;

                    if (app.notNullOrUndefined(this.PaymentType) && app.stringNotNullorEmpty(this.PaymentType)) {
                        url = url + '&pT=' + this.PaymentType;
                    };

                    if (app.notNullOrUndefined(this.Status) && app.stringNotNullorEmpty(this.Status)) {
                        url = url + '&sT=' + this.Status;
                    }

                    if (app.notNullOrUndefined(this.PaymentOption) && app.stringNotNullorEmpty(this.PaymentOption)) {
                        url = url + '&pO=' + this.PaymentOption;
                    }

                   

                    url = url + '&ver=' + app.generateUUID().replace(/\-/g, "");
                    this.ReportURL = url;

                    checkIframeLoaded();
                }


            },
            Reset: function () {
                $('#dateFrom').val('');
                $('#dateTo').val('');
            },
            ValidateFilter: function () {
                var dateFrom = $('#dateFrom').val();
                var dateTo = $('#dateTo').val();
                var errorModel = this.ErrorModel;
                var result = true;

                dateFrom = moment(dateFrom);
                dateTo = moment(dateTo);

                errorModel.DateFrom = dateFrom.isValid() ? '' : 'Date From is not a valid date.';
                errorModel.DateTo = dateTo.isValid() ? '' : 'Date To is not a valid date.'

                if (dateFrom.isValid() && dateTo.isValid()) {
                    errorModel.DateFrom = dateFrom > dateTo ? 'Date From cannot be greater than Date To.' : '';
                }

                $.each(errorModel, function (i, v) {
                    if (app.stringNotNullorEmpty(v)) {
                        result = false;
                        return false;
                    }
                })

                return result;
            }
        },
        mounted: function () {
            this.GetFilters();

            $('#dateFrom, #dateTo').datepicker({
                changeMonth: true,
                changeYear: true
            });

            $('.date').mask('00/00/0000');

        }
    });

    function checkIframeLoaded() {
        setTimeout(function () { //  call a 3s setTimeout when the loop is called
            //  your code here
            //  increment the counter
            if (!isLoaded) { // call the loop function
                checkIframeLoaded(); //  ..  again which will trigger another 
            } else {
                $('#loading-wrapper').fadeOut();
            }
        }, 3000);
    }
})