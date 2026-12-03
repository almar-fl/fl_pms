using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Domain.Utilities;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class SellersProduction : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {

            ReferenceService service = new ReferenceService();
            service.UnitOfWork = new SqlUnitOfWork(WebConfigApplicationSetting.ReportConnectionString);
            DateTime? dateFrom = Request.QueryString["dateFrom"].IsSomething()
                ? Convert.ToDateTime(Request.QueryString["dateFrom"])
                : (DateTime?)null;
            DateTime? dateTo = Request.QueryString["dateTo"].IsSomething() ? Convert.ToDateTime(Request.QueryString["dateTo"])
                : (DateTime?)null; ;
            String agent = Request.QueryString["agent"];
            Guid? agentId = agent.IsSomething() ? FieldUtility.ParseId(agent) : (Guid?)null;
            String agentKey = agent.IsSomething() ? FieldUtility.ParseKey(agent) : null;
            String agentCode = agent.IsSomething() ? FieldUtility.ParseKey(agent) : null;
            String projectCode = WebAuthObject.AuthenticatedUser.P;
            //String projectCode = HttpContext.Current.Application["ProjectCode"].ToString();

            DynamicCondition condition = new DynamicCondition("Code", projectCode, CommonEnumeration.CriteriaOperator.Equal, CommonEnumeration.Concatenator.End, false);
            DynamicConditionList filter = new DynamicConditionList();
            filter.Add(condition);

            Project project = service.GetProject(filter);

            ReportParameter companyParameter = new ReportParameter("Company", project.CompanyName);
            ReportParameter projectParameter = new ReportParameter("Project", String.Format("{0}-{1}", project.Code, project.Description));
            //var sales = ReportHelper.SellersProduction(dateFrom, dateTo, agentId, agentKey, agentCode, projectCode);
            SellersProductionViewer.LocalReport.DataSources.Clear();
            SellersProductionViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/SellersProduction.rdlc");
            SellersProductionViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            //SellersProductionViewer.LocalReport.DataSources.Add(new ReportDataSource("SellersProduction", ReportHelper.SellersProduction(dateFrom, dateTo, agentId, agentKey, agentCode, projectCode)));
        }
    }
}