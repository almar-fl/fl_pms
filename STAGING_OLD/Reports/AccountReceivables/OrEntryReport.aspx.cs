using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Domain.Models.Entities.Report;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;

namespace ForestLake.PMS.Web.Reports.AccountReceivables
{
    public partial class OrEntryReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {
            var composedId = Request.QueryString["parameter"];

            Guid idParameter = FieldUtility.ParseId(composedId);
            String compositeKeyParameter = FieldUtility.ParseKey(composedId);


            OrEntryViewer.LocalReport.DataSources.Clear();
            OrEntryViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/AccountReceivables/OrEntryReport.rdlc");
            OrEntryViewer.LocalReport.DataSources.Add(new ReportDataSource("OrEntry", ReportHelper.OrEntryPrinting(idParameter, compositeKeyParameter)));
        }
    }
}