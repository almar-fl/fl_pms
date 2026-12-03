

$(function () {

    var model = new Vue({
        el: '#homeModel',
        data: {
            Announcements: []
        },
        methods: {
            GetAnnouncements: function () {
                var model = this;

                axios.get('../../api/AppConfig/GetActiveAnnouncements')
                    .then(response => {
                        model.Announcements = response.data;

                        Vue.nextTick(function () {
                            model.PlayAnnouncement();

                            var height = document.body.clientHeight;

                            var list = document.getElementsByClassName("memoContent");
                            for (var i = 0; i < list.length; i++) {
                                list[i].style.height = height + 'px';
                            }

                        }.bind(model));
                    });
            },
            PlayAnnouncement: function () {
                $('.owl-carousel').owlCarousel({
                    items: 1,
                    loop: true,
                    autoplay: true,
                    autoplayTimeout: 10000,
                    animateOut: 'fadeOut',
                    animateIn: 'fadeIn',
                    margin: 10
                });

            }
        },
        mounted: function () {
            Metro.init();
            this.GetAnnouncements();
        }
    });


    window.vm = model;


})