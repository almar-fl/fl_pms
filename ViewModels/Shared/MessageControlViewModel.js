var MessageModel = function () {
    //#region Declarations

    var self = this;

    self.Notify = function (type, header, message) {
        $('#messageControl').empty();

        var popUpClass = 'panel panel-danger';
        var headerIconClass = 'headerIcon error';

        switch (type) {
            case 'error':
            default:
                popUpClass = 'panel panel-danger';
                headerIconClass = 'headerIcon error';
                break;
            case 'warning':
                popUpClass = 'panel panel-warning';
                headerIconClass = 'headerIcon warning';
                break;
            case 'info':
                popUpClass = 'panel panel-info';
                headerIconClass = 'headerIcon info';
                break;
            case 'success':
                popUpClass = 'panel panel-success';
                headerIconClass = 'headerIcon success';
                break;
        }

        var content = '<div class="' + popUpClass + '">' +
                        '<div class="panel-heading">' +
                            '<i class="' + headerIconClass + '"></i>' +
                                '<span style="font-size: 14px; font-weight: bold" class="panel-title">' + header + '</span>' +
                        '</div>' +
                        '<div class="panel-body">' +
                            '<div>' + message + '</div>' +
                        '</div>' +
                      '</div>' +
                       '<div class="buttons">' +
                            '<input type="button" id="unload" class="auxillaryButton" value="OK" />' +
                        '</div>'

        $('#messageControl').html(content);

        app.dialog.load('Notification', '#messageControl', 500, undefined, undefined, false);

        $('#unload').click(function (e) {
            e.preventDefault();
            confirmResponse = true;
            //app.dialog.close('#messageControl');
            window.scrollTo(0, 0);
            $('#messageControl').dialog("close");
        });
    }



    self.Confirm = function (target, header, message) {
        //self.PanelClass('panel panel-info');
        //self.HeaderIconClass('headerIcon info');

        //self.Header(header);
        //self.Message(message);
        //self.UnloadCaption('No');

        //self.IsConfirmedVisible(true);
        //self.IsUnloadVisible(true);
        //app.dialog.load('Notification', '#messageControl', 500);

        //app.notification.confirm(target, header, message);
    }

    self.Prompt = function (header, message) {
        //self.PanelClass('panel panel-info');
        //self.HeaderIconClass('headerIcon info');

        //self.Header(header);
        //self.Message(message);

        //self.IsDoneVisible(true);
        //app.dialog.load('Notification', '#messageControl', 500);
    }

    self.Done = function () {
        //promptAnswer = self.Answer();
        //app.dialog.close('#messageControl');        
    }

    self.Confirmed = function () {
        //confirmResponse = true;
    }



    self.Unload = function () {
        //confirmResponse = false;
        //app.dialog.close('#messageControl');        
    }

    self.Set = function () {
    }

    //#region Properties


    //#endregion
}

var messageModel = new MessageModel();
