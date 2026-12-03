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


namespace ForestLake.PMS.Web.Reports.FullyPaidApproval
{
    public partial class PrintFullyPaidReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            ReferenceService service = new ReferenceService();
            service.UnitOfWork = new SqlUnitOfWork(WebConfigApplicationSetting.ConnectionString);

            String paNumber = Request.QueryString["paNumber"].IsSomething() ? Request.QueryString["paNumber"] : null;

            PrintFullyPaidViewer.LocalReport.DataSources.Clear();
            PrintFullyPaidViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/FullyPaidApproval/PrintFullyPaidReport.rdlc");

            PrintFullyPaidViewer.LocalReport.DataSources.Add(new ReportDataSource("PrintFullyPaid", ReportHelper.PrintFullyPaid(paNumber)));


        }
    }
}