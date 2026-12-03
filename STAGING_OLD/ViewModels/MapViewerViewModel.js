(function ($) {

    window.model = new Vue({
        el: '#mapViewer',
        data: {
            MainMaps: [],
            Test: [{ Path: '../../FileStash/MainMap/24cf95eb-e799-4488-9459-a457c2fee1dc.png' },
                { Path: '../../FileStash/MainMap/1203f092-4edd-44e5-8776-a539f07b97bb.png' }]
        },
        methods: {
            GetItem: function (projectCode) {      
                var model = this;

                axios.get('../../api/MapMapping/GetMainMaps?projectCode=' + projectCode)
                    .then(response => {     
                        var maps = [];

                        if (app.notNullOrUndefined(response.data) && response.data.length > 0) {                                                     
                            
                            $.each(response.data, function (i, v) {
                                maps.push({
                                    Path: '../../FileStash/MainMap/' + v.ImageName
                                })                                
                            })                               
                        } else {
                            var noImage = {
                                Path: '../../Content/Images/DefaultNoImage.jpg'
                            };

                            maps.push(noImage)                            
                        }

                        model.MainMaps = maps;

                        Vue.nextTick(function () {
                            model.ImplementCarousel();
                        }.bind(model));
                    });
            },
            ImplementCarousel: function () {
                $('.owl-carousel').owlCarousel({
                    items: 1,
                    loop: true,
                    autoplay: true,
                    autoplayTimeout: 5000,
                    animateOut: 'fadeOut',
                    animateIn: 'fadeIn',
                    margin: 10,

                });
            }
        },

        mounted: function () {           
            Metro.init();
            var projectCode = getURLVariables().projectCode;
            this.GetItem(projectCode);
           
        }


    })
    window.vm = model;


    function getURLVariables() {
        var vars = [], hash;
        var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
        for (var i = 0; i < hashes.length; i++) {
            hash = hashes[i].split('=');
            vars.push(hash[0]);
            vars[hash[0]] = hash[1];
        }
        return vars;
    }

    

})(jQuery);


