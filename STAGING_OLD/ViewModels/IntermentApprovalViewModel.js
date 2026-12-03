$(function () {

    var model = new Vue({
        el: '#intermentApprovalModel',
        data: {
            AppointmentDetails: {
                Id: 0,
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
                EpitaphImageURL: '../../Content/Images/cross.png',
                FuneralHomeName: '',
                FuneralHomeAddress: '',
                FuneralContactNo: '',
                EpitaphText: 'IN_LOVING_MEMORY',
                DateOfInterment: ''
            },
            Appointments: [],
            TableFilterModel: {
                SearchTerm: undefined,
                NumberOfRows: 10,
                PageIndex: 0,
                TotalRows: 0,
                StatusCode: 'INTERMENT_STATUS_PENDING'
            },
            Statuses: [],
            Contracts: [],
            ContractList: [],
            IntermentFees: [],
            Epitaphs: [{ Text: 'In loving Memory', Value: 'IN_LOVING_MEMORY' }, { Text: 'Forever in our Hearts', Value: 'FOREVER_IN_OUR_HEARTS' }],
            MarbleCharacters: [{ Text: 'Cross', Value: 'cross' }, { Text: 'Bible', Value: 'bible' }, { Text: 'Flower', Value: 'flower' }],
            IsChangeStatusButtonShown: false
        },
        methods: {
            GetAppointmentDetails: function (item) {
                axios.get('../../api/Transaction/GetIntermentAppointmentById?id=' + item.Id)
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
                            details.EpitaphImageURL = '../../Content/Images/' + data.MarbleCharacter + '.png';
                            this.IntermentFees = data.IntermentFees;


                            this.IsChangeStatusButtonShown = data.Status.Code == 'INTERMENT_STATUS_APPROVED';

                            $('#intermentappointment-modal').modal();
                        }
                    });
            },
            GetAppointmentList: function () {
                var model = this;

                axios.post('../../api/Administration/GetIntermentApprovalsTable', model.TableFilterModel)
                    .then(response => {
                        this.Appointments = response.data.Data;
                        this.TableFilterModel.PageIndex = response.data.PageIndex;
                        this.TableFilterModel.TotalRows = response.data.TotalRows;
                    });
            },
            TablePageClick: function (val) {
                this.TableFilterModel.PageIndex = val;
                this.GetAppointmentList();
            },
            TableNextPage: function (val) {
                this.TableFilterModel.PageIndex = this.TableFilterModel.PageIndex + (val ? 1 : -1);
                this.GetAppointmentList();
            },
            GetStatuses: function () {
                var code = 'INTERMENT_STATUS';
                axios.get('../../api/Administration/GetReferenceByReferenceType?referenceTypeCode=' + code)
                    .then(response => {
                        if (app.notNullOrUndefined(response.data)) {
                            this.Statuses = response.data;
                        }
                    });
            },
            ChangeStatus: function (status) {
                var param = {
                    Id: this.AppointmentDetails.Id,
                    StatusAction: status
                }
                axios.post('../../api/Administration/ChangeIntermentAppointmentStatus', param)
                    .then(response => {
                        var isSuccess = response.data.IsSuccessful;

                        appNotifier.Show(isSuccess ? 'success' : 'error', isSuccess ? 'Appointment Change Status Successful' : 'Appointment Change Status Failed', response.data.Messages);
                        if (isSuccess) {
                            $('#intermentappointment-modal').modal('hide');
                            this.GetAppointmentList();
                        }
                    });
            }
        },
        mounted: function () {
            this.GetStatuses();
            this.GetAppointmentList();
        },
        watch: {
            'TableFilterModel.SearchTerm': function () {
                this.TableFilterModel.PageIndex = 0;
                this.debouncedGetList();
            },
            'TableFilterModel.NumberOfRows': function (val) {
                this.TableFilterModel.NumberOfRows = val;
                this.TableFilterModel.TotalRows = 0;

                this.GetAppointmentList();
            }
        },
        created: function () {
            this.debouncedGetList = _.debounce(this.GetAppointmentList, 500);
        }
    });

})