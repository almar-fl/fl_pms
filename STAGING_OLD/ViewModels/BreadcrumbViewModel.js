$(function () {

    var model = new Vue({
        el: '#breadcrumbModel',
        data: {
            APIURL: pscAPI,
            URL: '#',
        },
        methods: {
            SamplePost: function () {
                axios.post(url, param)
                    .then(response => {
                        model.AccountInformations = response.data;
                    });
            },
            GetProject: function () {
                axios.get(this.APIURL + 'api/Reference/GetProjectBy?code=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            
                            //this.URL = 
                        };
                    });
            }
        },
        mounted: function () {
            if (app.notNullOrUndefined(pc) && app.stringNotNullorEmpty(pc)
                && app.notNullOrUndefined(vn) && app.stringNotNullorEmpty(vn)) {
                this.GetProject();
            }
        }
    });

})