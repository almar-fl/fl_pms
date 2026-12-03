<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="CRJReport.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.SiteReports.CrystalReport.CRJReport" %>

<%@ Register Assembly="CrystalDecisions.Web, Version=13.0.3500.0, Culture=neutral, PublicKeyToken=692fbea5521e1304" Namespace="CrystalDecisions.Web" TagPrefix="CR" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="/Libraries/TwitterBootstrap/3.3.1/css/bootstrap.css" rel="stylesheet" />

<%--    <style>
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
        }

        .btn-sm {
            padding: 4px 10px !important;
        }

        .last-row {
            margin-bottom: 1em;
        }
    </style>--%>

    <asp:PlaceHolder ID="PlaceHolder1" runat="server">
        <%: Scripts.Render("~/Scripts/modernizr") %>
        <%: Scripts.Render("~/Scripts/jquery") %>
        <%: Scripts.Render("~/Scripts/jqueryui") %>
    </asp:PlaceHolder>
</head>
<body>
    <form id="form1" runat="server">
        <div class="row">
            <div class="col-lg-12 col-md-12 col-sm-12">
                <CR:CrystalReportViewer ID="CrystalReportViewer1" runat="server" AutoDataBind="true" />
            </div>
            
        </div>
    </form>

     <script language="javascript" type="text/javascript">
        //ResizeReport();
        $(document).ready(function () {

            window.parent.isLoaded = true;


        });
       <%-- function ResizeReport() {
            var viewer = document.getElementById("<%= CrystalReportViewer1.ClientID %>");
            var fixedtable = document.getElementById("CrystalReportViewer1_fixedTable").getElementsByTagName('tbody')[0];;


            var window = document.documentElement.clientHeight;
            fixedtable.style.height = (window - 35) + "px";
            viewer.style.height = (window) + "px";
        }


        window.onresize = function resize() {
            ResizeReport();
        }--%>
    </script>
</body>
</html>
