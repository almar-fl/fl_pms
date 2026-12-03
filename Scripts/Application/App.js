(function ($) {

    //#region Initialization

    $(function () {
        initializeKnockoutValidation();

        $('a[data-toggle="collapse"]').click(function () {
            var child = $($(this).attr('data-target'));
            var image = $(this).find('i.accord');
            if ($(child).height() == 0) {
                $(image).removeClass('glyphicon glyphicon-chevron-down');
                $(image).addClass('glyphicon glyphicon-chevron-up');
            } else {
                $(image).removeClass('glyphicon glyphicon-chevron-up');
                $(image).addClass('glyphicon glyphicon-chevron-down');
            }
        });
    });

    //#endregion

    //#region Private Methods

    //#region Validation

    function initializeKnockoutValidation() {
        ko.validation.init({ parseInputAttributes: true });
    }

    //#endregion

    //#endregion

    
    

})(jQuery);