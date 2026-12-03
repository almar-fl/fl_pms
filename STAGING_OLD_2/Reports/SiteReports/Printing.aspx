<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="Printing.aspx.cs" Inherits="ForestLake.PMS.Web.Reports.SiteReports.Printing" %>

<!DOCTYPE html>
<html >
<head id="Head1" runat="server">
    <title></title>
</head>
<body marginwidth="0" marginheight="0" style="background-color: rgb(38,38,38)">
    
    <embed width="100%" height="100%" name="plugin" 
    src="<%=thefilename %>" type="application/pdf" >

</body>
</html>
