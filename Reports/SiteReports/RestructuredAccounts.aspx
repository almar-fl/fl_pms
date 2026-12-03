<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="RestructuredAccounts.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.SiteReports.RestructuredAccounts" %>
<%@ Register TagPrefix="rsweb" Namespace="Microsoft.Reporting.WebForms" Assembly="Microsoft.ReportViewer.WebForms, Version=11.0.0.0, Culture=neutral, PublicKeyToken=89845dcd8080cc91" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title></title>
    <link href="/Libraries/TwitterBootstrap/3.3.1/css/bootstrap.css" rel="stylesheet" />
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
        }
        .btn-sm{
            padding: 4px 10px !important;
        }
        .last-row{
            margin-bottom:1em;
        }
    </style>
     <link href="/Libraries/TwitterBootstrap/3.3.1/css/bootstrap.css" rel="stylesheet" />
     <asp:PlaceHolder ID="PlaceHolder1" runat="server">
        <%: Scripts.Render("~/Scripts/jquery") %>
    </asp:PlaceHolder>
</head>
<body>
    <form id="form1" runat="server">
       

        <div class="row">
            <div class="col-lg-12 col-md-12 col-sm-12">
                <asp:ScriptManager ID="ScriptManager1" runat="server"></asp:ScriptManager>
                <rsweb:ReportViewer ID="RestructuredAccountsViewer" runat="server" Width="100%" Height="100%" AsyncRendering="false" SizeToReportContent="false"></rsweb:ReportViewer>
            </div>
        </div>
    </form>

    <script language="javascript" type="text/javascript">
        ResizeReport();
        $(document).ready(function () {

            window.parent.isLoaded = true;


        });
        function ResizeReport() {
            var viewer = document.getElementById("<%= RestructuredAccountsViewer.ClientID %>");
            var fixedtable = document.getElementById("RestructuredAccountsViewer_fixedTable").getElementsByTagName('tbody')[0];;


            var window = document.documentElement.clientHeight;
            fixedtable.style.height = (window - 35) + "px";
            viewer.style.height = (window) + "px";
        }


        window.onresize = function resize() {
            ResizeReport();
        }
    </script>
</body>
</html>
