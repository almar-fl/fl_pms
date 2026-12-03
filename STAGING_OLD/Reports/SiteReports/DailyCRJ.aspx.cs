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
    public partial class DailyCRJ : System.Web.UI.Page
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
            ReportParameter projectParameter = new ReportParameter("Project", String.Format("{0}-{1}", projectCode, projectName));

            String paNoParameter = !String.IsNullOrEmpty(Request.QueryString["paNo"]) ? Request.QueryString["paNo"] : null;
            DateTime dateFromParameter = Convert.ToDateTime(Request.QueryString["dateFrom"]);
            DateTime dateToParameter = Convert.ToDateTime(Request.QueryString["dateTo"]);            

            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;

            DailyCRJViewer.LocalReport.DataSources.Clear();
            DailyCRJViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/DailyCRJ.rdlc");
            //TransferOfRightsViewer.LocalReport.DataSources.Add(new ReportDataSource("TransferOfRights", transferOfRights));
            DailyCRJViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            DailyCRJViewer.LocalReport.DataSources.Add(new ReportDataSource("DailyCRJ", ReportHelper.DailyCrjResults(dateFromParameter, dateToParameter, prospectNameParameter, paNoParameter)));


        }
    }
}