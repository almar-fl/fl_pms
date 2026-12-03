$(function () {

    var model = new Vue({
        el: '#loginModel',
        data: {

        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            SampleGet: function () {
                axios.get(url)
                    .then(response => {
                        
                    });
            }
        },
        mounted: function () {

        }
    });

})