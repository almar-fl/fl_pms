$(function () {
    var model = new Vue({
        el: '#lotBookingModel',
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
            GetLandOwners: function () {
                var listItems = [];
                var projectCode = this.ProjectCode;

                if (app.notNullOrUndefined(projectCode)) {
                    this.ErrorModel.ProjectCodeErrorMessage = '';

                    axios.get(this.APIURL + 'api/Reference/CP_GetLandOwners?projectCode=' + projectCode)
                        .then(response => {
                            var projects = Enumerable.From(response.data)
                                .OrderBy(function (x) {
                                    return x.Description;
                                })
                                .ToArray();

                            var mapItem = $.map(projects, function (item) {
                                return result = {
                                    Text: item.Description,
                                    Value: item.Id + '_' + item.Key
                                };
                            });

                            if (mapItem.length > 0) {
                                //mapItem.unshift({ Text: 'Choose', Value: undefined });                             
                                listItems = mapItem;
                                this.LandOwnerId = listItems[0].Value;
                            } else {
                                listItems = [];
                                this.LandOwnerId = undefined;
                            }
                            this.LandOwners = listItems;
                        });
                } else {
                    this.LandOwners = [];
                    this.LandOwnerId = undefined;
                }
            },
            GetProjectsByLocation: function () {

                axios.get(this.APIURL + 'api/Reference/GetProjectsByLocation?location=' + loc)
                    .then(response => {
                        var listItems = [];

                        var projects = Enumerable.From(response.data)
                            .Where(function (x) {
                                return x.Location != '' || x.Location != null;
                            })
                            .OrderBy(function (x) {
                                return x.Code;
                            })
                            .ToArray();

                        $.each(projects, function (i, v) {
                            listItems.push({
                                ImagePath: '/FileStash/Sites/' + loc + '/' + v.Code + '.jpg',
                                SiteParksURL: '/PublicSiteDevMap/SiteParks?pc=' + v.Code,
                                Description: v.Description,
                                DisplayDescription: v.TownOrCity + ', ' + v.Province
                            });
                        })

                        this.ProjectLocations = listItems;
                    });
            },
            SelectLocation: function (val) {
                if (app.stringNotNullorEmpty(val) && app.notNullOrUndefined(val)) {
                    window.location.href = "/PublicSiteDevMap/ProjectSelection?loc=" + val;
                } else {
                    window.location.href = "/PublicSiteDevMap";
                }
            }

        },
        mounted: function () {
            if (app.stringNotNullorEmpty(loc)) {
                this.GetProjectsByLocation();
            }

        }
    });

})