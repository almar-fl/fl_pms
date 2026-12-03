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
using ForestLake.PMS.Domain.Models.Entities.Report;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class DailyCRJDisbursement : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;

            GenerateReport();
        }


        protected void GenerateReport()
        {
            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", projectName);

            String paNoParameter = !String.IsNullOrEmpty(Request.QueryString["paNo"]) ? Request.QueryString["paNo"] : null;
            DateTime dateFromParameter = Convert.ToDateTime(Request.QueryString["dateFrom"]);
            DateTime dateToParameter = Convert.ToDateTime(Request.QueryString["dateTo"]);

            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;

            String periodCovered = String.Empty;
            String fileNameMonth = String.Empty;
            if (dateFromParameter == dateToParameter)
            {
                periodCovered = String.Format("Date Covered: {0}", dateFromParameter.ToString("MM/dd/yyyy"));
                fileNameMonth = dateFromParameter.ToString("MM/dd/yyyy");
            }
            else
            {
                periodCovered = String.Format("Period Covered: {0} - {1}", dateFromParameter.ToString("MM/dd/yyyy"), dateToParameter.ToString("MM/dd/yyyy"));
                fileNameMonth = String.Format("{0} - {1}", dateFromParameter.ToString("MM/dd/yyyy"), dateToParameter.ToString("MM/dd/yyyy"));
            }

            ReportParameter periodCoveredParameter = new ReportParameter("PeriodCovered", periodCovered);

            DailyCRJDisbursementViewer.LocalReport.DataSources.Clear();
            //DailyCRJDisbursementViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/DailyCRJDisbursement.rdlc");
            DailyCRJDisbursementViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/DailyCRJDisbursementNew.rdlc");
            DailyCRJDisbursementViewer.LocalReport.DisplayName = String.Format("Daily CRJ {0}", fileNameMonth.Replace("/","."));
            DailyCRJDisbursementViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter, periodCoveredParameter });
            //DailyCRJDisbursementViewer.LocalReport.DataSources.Add(new ReportDataSource("DailyCRJ", ReportHelper.DailyCrjDisbursementResults(dateFromParameter, dateToParameter, prospectNameParameter, paNoParameter)));
            ReportingService reportService = new ReportingService();
            var result = reportService.GetDailyCRJ(dateFromParameter, dateToParameter, prospectNameParameter, paNoParameter);
            var crjRecon = reportService.GetCRJRecon(result.ToList());
            //var crjCollection = reportService.GetCRJCollectionSource();

            DailyCRJDisbursementViewer.LocalReport.DataSources.Add(new ReportDataSource("DailyCRJDisbursement", result));
            DailyCRJDisbursementViewer.LocalReport.DataSources.Add(new ReportDataSource("CRJRecon", crjRecon));
            //DailyCRJDisbursementViewer.LocalReport.DataSources.Add(new ReportDataSource("CRJCollectionSource", crjCollection));

        }
    }
}