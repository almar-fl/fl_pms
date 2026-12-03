(function (app) {
    //#region Declarations

    var self = {};

    //#endregion

    //#region Properties

    //#region Dual Selection

    self.yesNoList = [{ Text: 'No', Value: false }, { Text: 'Yes', Value: true }];
    self.filterOperators = [{ Text: 'Choose', Value: undefined, ValidDataType: 'all' }
                            , { Text: 'Equal To', Value: '=', ValidDataType: 'all' }
                            , { Text: 'Exactly Equal To', Value: 'x=', ValidDataType: 'string' }
                            , { Text: 'Not Equal To', Value: '<>', ValidDataType: 'all' }
                            , { Text: 'Greater Than', Value: '>', ValidDataType: 'numeric' }
                            , { Text: 'Less Than', Value: '<', ValidDataType: 'numeric' }
                            , { Text: 'Greater Than Or Equal To', Value: '>=', ValidDataType: 'numeric' }
                            , { Text: 'Less Than Or Equal To', Value: '<=', ValidDataType: 'numeric' }
                            , { Text: 'Between', Value: 'Between', ValidDataType: 'numeric' }
                            , { Text: 'Starts With', Value: 'StartsWith', ValidDataType: 'string' }
                            , { Text: 'Ends With', Value: 'EndsWith', ValidDataType: 'string' }
                            , { Text: 'Blank', Value: 'Blank', ValidDataType: 'string' }
                            , { Text: 'Contains', Value: 'Contains', ValidDataType: 'string' }]

    self.filterConcatenators = [{ Text: 'Choose', Value: undefined }, { Text: 'And', Value: '&' }, { Text: 'Or', Value: '|' }, { Text: 'End', Value: '^' }]
    self.filterDataTypes = [{ Text: 'Choose', Value: undefined }, { Text: 'Boolean [True/False]', Value: 'Boolean' }, {Text: 'Numeric with decimal value', Value: 'Decimal'},{Text: 'Enumeration', Value: 'Enum'}, { Text: 'String of Characters', Value: 'String' }, { Text: 'Whole Numbers', Value: 'Numeric' }]

    //#endregion

    //#endregion

    //#region Assignment

    app.constants = self;

    //#endregion

})(this.app = this.app || {});