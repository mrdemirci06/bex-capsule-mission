# Capsule — yayin (release) imzalama anahtarini olusturur.
#
# Bir kez calistirilir. Urettigi iki dosya git'e GIRMEZ (.gitignore):
#   capsule-release.jks      anahtarin kendisi
#   keystore.properties      Gradle'in okudugu parola/alias bilgisi
#
# ONEMLI: Bu anahtar kalicidir. Play Store'a yuklersen sonraki butun
# guncellemeler ayni anahtarla imzalanmak zorundadir. Anahtar dosyasini VE
# parolasini yedekle; kaybedersen uygulamayi bir daha guncelleyemezsin.
#
# Calistirmak icin (Claude Code icinden):  ! powershell -File android\make-keystore.ps1

$ErrorActionPreference = 'Stop'

$jdk = "C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot\bin\keytool.exe"
if (-not (Test-Path $jdk)) { Write-Host "keytool bulunamadi: $jdk" -ForegroundColor Red; exit 1 }

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ks  = Join-Path $dir "capsule-release.jks"

if (Test-Path $ks) {
  Write-Host "Anahtar zaten var: $ks" -ForegroundColor Yellow
  Write-Host "Yenisini olusturmak istiyorsan once bu dosyayi yedekleyip sil." -ForegroundColor Yellow
  exit 0
}

Write-Host ""
Write-Host "Capsule yayin anahtari olusturulacak." -ForegroundColor Cyan
Write-Host "Bir parola belirle (en az 6 karakter). Yazarken ekranda gorunmez." -ForegroundColor Cyan
Write-Host "BU PAROLAYI BIR YERE KAYDET - kaybedersen uygulamayi guncelleyemezsin." -ForegroundColor Yellow
Write-Host ""

$p1 = Read-Host "Parola" -AsSecureString
$p2 = Read-Host "Parola (tekrar)" -AsSecureString

$b1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($p1)
$b2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($p2)
try {
  $s1 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b1)
  $s2 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b2)

  if ($s1 -ne $s2)      { Write-Host "Parolalar ayni degil, islem iptal." -ForegroundColor Red; exit 1 }
  if ($s1.Length -lt 6) { Write-Host "Parola en az 6 karakter olmali, islem iptal." -ForegroundColor Red; exit 1 }

  & $jdk -genkeypair -v -keystore $ks -alias capsule -keyalg RSA -keysize 4096 `
        -validity 10000 -storepass $s1 -keypass $s1 -dname "CN=Capsule, O=Capsule, C=TR"
  if ($LASTEXITCODE -ne 0) { Write-Host "keytool hata verdi: $LASTEXITCODE" -ForegroundColor Red; exit 1 }

  # Gradle'in okuyacagi dosya. Parola burada duz metin durur; dosya git'e girmez.
  $props = "storeFile=capsule-release.jks`r`nstorePassword=$s1`r`nkeyAlias=capsule`r`nkeyPassword=$s1`r`n"
  [System.IO.File]::WriteAllText((Join-Path $dir "keystore.properties"), $props)
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b1)
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b2)
}

Write-Host ""
Write-Host "Tamam." -ForegroundColor Green
Write-Host "  Anahtar : $ks"
Write-Host "  Alias   : capsule"
Write-Host "  Ayarlar : $(Join-Path $dir 'keystore.properties')"
Write-Host ""
Write-Host "Bu iki dosyayi guvenli bir yere yedekle (ikisi de git'e girmez)." -ForegroundColor Yellow
