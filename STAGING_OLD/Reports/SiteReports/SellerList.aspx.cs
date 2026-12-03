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
    public partial class SellerList : System.Web.UI.Page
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

            String agentCodeParameter = !String.IsNullOrEmpty(Request.QueryString["agentCode"]) ? Request.QueryString["agentCode"] : null;
            String agentLevelCodeParameter = !String.IsNullOrEmpty(Request.QueryString["agentLevelCode"]) ? Request.QueryString["agentLevelCode"] : null;
            String agentNameParamater = !String.IsNullOrEmpty(Request.QueryString["agentName"]) ? Request.QueryString["agentName"] : null;
            DateTime? dateFromParameter = !String.IsNullOrEmpty(Request.QueryString["dateFrom"]) ? Convert.ToDateTime(Request.QueryString["dateFrom"]) : (DateTime?)null;
            DateTime? dateToParameter = !String.IsNullOrEmpty(Request.QueryString["dateTo"]) ? Convert.ToDateTime(Request.QueryString["dateTo"]) : (DateTime?)null;

            ReportColumnIdentifier reportColumnIdentifier = ReportHelper.GetParameterColumns(Request.QueryString["columnParam"]);
            ReportParameter columnZeroParameter = new ReportParameter("ColumnZero", reportColumnIdentifier.Column_0.ToString());
            ReportParameter columnOneParameter = new ReportParameter("ColumnOne", reportColumnIdentifier.Column_1.ToString());
            ReportParameter columnTwoParameter = new ReportParameter("ColumnTwo", reportColumnIdentifier.Column_2.ToString());
            ReportParameter columnThreeParameter = new ReportParameter("ColumnThree", reportColumnIdentifier.Column_3.ToString());
            ReportParameter columnFourParameter = new ReportParameter("ColumnFour", reportColumnIdentifier.Column_4.ToString());
            ReportParameter columnFiveParameter = new ReportParameter("ColumnFive", reportColumnIdentifier.Column_5.ToString());
            ReportParameter coumnSixParameter = new ReportParameter("ColumnSix", reportColumnIdentifier.Column_6.ToString());
            ReportParameter columnSevenParameter = new ReportParameter("ColumnSeven", reportColumnIdentifier.Column_7.ToString());
            ReportParameter columnEightParameter = new ReportParameter("ColumnEight", reportColumnIdentifier.Column_8.ToString());

            SellerListViewer.LocalReport.DataSources.Clear();
            SellerListViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/SiteReports/SellerList.rdlc");
            //SellerListViewer.LocalReport.DataSources.Add(new ReportDataSource("SellerList", sellerLists));
            SellerListViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, projectParameter, columnZeroParameter, columnOneParameter, columnTwoParameter, columnThreeParameter, columnFourParameter, columnFiveParameter, coumnSixParameter, columnSevenParameter, columnEightParameter });
            SellerListViewer.LocalReport.DataSources.Add(new ReportDataSource("SellerList", ReportHelper.SellersList(dateFromParameter, dateToParameter, agentNameParamater, agentCodeParameter, agentLevelCodeParameter, projectCode)));

        }

    }
}