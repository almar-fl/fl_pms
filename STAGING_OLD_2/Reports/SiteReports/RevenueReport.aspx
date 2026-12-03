<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="RevenueReport.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.SiteReports.RevenueReport" %>
<%@ Register TagPrefix="rsweb" Namespace="Microsoft.Reporting.WebForms" Assembly="Microsoft.ReportViewer.WebForms, Version=11.0.0.0, Culture=neutral, PublicKeyToken=89845dcd8080cc91" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title></title>
  <style>
        html, body {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
            min-height: 100%;
            position: relative;
            overflow: hidden;
        }

        form {
            height: 100%;
            /*overflow: scroll;*/
        }
    </style>
    <link href="/Libraries/TwitterBootstrap/3.3.1/css/bootstrap.css" rel="stylesheet" />
    <%--<link href="/Libraries/TwitterBootstrap/3.3.1/css/bootstrap.css" rel="stylesheet" />--%>

    <%--    <% Scripts.Render("~/Scripts/jquery", "~/Scripts/jqueryui", "~/Scripts/app"); %>--%>
    <asp:PlaceHolder ID="PlaceHolder1" runat="server">
        <%: Scripts.Render("~/Scripts/modernizr") %>
        <%: Scripts.Render("~/Scripts/jquery") %>
        <%: Scripts.Render("~/Scripts/jqueryui") %>
        <%: Scripts.Render("~/Scripts/knockout") %>
        <%: Scripts.Render("~/Scripts/blockUI") %>
        <%: Scripts.Render("~/Scripts/app") %>
    </asp:PlaceHolder>
</head>
<body>
    <form id="form1" runat="server">



        <div class="row">
            <div class="col-lg-12 col-md-12 col-sm-12">
                <%--<asp:Button data-report-action="chrome" runat="server" ID="btnChromePrint" Text="Button" OnClick="ChromePrint_Click" />--%>
                <asp:ScriptManager ID="ScriptManager1" runat="server">
                </asp:ScriptManager>
                <rsweb:ReportViewer ID="RevenueTemplateViewer" runat="server" Width="100%" Height="100%" AsyncRendering="false"></rsweb:ReportViewer>
            </div>
        </div>
    </form>

    <script language="javascript" type="text/javascript">
        ResizeReport();
        $(document).ready(function () {

            window.parent.isLoaded = true;

            //$print = $('<div class=" " style="display:inline-block;font-family:Verdana;font-size:8pt;vertical-align:top;"><table title="Print"><tbody><tr><td><input name="ReportViewer1$ctl05$ctl06$ctl00$ctl00$ctl00" title="Print" style="width: 16px; height: 16px;" type="image" alt="Print" src="/Reserved.ReportViewerWebControl.axd? OpType=Resource&amp;Version=11.0.3366.16&amp; Name=Microsoft.Reporting.WebForms.Icons.Print.gif"></td></tr></tbody></table></div>');
            //var r = $('input[data-report-action=chrome]');
            //var findtoolbar = function () {
            //    var $all = $('table div');
            //    for (var i = 0, len = $all.length; i < len; i++) {
            //        if ($($all[i]).css('background-image').toLowerCase().indexOf('toolbar_bk.png') != -1)
            //            return $($all[i]);
            //    }
            //    return null;
            //}

            //$print.on('click', function () {
            //    r.show();
            //    r[0].click();
            //    r.hide();
            //});

            //if (r.attr('data-report-filename') != null || r.attr('data-report-filename') != undefined) {
            //    window.open('/Reports/SiteReports/Printing.aspx?filename=' + escape
            //    (r.attr('data-report-filename')), "_blank", "width=650, height=400");
            //    r.removeAttr('data-report-filename');
            //}
        });
        function ResizeReport() {
            var viewer = document.getElementById("<%= RevenueTemplateViewer.ClientID %>");
            var fixedtable = document.getElementById("RevenueTemplateViewer_fixedTable").getElementsByTagName('tbody')[0];;


            var window = document.documentElement.clientHeight;
            fixedtable.style.height = (window - 35) + "px";
            viewer.style.height = (window) + "px";
        }


        window.onresize = function resize() {
            ResizeReport();

        };
    </script>
    </body>
</html>