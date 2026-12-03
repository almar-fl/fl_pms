function validate()
{
    if (document.getElementById("Username").value != "" && document.getElementById("PasswordHash").value != "") {
        document.getElementById('signup-form').onsubmit = function () {
            return true;
        };
    }
    if (document.getElementById("Username").value == "") {
        $('.collapse-none').slideDown();
        document.getElementById("error1").value = '*Username is required';
        document.getElementById("error1").classList.add('text-danger');
        document.getElementById('signup-form').onsubmit = function () {
            return false;
        };
    }
    else if (document.getElementById("Username").value != "") {
        $('#error1').hide();
    }

    if (document.getElementById("PasswordHash").value == "") {
        $('.collapse-none').slideDown();
        document.getElementById("error2").value = '*Password is required';
        document.getElementById("error2").classList.add('text-danger');
        document.getElementById('signup-form').onsubmit = function () {
            return false;
        };

    }
    else if (document.getElementById("PasswordHash").value != "") {
        $('#error2').hide();
    }
    
}
$("#Username").keyup(function () {
    validate();
});
$("#PasswordHash").keyup(function () {
    validate();
});
