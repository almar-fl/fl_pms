using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Common.Web.Utilities;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class SalesReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            DateTime? dateFrom = Request.QueryString["dateFrom"].IsSomething()
                ? Convert.ToDateTime(Request.QueryString["dateFrom"])
                : (DateTime?)null;
            DateTime? dateTo = Request.QueryString["dateTo"].IsSomething() ? Convert.ToDateTime(Request.QueryString["dateTo"])
                : (DateTime?)null; ;
            String prospect = Request.QueryString["prospect"];
            String prospectId = prospect.IsSomething() ? prospect : null;
            String paNumber = Request.QueryString["paNumber"].IsSomething() ? Request.QueryString["paNumber"] : null;

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", projectName);

            //IEnumerable<SpReport_SalesReportResult> data = ReportHelper.SalesReport(dateFrom, dateTo, prospectId, paNumber);

            ReportingService reportingService = new ReportingService();

            SalesReportViewer.KeepSessionAlive = true;

            SalesReportViewer.LocalReport.DataSources.Clear();
            SalesReportViewer.LocalReport.DisplayName = "Sales Report";

            SalesReportViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/SalesReport.rdlc");
            SalesReportViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            SalesReportViewer.LocalReport.DataSources.Add(new ReportDataSource("SalesReport", reportingService.GetSalesReport(dateFrom, dateTo, prospectId, paNumber)));
        }
    }
}