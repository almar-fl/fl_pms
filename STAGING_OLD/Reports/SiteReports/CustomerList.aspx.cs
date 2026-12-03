using ForestLake.PMS.Common;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Common.Web.Securities;
using ForestLake.PMS.Common.Web.Utilities;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class CustomerList : System.Web.UI.Page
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

            String purchaseAgreementNumberParameter = !String.IsNullOrEmpty(Request.QueryString["purchaseAgreementNumber"]) ? Request.QueryString["purchaseAgreementNumber"] : null;
            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospectName"]) ? Request.QueryString["prospectName"] : null;
            //Guid? prospectIdParameter = Request.QueryString["prospect"] != "_" ? FieldUtility.ParseId(Request.QueryString["prospect"]) : (Guid?)null;
            //String prospectKeyParameter = Request.QueryString["prospect"] != "_" ? FieldUtility.ParseKey(Request.QueryString["prospect"]) : null;


            CustomerListViewer.LocalReport.DataSources.Clear();
            CustomerListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/CustomerList.rdlc");
            CustomerListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            CustomerListViewer.LocalReport.DataSources.Add(new ReportDataSource("CustomerList", ReportHelper.CustomerList(prospectNameParameter, purchaseAgreementNumberParameter, projectCode)));
        }
    }
}