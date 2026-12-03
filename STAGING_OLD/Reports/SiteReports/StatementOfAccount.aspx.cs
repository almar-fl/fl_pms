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
using System.Data.SqlClient;
using System.Data;
using System.IO;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class StatementOfAccount : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (Request.QueryString["cutOffDate"] != null)
            {
                DateTime cutOffDateParameter = Convert.ToDateTime(Request.QueryString["cutOffDate"]);
                this.SOAViewer.LocalReport.DisplayName = "SOA as of " + cutOffDateParameter.ToString("yyyyMMdd");
                if (IsPostBack) return;
                GenerateReport();
            }
        }

        protected void GenerateReport()
        {
            ReferenceService service = new ReferenceService();
            ReferenceService reportService = new ReferenceService();
            service.UnitOfWork = new SqlUnitOfWork(WebConfigApplicationSetting.HeadOfficeConnectionString);
            reportService.UnitOfWork = new SqlUnitOfWork(WebConfigApplicationSetting.ReportConnectionString);


            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            Project project = service.GetProject(projectCode);
            String projectAddress;
            String sOATitle;
            String contactNumberOne;
            String contactNumberTwo;
            if (project.District.IsSomething())
            {
                projectAddress = String.Format("{0}, {1}, {2}, {3}, {4}", project.Street, project.Barangay, project.District, project.TownOrCity, project.Province);
            }
            else
            {
                projectAddress = String.Format("{0}, {1}, {2}, {3}", project.Street, project.Barangay, project.TownOrCity, project.Province);
            }

            Boolean forNoc = Convert.ToBoolean(Request.QueryString["forNoc"]);
            if (!forNoc)
            {
                sOATitle = "STATEMENT OF ACCOUNT AND PAYMENT";
            }
            else
            {
                sOATitle = "STATEMENT OF ACCOUNT AND NOTICE OF CANCELLATION";
            }

            contactNumberOne = project.ContactNumberOne;
            contactNumberTwo = project.ContactNumberTwo;


            List<SqlParameter> reportParameters = SetParameters();

            DateTime cutOffDateParameter = Convert.ToDateTime(Request.QueryString["cutOffDate"]);
            var sOAs = reportService.GetStatementOfAccounts(reportParameters).ToList();
            string imagePath = new Uri(Server.MapPath("~/FileStash/SOALogo/forestlake_logo.png")).AbsoluteUri;

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter projectAddressParameter = new ReportParameter("ProjectAddress", projectAddress);
            ReportParameter sOATitleParameter = new ReportParameter("SOATitle", sOATitle);
            ReportParameter cutOffParameter = new ReportParameter("CutOffDate", cutOffDateParameter.ToShortDateString());
            ReportParameter contactNumberOneParameter = new ReportParameter("ContactNumberOne", contactNumberOne);
            ReportParameter contactNumberTwoParameter = new ReportParameter("ContactNumberTwo", contactNumberTwo);
            ReportParameter imageParameter = new ReportParameter("DynamicLogo", imagePath);

            SOAViewer.LocalReport.EnableExternalImages = true;

            SOAViewer.LocalReport.DataSources.Clear();
            SOAViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/StatementOfAccount.rdlc");
            SOAViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectAddressParameter, sOATitleParameter, cutOffParameter, contactNumberOneParameter, contactNumberTwoParameter, imageParameter });
            SOAViewer.LocalReport.DataSources.Add(new ReportDataSource("StatementOfAccount", sOAs));

        }

        private List<SqlParameter> SetParameters()
        {
            List<SqlParameter> parameters = new List<SqlParameter>();


            String prospectParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;
            String paNoParameter = !String.IsNullOrEmpty(Request.QueryString["paNumber"]) ? Request.QueryString["paNumber"] : null;
            String lotDescriptionParameter = !String.IsNullOrEmpty(Request.QueryString["lotDescription"]) ? Request.QueryString["lotDescription"] : null;
            DateTime cutOffDateParameter = Convert.ToDateTime(Request.QueryString["cutOffDate"]);
            int? yearOfSaleParameter = Request.QueryString["yearOfSale"].IsSomething() ? Convert.ToInt32(Request.QueryString["yearOfSale"]) : (int?)null;
            int? agingRangeParameter = Request.QueryString["agingRange"].IsSomething() ? Convert.ToInt32(Request.QueryString["agingRange"]) : (int?)null;
            String parkManagerParameter = !String.IsNullOrEmpty(Request.QueryString["parkManager"]) ? Request.QueryString["parkManager"] : null;
            String collectorParameter = !String.IsNullOrEmpty(Request.QueryString["collector"]) ? Request.QueryString["collector"] : null;

            SqlParameter paNumberParam = new SqlParameter("@paNumber", SqlDbType.VarChar, 150);
            paNumberParam.Value = paNoParameter;
            SqlParameter prospectNameParam = new SqlParameter("@prospectName", SqlDbType.VarChar, 150);
            prospectNameParam.Value = prospectParameter;
            SqlParameter lotDescriptionParam = new SqlParameter("@lotDescription", SqlDbType.VarChar, 500);
            lotDescriptionParam.Value = lotDescriptionParameter;
            SqlParameter yearOfSaleParam = new SqlParameter("@yearOfSale", SqlDbType.Int);
            yearOfSaleParam.Value = yearOfSaleParameter;
            SqlParameter cutOffDateParam = new SqlParameter("@cutOffDate", SqlDbType.DateTime);
            cutOffDateParam.Value = cutOffDateParameter;
            SqlParameter collectorCodeParam = new SqlParameter("@collectorCode", SqlDbType.VarChar, 50);
            collectorCodeParam.Value = collectorParameter;
            SqlParameter agingParam = new SqlParameter("@agingRange", SqlDbType.Int);
            agingParam.Value = agingRangeParameter;

            parameters.Add(paNumberParam);
            parameters.Add(prospectNameParam);
            parameters.Add(lotDescriptionParam);
            parameters.Add(yearOfSaleParam);
            parameters.Add(collectorCodeParam);
            parameters.Add(cutOffDateParam);
            parameters.Add(agingParam);

            return parameters;
        }
    }
}