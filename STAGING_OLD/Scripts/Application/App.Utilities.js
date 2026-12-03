(function (app, ko, $) {

    //#region Declarations

    var self = {};
    var moduleName = '';
    //#endregion

    //#region Properties

    self.setModuleName = function(param) {
        moduleName = param;
    }

    //#region Knockout Modelling

    self.clearDataModel = function (source, exception) {
        clearDataModel(source, exception);
    };

    self.cloneDataModel = function (source, exception) {
        return cloneDataModel(source, exception);
    };

    self.inheritDataModel = function (source, destination, exception) {
        inheritDataModel(source, destination, exception);
    };



    //#endregion

    //#region AJAX

    self.ajax = function (param, callback) {
        ajaxCall(param, callback);
    }

    self.get = function (url, callBack) {
        get(url, callBack, undefined, false);
    }

    self.getWithPayload = function (url, callBack, paramObject) {
        get(url, callBack, paramObject, true);
    }

    //#endregion

    //#region UI Blocker on AJAX

    self.turnOnBlocker = function () {
        turnBlockerOn();
    }

    self.turnOnBlocker = function (message) {
        turnBlockerOn(message);
    }

    self.turnOffBlocker = function () {
        turnBlockerOff();
    }

    //#endregion

    //#region Upload

    self.upload = function (url, formData, callBack) {

        upload(url,formData, callBack);
    }

    //#endregion

    //#region Object Validation

    self.formatDate = function (obj) {
        return formatDate(obj);
    }
    self.dateDiff = function (date1,date2, interval) {
        return dateDiff(date1,date2, interval);
    }
    self.notNullOrUndefined = function (obj) {
        return notNullUndefined(obj);
    }

    self.stringNotNullOrEmpty = function (obj) {
        return stringNotNullOrEmpty(obj);
    }

    self.numericNotNullOrUndefinedOrZero = function (obj) {
        return numericNotNullUndefinedOrZero(obj);
    }
    
    self.valueComparison = function (original, comparer, result) {
        return checkComparison(original, comparer, result);
    }

    self.checkPasswordStrength = function (password, result, isImage) {
        return checkStrength(password, result, isImage);
    }

    //#endregion

    //#region Extension

    self.toMoney = function (numeric, decimalSeparator, thousandSeparator) {
        var num = parseFloat(numeric);
        return num.toCurrency(numeric, decimalSeparator, thousandSeparator);
    }
    self.toFloatNumber = function(obj) {
        return formatNumber(obj);
    }

    self.pmt = function(ratePerPeriod, numberOfPayments, presentValue, futureValue, type) {
        return pmt(ratePerPeriod, numberOfPayments, presentValue, futureValue, type);
    }
    //#endregion



    //#endregion

    //#region Prototypes

    Number.prototype.toCurrency = function (decimals, decimal_sep, thousands_sep) {
        var n = this,
        c = isNaN(decimals) ? 2 : Math.abs(decimals),
        d = decimal_sep || '.',
        t = (typeof thousands_sep === 'undefined') ? ',' : thousands_sep,
        sign = (n < 0) ? '-' : '',
        i = parseInt(n = Math.abs(n).toFixed(c)) + '',
        j = ((j = i.length) > 3) ? j % 3 : 0;
        return sign + (j ? i.substr(0, j) + t : '') + i.substr(j).replace(/(\d{3})(?=\d)/g, "$1" + t) + (c ? d + Math.abs(n - i).toFixed(c).slice(2) : '');
    }
 
    //#endregion

    //#region Private Methods

    function pmt(ratePerPeriod, numberOfPayments, presentValue, futureValue, type) {
        if (!futureValue) futureValue = 0;
        if (!type) type = 0;
        if (ratePerPeriod != 0.0) {
            // Interest rate exists
     
            var q = Math.pow(1 + ratePerPeriod, numberOfPayments);
            
            return (ratePerPeriod * (futureValue + (q * presentValue))) / ((-1 + q) * (1 + ratePerPeriod * (type)));

        } else if (numberOfPayments != 0.0) {
            // No interest rate, but number of payments exists
            return (futureValue + presentValue) / numberOfPayments;
        }

        return 0;
    }
    function isFunction(x) {
        return Object.prototype.toString.call(x) == '[object Function]';
    }
    function formatNumber(obj) {
      
        var result = 0;
        if (self.notNullOrUndefined(obj)) {
            result = obj.toString().replace(/,/g, '');
            result = parseFloat(result);
            if (isNaN(result)) {
                result = 0;
            }
        }
        return result;
    }
      
    function formatDate(obj) {
        if (stringNotNullOrEmpty(obj)) {
            var output = moment(obj).format('L');

            return output;
        } else {
            return null;
        }
    }

    function dateDiff(date1, date2, interval) {
        var second = 1000, minute = second * 60, hour = minute * 60, day = hour * 24, week = day * 7;
        date1 = new Date(date1);
        date2 = new Date(date2);
        var timediff = date2 - date1;
        if (isNaN(timediff)) return NaN;
        switch (interval) {
            case "years":
                return date2.getFullYear() - date1.getFullYear();
            case "months":
                return (
                    (date2.getFullYear() * 12 + date2.getMonth())
                        -
                        (date1.getFullYear() * 12 + date1.getMonth())
                );
            case "weeks":
                return Math.floor(timediff / week);
            case "days":
                return Math.floor(timediff / day);
            case "hours":
                return Math.floor(timediff / hour);
            case "minutes":
                return Math.floor(timediff / minute);
            case "seconds":
                return Math.floor(timediff / second);
            default:
                return undefined;
        }
    }

    function numericNotNullUndefinedOrZero(obj) {
        return notNullUndefined(obj) ? obj > 0 : false;
    }

    function stringNotNullOrEmpty(obj) {
        return notNullUndefined(obj) ? obj != '' : false;
    }

    function notNullUndefined(obj) {
        return obj == null
            ? false
            : obj == undefined
                ? false
                : true;
    }

    function checkComparison(original, comparer, result) {
        if ((original != null || original != undefined) && (comparer != null || comparer != undefined)
            && original == comparer) {
            $(result).removeClass()
            $(result).addClass('strong')
            return '<span class="glyphicon glyphicon-ok"></span>';
        }
        else {
            $(result).removeClass();
            $(result).addClass('short');
            return '<span class="glyphicon glyphicon-remove"></span>';
        }
    }

    function checkStrength(password, result, isImage) {
        var strength = 0
        if (password.length < 6) {
            $(result).removeClass();
            $(result).addClass('short');
            return (isImage ? '<span class="glyphicon glyphicon-remove"></span>' : 'Too short');
        }
        if (password.length > 7) strength += 1
        if (password.match(/([a-z].*[A-Z])|([A-Z].*[a-z])/)) strength += 1
        if (password.match(/([a-zA-Z])/) && password.match(/([0-9])/)) strength += 1
        if (password.match(/([!,%,&,@,#,$,^,*,?,_,~])/)) strength += 1
        if (password.match(/(.*[!,%,&,@,#,$,^,*,?,_,~].*[!,",%,&,@,#,$,^,*,?,_,~])/)) strength += 1
        if (strength < 2) {
            $(result).removeClass()
            $(result).addClass('weak')
            return (isImage ? '<span class="glyphicon glyphicon-remove"></span>' : 'Weak');
        } else if (strength == 2) {
            $(result).removeClass()
            $(result).addClass('good')
            return (isImage ? '<span class="glyphicon glyphicon-ok"></span>' : 'Good');
        } else {
            $(result).removeClass()
            $(result).addClass('strong')
            return (isImage ? '<span class="glyphicon glyphicon-ok"></span>' : 'Strong');
        }
    }

    function get(url, callBack, paramObject, withPayload) {
        if (withPayload) {
            if (notNullUndefined(paramObject)) {
                $.getJSON(url, paramObject, function (itemReturn) {
                    callback(itemReturn)
                });
            }
        }
        else {
            $.getJSON(url, function (itemReturn) {
                callback(itemReturn)
            });
        }
    }

    function upload(url, formData, callBack) {
        var csrfToken = $("input[name='__RequestVerificationToken']").val();
        var settings = {
            url: url,
            type: 'POST',
            data: formData,
            headers: {
                __RequestVerificationToken: csrfToken
            },
            cache: false,
            contentType: 'multipart/form-data',
            processData: false,
            beforeSend: function () {
                turnBlockerOn();
            },
            success: function (response) {
                if (callback && typeof callback == 'function') {
                    callback(response);
                }
                else {
                    if (response.IsSuccess)
                        app.notification.set('success', 'Upload', response.Message);
                    else
                        app.notification.set('error', 'Upload', response.Message);
                }
            },
            error: function (XMLHttpRequest) {
                if (XMLHttpRequest.status == 401) {
                    window.location = "../../../Public/Login";
                }

                app.notification.set('error', 'Upload', XMLHttpRequest.statusText);
            },
            complete: function () {
                turnBlockerOff();
            }
        };

        $.ajax(settings);
    }

    function showLoading(container) {
        $('#' + container).block({
            message: 'Loading...', css: {
                width: 'auto',
                border: 'solid 2px #79B7E7',
                color: '#E17009',
                padding: '6px',
                margin: '5px',
                'font-family': '"Helvetica Neue", Arial, "Liberation Sans", FreeSans, sans-serif',
                'font-weight': 'bold', 'font-size': '16px'
            },
            fadeIn: 0, fadeOut: 0, overlayCSS: { opacity: 0 }, baseZ: 1
        });
    }

    function hideLoading(container) {
        $('#' + container).unblock();
    }


    function formatString() {
        for (var i = 1; i < arguments.length; i++) {
            var exp = new RegExp('\\{' + (i - 1) + '\\}', 'gm');
            arguments[0] = arguments[0].replace(exp, arguments[i]);
        }
        return arguments[0];
    };

    function turnBlockerOn() {
        var formattedMessage = formatString('<div style="margin:10px 0; z-index: 9999;"><div style="float:center; display:block;"><img src="/Content/Skin1/Images/Loader.gif" /></div><div style="float:center;"><h2><span style="margin-left:5px;"></span>{0}</h2></div></div>', 'Please wait...');
        $.blockUI({ message: formattedMessage, overlayCSS: { opacity: 0.7 } });
    }

    function turnBlockerOn(message) {
        if (!self.notNullOrUndefined(message)) {
            message = 'Please Wait...';
        }

        var formattedMessage = formatString('<div style="margin:10px 0; z-index: 9999;"><div style="float:center; display:block;"><img src="/Content/Skin1/Images/Loader.gif" /></div><div style="float:center;"><h2><span style="margin-left:5px;"></span>{0}</h2></div></div>', message);
        $.blockUI({ message: formattedMessage, overlayCSS: { opacity: 0.7 } });
    }

    function turnBlockerOff() {
        $.unblockUI({});
    }

    function ajaxCall(param, callback) {

        var settings = {
            dataType: "json",
            data: null,
            containerId: false,
            authenticate: false,
            async: false,
            type: "GET",
            url: "",
        };
        

        options = $.extend({}, settings, param);

        if (!options.authenticate) {
            turnBlockerOn();
        }

        var csrfToken = $("input[name='__RequestVerificationToken']").val();

        $.ajax({
            //headers: { __RequestVerificationToken: csrfToken },
            crossDomain: true,
            url: options.url,
            type: options.type,
            data: options.data,
            async: options.async,
            contentType: "application/json; charset=utf-8",
            dataType: options.dataType,
            beforeBegin: function () {

            },
            beforeSend: function (XMLHttpRequest) {
                if (param.containerId) {
                    showLoading(param.containerId);
                }
            },
            success: function (responseData, textStatus, jqXHR) {
                if (options.authenticate) {
                    window.location = responseData != null ? responseData : "/";
                }
                callback(responseData);
            },
            error: function (XMLHttpRequest, textStatus) {
                app.notification.set('error', 'Ajax Request', XMLHttpRequest.statusText);

                // Not authorize to access return to login
                if (XMLHttpRequest.status == 401) {
                    window.location = "/Error/Unauthorized";
                }
            },
            complete: function (jsonData, textstatus) {
                if (param.containerId) {
                    hideLoading(param.containerId);
                }

                turnBlockerOff();
            }
        });

    }

    function clearDataModel(source, exception) {
        for (prop in source) {
            if (exception == undefined || exception.indexOf(prop) < 0) {
                if (typeof (source[prop]) === 'function') {
                    source[prop](undefined);
                }
                else {
                    source[prop] = undefined;
                }
            }
        }
    }

    function cloneDataModel(source, exception) {
        var clonedObject = {};
        for (prop in source) {
            if (exception == undefined || exception.indexOf(prop) < 0) {
                if (typeof (source[prop]) === 'function')
                    clonedObject[prop] = source[prop]();
                else
                    clonedObject[prop] = source[prop];
            }
        }
        return clonedObject;
    }

    function inheritDataModel(source, destination, exception) {
        for (prop in source) {
            if (exception == undefined || exception.indexOf(prop) < 0) {
                if (destination.hasOwnProperty(prop)) {
                    if (typeof (destination[prop]) == 'function')
                        destination[prop](source[prop]);
                    else
                        destination[prop] = source[prop];
                }
            }
        }
    }

    //#endregion

    app.utils = self;
})(this.app = this.app || {}, ko, jQuery);