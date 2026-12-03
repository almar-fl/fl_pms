$(function () {

    var model = new Vue({
        el: '#viewAppointModel',
        data: {
            AppointmentDetails: {
                Id: id,
                PANo: '',
                Lot: '',
                Project: '',
                ProjectDescription: '',
                TimeOfInterment: '',
                AppointmentDateTime: '',
                Balance: 0,
                BalanceFormatted: '',
                Note: '',
                Age: 0,
                MarbleCharacter: 'cross',
                MarbleMessage: '',
                AuthorizedPerson: '',
                MarbleEpitaph: 'In loving Memory',
                MarbleDate: '',
                EpitaphImageURL: '../Content/Images/cross.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: 'IN_LOVING_MEMORY',
                DateOfInterment: ''
            },
            Appointments: [],
            Statuses: [],
            Contracts: [],
            ContractList: [],
            IntermentFees: [],
            Epitaphs: [{ Text: 'In loving Memory', Value: 'IN_LOVING_MEMORY' }, { Text: 'Forever in our Hearts', Value: 'FOREVER_IN_OUR_HEARTS' }],
            MarbleCharacters: [{ Text: 'Cross', Value: 'cross' }, { Text: 'Bible', Value: 'bible' }, { Text: 'Flower', Value: 'flower' }]
        },
        methods: {
            GetAppointmentDetails: function () {
                
                axios.get('../../api/Transaction/GetIntermentAppointmentByIdUser?id=' + this.AppointmentDetails.Id)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            var data = response.data;
                            this.AppointmentDetails = data;
                            var details = this.AppointmentDetails;
                            details.Lot = data.LotDescription;
                            details.StatusName = data.Status.Name;
                            details.DateOfBirth = moment(data.DateOfBirth).format('L');
                            details.DateOfDeath = moment(data.DateOfDeath).format('L');
                            details.DateOfInterment = moment(data.DateOfInterment).format('L');
                            details.Age = moment(data.DateOfDeath).diff(moment(data.DateOfBirth), 'years');
                            details.AppointmentDateTime = moment(data.DateOfAppointment).format('L') + ' ' + data.TimeOfAppointment;
                            details.BalanceFormatted = numeral(data.Balance).format('0,0.00');
                            details.MarbleEpitaph = Enumerable.From(this.Epitaphs).First(function (x) {
                                return x.Value == data.EpitaphText;
                            }).Text;
                            
                            details.MarbleCharacter = Enumerable.From(this.MarbleCharacters).First(function (x) {
                                return x.Value == data.MarbleCharacter;
                            }).Text;
                            details.MarbleDate = details.DateOfBirth + ' - ' + details.DateOfDeath;
                            details.EpitaphImageURL = '../Content/Images/' + data.MarbleCharacter + '.png';
                            this.IntermentFees = data.IntermentFees;
                          
                        }
                    });
            },
            GetStatuses: function () {
                var code = 'INTERMENT_STATUS';
                axios.get('../../api/Administration/GetReferenceyByReferenceType?referenceTypeCode=' + code)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Statuses = response.data;
                        }
                    });
            },
        },
        mounted: function () {
            this.GetAppointmentDetails();
        }
    });

})


function printCasketForm(selector) {
    kendo.drawing.drawDOM($(selector)).then(function (group) {
        kendo.drawing.pdf.saveAs(group, "CasketMeasurementForm.pdf");
    });
}

function printInterment(selector) {
    kendo.drawing.drawDOM($(selector)).then(function (group) {
        kendo.drawing.pdf.saveAs(group, "IntermentAppointmentDetails.pdf");
    });
}