(function (app, $) {
    //#region Declarations

    var self = {};

    //#endregion


    //#region Properties

    self.set = function (type, titlePrefix, msg) {
        switch (type) {
            case 'success':
                $.pnotify({ title: 'Successful : ' + titlePrefix, text: msg, type: type, styling: 'bootstrap', delay: 3000 });
                break;
            case 'info':
                $.pnotify({ title: 'Information : ' + titlePrefix, text: msg, type: type, styling: 'bootstrap', delay: 3000 });
                break;
            case 'error':
                $.pnotify({ title: 'Error : ' + titlePrefix, text: msg, type: type, styling: 'bootstrap', delay: 3000 });
                break;
            default:
                $.pnotify({ title: 'Notice : ' + titlePrefix, text: msg, styling: 'bootstrap', delay: 3000 });
                break;
        }
    };

    //#endregion

    //#region Assignment

    app.notification = self;

    //#endregion
})(this.app = this.app || {}, jQuery)
