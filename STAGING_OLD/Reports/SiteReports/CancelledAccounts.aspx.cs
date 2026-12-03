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
    public partial class CancelledAccounts : System.Web.UI.Page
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

            DateTime? dateFrom = Request.QueryString["dateFrom"].IsSomething()
                ? Convert.ToDateTime(Request.QueryString["dateFrom"])
                : (DateTime?)null;
            DateTime? dateTo = Request.QueryString["dateTo"].IsSomething() ? Convert.ToDateTime(Request.QueryString["dateTo"])
                : (DateTime?)null; ;
            String paNumber = Request.QueryString["purchaseAgreementNumber"].IsSomething() ? Request.QueryString["purchaseAgreementNumber"] : null;
            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospectName"]) ? Request.QueryString["prospectName"] : null;

            CancelledAccountsViewer.LocalReport.DataSources.Clear();
            CancelledAccountsViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/CancelledAccounts.rdlc");
            CancelledAccountsViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            CancelledAccountsViewer.LocalReport.DataSources.Add(new ReportDataSource("CancelledAccounts", ReportHelper.CancelledAccounts(dateFrom, dateTo, prospectNameParameter, paNumber)));
        }
    }
}