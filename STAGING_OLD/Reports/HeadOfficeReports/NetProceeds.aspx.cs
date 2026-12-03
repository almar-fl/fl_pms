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
using ForestLake.PMS.Common.Web.Utilities;
using ForestLake.PMS.Web.Utilities;
using ForestLake.PMS.Common.Web.Securities;

namespace ForestLake.PMS.Web.Reports.HeadOfficeReports
{
    public partial class NetProceeds : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (IsPostBack) return;
            GenerateReport();
        }

        protected void GenerateReport()
        {
            String projectCodeParam = Request.QueryString["project"];

            ReportingService service = Helpers.SetReportingService(projectCodeParam);
            ReferenceService referenceService = new ReferenceService();            

            #region Get Collection Fee Percentage

            decimal collectionFee = ResourceUtility.GetConfigByKey<Decimal>("CONFIG_COLLECTION_FEE_PERCENTAGE").IsNothing() ? 0 : ResourceUtility.GetConfigByKey<Decimal>("CONFIG_COLLECTION_FEE_PERCENTAGE");

            #endregion
           
            String projectCode = WebAuthObject.AuthenticatedUser.P;
            String projectName = WebAuthObject.AuthenticatedUser.PN;
            String companyName = WebAuthObject.AuthenticatedUser.CN;

            String connectionString = Helpers.ChangeReportConnectionString(projectCodeParam);

            DateTime cutOffDateParam = Convert.ToDateTime(Request.QueryString["cutOffDate"]);

            ReportParameter companyParameter = new ReportParameter("Company", companyName);
            ReportParameter cutOffDateParameter = new ReportParameter("CutOffDate", cutOffDateParam.ToString("MMMM dd, yyyy"));
            ReportParameter collectionFeePercentageParam = new ReportParameter("CollectionPercentage", collectionFee.ToString());

            List<ForestLake.PMS.Domain.Models.Entities.Report.NetProceeds> netProceeds = service.GetNetProceeds(cutOffDateParam, connectionString).ToList();

            NetProceedsViewer.LocalReport.DataSources.Clear();
            NetProceedsViewer.LocalReport.ReportPath = Server.MapPath("~/Reports/HeadOfficeReports/NetProceeds.rdlc");
            NetProceedsViewer.LocalReport.SetParameters(new ReportParameter[] { companyParameter, cutOffDateParameter, collectionFeePercentageParam });
            NetProceedsViewer.LocalReport.DataSources.Add(new ReportDataSource("NetProceeds", netProceeds));
        }
    }
}