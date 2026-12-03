$(function () {
    var model = new Vue({
        el: '#dashboardModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            ProjectCode: undefined,
            Projects: [],
            LandOwnerId: undefined,
            LandOwners: [],
            ErrorModel: {
                ProjectCodeErrorMessage: '',
                LandOwnerErrorMessage: ''
            },
            ProjectLocations: []
        },
        methods: {
            CheckLotReservation: function () {
                var lotBookingId = $('#lotBookingId').val();
                var param = {
                    LotBookingId: lotBookingId
                };
                axios.post('../../api/Transaction/CheckLotBookingReservation', param)
                    .then(response => {
                        var data = response.data;
                        if (response.data.IsSuccessful) {
                            $('#loading-wrapper').fadeIn();
                            window.location.href = '/LotBooking/BookLot?pc=' + data.ProjectCode + '&lotIdKey=' + data.LotId + '_' + data.LotKey;
                        } else {
                        }
                    });
            }

        },
        mounted: function () {
            this.CheckLotReservation();            
        }
    });

})