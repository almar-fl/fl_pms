$(function () {
    window.model = new Vue({
        el: '#projectSelectionModel',
        data: {

        },
        methods: {
            GetProjects: function () {
                var model = this.$data;
                axios.get('../../api/MapMapping/GetPMSProjects')
                    .then(response => {
                        if (response.data != undefined && response.data != null) {
                            Metro.dialog.open('#projectSelectionDialog');

                            var selectVal = {};
                            $.each(response.data, function (i, v) {
                                selectVal[v.Code] = v.Code;
                            })

                            var select = $('#projects').data('select');
                            select.data(selectVal);
                        }
                    });
            },
            ProjectSelect: function () {
                var projectCode = $('#projects').val();
                if (app.notNullOrUndefined(projectCode) && app.stringNotNullorEmpty(projectCode)) {
                    window.location.href = "../Home/MainMap?projectCode=" + projectCode;
                }
            }
        },
        mounted: function () {
            Metro.init()
            this.GetProjects();            
        }


    })
    window.vm = model;
    
})

