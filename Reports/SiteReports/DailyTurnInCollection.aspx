<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="DailyTurnInCollection.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.SiteReports.DailyTurnInCollection" %>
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
            margin-bottom: 1em;
        }
    </style>
  <asp:PlaceHolder ID="PlaceHolder1" runat="server">     
         <%: Scripts.Render("~/Scripts/jquery") %>
    </asp:PlaceHolder>
</head>
<body>
    <form id="form1" runat="server">
        <%--<div class="row">
            <div class="col-lg-12">
                <div class="row">
                    <div class="col-lg-4">
                        <asp:DropDownList CssClass="form-control" ID="PurchaseAgreementNumberDropDown" runat="server" AppendDataBoundItems="True"></asp:DropDownList>
                    </div>
                    <div class="col-lg-4">
                        <asp:DropDownList CssClass="form-control" ID="CollectorDetailDropDown" runat="server" AppendDataBoundItems="True"></asp:DropDownList>
                    </div>
                </div>
            </div>
        </div>
        <br />
        <div class="row">
            <div class="col-lg-4">
                <asp:TextBox ID="Date" CssClass="form-control" runat="server" />
            </div>
            <div class="col-lg-4">
                <asp:Button ID="Generate" OnClick="GenerateReport" Text="Generate Report" runat="server" />
            </div>
        </div>--%>

        <div class="row">
            <div class="col-lg-12">
                <asp:ScriptManager ID="ScriptManager1" runat="server"></asp:ScriptManager>
                <rsweb:ReportViewer ID="DailyTurnInCollectionViewer" runat="server" Width="100%" Height="100%" ></rsweb:ReportViewer>
            </div>
        </div>
    </form>

    <script language="javascript" type="text/javascript">
        ResizeReport();
        $(document).ready(function () {

            window.parent.isLoaded = true;


        });
        function ResizeReport() {
            var viewer = document.getElementById("<%= DailyTurnInCollectionViewer.ClientID %>");
            var fixedtable = document.getElementById("DailyTurnInCollectionViewer_fixedTable").getElementsByTagName('tbody')[0];;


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