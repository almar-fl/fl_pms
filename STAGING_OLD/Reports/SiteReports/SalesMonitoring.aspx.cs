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
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class SalesMonitoring : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {


            int year = Convert.ToInt16(Request.QueryString["year"]);

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", String.Format("{0}-{1}", projectCode, projectName));

            SalesMonitoringViewer.LocalReport.DataSources.Clear();
            SalesMonitoringViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/SalesMonitoring.rdlc");
            SalesMonitoringViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            SalesMonitoringViewer.LocalReport.DataSources.Add(new ReportDataSource("SalesMonitoring", ReportHelper.SalesMonitoring(year,projectCode)));


        }
    }
}