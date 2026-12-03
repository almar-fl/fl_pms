//Vue.filter('moment', function (value) {
//    return moment(value).format('MMMM DD, YYYY');
//});

//Vue.prototype.moment = moment;
Vue.prototype.$format = function (val) {

    return val.format(2);
}
Vue.prototype.moment = moment;

Vue.component('search-input', {
    props: ['searchterm'],
    template: `<div class="search-input input"><input type="text" v-bind:searchterm="searchterm" v-on:input="$emit('input', $event.target.value)" /><div class="button-group"><button class="button" type="button" v-on:click='$emit("search")'><span class="mif-search"></span></button></div></div>`
});
Vue.component('row-selector', {
    props: ['noofrows'],
    data: function () {
        return {
            options: []
        }   
    },
    template: `<select v-bind:noofrows="noofrows" v-on:input="event => { $emit('input', event.target.value) }"><option v-for="item in options" :value="item">{{ item }}</option></select>`,
    methods: {
        GetConfig: function () {

            axios.get('/api/AppConfig/GetAppConfigByCode?code=TABLE_ROW_COUNT_LIST')
                .then(response => {
                    if (response.data != undefined && response.data != null) {

                        this.options = response.data.Value.split(',');
                    }

                });
        }
    },
    mounted: function () {
        this.GetConfig();
    }

});
Vue.component('table-pagination', {
    props: ['totalrows', 'noofrows', 'pageindex'],
    data: function () {
        return {
            pages: []
        }
    },
    template: `<ul class="pagination mt-2 float-right"><li class="page-item" v-on:click="$emit('next-page', false)"  v-bind:class="{disabled : pageindex === 0}"><a class="page-link" v-on:click.prevent>< Previous</a></li><li v-for="(item, key ,index) in pages" class="page-item" v-bind:class="{ active: item == pageindex }"><a class="page-link" v-on:click="$emit('page-click', item)" v-on:click.prevent>{{item + 1}}</a></li> <li class="page-item service" v-on:click="$emit('next-page', true)"  v-bind:class="{disabled : pageindex === last}"><a class="page-link" v-on:click.prevent>Next ></a></li></ul>`,

    watch: {
        totalrows: function (val) {
            var rows = this.noofrows != undefined ? this.noofrows : 0;
            var pageVal = val <= rows ? 1 : (val / rows);
            this.pages = Array.from(Array(Math.ceil(pageVal)).keys());
        },
        pageindex: function (val) {
                        
        },
        noofrows: function (val) {
            var rows = val != undefined ? val : 0;
            var pageVal = this.totalrows <= rows ? 1 : (this.totalrows / rows);
            this.pages = Array.from(Array(Math.ceil(pageVal)).keys());
        }
    },
    computed: {
        last: function () {
            return Object.keys(this.pages).length - 1;
        }
    },
    mounted: function () {
        this.pageindex = 0;
        this.pages = [0]
    }

});