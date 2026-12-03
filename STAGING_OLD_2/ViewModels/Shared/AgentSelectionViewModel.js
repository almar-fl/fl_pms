var AgentSelectionModel = function (dialog) {
    //#region Declarations

    var self = this;
    var isSingle = false;

    var isSearch = false;
    
    self.API = {
        Table: '../../api/Reference/GetAgentsByAgentName',
    }
    var closeEvent = function (event, ui) {
        if (app.utils.notNullOrUndefined(app.shared) && app.utils.notNullOrUndefined(app.shared.AgentSelected) && app.utils.notNullOrUndefined(event.keyCode) && event.keyCode == 27) {
            app.shared.AgentSelected(true);
        }
    }

    self.Properties
    self.Agents = ko.observableArray([]);
    self.Agent = ko.observable();
    self.AgentId = ko.observable();
    self.SCOnly = ko.observable(false),
    self.AgentLevel = ko.observable(),
    self.Cancel = function () {
        //app.dialog.close('#' + dialog);

        app.shared.AgentSelected(true);
        $('#' + dialog).dialog("close");
    }

    self.Search = function () {
        isSearch = true;
        self.LoadTable();

    };

    self.NotFound = ko.observable(false);

    self.Clear = function () {
        isSearch = false;
        ClearFilter();
    };


    self.Filter = ko.observable();

    self.Init = function (agentName, agentId, scOnly, agentLevel) {


        app.shared.AgentSelected(false);

        self.Agent(agentName);
        self.AgentId(agentId);

        self.SCOnly(app.utils.notNullOrUndefined(scOnly) ? scOnly : false);
        self.AgentLevel(agentLevel);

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
            data: { query: self.Agent(), agentId: self.AgentId(), scOnly: self.SCOnly(), agentLevel: self.AgentLevel() }
        }, function (data) {
            if (app.utils.notNullOrUndefined(data) && data.length > 0) {

                if (!isSearch) {
                    if (data.length > 1) {
                        isSingle = false;
                        self.Agents(data);
                        app.dialog.load('Select Agent', '#' + dialog, 500, undefined, closeEvent, false);
                    }
                    else {

                        isSingle = true;
                        self.Select(data[0]);

                    }
                } else {

                    self.Agents(data);
                    isSearch = false;
                }
            }
            else {

                app.notification.set('info', 'No Match Found', 'No Record was found using the filter. Please try again.');
                //messageModel.Notify('info', 'No Match Found', '<p>No Record was found using the filter. Please try again.</p>');
                self.NotFound(true);
                app.shared.AgentSelected(true);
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
                            value.Binder(data[value.Property]);

                        }
                        else {
                            if (app.utils.notNullOrUndefined(value.Control)) {
                                $('#' + value.Control).val(data[value.Property]);
                            }
                        }

                    }
                });
                app.shared.AgentSelected(true);
                //app.dialog.close('#' + dialog);

                if (!isSingle) { $('#' + dialog).dialog("close"); }

            }

        }
    }

    function ClearFilter() {
        self.Agent(undefined);
    }


    //#endregion
}

