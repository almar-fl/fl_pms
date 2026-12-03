////(function (app) {	
//var FilterControl = function(){
//	FilterList: ko.observableArray([{ Field: 'Name', Operator: 'Equals', DataType: 'numeric', Value: 'Test', AndOr: 'None' }]),
//	Filter: ko.observable(''),
//	FilterOperators: ko.observableArray(),
//	IsClearVisible: ko.observable(false),
//	FilterFields: [''],
//	ExceptionList: ['Clear', 'Filter', 'ExceptionList', 'IsClearVisible'],
//	Table: {},
//	AddToFilter: function () { },
//	Clear: function () {
//		ClearFilter();
//	},

//	Filter: function () {
//		FilterItem();
//	},

//	Initialize: function () {
//		InitializeFilterOperator();
//	}

//	//#region Subscriptions

//	//self.FilterModel.Filter.subscribe(function (data) {
//	//	self.FilterModel.IsClearVisible(app.utils.stringNotNullOrEmpty(data))
//	//});

//	//#endregion
//}

////#region Private Methods

//function InitializeFilterOperator() {
//	self.FilterOperators(app.constants.FilterOperators);
//}

//function AddToFilter() {

//}

//function ClearFilter() {
//	self.utils.clearDataModel(self, self.ExceptionList);
//}

//function FilterItem() {
//	if (app.utils.notNullOrUndefined(self.Table)) {
//		self.Table.fnReloadAjax();
//	}
//}

////#endregion

////	app.control = control;
////})(this.app = this.app || {});