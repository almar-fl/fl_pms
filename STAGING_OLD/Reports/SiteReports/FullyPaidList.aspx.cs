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
    public partial class FullyPaidList : System.Web.UI.Page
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

            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;
            String paNumber = Request.QueryString["paNumber"].IsSomething() ? Request.QueryString["paNumber"] : null;

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", String.Format("{0}-{1}", projectCode, projectName));

            FullyPaidListViewer.LocalReport.DataSources.Clear();
            FullyPaidListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/FullyPaidList.rdlc");
            FullyPaidListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            FullyPaidListViewer.LocalReport.DataSources.Add(new ReportDataSource("FullyPaidList", ReportHelper.FullyPaidList(dateFrom, dateTo, prospectNameParameter, paNumber)));
        }
    }
}