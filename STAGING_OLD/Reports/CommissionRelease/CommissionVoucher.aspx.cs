using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Web.Model;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using ForestLake.PMS.Web.Utilities;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using System.Data.SqlClient;
using System.Data;
using ForestLake.PMS.Common.Web.Securities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Common;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Common.Web.Configurations;

namespace ForestLake.PMS.Web.Reports.CommissionRelease
{
    public partial class CommissionVoucher : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            ReferenceService _referenceService = Helpers.SetService(WebAuthObject.AuthenticatedUser.P);
            ReferenceService _referenceServiceHO = Helpers.SetService("HO");
            ReferenceService _referenceServiceReporting = new ReferenceService();
            _referenceServiceReporting.UnitOfWork = new SqlUnitOfWork(WebConfigApplicationSetting.ReportConnectionString);  

            String companyNameParam = WebAuthObject.AuthenticatedUser.CN;

            List<SqlParameter> releaseCommissionParams = SetReleaseCommissionsParameter();

            List<ForestLake.PMS.Domain.Models.Entities.BusinessSpecific.CommissionRelease> model = _referenceServiceReporting.GetReleaseCommissions(releaseCommissionParams).ToList();

            ProjectCommission projectCommission = _referenceServiceHO.GetProjectCommission(SetReportParameters("AgentCommission", Request.QueryString["agentLevel"]));
            TaxSetup taxSetup = _referenceServiceHO.GetTaxSetup(SetReportParameters("WithHoldingTax", null));

            Decimal withHoldingTax = taxSetup.IsSomething() ? taxSetup.PercentValue / 100 : 0;
            Decimal commissionPercentage = projectCommission.IsSomething() ? projectCommission.Percentage : 0;

            ReportParameter companyParameter = new ReportParameter("CompanyName", companyNameParam);
            ReportParameter withHoldingTaxParameter = new ReportParameter("WHPercentage", withHoldingTax.ToString());
            ReportParameter commissionPercentageParameter = new ReportParameter("AgentCommissionPercentage", commissionPercentage.ToString());

            CommissionVoucherViewer.LocalReport.DataSources.Clear();
            CommissionVoucherViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/CommissionRelease/CommissionVoucher.rdlc");
            CommissionVoucherViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, withHoldingTaxParameter, commissionPercentageParameter });
            CommissionVoucherViewer.LocalReport.DataSources.Add(new ReportDataSource("CommissionVoucher", model));


        }

        private List<SqlParameter> SetReleaseCommissionsParameter()
        {
            List<SqlParameter> parameters = new List<SqlParameter>();


            String paNumber = Request.QueryString["paNo"].IsSomething() ? Request.QueryString["paNo"] : null;
            String agentName = Request.QueryString["agentName"].IsSomething() ? Request.QueryString["agentName"] : null;
            DateTime date = Convert.ToDateTime(Request.QueryString["date"]);
            String agentLevel = Request.QueryString["agentLevel"];

            SqlParameter paNumberParam = new SqlParameter("@purchaseAgreementNumber", SqlDbType.VarChar, 500);
            paNumberParam.Value = paNumber;
            SqlParameter status = new SqlParameter("@isReleased", SqlDbType.Bit);
            status.Value = true;
            SqlParameter agentNameParam = new SqlParameter("@agentName", SqlDbType.VarChar, 500);
            agentNameParam.Value = agentName;
            SqlParameter agentLevelParam = new SqlParameter("@agentLevel", SqlDbType.VarChar, 50);
            agentLevelParam.Value = agentLevel;
            SqlParameter dateToParam = new SqlParameter("@dateTo", SqlDbType.DateTime, 500);
            dateToParam.Value = date;
            SqlParameter totalArgument = new SqlParameter("@total", SqlDbType.Int);
            totalArgument.Value = 0;
            totalArgument.Direction = ParameterDirection.Output;

            parameters.Add(paNumberParam);
            parameters.Add(agentLevelParam);
            parameters.Add(agentNameParam);
            parameters.Add(status);
            parameters.Add(dateToParam);

            parameters.Add(totalArgument);

            return parameters;
        }

        private DynamicConditionList SetReportParameters(String paramName, string agentLevel)
        {
            DynamicConditionList parameters = new DynamicConditionList();

            switch (paramName)
            {
                case "AgentCommission":
                    DynamicCondition agentCommisionCondition = new DynamicCondition("AgentLevelCode", agentLevel, CommonEnumeration.CriteriaOperator.Equal, CommonEnumeration.Concatenator.And, true);
                    DynamicCondition projectCommissionCondition = new DynamicCondition("ProjectCode", WebAuthObject.AuthenticatedUser.P.ToString(), CommonEnumeration.CriteriaOperator.Equal, CommonEnumeration.Concatenator.End, true);
                    parameters.Add(agentCommisionCondition);
                    parameters.Add(projectCommissionCondition);
                    break;
                case "WithHoldingTax":
                    DynamicCondition withHoldingCodeCondition = new DynamicCondition("Code", "WH", CommonEnumeration.CriteriaOperator.Equal, CommonEnumeration.Concatenator.End, false);
                    parameters.Add(withHoldingCodeCondition);

                    break;
            }

            return parameters;
        }
    }
}