var ProspectSelectionModel = function (dialog) {
    //#region Declarations

    var self = this;
    var isSingle = false;

    var isSearch = false;

    var closeEvent = function (event, ui) {
        if (app.utils.notNullOrUndefined(app.shared) && app.utils.notNullOrUndefined(app.shared.ProspectSelected) && app.utils.notNullOrUndefined(event.keyCode) && event.keyCode == 27) {
            app.shared.ProspectSelected(true);
        }
    }

    self.API = {
        Table: '../../api/Reference/GetProspectsByProspectName',
    }


    self.Properties;
    self.Prospects = ko.observableArray([]);
    self.Prospect = ko.observable();
    self.ProspectId = ko.observable();

    self.ProspectData;
    self.Cancel = function () {
        //app.dialog.close('#' + dialog);

        app.shared.ProspectSelected(true);
        $('#' + dialog).dialog("close");
    }

    self.Search = function () {
        isSearch = true;
        self.LoadTable();

    };

    self.Clear = function () {
        isSearch = false;
        ClearFilter();
    };


    self.Filter = ko.observable();

    self.Init = function (prospectName, prospectId) {
       

        app.shared.ProspectSelected(false);
        
        self.Prospect(prospectName);
        self.ProspectId(prospectId);
        isSearch = false;
        self.LoadTable();
    }
    //#region Properties
    self.LoadTable = function () {
        app.utils.ajax({
            url: self.API.Table,
            type: 'GET',
            async: true,
            dataType: 'json',
            data: { query:self.Prospect(), prospectId: self.ProspectId()  }
        }, function (data) {
            if (app.utils.notNullOrUndefined(data) && data.length > 0) {

                if (!isSearch) {
                    if (data.length > 1) {
                        isSingle = false;
                        self.Prospects(data);
                        app.dialog.load('Select Prospect', '#' + dialog, 500, undefined, closeEvent, false);
                    }
                    else {

                        isSingle = true;
                        self.Select(data[0]);

                    }
                } else {

                    self.Prospects(data);
                    isSearch = false;
                }
            }
            else {

                //app.notification.set('info', 'No Match Found', 'No Record was found using the filter. Please try again.');
                messageModel.Notify('info', 'No Match Found', '<p>No Record was found using the filter. Please try again.</p>');
                app.shared.ProspectSelected(true);
            }
        });
    }

    self.Select = function (data) {
        if (app.utils.notNullOrUndefined(data)) {

            if (app.utils.notNullOrUndefined(self.ProspectData)) {
                self.ProspectData(data);
            }
            if (app.utils.notNullOrUndefined(self.Properties)) {

                $.each(self.Properties, function (index, value) {
                    if (app.utils.notNullOrUndefined(value)
                        && app.utils.notNullOrUndefined(value.UseBinder)
                        && app.utils.notNullOrUndefined(value.Property)) {
                        if (value.UseBinder && app.utils.notNullOrUndefined(value.Binder)) {
                            value.Binder(data[value.Property]);
                        }
                        else {
                            if (app.utils.notNullOrUndefined(value.Control)) {
                                $('#' + value.Control).val(data[value.Property]);
                            }
                        }

                    }
                });
                app.shared.ProspectSelected(true);
                //app.dialog.close('#' + dialog);

                if (!isSingle) { $('#' + dialog).dialog("close"); }

            }

        }
    }

    function ClearFilter() {
        self.Prospect(undefined);
        self.ProspectId(undefined);
    }


    //#endregion
}

