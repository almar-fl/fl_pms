var ContractSelectionModel = function () {
    var self = this;

    var isSearch = false;
    var isSingle = false;
    self.Properties = [];

    var model = new Vue({
        el: '#contractSelectionModel',
        data: {
            List: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0
            }
        },
        methods: {
            GetList: function () {
                var model = this.$data;
                return axios.post('../../api/MapMapping/GetPMSContractsBy', this.TableFilterModel)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data) && response.data.Data.length > 0) {
                            if (isSearch) {                               
                                if (response.data.Data.length > 1) {
                                    isSingle = true;
                                    model.List = response.data.Data;
                                    model.TableFilterModel.PageIndex = response.data.PageIndex;
                                    model.TableFilterModel.TotalRows = response.data.TotalRows;

                                    Metro.dialog.open('#contractDialog');
                                } else {
                                    isSingle = false;
                                    self.Select(response.data.Data[0]);
                                }
                            }
                        } else {
                            appNotifier.Show('error', 'No Record Found', ['No record found in the database.']);
                        }
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetList();
            },
            SelectItem: function (item) {
                isSingle = false;
                self.Select(item);
            }
        }
    })

    self.Init = function (searchTerm, projectCode) {
        model.TableFilterModel.SearchTerm = searchTerm;
        if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
            model.TableFilterModel.Project = projectCode;
        }
        isSearch = true;
        model.GetList();
    }

    self.Select = function (data) {
        if (app.notNullOrUndefined(data)) {
            if (self.Properties.length > 0) {
                $.each(self.Properties, function (index, value) {

                    if (app.notNullOrUndefined(value)
                        && app.notNullOrUndefined(value.UseBinder)
                        && app.notNullOrUndefined(value.ToProperty)
                        && app.notNullOrUndefined(value.FromProperty)) {
                        if (value.UseBinder) {
                            Vue.set(value.Binder, value.ToProperty, data[value.FromProperty]);
                            //value.Binder[value.ToProperty] = data[value.FromProperty];
                        }
                    }

                    if (!value.UseBinder) {
                        Vue.set(value.Binder, value.ToProperty, true);
                    }

                });

                if (!isSingle) { Metro.dialog.close('#contractDialog'); }
            }

        }
    }
};

var contractSelectionModel = new ContractSelectionModel();