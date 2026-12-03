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
using ForestLake.PMS.Web.Model;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;
using System.IO;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class CustomerLedger : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            String purchaseAgreementNumber = Request.QueryString["paNumber"];
            Boolean isCancelled = Request.QueryString["isCancelled"].AsBoolean();
            Boolean isFullInfo = Request.QueryString["isFullInfo"].AsBoolean();

            //String firstName = Request.QueryString["firstName"];
            //String middleName = Request.QueryString["middleName"];
            //String surname = Request.QueryString["surname"];
            //String lotDescription = Request.QueryString["lotDescription"];

            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            if (WebAuthObject.AuthenticatedUser.IsNothing()) return;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectParameter = new ReportParameter("Project", projectName);
            ReportParameter isCancelledParameter = new ReportParameter("IsCancelled", isCancelled.ToString());

            CustomerLedgerViewer.LocalReport.DataSources.Clear();

            ReportingService service = new ReportingService();

            if (isFullInfo)
            {
                CustomerLedgerViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/CustomerLedgerNew.rdlc");
            }
            else
            {
                CustomerLedgerViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/CustomerLedgerMinInfo.rdlc");
            }

            CustomerLedgerViewer.LocalReport.DataSources.Add(new ReportDataSource("CustomerLedgerReport", service.GetCustomerLedger(purchaseAgreementNumber, isCancelled)));
            CustomerLedgerViewer.LocalReport.DataSources.Add(new ReportDataSource("PaymentList", service.GetCustomerLedgerPayments(purchaseAgreementNumber, isCancelled)));
            CustomerLedgerViewer.LocalReport.DataSources.Add(new ReportDataSource("AgentHierarchy", service.GetAgentHierarchy(purchaseAgreementNumber)));


            CustomerLedgerViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter, isCancelledParameter });

            CustomerLedgerViewer.LocalReport.DisplayName = String.Format("Customer Ledger - {0}", purchaseAgreementNumber);


        }

        //protected void ChromePrint_Click(object sender, EventArgs e)
        //{
        //    Warning[] warnings;
        //    string[] streamids;
        //    string mimeType;
        //    string encoding;
        //    string filenameExtension;

        //    byte[] bytes = CustomerLedgerViewer.LocalReport.Render(
        //        "PDF", null, out mimeType, out encoding, out filenameExtension,
        //        out streamids, out warnings);

        //    string filename = Guid.NewGuid().ToString() + ".pdf";

        //    string Path = Server.MapPath("~/FileStash/");

        //    using (FileStream fs = new FileStream(Path + filename, FileMode.Create))
        //    {
        //        fs.Write(bytes, 0, bytes.Length);
        //    }
        //    btnChromePrint.Attributes.Add("data-report-filename", filename);
        //}
    }
}