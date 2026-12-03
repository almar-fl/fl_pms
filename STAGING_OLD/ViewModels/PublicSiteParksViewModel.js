$(function () {

    var model = new Vue({
        el: '#siteParksModel',
        data: {
            //APIURL: 'http://localhost:51470/',
            APIURL: pscAPI,
            Breadcrumb: {
                URL: '#',
                SelectedPark: '',
                SelectedData: ''
            },
            LandOwners: []
        },
        methods: {
            GetLandOwners: function () {
                axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + pc)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {
                            this.Breadcrumb.URL = '/PublicSiteDevMap/ProjectSelection?loc=' + response.data[0].ProjectLocation;
                            this.Breadcrumb.SelectedPark = response.data[0].ProjectLocation;
                            this.Breadcrumb.SelectedData = response.data[0].ProjectDescription.toUpperCase();

                            var landOwners = Enumerable.From(response.data).OrderBy(function (x) {
                                return x.Code;
                            }).ToArray();

                            var listItems = [];

                            $.each(landOwners, function (i, v) {
                                listItems.push({
                                    ImagePath: '/FileStash/Sites/' + v.ProjectLocation + '/' + v.ProjectCode + '.jpg',
                                    SiteDevURL: '/PublicSiteDevMap/SiteDev?pc=' + v.ProjectCode + '&lo=' + v.ComposedId,
                                    Description:  v.ProjectDescription + ' ' + v.Code
                                });
                            });

                            this.LandOwners = listItems;
                        } else {
                            this.LandOwners = [];
                        }
                    });
            }
        },
        mounted: function () {
            this.GetLandOwners();
        }
    });

})