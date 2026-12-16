; Both distributions use the same isolated file list in package.ps1.
[Setup]
AppId=mooolei.PromptDraft.Folio5
AppName=Folio 5
AppVersion={#AppVersion}
AppPublisher=mooolei
AppPublisherURL=https://github.com/mooolei/PromptDraft
VersionInfoVersion={#AppVersion}.0
DefaultDirName={localappdata}\Programs\Folio 5
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
DisableProgramGroupPage=yes
DisableWelcomePage=no
SetupIconFile=Folio.ico
UninstallDisplayIcon={app}\Folio5.exe
WizardStyle=modern
Compression=lzma2
SolidCompression=yes
CloseApplications=yes
RestartApplications=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
#if FileExists(AddBackslash(CompilerPath) + "Languages\ChineseSimplified.isl")
Name: "chinesesimp"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"
#endif

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
Source: "{#Payload}\*"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\Folio 5"; Filename: "{app}\Folio5.exe"; WorkingDir: "{app}"
Name: "{userdesktop}\Folio 5"; Filename: "{app}\Folio5.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\Folio5.exe"; Description: "{cm:LaunchProgram,Folio 5}"; Flags: nowait postinstall skipifsilent
