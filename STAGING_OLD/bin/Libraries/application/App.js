var app = {
    defaultGuid: '00000000-0000-0000-0000-000000000000',
    mapModel: function (objToMap, sourceObj) {

        for (var i in objToMap)
            if (sourceObj.hasOwnProperty(i))
                sourceObj[i] = objToMap[i];

    },
    notNullOrUndefined: function (obj) {
        return obj != null || obj != undefined;
    },
    stringNotNullorEmpty: function (obj) {
        return obj != '';
    },
    getIdKey: function (obj) {

        var result = {
            Id: null,
            Key: ''
        };

        if (this.notNullOrUndefined(obj) && this.stringNotNullorEmpty(obj)) {
            result.Id = obj.substring(0, obj.indexOf('_'));
            result.Key = obj.substring(obj.indexOf('_') + 1, obj.length);
        }


        return result;
    },
    turnOnBlocker: function (message) {
        window.turnOnBlockerActivity = false;

        if (message === null || message === undefined || message === '') message = 'Loading...';
        window.blockerActivity = Metro.activity.open({
            type: 'simple',
            style: 'color',
            overlayColor: '#fff',
            overlayAlpha: 0,
            text: '<div class=\'mt-2 text-small\'>' + message + '</div>'
        });

    },
    turnOffBlocker: function () {
        window.turnOnBlockerActivity = true;
        Metro.activity.close(window.blockerActivity);

    },
    ValidateForm: function (formId) {
        var validator = Metro.validator;
        var inputs = $(formId).find("[data-validate]");
        var count = 0;
        $.each(inputs, function (e, v) {
            var field = $('#' + v.id);
            if (!validator.validate(field, undefined)) {
                count++;
            }
        });
        return count == 0;

    },
    ResetValidator: function (formId) {
        var validator = Metro.validator;
        validator.reset(formId);
    },
    ComputePMT: function (ratePerPeriod, numberOfPayments, presentValue, futureValue, type) {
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


};

