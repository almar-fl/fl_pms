$(function () {
    var model = new Vue({
        el: '#customerListModel',
        data: {
            ProjectCode: '',
            Projects: [],
            ErrorModel: {
                DateFrom: '',
                DateTo: ''
            },            
            ReportURL: '',
            IsAllSites: false
        },
        methods: {
            GetFilters: function () {
                axios.get('../../api/Administration/GetCustomerListReportFilter')
                    .then(response => {
                        var mapItemProjects = $.map(response.data.Projects, function (item) {
                            return result = {
                                Text: item,
                                Value: item
                            };
                        });
                    
                        this.ProjectCode = response.data.Projects[0];
                        this.Projects = mapItemProjects;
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
                    var url = window.location.origin + '/Reports/CustomerListReport.aspx?pc=' + this.ProjectCode + '&dF=' + dateFrom + '&dT=' + dateTo;
                    
                    url = url + '&ver=' + app.generateUUID().replace(/\-/g, "");
                    this.ReportURL = url;

                    checkIframeLoaded();
                }


            },
            Reset: function () {
                $('#dateFrom, #dateTo').val(moment().format('L'))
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

            $('#dateFrom, #dateTo').val(moment().format('L'))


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