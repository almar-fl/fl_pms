using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using ForestLake.PMS.Common;
using ForestLake.PMS.Common.Web.Configurations;
using ForestLake.PMS.Domain.Models.Entities.BusinessSpecific;
using ForestLake.PMS.Infrastructure;
using ForestLake.PMS.Infrastructure.Sql.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using Microsoft.Ajax.Utilities;
using Microsoft.Reporting.WebForms;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class SellerHierarchy : System.Web.UI.Page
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
            String projectCode = WebAuthObject.AuthenticatedUser.P;
            //String projectCode = HttpContext.Current.Application["ProjectCode"].ToString();

            DynamicCondition condition = new DynamicCondition("Code", projectCode, CommonEnumeration.CriteriaOperator.Equal, CommonEnumeration.Concatenator.End, false);
            DynamicConditionList filter = new DynamicConditionList();
            filter.Add(condition);

            Project project = service.GetProject(filter);

            ReportParameter companyParameter = new ReportParameter("Company", project.CompanyName);
            ReportParameter projectParameter = new ReportParameter("Project", String.Format("{0}-{1}", project.Code, project.Description));

            String agentLevelCodeParameter = !String.IsNullOrEmpty(Request.QueryString["levelCode"]) ? Request.QueryString["levelCode"] : null;

            SellerHierarchyViewer.LocalReport.DataSources.Clear();
            SellerHierarchyViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/SellerHierarchy.rdlc");
            //SellerHierarchyViewer.LocalReport.DataSources.Add(new ReportDataSource("SellerHierarchy", sellerHierarchies));
            SellerHierarchyViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter });
            SellerHierarchyViewer.LocalReport.DataSources.Add(new ReportDataSource("SellerHierarchy", ReportHelper.SellersHierarchy(agentLevelCodeParameter, projectCode)));
        }
    }
}