using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
namespace PromptDraft {
    public static class RichClipboard {
        public static string HtmlFormat(string html) {
            const string start="<!--StartFragment-->", end="<!--EndFragment-->";
            int a=html.IndexOf("<body>",StringComparison.OrdinalIgnoreCase), b=html.LastIndexOf("</body>",StringComparison.OrdinalIgnoreCase);
            if(a<0||b<a)throw new ArgumentException("HTML body missing");
            html=html.Insert(b,end).Insert(a+6,start);
            const string template="Version:1.0\r\nStartHTML:{0:0000000000}\r\nEndHTML:{1:0000000000}\r\nStartFragment:{2:0000000000}\r\nEndFragment:{3:0000000000}\r\n";
            int header=Encoding.UTF8.GetByteCount(String.Format(template,0,0,0,0));
            int sf=header+Encoding.UTF8.GetByteCount(html.Substring(0,html.IndexOf(start,StringComparison.Ordinal)+start.Length));
            int ef=header+Encoding.UTF8.GetByteCount(html.Substring(0,html.IndexOf(end,StringComparison.Ordinal)));
            return String.Format(template,header,header+Encoding.UTF8.GetByteCount(html),sf,ef)+html;
        }
        public static void Set(string html,string plain) { var data=new DataObject();data.SetData(DataFormats.UnicodeText,true,plain);data.SetData(DataFormats.Html,HtmlFormat(html));Clipboard.SetDataObject(data,true,5,80); }
    }

    public class Packet {
        public string op,id,text,state,action;
        public Draft draft;
        public List<string> categories;
        public bool enabled;
    }
    // Keep geometry separate from the draft file. Mini and minimized bounds are transient.
    public sealed class WindowPlacement {
        public int X,Y,Width,Height;
        public bool Maximized;
        public void SetBounds(Rectangle r) {
            X=r.X;Y=r.Y;Width=r.Width;Height=r.Height;
        }
        public static Rectangle Fit(Rectangle desired,Rectangle work,Size minimum) {
            int w=Math.Min(work.Width,Math.Max(minimum.Width,desired.Width));
            int h=Math.Min(work.Height,Math.Max(minimum.Height,desired.Height));
            int x=Math.Max(work.X,Math.Min(desired.X,work.Right-w));
            int y=Math.Max(work.Y,Math.Min(desired.Y,work.Bottom-h));
            return new Rectangle(x,y,w,h);
        }
        public Rectangle OnCurrentDisplay(Size minimum) {
            var bounds=new Rectangle(X,Y,Width,Height);
            if(Width>0 && Width<=100000 && Height>0 && Height<=100000 &&
               Math.Abs((long)X)<1000000 && Math.Abs((long)Y)<1000000) {
                Rectangle work=Screen.FromRectangle(bounds).WorkingArea;
                if(work.IntersectsWith(bounds))return Fit(bounds,work,minimum);
            }
            // First start, or the monitor last used is disconnected.
            Rectangle area=Screen.FromPoint(Cursor.Position).WorkingArea;
            int w=Width>0 && Width<=100000 ? Width : Math.Min(1330,area.Width-48);
            int h=Height>0 && Height<=100000 ? Height : Math.Min(892,area.Height-60);
            return Fit(new Rectangle(area.X+(area.Width-w)/2,area.Y+(area.Height-h)/2,w,h),area,minimum);
        }
    }
    public class MainForm:Form {
        readonly DraftStore store;
        readonly DraftState state;
        readonly WebView2 web=new WebView2();
        readonly JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=Int32.MaxValue};
        readonly Timer timer=new Timer{Interval=330};
        readonly Timer closeTimer=new Timer{Interval=6000};
        readonly string placementPath;
        readonly Size standardSize=new Size(780,550), miniSize=new Size(365,320);
        static readonly Color Paper=Color.FromArgb(251,250,247), Ink=Color.FromArgb(28,29,33);
        WindowPlacement standard=new WindowPlacement();
        bool dirty,mini,hot,closing,ready,exiting,shown,ignoreLateClose;
        FormWindowState lastState=FormWindowState.Normal;
        void RestoreWindow(){
            Rectangle target=standard.OnCurrentDisplay(standardSize);
            WindowState=FormWindowState.Normal;
            MinimumSize=new Size(Math.Min(target.Width,standardSize.Width),Math.Min(target.Height,standardSize.Height));
            Bounds=target;
            if(standard.Maximized)WindowState=FormWindowState.Maximized;
            lastState=WindowState;
        }
        void CaptureWindow(){
            if(!shown||mini)return;
            Rectangle bounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
            if(bounds.Width>0&&bounds.Height>0&&Screen.AllScreens.Any(s=>s.WorkingArea.IntersectsWith(bounds)))
                standard.SetBounds(bounds);
            standard.Maximized=lastState==FormWindowState.Maximized;
        }
        void SaveWindow(){
            if(!shown)return;
            CaptureWindow();
            try{
                string temp=placementPath+".tmp";
                File.WriteAllText(temp,json.Serialize(standard),new UTF8Encoding(false));
                if(File.Exists(placementPath))File.Replace(temp,placementPath,null);
                else File.Move(temp,placementPath);
            }catch(IOException){}catch(UnauthorizedAccessException){}
        }
        [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h,int id,uint mod,uint key);
        [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h,int id);
        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int size);
        bool NightPreference(){
            if(String.IsNullOrEmpty(state.Workspace))return false;
            try{
                var prefs=json.Deserialize<Dictionary<string,object>>(state.Workspace);
                object value;
                return prefs!=null&&prefs.TryGetValue("night",out value)&&Object.Equals(value,true);
            }catch(ArgumentException){return false;}catch(InvalidOperationException){return false;}
        }
        void Caption(bool night){
            BackColor=night?Ink:Paper;
            web.DefaultBackgroundColor=BackColor;
            int dark=night?1:0, color=ColorTranslator.ToWin32(BackColor);
            try{ DwmSetWindowAttribute(Handle,20,ref dark,4);DwmSetWindowAttribute(Handle,35,ref color,4); }catch(EntryPointNotFoundException){}
        }
        protected override void WndProc(ref Message m){
            if(m.Msg==0x312&&m.WParam.ToInt32()==303&&Enabled){
                if(WindowState==FormWindowState.Minimized)WindowState=lastState;
                Activate();web.Focus();return;
            }
            base.WndProc(ref m);
        }
        public MainForm(DraftStore s,DraftState data){
            store=s;state=data;Text="Folio 5  ·  页间";
            bool night=NightPreference();
            BackColor=night?Ink:Paper;web.DefaultBackgroundColor=BackColor;
            Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            placementPath=Path.Combine(store.DirectoryPath,"window.json");
            try{
                if(File.Exists(placementPath))standard=json.Deserialize<WindowPlacement>(File.ReadAllText(placementPath))??new WindowPlacement();
            }catch(Exception){standard=new WindowPlacement();}
            StartPosition=FormStartPosition.Manual;
            RestoreWindow();
            Resize+=delegate{if(shown&&WindowState!=FormWindowState.Minimized)lastState=WindowState;};
            web.Dock=DockStyle.Fill;Controls.Add(web);timer.Tick+=delegate{Save();};
            closeTimer.Tick+=delegate{CloseNotConfirmed();};
            Shown+=async delegate{
                shown=true;
                Caption(night);
                try{
                    string root=AppDomain.CurrentDomain.BaseDirectory;
                    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"runtime-5"));
                    if(IsDisposed||exiting)return;
                    await web.EnsureCoreWebView2Async(env);
                    if(IsDisposed||exiting)return;
                    var core=web.CoreWebView2;
                    core.Settings.AreDevToolsEnabled=false;core.Settings.IsStatusBarEnabled=false;
                    core.Settings.IsPasswordAutosaveEnabled=false;core.Settings.IsGeneralAutofillEnabled=false;
                    core.Settings.AreBrowserAcceleratorKeysEnabled=false;
                    web.AllowExternalDrop=false;
                    core.NewWindowRequested+=(a,e)=>e.Handled=true;
                    bool first=true;core.NavigationStarting+=(a,e)=>{if(!first)e.Cancel=true;first=false;};
                    core.FrameNavigationStarting+=(a,e)=>e.Cancel=true;
                    core.PermissionRequested+=(a,e)=>e.State=CoreWebView2PermissionState.Deny;
                    // The UI is supplied by NavigateToString. It has no external dependencies.
                    core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
                    core.WebResourceRequested+=(a,e)=>{
                        string uri=e.Request.Uri;
                        if(!uri.StartsWith("data:",StringComparison.OrdinalIgnoreCase)&&uri!="about:blank")
                            e.Response=env.CreateWebResourceResponse(null,403,"Blocked","Content-Type: text/plain");
                    };
                    core.WebMessageReceived+=Receive;
                    core.ProcessFailed+=(a,e)=>{
                        if(!exiting&&!IsDisposed&&(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited||
                           e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited)){
                            ready=false;closing=false;closeTimer.Stop();Save(true);
                            MessageBox.Show(this,"写作页面已退出，请重新打开 Folio。",Text);
                        }
                    };
                    string helper=Path.Combine(root,"excerpts.js");
                    string script=File.ReadAllText(helper)+"\n;\n"+File.ReadAllText(Path.Combine(root,"studio.js"));
                    string html=File.ReadAllText(Path.Combine(root,"index.html"))
                        .Replace("/*STYLE*/",File.ReadAllText(Path.Combine(root,"studio.css")))
                        .Replace("/*SCRIPT*/",script);
                    core.NavigateToString(html);web.Focus();
                    if(store.RecoveryNotice.Length>0)MessageBox.Show(this,store.RecoveryNotice);
                }catch(Exception ex){if(!IsDisposed&&!exiting){MessageBox.Show(this,ex.Message,"Folio 无法启动");Close();}}
            };
            FormClosing+=RequestClose;
            FormClosed+=delegate{closeTimer.Dispose();timer.Dispose();if(hot)UnregisterHotKey(Handle,303);};
        }
        // Debounced UI state (including the quick composer) must arrive before the final write.
        // The page posts prefs, then close. ExecuteScriptAsync completion alone is not an ack.
        async void RequestClose(object sender,FormClosingEventArgs e){
            if(exiting||!ready||e.CloseReason==CloseReason.WindowsShutDown){
                if(!Save(true)){e.Cancel=true;exiting=false;return;}
                exiting=true;SaveWindow();return;
            }
            e.Cancel=true;
            if(closing)return;
            closing=true;ignoreLateClose=false;closeTimer.Start();
            try{
                string result=await web.ExecuteScriptAsync("window.finish && (window.finish(), true)");
                if(result!="true")CloseNotConfirmed();
            }catch(Exception){CloseNotConfirmed();}
        }
        void CloseNotConfirmed(){
            if(IsDisposed||!closing||exiting)return;
            closeTimer.Stop();ignoreLateClose=true;
            if(Save(true)&&MessageBox.Show(this,"写作页面没有响应。已保存收到的内容，刚输入的文字可能尚未保存。仍要退出吗？",
                Text,MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)==DialogResult.Yes){
                exiting=true;BeginInvoke((Action)Close);
            }
            closing=false;
        }
        void Send(object data){
            if(!ready||IsDisposed||exiting)return;
            try{web.CoreWebView2.PostWebMessageAsJson(json.Serialize(data));}
            catch(InvalidOperationException){ready=false;}
            catch(COMException){ready=false;}
        }
        void Change(){dirty=true;timer.Stop();timer.Start();}
        bool Save(bool report=false){
            timer.Stop();if(!dirty)return true;
            try{store.Save(state);}
            catch(Exception ex){
                Send(new{op="error",text="保存失败，请按 Ctrl+S 重试"});
                if(report)MessageBox.Show(this,"窗口将保持打开。请检查磁盘空间和文件夹权限，再按 Ctrl+S 重试。\n\n"+ex.Message,"保存未完成",MessageBoxButtons.OK,MessageBoxIcon.Warning);
                return false;
            }
            dirty=false;Send(new{op="saved"});return true;
        }
        void Float(){
            if(!mini){
                CaptureWindow();mini=true;
                var area=Screen.FromControl(this).WorkingArea;
                WindowState=FormWindowState.Normal;
                MinimumSize=miniSize;
                Bounds=WindowPlacement.Fit(new Rectangle(area.Right-496,area.Top+(area.Height-490)/2,474,490),area,miniSize);
                TopMost=true;
            }else{
                TopMost=false;RestoreWindow();mini=false;
            }
            Send(new{op="mini",enabled=mini});
        }
        void Receive(object sender,CoreWebView2WebMessageReceivedEventArgs e){
            try{
                var p=json.Deserialize<Packet>(e.WebMessageAsJson);
                switch(p.op){
                    case "init":
                        ready=true;
                        Send(new{op="load",data=state,hot=hot,mini=mini});break;
                    case "put":
                        if(p.draft==null||String.IsNullOrWhiteSpace(p.draft.Id))throw new Exception("无法识别草稿");
                        int i=state.Drafts.FindIndex(d=>d.Id==p.draft.Id);
                        p.draft.Updated=p.action=="touch"||i<0?DateTime.Now:state.Drafts[i].Updated;
                        if(i<0)state.Drafts.Add(p.draft);else state.Drafts[i]=p.draft;
                        Change();break;
                    case "remove": state.Drafts.RemoveAll(d=>d.Id==p.id&&d.Deleted);Change();break;
                    case "categories":state.Categories=p.categories;Change();break;
                    case "prefs":
                        if(state.Workspace!=p.state){state.Workspace=p.state;Change();}
                        else if(!dirty)Send(new{op="saved"});
                        break;
                    case "save":
                        if(dirty)Save();else Send(new{op="saved"});
                        break;
                    case "close":
                        if(ignoreLateClose||exiting)break;
                        closeTimer.Stop();
                        if(Save(true)){exiting=true;BeginInvoke((Action)Close);}
                        closing=false;
                        break;
                    case "render":
                        string html=MarkdownView.Render(p.text);
                        int start=html.IndexOf("<body>")+6;
                        Send(new{op="preview",id=p.id,text=html.Substring(start,html.LastIndexOf("</body>")-start)});break;
                    case "copy":
                        if(p.action=="rich")RichClipboard.Set(MarkdownView.Render(p.text),p.state);
                        else Clipboard.SetText(p.text,TextDataFormat.UnicodeText);
                        Send(new{op="copied",id=p.id,action=p.action});break;
                    case "theme":Caption(p.enabled);break;
                    case "mini":Float();break;
                    case "hot":
                        if(!p.enabled){if(hot)UnregisterHotKey(Handle,303);hot=false;}
                        else if(!hot)hot=RegisterHotKey(Handle,303,0x4003,(uint)Keys.J);
                        Send(new{op="hot",enabled=hot});break;
                }
            }catch(Exception ex){Send(new{op="error",text=ex.Message});}
        }
    }
}