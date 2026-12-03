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
    public partial class CreditMemoOrEntryReport : System.Web.UI.Page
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
            var composedId = Request.QueryString["parameter"];

            List<SqlParameter> parameters = new List<SqlParameter>();
            SqlParameter idParameter = new SqlParameter("@id", FieldUtility.ParseId(composedId));
            SqlParameter compositeKeyParameter = new SqlParameter("@compositeKey", FieldUtility.ParseKey(composedId));
            parameters.Add(idParameter);
            parameters.Add(compositeKeyParameter);

            CreditMemoEntryViewer.LocalReport.DataSources.Clear();
            CreditMemoEntryViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/AccountReceivables/CreditMemoEntryReport.rdlc");

            List<CreditMemoReceipt> creditMemoEntries = service.GetCreditMemoReceipts(parameters).ToList();
            CreditMemoEntryViewer.LocalReport.DataSources.Add(new ReportDataSource("CreditMemoEntry", creditMemoEntries));

        }
    }
}