using System;
using System.Collections.Generic;
using System.Data.SqlClient;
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
using Microsoft.Ajax.Utilities;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;
using ForestLake.PMS.Domain.Models.Entities.Report;
using ForestLake.PMS.Web.Utilities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class CollectionList : System.Web.UI.Page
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
            String transactionTypeParameter = !String.IsNullOrEmpty(Request.QueryString["transactionType"]) ? Request.QueryString["transactionType"] : null;
            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;
            DateTime? dateFromParameter = !String.IsNullOrEmpty(Request.QueryString["dateFrom"]) ? Convert.ToDateTime(Request.QueryString["dateFrom"]) : (DateTime?)null;
            DateTime? dateToParameter = !String.IsNullOrEmpty(Request.QueryString["dateTo"]) ? Convert.ToDateTime(Request.QueryString["dateTo"]) : (DateTime?)null;
            String orNumberParameter = !String.IsNullOrEmpty(Request.QueryString["orNo"]) ? Request.QueryString["orNo"] : null;

            ReportingService _service = Helpers.SetReportingService(WebAuthObject.AuthenticatedUser.P);

            CollectionListViewer.LocalReport.DataSources.Clear();
            CollectionListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/CollectionList.rdlc");
            CollectionListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });

            List<CollectionListReport> data = _service.GetCollectionList(dateFromParameter, dateToParameter, paNoParameter, orNumberParameter, prospectNameParameter, transactionTypeParameter).ToList();
            //CollectionListViewer.LocalReport.DataSources.Add(new ReportDataSource("CollectionList", ReportHelper.CollectionList(dateFromParameter, dateToParameter, paNoParameter, orNumberParameter, prospectNameParameter, transactionTypeParameter)));
            CollectionListViewer.LocalReport.DataSources.Add(new ReportDataSource("CollectionList", data));
        }
    }
}