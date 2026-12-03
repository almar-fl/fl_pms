 var AppNotifier = function () {
    var self = this;
    var notifier = new Vue({

        el: '#appNotifier',
        data: {
            header: '',
            message: '',
            type: ''
        }
    });

    self.Show = function (type, header, message) {
        notifier.header = header;
        var messages = '';
        
        if (Array.isArray(message)) {
            $.each(message, function (index, value) {
                messages = messages +  value + "<br />";
            });
            messages = messages;
            notifier.message = messages;

        } else {
            notifier.message = message;

        }
        notifier.type = type;
        //switch (type) {
        //    case 'success':
        //        notifier.type = 'bg-success';
        //        break;
        //    case 'info':
        //        notifier.type = 'bg-info';
        //        break;
        //    case 'error':
        //        notifier.type = 'bg-danger';
        //        break;
        //    case 'warning':
        //    default:
        //        notifier.type = 'bg-warning';
        //        break;
           
        //}
        //$('#appNotifier').modal('show');
        Metro.dialog.open('#appNotifier');
    };


};

var appNotifier = new AppNotifier();