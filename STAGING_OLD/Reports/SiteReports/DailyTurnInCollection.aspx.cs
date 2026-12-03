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

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class DailyTurnInCollection : System.Web.UI.Page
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

            ReportParameter date = new ReportParameter("Date", Request.QueryString["date"]);

            String paNoParameter = !String.IsNullOrEmpty(Request.QueryString["paNo"]) ? Request.QueryString["paNo"] : null;
            String collectorNameParameter = Request.QueryString["collector"];
            DateTime dateParameter = Convert.ToDateTime(Request.QueryString["date"]);

            DailyTurnInCollectionViewer.LocalReport.DataSources.Clear();
            DailyTurnInCollectionViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/DailyTurnInCollection.rdlc");
            DailyTurnInCollectionViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter,date });
            DailyTurnInCollectionViewer.LocalReport.DataSources.Add(new ReportDataSource("DailyTurnInCollection", ReportHelper.DailyTurnInCollection(dateParameter, paNoParameter, collectorNameParameter, projectCode)));

        }
    }
}