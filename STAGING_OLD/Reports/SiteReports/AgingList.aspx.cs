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
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class AgingList : System.Web.UI.Page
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


            DateTime? dateFrom = Request.QueryString["dateFrom"].IsSomething()
                ? Convert.ToDateTime(Request.QueryString["dateFrom"])
                : (DateTime?)null;
            DateTime? dateTo = Request.QueryString["dateTo"].IsSomething() ? Convert.ToDateTime(Request.QueryString["dateTo"])
                : (DateTime?)null; ;
            String prospectId = Request.QueryString["prospect"].IsSomething() ? Request.QueryString["prospect"] : null;
            String paNumber = Request.QueryString["paNumber"].IsSomething() ? Request.QueryString["paNumber"] : null;
     
            DateTime cutOffDate = Convert.ToDateTime(Request.QueryString["cutOffDate"]);

            AgingListViewer.KeepSessionAlive = true;

            AgingListViewer.LocalReport.DataSources.Clear();
            AgingListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/AgingList2.rdlc");

            ReportParameter cutOffDateParameter = new ReportParameter("CutOffDate", cutOffDate.ToString("MM/dd/yyyy"));

            AgingListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter, cutOffDateParameter });

            ReportingService service = new ReportingService();

            AgingListViewer.LocalReport.DisplayName = String.Format("Aging of Receivables as of {0}", cutOffDate.ToString("MM/dd/yyyy"));
                       
            //var test = ReportHelper.AgingList(dateFrom, dateTo, prospectId, paNumber, cutOffDate);         
            AgingListViewer.LocalReport.DataSources.Add(new ReportDataSource("AgingList", service.GetAgingList(dateFrom, dateTo, prospectId, paNumber, cutOffDate)));
        }
    }
}