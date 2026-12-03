$ErrorActionPreference = 'Stop'

$packageArgs = @{
  packageName    = 'toolityy-suite'
  fileType       = 'EXE'
  url64bit       = 'https://toolityy.com/downloads/Toolityy-Suite-Setup.exe'
  checksum64     = 'AA1682C5943DCA77D0D161CD7481AE4F1F6978EE90068484D48C860D09C63351'
  checksumType64 = 'sha256'
  silentArgs     = '/S'
  validExitCodes = @(0)
}

Install-ChocolateyPackage @packageArgs
