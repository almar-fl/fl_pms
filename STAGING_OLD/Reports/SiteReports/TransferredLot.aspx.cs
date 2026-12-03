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
using ForestLake.PMS.Domain.Models.Entities.Report;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Ajax.Utilities;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class TransferLot : System.Web.UI.Page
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
            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;
            DateTime? dateFromParameter = !String.IsNullOrEmpty(Request.QueryString["dateFrom"]) ? Convert.ToDateTime(Request.QueryString["dateFrom"]) : (DateTime?)null;
            DateTime? dateToParameter = !String.IsNullOrEmpty(Request.QueryString["dateTo"]) ? Convert.ToDateTime(Request.QueryString["dateTo"]) : (DateTime?)null;
            String lotDescriptionParameter = !String.IsNullOrEmpty(Request.QueryString["lotDescription"]) ? Request.QueryString["lotDescription"] : null;

            TransferLotViewer.LocalReport.DataSources.Clear();
            TransferLotViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/TransferredLot.rdlc");
            //TransferLotViewer.LocalReport.DataSources.Add(new ReportDataSource("TransferredLot", transferLots));
            TransferLotViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            TransferLotViewer.LocalReport.DataSources.Add(new ReportDataSource("TransferredLot", ReportHelper.TransferLot(dateFromParameter, dateToParameter, paNoParameter, prospectNameParameter, lotDescriptionParameter)));
        }
    }
}