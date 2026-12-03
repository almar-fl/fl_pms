var LotSelectionModel = function (dialog) {
    //#region Declarations

    var self = this;
    var isSingle = false;

    var isSearch = false;

    self.API = {
        Table: '../../api/Reference/GetLotsByParameter',
    }


    self.Properties;
    self.Lots = ko.observableArray([]);
    self.Lot = ko.observable();
    self.PhaseCode = ko.observable(null);
    self.BlockCode = ko.observable(null);
    self.LotClassCode = ko.observable(null);
    self.SectorCode = ko.observable(null);

    self.LotData;
    self.Cancel = function () {
        //app.dialog.close('#' + dialog);

        app.shared.LotSelected(true);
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
        if (app.utils.notNullOrUndefined(app.shared) && app.utils.notNullOrUndefined(app.shared.LotSelected) && app.utils.notNullOrUndefined(event.keyCode) && event.keyCode == 27) {
            app.shared.LotSelected(true);
        }
    }


    self.Filter = ko.observable();

    self.Init = function(lotDescription,phaseCode,sectorCode,blockCode,lotClassCode) {


        app.shared.LotSelected(false);

        self.Lot(lotDescription);
        self.PhaseCode(app.utils.notNullOrUndefined(phaseCode) ? phaseCode: null);
        self.SectorCode(app.utils.notNullOrUndefined(sectorCode) ? sectorCode : null);
        self.BlockCode(app.utils.notNullOrUndefined(blockCode) ? blockCode : null);
        self.LotClassCode(app.utils.notNullOrUndefined(lotClassCode) ? lotClassCode : null);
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
            data: { query: self.Lot(), phaseCode: self.PhaseCode(), sectorCode: self.SectorCode(), blockCode: self.BlockCode(), lotClassCode: self.LotClassCode() }
        }, function (data) {
            if (app.utils.notNullOrUndefined(data) && data.length > 0) {

                if (!isSearch) {
                    if (data.length > 1) {
                        isSingle = false;
                        self.Lots(data);
                        app.dialog.load('Select Lot', '#' + dialog, 700, undefined, closeEvent, false);
                    }
                    else {

                        isSingle = true;
                        self.Select(data[0]);

                    }
                } else {

                    self.Lots(data);
                    isSearch = false;
                }
            }
            else {

                //app.notification.set('info', 'No Match Found', 'No Record was found using the filter. Please try again.');
                messageModel.Notify('info', 'No Match Found', '<p>No Record was found using the filter. Please try again.</p>');
                app.shared.LotSelected(true);
            }
        });
    }

    self.Select = function (data) {
        if (app.utils.notNullOrUndefined(data)) {

            self.LotData(data);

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
                app.shared.LotSelected(true);
                //app.dialog.close('#' + dialog);

                if (!isSingle) { $('#' + dialog).dialog("close"); }

            }

        }
    }

    function ClearFilter() {
        self.Lot(undefined);
        self.PhaseCode(undefined);
        self.SectorCode(undefined);

        self.BlockCode(undefined);
        self.LotClassCode(undefined);


    }


    //#endregion
}

