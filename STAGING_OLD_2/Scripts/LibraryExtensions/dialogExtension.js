(function (app, $) {

    //#region Declarations

    var self = this;

    //#endregion

    //#region Properties

    self.close = function (target) {
        $(target).dialog("close");
    }

    self.load = function (title, target, width, height, closeEvent, resizable) {
      
        if (!app.utils.notNullOrUndefined(closeEvent)) {
           
            $(target).dialog({
                dialogClass: 'no-close',
                autoOpen: false,
                title: title,
                width: width,
                modal: true,
                minHeight: 'auto',
                height: !app.utils.notNullOrUndefined(height) ? 'auto' : height,
                show: 'fade',
                hide: 'fade',
                resizable: app.utils.notNullOrUndefined(resizable) ? resizable : true
            });
        } else {

            $(target).dialog({
                dialogClass: 'no-close',
                autoOpen: false,
                title: title,
                width: width,
                modal: true,
                minHeight: 'auto',
                height: !app.utils.notNullOrUndefined(height) ? 'auto' : height,
                show: 'fade',
                hide: 'fade',
                resizable: true,
                close: closeEvent
            });
        }
     

        $(target).dialog("open");
    }

    //#endregion

    //#region Assignment

    app.dialog = self;

    //#endregion

})(this.app = this.app || {}, jQuery)
