var ContractEntrySelectionModel = function (dialog) {
    //#region Declarations

    var self = this;
    var isSingle = false;

    var isSearch = false;

    self.API = {
        Table: '../../api/Reference/GetContractEntriesByPANumber',
    }


    self.Properties;
    self.LotDescription = ko.observable();
    self.Prospect = ko.observable();
    self.IsCancelled = ko.observable();
    self.ContractEntries = ko.observableArray([]);
    self.ContractEntry = ko.observable();
    self.Cancel = function () {
        //app.dialog.close('#' + dialog);

        app.shared.ContractEntrySelected(true);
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

    var closeEvent = function (event, ui) {
        if (app.utils.notNullOrUndefined(app.shared) && app.utils.notNullOrUndefined(app.shared.ContractEntrySelected) && app.utils.notNullOrUndefined(event.keyCode) && event.keyCode == 27) {
            app.shared.ContractEntrySelected(true);
          

        }

    }

    self.Filter = ko.observable();

    self.Init = function (paNumber, lotDescription, isCancelled) {
        
        isCancelled = app.utils.notNullOrUndefined(isCancelled) ? isCancelled : false;


        app.shared.ContractEntrySelected(false);

        self.ContractEntry(paNumber);
        self.LotDescription(lotDescription);
        self.IsCancelled(isCancelled);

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
            data: { query: self.ContractEntry(), lotDescription: self.LotDescription(), isCancelled: self.IsCancelled() }
        }, function (data) {
            if (app.utils.notNullOrUndefined(data) && data.length > 0) {
                if (!isSearch) {
                    if (data.length > 1) {
                        isSingle = false;
                        self.ContractEntries(data);
                        app.dialog.load('Select ContractEntry', '#' + dialog, 600, undefined, closeEvent, false);
                    }
                    else {

                        isSingle = true;
                        self.Select(data[0]);

                    }
                } else {

                    self.ContractEntries(data);
                    isSearch = false;
                }
            }
            else {

                //app.notification.set('info', 'No Match Found', 'No Record was found using the filter. Please try again.');
                messageModel.Notify('info', 'No Match Found', '<p>No Record was found using the filter. Please try again.</p>');
                app.shared.ContractEntrySelected(true);
            }
        });
    }

    self.Select = function (data) {
        if (app.utils.notNullOrUndefined(data)) {
            if (app.utils.notNullOrUndefined(self.Properties)) {
                $.each(self.Properties, function (index, value) {
                    if (app.utils.notNullOrUndefined(value)
                        && app.utils.notNullOrUndefined(value.UseBinder)
                        && app.utils.notNullOrUndefined(value.Property)) {
                        if (value.UseBinder && app.utils.notNullOrUndefined(value.Binder)) {
                            if (typeof (data[value.Property]) === 'object') {
                                value.Binder(data[value.Property].Id + '_' + data[value.Property].Key);
                            } else {
                                value.Binder(data[value.Property]);
                            }
                        }
                        else {
                            if (app.utils.notNullOrUndefined(value.Control)) {
                                $('#' + value.Control).val(data[value.Property]);
                            }
                        }

                    }
                });
                app.shared.ContractEntrySelected(true);
                //app.dialog.close('#' + dialog);

                if (!isSingle) { $('#' + dialog).dialog("close"); }

            }

        }
    }

    function ClearFilter() {
        self.ContractEntry(undefined);
        self.LotDescription(undefined);
    }


    //#endregion
}

