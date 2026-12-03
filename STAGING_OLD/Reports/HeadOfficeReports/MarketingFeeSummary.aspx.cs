using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Utilities;
using ForestLake.PMS.Web.Utilities;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.HeadOfficeReports
{
    public partial class MarketingFeeSummary : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {
            String projectCodeParam = Request.QueryString["project"];

            ReportingService service = Helpers.SetReportingService(projectCodeParam);

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            String connectionString = Helpers.ChangeReportConnectionString(projectCodeParam);

            DateTime cutOffDateParam = Convert.ToDateTime(Request.QueryString["cutOffDate"]);

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter cutOffDateParameter = new ReportParameter("CutOffDate", cutOffDateParam.ToString("MMMM dd, yyyy"));

            List<ForestLake.PMS.Domain.Models.Entities.Report.MarketingFeeGrossProceeds> grossProceeds = service.GetMarketingFeeGrossProceeds(cutOffDateParam, connectionString).ToList();
            List<ForestLake.PMS.Domain.Models.Entities.Report.MarketingFeeSummary> marketingFeeSummaries = service.GetMarketingFeeSummary(cutOffDateParam, connectionString).ToList();

            MarketingFeeSummaryViewer.LocalReport.DataSources.Clear();
            MarketingFeeSummaryViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/HeadOfficeReports/MarketingFeeSummary.rdlc");
            MarketingFeeSummaryViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, cutOffDateParameter });
            MarketingFeeSummaryViewer.LocalReport.DataSources.Add(new ReportDataSource("MarketingFeeGrossProceeds", grossProceeds));
            MarketingFeeSummaryViewer.LocalReport.DataSources.Add(new ReportDataSource("MarketingFeeSummary", marketingFeeSummaries));
        }
    }
}