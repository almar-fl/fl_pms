using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;

namespace ForestLake.PMS.Web.Reports.SiteReports
{
    public partial class Printing : System.Web.UI.Page
    {
        public string thefilename = "";
        protected void Page_Load(object sender, EventArgs e)
        {
            thefilename = "/FileStash/" + HttpUtility.HtmlDecode(Request["filename"].ToString());

        }
    }
}