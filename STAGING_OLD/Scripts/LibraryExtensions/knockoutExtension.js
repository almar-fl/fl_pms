//#region Bindings

//#region Binding Stopper

ko.bindingHandlers.stopBinding = {
    init: function () {
        return { controlsDescendantBindings: true }
    }
}

ko.virtualElements.allowedBindings.stopBinding = true;

//#endregion

//#region Validation Engine

ko.bindingHandlers['validationEngine'] = {

    'init': function (el, valueAccessor, bindingsAccessor, viewModel) {
        //var $el = $(el);
        //$el.validationEngine();
    },
    'update': function (el, valueAccessor, bindingsAccessor, viewModel) {

    },

}

//#endregion

//#region File Binding

ko.bindingHandlers.filevalue = {
    init: function (element, valueAccessor, allBindings, viewModel, bindingContext) {
        $(element).change(function () {
            var self = $(this);
            var elementValue = self.val();
            var value = valueAccessor();

            if (!this.files)
                value({
                    filePath: elementValue,
                    name: elementValue.substr(elementValue.lastIndexOf('\\') + 1)
                });
            else {
                if (!self.val() || this.files.length <= 0) {
                    value(undefined);
                } else {
                    value(this.files[0]);
                }
            }
        });
    },
    update: function (element, valueAccessor, allBindings, viewModel, bindingContext) {
        var self = $(element);
        var value = valueAccessor();
        var currentValue = ko.unwrap(value);

        if (!element.files) {
            self.val(currentValue ? currentValue.filePath : undefined);
        }
        else {
            if (currentValue && currentValue['type'])
                element.files[0] = currentValue;
            else
                self.val(undefined);
        }
    }
};

//#endregion

//#region Date Binding

ko.bindingHandlers.datepicker = {
    init: function (element, valueAccessor, allBindingsAccessor) {
        //initialize datepicker with some optional options
        var options = allBindingsAccessor().datepickerOptions || {};

        var funcOnSelectdate = function () {
            var observable = valueAccessor();
            var d = $(element).datepicker("getDate");
            var timeInTicks = d.getTime() + (-1 * (d.getTimezoneOffset() * 60 * 1000));

            observable("/Date(" + timeInTicks + ")/");
        }
        options.onSelect = funcOnSelectdate;

        $(element).datepicker(options);

        //handle the field changing
        ko.utils.registerEventHandler(element, "change", funcOnSelectdate);

        //handle disposal (if KO removes by the template binding)
        ko.utils.domNodeDisposal.addDisposeCallback(element, function () {
            $(element).datepicker("destroy");
        });

    },
    update: function (element, valueAccessor) {
        var value = ko.utils.unwrapObservable(valueAccessor());

        //handle date data coming via json from Microsoft
        if (String(value).indexOf('/Date(') == 0) {
            value = new Date(parseInt(value.replace(/\/Date\((.*?)\)\//gi, "$1")));
        }

        current = $(element).datepicker("getDate");

        if (value - current !== 0) {
            $(element).datepicker("setDate", value);
        }
    }
};

//#endregion

//#region Numeric Binding

ko.bindingHandlers.numeric = {
    init: function (element, valueAccessor) {
        $(element).on("keydown", function (event) {
            // Allow: backspace, delete, tab, escape, and enter
            if (event.keyCode == 46 || event.keyCode == 8 || event.keyCode == 9 || event.keyCode == 27 || event.keyCode == 13 ||
                // Allow: Ctrl+A
                (event.keyCode == 65 && event.ctrlKey === true) ||
                // Allow: . ,
                (event.keyCode == 188 || event.keyCode == 190 || event.keyCode == 110) ||
                // Allow: home, end, left, right
                (event.keyCode >= 35 && event.keyCode <= 39)) {
                // let it happen, don't do anything
                return;
            }
            else {
                // Ensure that it is a number and stop the keypress
                if (event.shiftKey || (event.keyCode < 48 || event.keyCode > 57) && (event.keyCode < 96 || event.keyCode > 105)) {
                    event.preventDefault();
                }
            }
        });
    }
};

//#endregion

//#region Autonumeric Binding

ko.bindingHandlers['autoNumeric'] = {

    'init': function (el, valueAccessor, bindingsAccessor, viewModel) {
        var $el = $(el),
            bindings = bindingsAccessor(),
            settings = bindings.settings,
            value = valueAccessor();

        function updateModelValue() {
            value(ko.bindingHandlers['autoNumeric'].getElementValue($el));
        };

        if (settings.pSign === 's') {
            settings.aSign = ' ' + settings.aSign;
        } else {
            if (settings.aSign != null) {
                settings.aSign = settings.aSign + ' ';
            }
        }

        $el.autoNumeric(settings);
        $el.autoNumeric('set', ko.bindingHandlers['autoNumeric'].getModelValue(value));
        $el.change(updateModelValue);
    },
    'update': function (el, valueAccessor, bindingsAccessor, viewModel) {
        var $el = $(el),
            newValue = ko.bindingHandlers['autoNumeric'].getModelValue(valueAccessor()),
            elementValue = ko.bindingHandlers['autoNumeric'].getElementValue($el),
            valueHasChanged = (newValue != elementValue);

        if ((newValue === 0) && (elementValue !== 0) && (elementValue !== "0")) {
            valueHasChanged = true;
        }

        if (valueHasChanged) {
            $el.autoNumeric('set', newValue);
            setTimeout(function () { $el.change() }, 0);
        }
    },

    getElementValue: function (el) {
        return parseFloat(el.autoNumeric('get'), 10);
    },

    getModelValue: function (accessor) {
        return parseFloat(ko.utils.unwrapObservable(accessor()), 10);
    },

}

//#endregion

//#region Phone Binding

ko.bindingHandlers.phone = {
    init: function (element, valueAccessor) {
        $(element).on("keydown", function (event) {
            // Allow: backspace, delete, tab, escape, and enter
            if (event.keyCode == 46 || event.keyCode == 8 || event.keyCode == 9 || event.keyCode == 27 || event.keyCode == 13 ||
                //Allow: asterisk
                (event.keyCode == 221) ||
                //Allow: parenthesis
                (event.keyCode == 56) || (event.keyCode == 57) || (event.keyCode == 48) ||
                //Allow: dash
                (event.keyCode == 189) ||
                //Allow: plus
                (event.keyCode == 107) ||
                // Allow: Ctrl+A
                (event.keyCode == 65 && event.ctrlKey === true) ||
                // Allow: . ,
                (event.keyCode == 188 || event.keyCode == 190 || event.keyCode == 110) ||
                // Allow: home, end, left, right
                (event.keyCode >= 35 && event.keyCode <= 39)) {

                return;
            }
            else {
                // Ensure that it is a number and stop the keypress
                if (event.shiftKey || (event.keyCode < 48 || event.keyCode > 57) && (event.keyCode < 96 || event.keyCode > 105)) {
                    event.preventDefault();
                }
            }
        });
    }
};

//#endregion

//#region Currency

ko.bindingHandlers.valueAsCurrency = {
    init: function (element, valueAccessor) {
        var observable = valueAccessor(),
            formatted = ko.computed({
                read: function (key) {
                    return 'Php ' + parseFloat((+observable())).toCurrency(2, '.', ',');
                },
                write: function (value) {
                    value = parseFloat(value).toCurrency(2, '.', ',');
                    observable(isNaN(value) ? null : value);
                },
                disposeWhenNodeIsRemoved: element
            });

        ko.applyBindingsToNode(element, { value: formatted });
    }
};

ko.bindingHandlers.textAsCurrency = {
    init: function (element, valueAccessor) {
        var observable = valueAccessor(),
            formatted = ko.computed({
                read: function (key) {
                    return 'Php ' + parseFloat((+observable())).toCurrency(2, '.', ',');
                },
                write: function (value) {
                    value = parseFloat(value).toCurrency(2, '.', ',');
                    observable(isNaN(value) ? null : value);
                },
                disposeWhenNodeIsRemoved: element
            });

        ko.applyBindingsToNode(element, { text: formatted });
    }
};

//#endregion

//#endregion

//#region Extenders

//#region Format Extension

ko.extenders.format = function (target, formatType) {
    var self = this;

    self.mobileFormat = function (newValue) {
        var current = target();
        var valueToWrite = formattedValue;

        if (newValue) {
            var formattedValue = newValue.replace(/-/g, '');
            if (formattedValue.length != 11)
                return;

            if (!/\d{1,11}/.test(formattedValue))
                return;

            if (typeof String.format == 'function')
                valueToWrite = String.format('{0}-{1}-{2}', formattedValue.substr(0, 4),
                formattedValue.substr(4, 3), formattedValue.substr(7));
            else
                valueToWrite = formattedValue.substr(0, 4) + '-' + formattedValue.substr(4, 3) + '-' + formattedValue.substr(7);
        }

        if (valueToWrite !== current)
            target(valueToWrite);
        else if (newValue !== current)
            target.notifySubscribers(valueToWrite);
    };

    var formats = {
        mobile: function (newValue) {
            self.mobileFormat(newValue);
        }
    };

    var result = ko.computed({
        read: target,
        write: formats[formatType] || function (newValue) {
            if (newValue !== current)
                target.notifySubscribers(newValue);
        }
    }).extend({ notify: 'always' });

    result(target());
    return result;
};


//#endregion

//#endregion

//#region Prototypes

Number.prototype.toCurrency = function (decimals, decimal_sep, thousands_sep) {
    alert(this);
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

