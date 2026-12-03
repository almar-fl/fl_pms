<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="CreditMemoEntryReport.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.AccountReceivables.CreditMemoOrEntryReport" %>
<%@ Register TagPrefix="rsweb" Namespace="Microsoft.Reporting.WebForms" Assembly="Microsoft.ReportViewer.WebForms, Version=11.0.0.0, Culture=neutral, PublicKeyToken=89845dcd8080cc91" %>
<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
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
        }
    </style>
    <script src="/Libraries/jQuery/Framework/1.11.2/jquery.min.js"></script>
</head>
<body>
    <form id="form1" runat="server">
        <div>
            <div class="row">
                <div class="col-lg-12">
                    <asp:ScriptManager ID="ScriptManager1" runat="server"></asp:ScriptManager>
                    <rsweb:ReportViewer ID="CreditMemoEntryViewer" runat="server" Width="100%" Height="100%" AsyncRendering="false"  SizeToReportContent="false"></rsweb:ReportViewer>
                </div>
            </div>
        </div>
    </form>

    <script language="javascript" type="text/javascript">
        ResizeReport();

        function ResizeReport() {
            var viewer = document.getElementById("<%= CreditMemoEntryViewer.ClientID %>");
            var fixedtable = document.getElementById("CreditMemoEntryViewer_fixedTable").getElementsByTagName('tbody')[0];;


            var window = document.documentElement.clientHeight;
            fixedtable.style.height = (window - 77) + "px";
            viewer.style.height = (window - 45) + "px";

        }

        window.onresize = function resize() { ResizeReport(); };
    </script>
</body>
</html>
