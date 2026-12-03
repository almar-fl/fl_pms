using CrystalDecisions.CrystalReports.Engine;
using ForestLake.PMS.Common.Extensions;
using ForestLake.PMS.Infrastructure.Sql.Services.Implementations;
using ForestLake.PMS.Infrastructure.Sql.Utilities;
using ForestLake.PMS.Web.ReportModel;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

namespace ForestLake.PMS.Web.Reports.SiteReports.CrystalReport
{
    public partial class CRJReport : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {

        }

        protected void Page_PreInit(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                Session["crjList"] = null;
            }

            if (Session["crjList"].IsNothing())
            {
                Session["crjList"] = GetReportData();
            }

            var list = (List<CRJReportModel>)Session["crjList"];
            GenerateReport(list);
        }

        public void GenerateReport(List<CRJReportModel> reportData)
        {
            ReportDocument report = new ReportDocument();
            report.Load(Server.MapPath("~/Reports/SiteReports/CrystalReport/CR_CRJ.rpt"));
            report.SetDataSource(reportData);


            CrystalReportViewer1.ReportSource = report;
            CrystalReportViewer1.ToolPanelView = CrystalDecisions.Web.ToolPanelViewType.None;
            CrystalReportViewer1.RefreshReport();

        }


        private List<CRJReportModel> GetReportData()
        {
            String paNoParameter = !String.IsNullOrEmpty(Request.QueryString["paNo"]) ? Request.QueryString["paNo"] : null;
            DateTime dateFromParameter = Convert.ToDateTime(Request.QueryString["dateFrom"]);
            DateTime dateToParameter = Convert.ToDateTime(Request.QueryString["dateTo"]);
            String prospectNameParameter = !String.IsNullOrEmpty(Request.QueryString["prospect"]) ? Request.QueryString["prospect"] : null;

            ReportingService reportService = new ReportingService();
            var crjData = reportService.GetDailyCRJ(dateFromParameter, dateToParameter, prospectNameParameter, paNoParameter);

            List<CRJReportModel> result = new List<CRJReportModel>();
            
            if(crjData.IsSomething() && crjData.Any())
            {
                result = crjData.Select(t => new CRJReportModel(t)).ToList();
            }

            //if (!result.Any())
            //{
            //    customerLists = new List<CustomerList>();
            //    customerLists.Add(new CustomerList()
            //    {
            //        FirstName = String.Empty,
            //        LastName = String.Empty,
            //        MobileNumber = String.Empty,
            //        Category = String.Empty,
            //        SocialMediaRegistration = String.Empty,
            //        DateRegistered = DateTime.MinValue,
            //        Address = String.Empty,
            //        Site = String.Empty,
            //        ProjectCode = projectCode,
            //        DateFrom = dateFrom.ToString("MM/dd/yyyy"),
            //        DateTo = dateTo.ToString("MM/dd/yyyy")
            //    });
            //}

            return result;
        }
    }
}