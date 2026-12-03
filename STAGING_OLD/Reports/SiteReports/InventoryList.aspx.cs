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
    public partial class InventoryList : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            ReportingService service = new ReportingService();

            String phaseCode = Request.QueryString["phaseCode"].IsSomething() ? Request.QueryString["phaseCode"] : null;
            String sectorCode = Request.QueryString["sectorCode"].IsSomething() ? Request.QueryString["sectorCode"] : null;
            String blockCode = Request.QueryString["blockCode"].IsSomething() ? Request.QueryString["blockCode"] : null;
            String lotClassCode = Request.QueryString["lotClassCode"].IsSomething() ? Request.QueryString["lotClassCode"] : null;
            String lotStatus = Request.QueryString["lotStatus"].IsSomething() ? Request.QueryString["lotStatus"] : null;
            DateTime cutOffDate = Request.QueryString["cutOffDate"].AsDateTime();

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", projectName);
            ReportParameter cutOffParameter = new ReportParameter("Cutoff", cutOffDate.ToString("MM/dd/yyyy"));

            InventoryListViewer.LocalReport.DataSources.Clear();
            InventoryListViewer.LocalReport.DisplayName = String.Format("Inventory List as of {0}", DateTime.Now.ToString("MM/dd/yyyy").Replace("/", "."));
            InventoryListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/InventoryList.rdlc");
            InventoryListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter, cutOffParameter });
            InventoryListViewer.LocalReport.DataSources.Add(new ReportDataSource("InventoryList", service.GetInventoryLists(phaseCode, sectorCode, blockCode, lotClassCode, lotStatus, cutOffDate)));
        }
    }
}